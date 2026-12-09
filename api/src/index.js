// Theatre Lighting Design & Paperwork Lab API: accounts (Google or emailed code), saved shows, shared venue library.
// Runs as a Cloudflare Worker with a D1 database bound as DB.

const DAY = 86400000;
const SESSION_DAYS = 60;
const CODE_MINUTES = 15;
const MAX_SHOW_BYTES = 1_900_000;
const MAX_VENUE_BYTES = 400_000;
const MAX_SHOWS = 300;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = corsHeaders(origin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      res = await route(req, env);
    } catch (e) {
      if (e instanceof HttpError) res = json({ error: e.message }, e.status);
      else { console.error(e && e.stack || e); res = json({ error: 'Something went wrong on the server.' }, 500); }
    }
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(cors)) h.set(k, v);
    return new Response(res.body, { status: res.status, headers: h });
  },
};

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg, status = 400) => { throw new HttpError(status, msg); };

function corsHeaders(origin, env) {
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || ''),
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function route(req, env) {
  const url = new URL(req.url);
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;
  const seg = p.split('/').filter(Boolean);

  if (p === '/' || p === '/health') return json({ ok: true, service: 'lightlab-api' });
  if (p === '/config' && m === 'GET') return json({ google_client_id: env.GOOGLE_CLIENT_ID || '', email: emailEnabled(env) });

  if (p === '/auth/google' && m === 'POST') return authGoogle(req, env);
  if (p === '/auth/email/start' && m === 'POST') return emailStart(req, env);
  if (p === '/auth/email/verify' && m === 'POST') return emailVerify(req, env);
  if (p === '/auth/logout' && m === 'POST') {
    const t = bearer(req); if (t) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha(t)).run();
    return json({ ok: true });
  }
  if (p === '/me' && m === 'GET') { const u = await need(req, env); return json({ user: pub(u, env) }); }
  if (p === '/me' && m === 'PUT') {
    const u = await need(req, env); const b = await body(req);
    const name = clean(b.name, 80); await env.DB.prepare('UPDATE users SET name=? WHERE id=?').bind(name, u.id).run();
    return json({ user: pub({ ...u, name }, env) });
  }

  // Shows (private to each account)
  if (seg[0] === 'shows') {
    const u = await need(req, env);
    if (seg.length === 1 && m === 'GET') {
      const r = await env.DB.prepare('SELECT data FROM shows WHERE user_id=? ORDER BY updated DESC').bind(u.id).all();
      return json({ shows: r.results.map(x => JSON.parse(x.data)) });
    }
    const id = seg[1]; if (!id || seg.length > 2 || !/^[A-Za-z0-9_-]{4,40}$/.test(id)) bad('Bad show id.');
    const row = await env.DB.prepare('SELECT user_id FROM shows WHERE id=?').bind(id).first();
    if (row && row.user_id !== u.id) bad('That show belongs to another account.', 403);
    if (m === 'GET') {
      if (!row) bad('Show not found.', 404);
      const r = await env.DB.prepare('SELECT data FROM shows WHERE id=?').bind(id).first();
      return json({ show: JSON.parse(r.data) });
    }
    if (m === 'PUT') {
      const text = await req.text(); if (text.length > MAX_SHOW_BYTES) bad('This show is too large to save (over 1.9 MB). Try a smaller ground plan image.', 413);
      let s; try { s = JSON.parse(text).show; } catch { bad('Show data is not valid JSON.'); }
      if (!s || typeof s !== 'object' || !Array.isArray(s.rows)) bad('Show data is missing its instruments.');
      if (!row) {
        const c = await env.DB.prepare('SELECT COUNT(*) n FROM shows WHERE user_id=?').bind(u.id).first();
        if (c.n >= MAX_SHOWS) bad(`An account can keep up to ${MAX_SHOWS} shows. Delete some old ones first.`, 409);
      }
      s.id = id; const updated = Number(s.updated) || Date.now(); s.updated = updated;
      await env.DB.prepare('INSERT INTO shows (id,user_id,name,data,updated) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,data=excluded.data,updated=excluded.updated')
        .bind(id, u.id, clean(s.name, 200), JSON.stringify(s), updated).run();
      return json({ ok: true, updated });
    }
    if (m === 'DELETE') { if (row) await env.DB.prepare('DELETE FROM shows WHERE id=?').bind(id).run(); return json({ ok: true }); }
    bad('Not found.', 404);
  }

  // Venues: anyone can search approved ones; signed-in people submit; admins approve.
  if (seg[0] === 'venues') {
    const u = await who(req, env);
    const admin = u && isAdmin(u, env);
    if (seg.length === 1 && m === 'GET') {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 80);
      const status = url.searchParams.get('status');
      let sql = 'SELECT id,name,city,state,data,status,submitted_email,note,updated,submitted_by FROM venues WHERE ';
      const args = [];
      if (status === 'pending' || status === 'rejected') { if (!admin) bad('Only the teacher can see the review list.', 403); sql += 'status=?'; args.push(status); }
      else if (status === 'mine') { if (!u) bad('Sign in to see your submissions.', 401); sql += 'submitted_by=?'; args.push(u.id); }
      else { sql += "status='approved'"; }
      if (q) { for (const w of q.split(/\s+/).slice(0, 5)) { sql += ' AND search LIKE ?'; args.push('%' + w.replace(/[%_]/g, '') + '%'); } }
      sql += ' ORDER BY name COLLATE NOCASE LIMIT 60';
      const r = await env.DB.prepare(sql).bind(...args).all();
      return json({ venues: r.results.map(v => summary(v, admin)) });
    }
    if (seg.length === 1 && m === 'POST') {
      if (!u) bad('Sign in to submit a venue.', 401);
      const v = await venueBody(req);
      const id = rid(12), now = Date.now(), status = admin ? 'approved' : 'pending';
      await env.DB.prepare('INSERT INTO venues (id,name,city,state,search,data,status,submitted_by,submitted_email,created,updated) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, v.name, v.city, v.state, searchText(v), JSON.stringify(v), status, u.id, u.email, now, now).run();
      return json({ ok: true, id, status });
    }
    const id = seg[1]; if (!id || !/^[A-Za-z0-9_-]{4,40}$/.test(id)) bad('Bad venue id.');
    const row = await env.DB.prepare('SELECT * FROM venues WHERE id=?').bind(id).first();
    if (!row) bad('Venue not found.', 404);
    const mine = u && row.submitted_by === u.id;
    if (seg.length === 2 && m === 'GET') {
      if (row.status !== 'approved' && !admin && !mine) bad('Venue not found.', 404);
      return json({ venue: { ...summary(row, admin), data: JSON.parse(row.data) } });
    }
    if (seg.length === 2 && m === 'PUT') {
      if (!admin && !(mine && row.status !== 'approved')) bad('Only the teacher can change an approved venue.', 403);
      const v = await venueBody(req);
      const status = admin ? row.status : 'pending';
      await env.DB.prepare('UPDATE venues SET name=?,city=?,state=?,search=?,data=?,status=?,updated=? WHERE id=?')
        .bind(v.name, v.city, v.state, searchText(v), JSON.stringify(v), status, Date.now(), id).run();
      return json({ ok: true, status });
    }
    if (seg.length === 2 && m === 'DELETE') {
      if (!admin && !(mine && row.status !== 'approved')) bad('Only the teacher can delete an approved venue.', 403);
      await env.DB.prepare('DELETE FROM venues WHERE id=?').bind(id).run();
      return json({ ok: true });
    }
    if (seg.length === 3 && m === 'POST' && (seg[2] === 'approve' || seg[2] === 'reject')) {
      if (!admin) bad('Only the teacher can review venues.', 403);
      const b = await body(req).catch(() => ({}));
      await env.DB.prepare('UPDATE venues SET status=?,note=?,updated=? WHERE id=?')
        .bind(seg[2] === 'approve' ? 'approved' : 'rejected', clean(b.note, 300), Date.now(), id).run();
      return json({ ok: true });
    }
  }
  bad('Not found.', 404);
}

// ---------- auth ----------
const bearer = req => { const h = req.headers.get('Authorization') || ''; return h.startsWith('Bearer ') ? h.slice(7).trim() : ''; };
async function who(req, env) {
  const t = bearer(req); if (!t || t.length > 200) return null;
  const r = await env.DB.prepare('SELECT u.*, s.expires FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?').bind(await sha(t)).first();
  if (!r || r.expires < Date.now()) return null;
  if (Date.now() - r.last_seen > DAY) await env.DB.prepare('UPDATE users SET last_seen=? WHERE id=?').bind(Date.now(), r.id).run();
  return r;
}
async function need(req, env) { const u = await who(req, env); if (!u) bad('Please sign in again.', 401); return u; }
const isAdmin = (u, env) => String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(u.email.toLowerCase());
const pub = (u, env) => ({ id: u.id, email: u.email, name: u.name, admin: isAdmin(u, env) });
const emailEnabled = env => !!(env.RESEND_API_KEY && env.EMAIL_FROM) || env.DEV_SHOW_CODE === '1';

function domainOk(email, env) {
  const ds = String(env.ALLOWED_EMAIL_DOMAINS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  if (!ds.length) return true;
  const d = email.split('@')[1] || '';
  return ds.includes(d) || String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).includes(email);
}

async function signIn(env, email, name) {
  email = email.toLowerCase();
  if (!domainOk(email, env)) bad('This site only accepts school email addresses.', 403);
  const now = Date.now();
  let u = await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
  if (!u) {
    u = { id: rid(16), email, name: clean(name, 80), created: now, last_seen: now };
    await env.DB.prepare('INSERT INTO users (id,email,name,created,last_seen) VALUES (?,?,?,?,?)').bind(u.id, u.email, u.name, now, now).run();
  } else if (!u.name && name) {
    u.name = clean(name, 80); await env.DB.prepare('UPDATE users SET name=? WHERE id=?').bind(u.name, u.id).run();
  }
  const token = rid(40);
  await env.DB.prepare('INSERT INTO sessions (token_hash,user_id,created,expires) VALUES (?,?,?,?)').bind(await sha(token), u.id, now, now + SESSION_DAYS * DAY).run();
  await env.DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(now).run();
  return json({ token, user: pub(u, env) });
}

let jwks = null, jwksAt = 0;
async function authGoogle(req, env) {
  if (!env.GOOGLE_CLIENT_ID) bad('Google sign-in is not set up yet.', 503);
  const { credential } = await body(req);
  if (typeof credential !== 'string' || credential.split('.').length !== 3) bad('Google sign-in failed.');
  const [h64, p64, s64] = credential.split('.');
  const header = JSON.parse(b64text(h64)), claims = JSON.parse(b64text(p64));
  if (!jwks || Date.now() - jwksAt > 3600000) {
    const r = await fetch(env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs');
    jwks = (await r.json()).keys; jwksAt = Date.now();
  }
  const jwk = jwks.find(k => k.kid === header.kid);
  if (!jwk || header.alg !== 'RS256') bad('Google sign-in failed (unknown key). Try again.');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64bytes(s64), new TextEncoder().encode(h64 + '.' + p64));
  if (!ok) bad('Google sign-in failed (bad signature).');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss)) bad('Google sign-in failed (issuer).');
  if (claims.aud !== env.GOOGLE_CLIENT_ID) bad('Google sign-in failed (audience).');
  if (!claims.exp || claims.exp * 1000 < Date.now() - 60000) bad('Google sign-in expired. Try again.');
  if (!claims.email || claims.email_verified === false || claims.email_verified === 'false') bad('That Google account has no verified email.');
  return signIn(env, claims.email, claims.name || claims.given_name || '');
}

async function emailStart(req, env) {
  if (!emailEnabled(env)) bad('Email sign-in is not set up yet.', 503);
  const b = await body(req);
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(email)) bad('Enter a full email address.');
  if (!domainOk(email, env)) bad('This site only accepts school email addresses.', 403);
  const now = Date.now();
  const prev = await env.DB.prepare('SELECT * FROM login_codes WHERE email=?').bind(email).first();
  let sendsHour = 1, hourStart = now;
  if (prev) {
    if (now - prev.sent_at < 45000) bad('A code was just sent. Wait a minute before asking for another.', 429);
    if (now - prev.hour_start < 3600000) { sendsHour = prev.sends_hour + 1; hourStart = prev.hour_start; }
    if (sendsHour > 6) bad('Too many codes requested for this address. Try again in an hour.', 429);
  }
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await env.DB.prepare('INSERT INTO login_codes (email,code_hash,expires,attempts,sent_at,sends_hour,hour_start) VALUES (?,?,?,0,?,?,?) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash,expires=excluded.expires,attempts=0,sent_at=excluded.sent_at,sends_hour=excluded.sends_hour,hour_start=excluded.hour_start')
    .bind(email, await sha(email + ':' + code), now + CODE_MINUTES * 60000, now, sendsHour, hourStart).run();
  if (env.DEV_SHOW_CODE === '1') return json({ ok: true, dev_code: code });
  const site = env.SITE_URL || 'https://lightlab.mchstheatre.com';
  const link = `${site}/?email=${encodeURIComponent(email)}&code=${code}`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_FROM, to: [email], subject: `Your Theatre Lighting Design & Paperwork Lab sign-in code: ${code}`,
      text: `Your Theatre Lighting Design & Paperwork Lab sign-in code is ${code}\n\nType it on the sign-in screen, or open this link on the same device:\n${link}\n\nThe code works for ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`,
      html: `<div style="font:16px/1.5 Arial,sans-serif;color:#111733"><p>Your Theatre Lighting Design &amp; Paperwork Lab sign-in code is</p><p style="font-size:32px;font-weight:700;letter-spacing:4px;color:#2236a8;margin:8px 0">${code}</p><p>Type it on the sign-in screen, or <a href="${link}">open the Lab signed in</a> on the same device.</p><p style="color:#4b547a;font-size:14px">The code works for ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.</p></div>`,
    }),
  });
  if (!r.ok) { console.error('email send failed', r.status, await r.text()); bad('The sign-in email could not be sent. Try again, or use Google sign-in.', 502); }
  return json({ ok: true });
}

async function emailVerify(req, env) {
  const b = await body(req);
  const email = String(b.email || '').trim().toLowerCase(), code = String(b.code || '').replace(/\D/g, '');
  const row = await env.DB.prepare('SELECT * FROM login_codes WHERE email=?').bind(email).first();
  if (!row || row.expires < Date.now()) bad('That code has expired. Ask for a new one.');
  if (row.attempts >= 5) bad('Too many wrong tries. Ask for a new code.', 429);
  if ((await sha(email + ':' + code)) !== row.code_hash) {
    await env.DB.prepare('UPDATE login_codes SET attempts=attempts+1 WHERE email=?').bind(email).run();
    bad("That code doesn't match. Check the newest email.");
  }
  await env.DB.prepare('DELETE FROM login_codes WHERE email=?').bind(email).run();
  return signIn(env, email, '');
}

// ---------- venues ----------
async function venueBody(req) {
  const text = await req.text(); if (text.length > MAX_VENUE_BYTES) bad('This venue is too large.', 413);
  let b; try { b = JSON.parse(text).venue; } catch { bad('Venue data is not valid JSON.'); }
  if (!b || typeof b !== 'object') bad('Venue data missing.');
  const name = clean(b.name, 120); if (!name) bad('Give the venue a name.');
  const hang = Array.isArray(b.hang) ? b.hang.slice(0, 80).map(p => ({
    name: clean(p && p.name, 60), kind: clean(p && p.kind, 20), notes: clean(p && p.notes, 300),
    circuits: Array.isArray(p && p.circuits) ? p.circuits.slice(0, 400).map(c => ({ c: clean(c && c.c, 20), d: clean(c && c.d, 10) })).filter(c => c.c || c.d) : [],
  })).filter(p => p.name) : [];
  if (!hang.length) bad('A venue needs at least one hang position.');
  return {
    name, city: clean(b.city, 80), state: clean(b.state, 40), notes: clean(b.notes, 1000),
    dimCap: Math.max(0, Math.min(100000, Number(b.dimCap) || 0)), volts: Math.max(0, Math.min(1000, Number(b.volts) || 0)),
    console: clean(b.console, 80), hang,
    inventory: Array.isArray(b.inventory) ? b.inventory.slice(0, 200).map(i => ({
      n: clean(i && i.n, 80), k: clean(i && i.k, 20), w: Math.max(0, Math.min(100000, Number(i && i.w) || 0)),
      fp: Math.max(1, Math.min(512, Math.round(Number(i && i.fp) || 1))), f: Math.max(0, Math.min(30, Number(i && i.f) || 0)),
      qty: Math.max(0, Math.min(9999, Math.round(Number(i && i.qty) || 0))),
    })).filter(i => i.n) : [],
  };
}
const searchText = v => [v.name, v.city, v.state, v.console].join(' ').toLowerCase();
function summary(v, admin) {
  const d = JSON.parse(v.data);
  const s = {
    id: v.id, name: v.name, city: v.city, state: v.state, status: v.status, updated: v.updated, note: v.note,
    positions: d.hang.length, circuits: d.hang.reduce((n, p) => n + p.circuits.length, 0), console: d.console || '',
  };
  if (admin) s.submitted_email = v.submitted_email;
  return s;
}

// ---------- helpers ----------
async function body(req) { try { return await req.json(); } catch { bad('Request body must be JSON.'); } }
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
function rid(n) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return Array.from(b, x => a[x % a.length]).join(''); }
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join(''); }
function b64bytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); return Uint8Array.from(bin, c => c.charCodeAt(0)); }
const b64text = s => new TextDecoder().decode(b64bytes(s));
