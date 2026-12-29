// Theatre Lighting Design & Paperwork Lab API: accounts (Google or emailed code), saved shows, shared venue library.
// Runs as a Cloudflare Worker with a D1 database bound as DB.

const DAY = 86400000;
const SESSION_DAYS = 30; // sliding: each day of use pushes it back
const CODE_MINUTES = 15;
const MAX_SHOW_BYTES = 1_900_000;
const MAX_VENUE_BYTES = 400_000;
const MAX_SHOWS = 300;

import { makeLti } from './lti.js';
import { makeProd } from './prod.js';
import { makeInv } from './inv.js';
import { makeLib } from './lib.js';
let prodRoute;
let invRoute;
const inv = () => invRoute = invRoute || makeInv({ json, bad, need, clean, cleanML, rid, parseJ, body, newCode, ipLimit, guessCheck });
let libRoute;
const lib = () => libRoute = libRoute || makeLib({ json, bad, need, clean, cleanML, rid, parseJ, body, newCode, guessCheck, ipLimit });
let ltiRoute;
export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(inv().cron(env, new Date(event.scheduledTime || Date.now())));
  },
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
  if (p === '/auth/logout-all' && m === 'POST') {
    const u = await need(req, env); await env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(u.id).run();
    return json({ ok: true });
  }
  if (p === '/feedback' && m === 'POST') return feedback(req, env);
  if (seg[0] === 'f' && seg.length === 2) return publicForm(req, env, seg[1], m);
  if (seg[0] === 'forms') return formRoutes(req, env, url, seg, m);
  if (seg[0] === 'productions') { prodRoute = prodRoute || makeProd({ json, bad, need, clean, cleanML, rid, parseJ, body, newCode, showAccess, appOf, guessCheck }); return prodRoute(req, env, url, seg, m); }
  // Theatre Inventory reminder emails: the "Inventory reminders" GitHub workflow calls this every morning.
  if (seg[0] === 'inv-cron' && m === 'POST') {
    const k = req.headers.get('x-cron-key') || '', want = env.CRON_KEY || '';
    if (want.length < 32 || k.length !== want.length) bad('Not allowed.', 403);
    let diff = 0; for (let i = 0; i < k.length; i++) diff |= k.charCodeAt(i) ^ want.charCodeAt(i); if (diff) bad('Not allowed.', 403);
    const sent = await inv().cron(env); let lib_sent = null; try { lib_sent = await lib().cron(env); } catch (e) { console.error('script library cron', e); }
    return json(Object.assign(sent, { library: lib_sent }));
  }
  if (seg[0] === '__invcron' && env.DEV_SHOW_CODE) return json(await inv().cron(env, new Date((url.searchParams.get('day') || new Date().toISOString().slice(0, 10)) + 'T13:00:00Z')));
  if (seg[0] === 'inv') return inv()(req, env, url, seg, m);
  if (seg[0] === '__slcron' && env.DEV_SHOW_CODE) return json(await lib().cron(env, new Date((url.searchParams.get('day') || new Date().toISOString().slice(0, 10)) + 'T13:00:00Z')));
  if (seg[0] === 'sl') return lib()(req, env, url, seg, m);
  if (seg[0] === 'lti') { ltiRoute = ltiRoute || makeLti({ json, bad, need, clean, rid, sha, parseJ, freshCode, body, pub, SESSION_MS: SESSION_DAYS * DAY }); return ltiRoute(req, env, url, seg, m); }
  if (p === '/me/export' && m === 'GET') { const u = await need(req, env); return json(await exportUser(env, u)); }
  if (p === '/me' && m === 'DELETE') {
    const u = await need(req, env); const b = await body(req);
    if (String(b.confirm || '').trim().toUpperCase() !== 'DELETE') bad('Type DELETE to confirm.');
    await deleteUser(env, u.id); return json({ ok: true, deleted: true });
  }
  if (p === '/me' && m === 'GET') { const u = await need(req, env); return json({ user: pub(u, env) }); }
  if (p === '/me' && m === 'PUT') {
    const u = await need(req, env); const b = await body(req);
    const name = clean(b.name, 80); await env.DB.prepare('UPDATE users SET name=? WHERE id=?').bind(name, u.id).run();
    return json({ user: pub({ ...u, name }, env) });
  }

  // School props storage
  if (seg[0] === 'stock') {
    const u = await need(req, env);
    if (seg.length === 1 && m === 'GET') {
      const own = await env.DB.prepare('SELECT data,updated FROM stock WHERE user_id=?').bind(u.id).first();
      const r = await env.DB.prepare(`SELECT s.user_id,s.data,s.updated,us.name,us.email FROM stock s JOIN users us ON us.id=s.user_id
        WHERE s.user_id IN (SELECT c.teacher_id FROM classes c JOIN enrollments e ON e.class_id=c.id WHERE e.user_id=?) AND s.user_id<>?`).bind(u.id, u.id).all();
      return json({ mine: own ? { items: parseJ(own.data, []), updated: own.updated } : null, shared: r.results.map(x => ({ owner: x.name || String(x.email).split('@')[0], items: parseJ(x.data, []), updated: x.updated })) });
    }
    if (seg.length === 1 && m === 'PUT') {
      const text = await req.text(); if (text.length > MAX_SHOW_BYTES) bad('The storage list is too large (over 1.9 MB). Use smaller photos.', 413);
      let b; try { b = JSON.parse(text); } catch { bad('Bad data.'); }
      const items = Array.isArray(b.items) ? b.items.slice(0, 2000) : [];
      await env.DB.prepare('INSERT INTO stock (user_id,data,updated) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data,updated=excluded.updated').bind(u.id, JSON.stringify(items), Date.now()).run();
      return json({ ok: true });
    }
    bad('Not found.', 404);
  }

  // View-only links: public, read only
  if (seg[0] === 'view' && seg.length === 2 && m === 'GET') {
    const tok = seg[1]; if (!/^[A-Za-z0-9_-]{16,40}$/.test(tok)) bad('That link isn’t right. Check it with the person who sent it.', 404);
    const r = await env.DB.prepare('SELECT l.show_id,s.data,s.rev,s.updated,s.app,u.name,u.email FROM show_links l JOIN shows s ON s.id=l.show_id LEFT JOIN users u ON u.id=s.user_id WHERE l.token=?').bind(tok).first();
    if (!r) bad('This view-only link was turned off, or the show was deleted.', 404);
    await env.DB.prepare('UPDATE show_links SET views=views+1,last_view=? WHERE token=?').bind(Date.now(), tok).run();
    const sh = JSON.parse(r.data); delete sh.owner; delete sh._share; delete sh._rev;
    if (r.app === 'sm' && Array.isArray(sh.rows)) {
      // contact details, and any of the stage manager's own columns marked private, stay out of view-only links
      const priv = new Set((Array.isArray(sh.ccols) ? sh.ccols : []).filter(k => k && k.priv !== 0).map(k => k.id));
      sh.rows = sh.rows.map(c => ({ ...c, email: '', phone: '', ec: '', ecp: '', meas: undefined, cx: Object.fromEntries(Object.entries(c && c.cx && typeof c.cx === 'object' ? c.cx : {}).filter(([k]) => !priv.has(k))) }));
    }
    if (r.app === 'sm') { sh.dist = []; sh.sent = []; sh.cans = {}; }
    if (r.app === 'costume') sh.meas = {};
    return json({ app: r.app, show: sh, rev: r.rev, updated: r.updated, by: r.name || (r.email ? String(r.email).split('@')[0] : '') });
  }

  // Shows: private to each account, or shared with collaborators by code
  if (seg[0] === 'recent' && seg.length === 1 && m === 'GET') {
    // A light list of every project you own or share, across all the labs, for the landing page.
    const u = await need(req, env);
    const r = await env.DB.prepare(`SELECT s.id,s.app,s.updated,s.user_id,json_extract(s.data,'$.name') name,
      (SELECT 1 FROM show_shares sh WHERE sh.show_id=s.id) shared FROM shows s
      WHERE s.user_id=? OR s.id IN (SELECT show_id FROM show_members WHERE user_id=?) ORDER BY s.updated DESC LIMIT 80`).bind(u.id, u.id).all();
    return json({ shows: r.results.map(x => ({ id: x.id, app: appOf(x.app), name: clean(x.name, 200), updated: x.updated, shared: !!x.shared, mine: x.user_id === u.id })) });
  }
  if (seg[0] === 'shows') return showRoutes(req, env, url, seg, m);

  if (seg[0] === 'classes' || seg[0] === 'submissions') return classRoutes(req, env, url, seg, m);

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
        .bind(id, v.name, v.city, v.state, searchText(v), JSON.stringify(v), status, u.id, '', now, now).run();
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
      if (!admin && !(mine && row.status !== 'approved')) bad('Only a site moderator can change a venue once it’s in the public library.', 403);
      const v = await venueBody(req);
      const status = admin ? row.status : 'pending';
      await env.DB.prepare('UPDATE venues SET name=?,city=?,state=?,search=?,data=?,status=?,updated=? WHERE id=?')
        .bind(v.name, v.city, v.state, searchText(v), JSON.stringify(v), status, Date.now(), id).run();
      return json({ ok: true, status });
    }
    if (seg.length === 2 && m === 'DELETE') {
      if (!admin && !(mine && row.status !== 'approved')) bad('Only a site moderator can remove a venue once it’s in the public library.', 403);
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
  if (r.expires - Date.now() < (SESSION_DAYS - 1) * DAY) await env.DB.prepare('UPDATE sessions SET expires=? WHERE token_hash=?').bind(Date.now() + SESSION_DAYS * DAY, await sha(t)).run();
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
  await ipLimit(env, req, 'code', 120); // a whole school can share one network address
  const now = Date.now();
  const prev = await env.DB.prepare('SELECT * FROM login_codes WHERE email=?').bind(email).first();
  let sendsHour = 1, hourStart = now;
  if (prev) {
    if (now - prev.sent_at < 45000) bad('A code was just sent. Wait a minute before asking for another.', 429);
    if (now - prev.hour_start < 3600000) { sendsHour = prev.sends_hour + 1; hourStart = prev.hour_start; }
    if (sendsHour > 6) bad('Too many codes requested for this address. Try again in an hour.', 429);
  }
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)), linkTok = rid(32);
  await env.DB.prepare('INSERT INTO login_codes (email,code_hash,link_hash,expires,attempts,sent_at,sends_hour,hour_start) VALUES (?,?,?,?,0,?,?,?) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash,link_hash=excluded.link_hash,expires=excluded.expires,attempts=0,sent_at=excluded.sent_at,sends_hour=excluded.sends_hour,hour_start=excluded.hour_start')
    .bind(email, await sha(email + ':' + code), await sha(email + ':link:' + linkTok), now + CODE_MINUTES * 60000, now, sendsHour, hourStart).run();
  if (env.DEV_SHOW_CODE === '1') return json({ ok: true, dev_code: code, dev_link: linkTok });
  const app = appOf(b.app), sound = app !== 'light', site = app === 'sound' ? (env.SOUND_URL || 'https://soundlab.mchstheatre.com') : app === 'props' ? (env.PROPS_URL || 'https://propslab.mchstheatre.com') : app === 'sm' ? (env.SM_URL || 'https://smlab.mchstheatre.com') : app === 'costume' ? (env.COSTUME_URL || 'https://costumelab.mchstheatre.com') : app === 'scenic' ? (env.SCENIC_URL || 'https://sceniclab.mchstheatre.com') : app === 'oap' ? (env.OAP_URL || 'https://oaplab.mchstheatre.com') : app === 'fly' ? (env.FLY_URL || 'https://flylab.mchstheatre.com') : (env.SITE_URL || 'https://lightlab.mchstheatre.com');
  // the link carries its own long one-time token, so the short code never sits in browser history
  const link = `${site}/?email=${encodeURIComponent(email)}&t=${linkTok}`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_FROM, to: [email], subject: `Your ${APPN[app]} sign-in code: ${code}`,
      text: `Your ${APPN[app]} sign-in code is ${code}\n\nType it on the sign-in screen, or open this link on the same device:\n${link}\n\nThe code works for ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`,
      html: `<div style="font:16px/1.5 Arial,sans-serif;color:#141a2e"><p>Your ${APPN[app].replace('&', '&amp;')} sign-in code is</p><p style="font-size:32px;font-weight:700;letter-spacing:4px;color:#4659b0;margin:8px 0">${code}</p><p>Type it on the sign-in screen, or <a href="${link}">open the Lab signed in</a> on the same device.</p><p style="color:#4b547a;font-size:14px">The code works for ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.</p></div>`,
    }),
  });
  if (!r.ok) { console.error('sign-in email failed with status', r.status); bad('The sign-in email could not be sent. Try again, or use Google sign-in.', 502); }
  return json({ ok: true });
}

// ---------- forms the ensemble fill in without an account ----------
const FORM_KINDS = { conflicts: 'sm', contacts: 'sm', meas: 'costume', custom: 'sm' };
const Q_TYPES = ['text', 'long', 'number', 'date', 'yesno', 'choice', 'multi'];
const FORM_TITLES = { conflicts: 'Rehearsal conflicts', contacts: 'Contact information', meas: 'Measurements', custom: 'Questions' };
const MEAS_KEYS = ['height', 'chest', 'under', 'waist', 'hips', 'neck', 'shoulder', 'sleeve', 'nape', 'inseam', 'outseam', 'girth', 'head', 'shoe', 'shirt', 'pants', 'dress', 'notes'];
const FORM_KEEP_MS = 60 * 86400000;
const tmRE = /^\d\d:\d\d$/, dtRE = /^\d{4}-\d\d-\d\d$/;
function formPublic(f, showName) {
  return { kind: f.kind, app: f.app, title: f.title, show: showName, open: !!f.open, people: parseJ(f.people, []), extra: parseJ(f.extra, {}) };
}
const cleanMeas = d => { d = d && typeof d === 'object' ? d : {}; const o = {}; MEAS_KEYS.forEach(k => { const v = k === 'notes' ? cleanML(d[k], 400) : clean(d[k], 20); if (v) o[k] = v; }); return o; };
function cleanFormData(kind, d, f) {
  d = d && typeof d === 'object' ? d : {};
  const ex = parseJ(f.extra, {}), inc = kind === 'custom' ? (ex.inc || {}) : {};
  const withMeas = o => { if (((kind === 'contacts' || kind === 'conflicts') && ex.meas) || inc.meas) { const m = cleanMeas(d.meas); if (Object.keys(m).length) o.meas = m; } return o; };
  const contactsOf = () => ({ email: clean(d.email, 254), phone: clean(d.phone, 40), ec: clean(d.ec, 80), ecp: clean(d.ecp, 40), role: clean(d.role, 80) });
  const conflictsOf = () => { const reh = new Set((ex.reh || []).map(r => r.id));
    const items = (Array.isArray(d.items) ? d.items : []).slice(0, 80).map(x => ({ reh: reh.has(x && x.reh) ? x.reh : '', date: dtRE.test(x && x.date) ? x.date : '', all: x && x.all ? 1 : 0, start: tmRE.test(x && x.start) ? x.start : '', end: tmRE.test(x && x.end) ? x.end : '', note: clean(x && x.note, 200) })).filter(x => x.date);
    return { items, other: cleanML(d.other, 1500) }; };
  if (kind === 'contacts') return withMeas(contactsOf());
  if (kind === 'custom') {
    const qs = parseJ(f.extra, {}).qs || [], src = d.a && typeof d.a === 'object' ? d.a : {}, a = {};
    for (const q of qs) {
      const v = src[q.id]; let o = '';
      if (q.type === 'long') o = cleanML(v, 2000);
      else if (q.type === 'date') o = dtRE.test(v) ? v : '';
      else if (q.type === 'yesno') o = v === 'Yes' || v === 'No' ? v : '';
      else if (q.type === 'choice') o = q.opts.includes(v) ? v : '';
      else if (q.type === 'multi') o = (Array.isArray(v) ? v : []).filter(x => q.opts.includes(x)).slice(0, 30);
      else o = clean(v, q.type === 'number' ? 30 : 300);
      if (q.req && (!o || (Array.isArray(o) && !o.length))) bad(`Answer “${q.label}”.`);
      if (o && (!Array.isArray(o) || o.length)) a[q.id] = o;
    }
    const o = { a };
    if (inc.contacts) Object.assign(o, contactsOf());
    if (inc.conflicts) Object.assign(o, conflictsOf());
    return withMeas(o);
  }
  if (kind === 'meas') return cleanMeas(d);
  return withMeas(conflictsOf());
}
async function findForm(env, key) {
  key = String(key || '');
  if (/^[A-Za-z0-9]{6}$/.test(key)) return env.DB.prepare('SELECT * FROM forms WHERE code=?').bind(key.toUpperCase()).first();
  if (isId(key)) return env.DB.prepare('SELECT * FROM forms WHERE id=?').bind(key).first();
  return null;
}
async function publicForm(req, env, key, m) {
  const miss = await guessCheck(env, req, 'form', 40);
  const f = await findForm(env, key); if (!f) { await miss(); bad('No form has that code. Check it with whoever sent it.', 404); }
  const sh = await env.DB.prepare('SELECT data FROM shows WHERE id=?').bind(f.show_id).first(); if (!sh) bad('This form’s show was deleted.', 404);
  const showName = clean(parseJ(sh.data, {}).name, 200);
  if (m === 'GET') return json({ form: formPublic(f, showName) });
  if (m !== 'POST') bad('Not found.', 404);
  if (!f.open) bad('This form is closed. Ask whoever sent it to open it again.', 409);
  await ipLimit(env, req, 'form', 40);
  const text = await req.text(); if (text.length > 20000) bad('That’s too much to send.', 413);
  const b = parseJ(text, null) || bad('Request body must be JSON.');
  const people = parseJ(f.people, []), pid = clean(b.person_id, 40), p = people.find(x => x.id === pid);
  const name = p ? p.name : clean(b.name, 80); if (!name) bad('Choose your name, or type it in.');
  const data = cleanFormData(f.kind, b.data, f);
  const n = await env.DB.prepare('SELECT COUNT(*) n FROM form_responses WHERE form_id=?').bind(f.id).first(); if (n.n >= 400) bad('This form is full. Tell whoever sent it.', 409);
  if (p) await env.DB.prepare('DELETE FROM form_responses WHERE form_id=? AND person_id=?').bind(f.id, pid).run();
  else await env.DB.prepare("DELETE FROM form_responses WHERE form_id=? AND person_id='' AND person_name=?").bind(f.id, name).run();
  await env.DB.prepare('INSERT INTO form_responses (id,form_id,person_id,person_name,data,created) VALUES (?,?,?,?,?,?)').bind(rid(14), f.id, p ? pid : '', name, JSON.stringify(data), Date.now()).run();
  return json({ ok: true });
}
async function formRoutes(req, env, url, seg, m) {
  const u = await need(req, env);
  await env.DB.prepare('DELETE FROM form_responses WHERE created<?').bind(Date.now() - FORM_KEEP_MS).run();
  const mustShow = async (id, app) => { if (!isId(id)) bad('Save the show to your account first.'); const acc = await showAccess(env, id, u); if (!acc.row) bad('Save the show to your account first, then try again.', 404); if (!acc.member) bad('That show belongs to another account.', 403); const r = await env.DB.prepare('SELECT app,data FROM shows WHERE id=?').bind(id).first(); if (app && r.app !== app) bad('That show is from a different lab.'); return r; };
  const cleanPeople = v => (Array.isArray(v) ? v : []).slice(0, 300).map(x => ({ id: clean(x && x.id, 40), name: clean(x && x.name, 80), role: clean(x && x.role, 80) })).filter(x => x.id && x.name);
  const cleanExtra = (kind, v) => { v = v && typeof v === 'object' ? v : {};
    const rehOf = () => (Array.isArray(v.reh) ? v.reh : []).slice(0, 150).map(r => ({ id: clean(r && r.id, 40), date: dtRE.test(r && r.date) ? r.date : '', start: tmRE.test(r && r.start) ? r.start : '', end: tmRE.test(r && r.end) ? r.end : '', kind: clean(r && r.kind, 40) })).filter(r => r.id && r.date);
    // a custom form can also hold the contact, conflict and measurement sections
    const inc = v.inc && typeof v.inc === 'object' ? { contacts: v.inc.contacts ? 1 : 0, conflicts: v.inc.conflicts ? 1 : 0, meas: v.inc.meas ? 1 : 0 } : { contacts: 0, conflicts: 0, meas: 0 };
    if (kind === 'custom') return { key: clean(v.key, 40), title: clean(v.title, 120) || 'Questions', intro: cleanML(v.intro, 600), inc, reh: inc.conflicts ? rehOf() : [],
      qs: (Array.isArray(v.qs) ? v.qs : []).slice(0, 30).map(q => ({ id: clean(q && q.id, 40), label: clean(q && q.label, 200), type: Q_TYPES.includes(q && q.type) ? q.type : 'text', req: q && q.req ? 1 : 0,
        opts: (Array.isArray(q && q.opts) ? q.opts : []).map(o => clean(o, 80)).filter(Boolean).slice(0, 30) })).filter(q => q.id && q.label && (!['choice', 'multi'].includes(q.type) || q.opts.length)) };
    // SM Lab's conflict and contact forms can also ask for costume measurements
    const meas = v.meas ? { meas: 1 } : {};
    if (kind === 'contacts') return meas;
    if (kind !== 'conflicts') return {}; return { ...meas, reh: rehOf() }; };
  const out = async f => { const n = await env.DB.prepare('SELECT COUNT(*) n FROM form_responses WHERE form_id=?').bind(f.id).first(); return { id: f.id, code: f.code, kind: f.kind, key: parseJ(f.extra, {}).key || '', title: f.title, open: !!f.open, people: parseJ(f.people, []).length, responses: n.n, updated: f.updated }; };
  if (seg.length === 1 && m === 'GET') {
    const sid = url.searchParams.get('show') || ''; await mustShow(sid);
    const r = (await env.DB.prepare('SELECT * FROM forms WHERE show_id=?').bind(sid).all()).results;
    return json({ forms: await Promise.all(r.map(out)) });
  }
  if (seg.length === 1 && m === 'POST') {
    const b = await body(req); const kind = FORM_KINDS[b.kind] ? b.kind : bad('Unknown form.');
    const sh = await mustShow(String(b.show_id || ''), FORM_KINDS[kind]);
    const people = JSON.stringify(cleanPeople(b.people)), extra = JSON.stringify(cleanExtra(kind, b.extra)), now = Date.now();
    const ex = parseJ(extra, {}), title = kind === 'custom' ? ex.title : FORM_TITLES[kind];
    if (kind === 'custom' && (!ex.key || (!ex.qs.length && !ex.inc.contacts && !ex.inc.conflicts && !ex.inc.meas))) bad('Add at least one question or section first.');
    const prev = kind === 'custom'
      ? (await env.DB.prepare('SELECT * FROM forms WHERE show_id=? AND kind=?').bind(b.show_id, kind).all()).results.find(r => parseJ(r.extra, {}).key === ex.key)
      : await env.DB.prepare('SELECT * FROM forms WHERE show_id=? AND kind=?').bind(b.show_id, kind).first();
    if (prev) { await env.DB.prepare('UPDATE forms SET people=?,extra=?,title=?,updated=? WHERE id=?').bind(people, extra, title, now, prev.id).run(); return json({ form: await out({ ...prev, people, extra, title, updated: now }) }); }
    if (kind === 'custom' && (await env.DB.prepare("SELECT COUNT(*) n FROM forms WHERE show_id=? AND kind='custom'").bind(b.show_id).first()).n >= 10) bad('A show can have up to 10 custom forms.', 409);
    let code = ''; for (let i = 0; i < 8 && !code; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM forms WHERE code=?').bind(c).first())) code = c; } if (!code) bad('Could not make a code. Try again.', 500);
    const id = rid(24);
    await env.DB.prepare('INSERT INTO forms (id,code,show_id,user_id,app,kind,title,people,extra,open,created,updated) VALUES (?,?,?,?,?,?,?,?,?,1,?,?)').bind(id, code, b.show_id, u.id, FORM_KINDS[kind], kind, title, people, extra, now, now).run();
    return json({ form: await out({ id, code, kind, title, open: 1, people, extra, updated: now }) });
  }
  const f = isId(seg[1]) ? await env.DB.prepare('SELECT * FROM forms WHERE id=?').bind(seg[1]).first() : null; if (!f) bad('Form not found.', 404);
  await mustShow(f.show_id);
  if (seg.length === 2 && m === 'PUT') { const b = await body(req); await env.DB.prepare('UPDATE forms SET open=?,updated=? WHERE id=?').bind(b.open ? 1 : 0, Date.now(), f.id).run(); return json({ ok: true }); }
  if (seg.length === 2 && m === 'DELETE') { await env.DB.prepare('DELETE FROM form_responses WHERE form_id=?').bind(f.id).run(); await env.DB.prepare('DELETE FROM forms WHERE id=?').bind(f.id).run(); return json({ ok: true }); }
  if (seg.length === 3 && seg[2] === 'responses' && m === 'GET') {
    const r = (await env.DB.prepare('SELECT * FROM form_responses WHERE form_id=? ORDER BY created').bind(f.id).all()).results;
    return json({ responses: r.map(x => ({ id: x.id, person_id: x.person_id, name: x.person_name, data: parseJ(x.data, {}), created: x.created })) });
  }
  if (seg.length === 4 && seg[2] === 'responses' && m === 'DELETE') { await env.DB.prepare('DELETE FROM form_responses WHERE id=? AND form_id=?').bind(seg[3], f.id).run(); return json({ ok: true }); }
  bad('Not found.', 404);
}

// ---------- public use: limits, account deletion, export, contact ----------
async function ipLimit(env, req, kind, max) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local', key = kind + ':' + (await sha('ip:' + ip)).slice(0, 32), now = Date.now();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM ip_limits WHERE start<?').bind(now - 2 * 3600000).run();
  const r = await env.DB.prepare('SELECT n,start FROM ip_limits WHERE k=?').bind(key).first();
  if (r && now - r.start < 3600000) {
    if (r.n >= max) bad('Too many requests from this network right now. Try again in an hour.', 429);
    await env.DB.prepare('UPDATE ip_limits SET n=n+1 WHERE k=?').bind(key).run();
  } else await env.DB.prepare('INSERT INTO ip_limits (k,n,start) VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,start=excluded.start').bind(key, now).run();
}
// For codes people type (joining a class, show, production or inventory, opening a form): only wrong guesses count,
// so a whole school behind one network can still join at once.
async function guessCheck(env, req, kind, max) {
  const key = kind + ':' + (await sha('ip:' + (req.headers.get('CF-Connecting-IP') || 'local'))).slice(0, 32);
  const r = await env.DB.prepare('SELECT n,start FROM ip_limits WHERE k=?').bind(key).first();
  if (r && Date.now() - r.start < 3600000 && r.n >= max) bad('Too many wrong codes from this network. Try again in an hour.', 429);
  return async () => { const now = Date.now(); if (r && now - r.start < 3600000) await env.DB.prepare('UPDATE ip_limits SET n=n+1 WHERE k=?').bind(key).run(); else await env.DB.prepare('INSERT INTO ip_limits (k,n,start) VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,start=excluded.start').bind(key, now).run(); };
}
async function deleteUser(env, uid) {
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).run();
  const shows = (await env.DB.prepare('SELECT id FROM shows WHERE user_id=?').bind(uid).all()).results.map(r => r.id);
  for (const id of shows) for (const t of ['show_versions', 'show_links', 'show_members', 'show_shares']) await q(`DELETE FROM ${t} WHERE show_id=?`, id);
  await q('DELETE FROM shows WHERE user_id=?', uid);
  await q('DELETE FROM show_members WHERE user_id=?', uid);
  await q('UPDATE show_shares SET lock_user=NULL WHERE lock_user=?', uid);
  const cls = (await env.DB.prepare('SELECT id FROM classes WHERE teacher_id=?').bind(uid).all()).results.map(r => r.id);
  for (const c of cls) for (const t of ['submissions', 'assignments', 'enrollments']) await q(`DELETE FROM ${t} WHERE class_id=?`, c);
  for (const c of cls) for (const t of ['lti_contexts', 'lti_links']) await q(`DELETE FROM ${t} WHERE class_id=?`, c);
  await q('DELETE FROM classes WHERE teacher_id=?', uid);
  for (const t of ['lti_users', 'lti_codes', 'lti_dl']) await q(`DELETE FROM ${t} WHERE user_id=?`, uid);
  for (const pr of (await env.DB.prepare('SELECT id FROM productions WHERE owner_id=?').bind(uid).all()).results) { for (const t of ['production_shows', 'production_members']) await q(`DELETE FROM ${t} WHERE production_id=?`, pr.id); await q('DELETE FROM productions WHERE id=?', pr.id); }
  await inv().deleteUser(env, uid);
  await lib().deleteUser(env, uid);
  await q('DELETE FROM production_members WHERE user_id=?', uid);
  await q('DELETE FROM production_shows WHERE added_by=?', uid);
  await q('DELETE FROM submissions WHERE user_id=?', uid);
  for (const f of (await env.DB.prepare('SELECT id FROM forms WHERE user_id=?').bind(uid).all()).results) await q('DELETE FROM form_responses WHERE form_id=?', f.id);
  await q('DELETE FROM forms WHERE user_id=?', uid);
  await q('DELETE FROM enrollments WHERE user_id=?', uid);
  await q('DELETE FROM stock WHERE user_id=?', uid);
  await q("UPDATE venues SET submitted_by=NULL, submitted_email='' WHERE submitted_by=?", uid);
  await q('DELETE FROM sessions WHERE user_id=?', uid);
  const u = await env.DB.prepare('SELECT email FROM users WHERE id=?').bind(uid).first();
  if (u) await q('DELETE FROM login_codes WHERE email=?', u.email);
  await q("UPDATE feedback SET user_id='', email='' WHERE user_id=?", uid);
  await q('DELETE FROM users WHERE id=?', uid);
}
async function exportUser(env, u) {
  const shows = (await env.DB.prepare('SELECT data,app FROM shows WHERE user_id=? OR id IN (SELECT show_id FROM show_members WHERE user_id=?)').bind(u.id, u.id).all()).results.map(r => Object.assign(parseJ(r.data, {}), { app: r.app }));
  const teaching = (await env.DB.prepare('SELECT id,name,code,created FROM classes WHERE teacher_id=?').bind(u.id).all()).results;
  const enrolled = (await env.DB.prepare('SELECT c.name,e.joined FROM enrollments e JOIN classes c ON c.id=e.class_id WHERE e.user_id=?').bind(u.id).all()).results;
  const subs = (await env.DB.prepare('SELECT title,submitted,grade,feedback,notes,scores,returned FROM submissions WHERE user_id=?').bind(u.id).all()).results.map(r => r.returned ? r : { title: r.title, submitted: r.submitted });
  const stock = await env.DB.prepare('SELECT data FROM stock WHERE user_id=?').bind(u.id).first();
  const all = async (sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results;
  const turnIns = (await all('SELECT title,submitted,versions,data,grade,feedback,notes,scores,returned FROM submissions WHERE user_id=?', u.id)).map(r => Object.assign({ title: r.title, submitted: r.submitted, versions: r.versions, show: parseJ(r.data, null) }, r.returned ? { grade: r.grade, feedback: r.feedback, notes: parseJ(r.notes, []), scores: parseJ(r.scores, []) } : {}));
  const forms = [];
  for (const f of await all('SELECT id,code,kind,title,people,extra,open,created FROM forms WHERE user_id=?', u.id)) forms.push({ code: f.code, kind: f.kind, title: f.title, open: !!f.open, created: f.created, people: parseJ(f.people, []), settings: parseJ(f.extra, {}), responses: (await all('SELECT person_name,data,created FROM form_responses WHERE form_id=?', f.id)).map(r => ({ name: r.person_name, answers: parseJ(r.data, {}), created: r.created })) });
  const productions = (await all('SELECT p.name,p.code,p.data,p.owner_id,m.role,m.dept FROM production_members m JOIN productions p ON p.id=m.production_id WHERE m.user_id=?', u.id)).map(p => ({ name: p.name, role: p.role, dept: p.dept, started_by_you: p.owner_id === u.id, details: p.owner_id === u.id || p.role === 'td' ? parseJ(p.data, {}) : undefined }));
  const inventories = [];
  for (const o of await all('SELECT o.id,o.name,o.settings,m.role FROM inv_members m JOIN inv_orgs o ON o.id=m.org_id WHERE m.user_id=?', u.id)) {
    const items = (await all('SELECT tag,dept,name,qty,state,data FROM inv_items WHERE org_id=?', o.id)).map(i => Object.assign({ tag: i.tag, dept: i.dept, name: i.name, qty: i.qty, state: i.state }, parseJ(i.data, {})));
    inventories.push(Object.assign({ name: o.name, role: o.role, items }, o.role === 'manager' ? { settings: parseJ(o.settings, {}), rentals: (await all('SELECT num,kind,status,data,created FROM inv_rentals WHERE org_id=?', o.id)).map(r => ({ num: r.num, kind: r.kind, status: r.status, created: r.created, details: parseJ(r.data, {}) })), invoices: (await all('SELECT num,status,data,created FROM inv_invoices WHERE org_id=?', o.id)).map(r => ({ num: r.num, status: r.status, created: r.created, details: parseJ(r.data, {}) })) } : {}));
  }
  const lms = await all('SELECT p.name lms,l.sub FROM lti_users l LEFT JOIN lti_platforms p ON p.id=l.platform_id WHERE l.user_id=?', u.id).catch(() => []);
  const sent_feedback = await all('SELECT created,page,message FROM feedback WHERE user_id=?', u.id);
  const venues = (await all('SELECT name,city,state,status,created FROM venues WHERE submitted_by=?', u.id));
  const script_libraries = await lib().exportUser(env, u.id);
  return { exported: new Date().toISOString(), account: { email: u.email, name: u.name, created: u.created }, shows, classes_teaching: teaching, classes_joined: enrolled, turn_ins: turnIns, props_storage: stock ? parseJ(stock.data, []) : [], forms, productions, script_libraries, inventories, lms_accounts: lms, venues_submitted: venues, feedback: sent_feedback };
}
async function feedback(req, env) {
  await ipLimit(env, req, 'fb', 10);
  const b = await body(req), msg = cleanML(b.message, 4000), email = clean(b.email, 200), page = clean(b.page, 200);
  if (msg.length < 3) bad('Type a message first.');
  if (email && !/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(email)) bad('That email address doesn’t look right. Leave it blank if you don’t want a reply.');
  const u = await who(req, env);
  await env.DB.prepare('DELETE FROM feedback WHERE created<?').bind(Date.now() - 730 * DAY).run();
  await env.DB.prepare('INSERT INTO feedback (id,created,user_id,email,page,message) VALUES (?,?,?,?,?,?)').bind(rid(14), Date.now(), u ? u.id : '', email || (u ? u.email : ''), page, msg).run();
  const to = String(env.ADMIN_EMAILS || '').split(',').map(x => x.trim()).filter(Boolean);
  if (emailEnabled(env) && to.length && env.DEV_SHOW_CODE !== '1') {
    const reply = email || (u ? u.email : '');
    try {
      await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ from: env.EMAIL_FROM, to, subject: 'Theatre Lab feedback' + (page ? ' from ' + page : ''), text: `${msg}\n\n— ${reply || 'no reply address'}${page ? '\nPage: ' + page : ''}` }, reply ? { reply_to: reply } : {})) });
    } catch (e) { }
  }
  return json({ ok: true });
}

async function emailVerify(req, env) {
  const b = await body(req);
  const email = String(b.email || '').trim().toLowerCase(), code = String(b.code || '').replace(/\D/g, ''), tok = typeof b.token === 'string' ? b.token.slice(0, 64) : '';
  const row = await env.DB.prepare('SELECT * FROM login_codes WHERE email=?').bind(email).first();
  if (!row || row.expires < Date.now()) bad(tok ? 'That sign-in link has expired. Ask for a new code.' : 'That code has expired. Ask for a new one.');
  if (row.attempts >= 5) bad('Too many wrong tries. Ask for a new code.', 429);
  const ok = tok ? (row.link_hash && (await sha(email + ':link:' + tok)) === row.link_hash) : (await sha(email + ':' + code)) === row.code_hash;
  if (!ok) {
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
    name: clean(p && p.name, 60), kind: clean(p && p.kind, 20), notes: clean(p && p.notes, 300), trim: clean(p && p.trim, 20),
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
  if (admin) s.submitted_email = v.submitted_email || '';
  return s;
}

// ---------- helpers ----------
async function body(req) { try { return await req.json(); } catch { bad('Request body must be JSON.'); } }
const cleanML = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
function rid(n) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return Array.from(b, x => a[x % a.length]).join(''); }
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join(''); }
function b64bytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); return Uint8Array.from(bin, c => c.charCodeAt(0)); }
const b64text = s => new TextDecoder().decode(b64bytes(s));

// ---------- classes, assignments, turn-in and review ----------
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), x => CODE_ABC[x % CODE_ABC.length]).join('');
const MAX_SUB_BYTES = 1_900_000;
const appOf = a => ['sound', 'props', 'sm', 'costume', 'scenic', 'oap', 'fly'].includes(a) ? a : 'light';
const APPN = { light: 'Theatre Lighting Design & Paperwork Lab', sound: 'Sound Lab', props: 'Props Lab', sm: 'Stage Management Lab', costume: 'Costume Lab', scenic: 'Scenic Lab', oap: 'OAP Lab', fly: 'Fly Lab' };
const isId = v => typeof v === 'string' && /^[A-Za-z0-9_-]{4,40}$/.test(v);
const parseJ = (t, d) => { try { return JSON.parse(t); } catch { return d; } };
async function freshCode(env) { for (let i = 0; i < 8; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM classes WHERE code=?').bind(c).first())) return c; } bad('Could not make a class code. Try again.', 500); }
function cleanRubric(v) {
  return Array.isArray(v) ? v.slice(0, 30).map(c => ({ t: clean(c && c.t, 120), d: cleanML(c && c.d, 600), p: Math.max(0, Math.min(1000, Math.round((Number(c && c.p) || 0) * 10) / 10)) })).filter(c => c.t) : [];
}
function subSummary(r, teacher) {
  const o = { group: !!r.group_key, id: r.id, assignment_id: r.assignment_id, user_id: r.user_id, title: r.title, submitted: r.submitted, versions: r.versions, meta: parseJ(r.meta, {}), returned: !!r.returned, reviewed: r.reviewed };
  if (teacher || r.returned) { o.grade = r.grade; o.feedback = r.feedback; o.notes = parseJ(r.notes, []); o.scores = parseJ(r.scores, []); }
  return o;
}
async function classRoutes(req, env, url, seg, m) {
  const u = await need(req, env);
  const getClass = async id => { if (!isId(id)) bad('Bad class id.'); const c = await env.DB.prepare('SELECT * FROM classes WHERE id=?').bind(id).first(); if (!c) bad('Class not found.', 404); return c; };
  const enrolled = async (cid, uid) => !!(await env.DB.prepare('SELECT 1 FROM enrollments WHERE class_id=? AND user_id=?').bind(cid, uid).first());

  if (seg[0] === 'submissions') {
    const id = seg[1]; if (!isId(id)) bad('Bad submission id.');
    const sub = await env.DB.prepare('SELECT * FROM submissions WHERE id=?').bind(id).first(); if (!sub) bad('Turn-in not found.', 404);
    const cls = await getClass(sub.class_id), teacher = cls.teacher_id === u.id, owner = sub.user_id === u.id;
    if (!teacher && !owner) bad('Turn-in not found.', 404);
    if (seg.length === 2 && m === 'GET') {
      const who = await env.DB.prepare('SELECT name,email FROM users WHERE id=?').bind(sub.user_id).first();
      const shw = parseJ(sub.data, null);
      return json({ submission: { ...subSummary(sub, teacher), student: who ? (who.name || who.email) : '', email: teacher && who ? who.email : undefined, class_name: cls.name, class_id: cls.id, app: appOf(shw && shw.app) }, show: shw });
    }
    if (seg[2] === 'versions' && m === 'GET') {
      if (!teacher) bad('Only the teacher can see a student’s work history.', 403);
      if (!sub.show_id || !isId(sub.show_id)) return json({ versions: [] });
      const until = sub.submitted + 60000;
      if (seg.length === 3) return json({ versions: await verList(env, sub.show_id, until) });
      const vid = seg[3]; if (!isId(vid)) bad('Bad version id.');
      const v = await env.DB.prepare('SELECT * FROM show_versions WHERE id=? AND show_id=? AND saved<=?').bind(vid, sub.show_id, until).first(); if (!v) bad('That version is gone.', 404);
      return json({ version: verRow(v), show: JSON.parse(v.data) });
    }
    if (seg.length === 3 && seg[2] === 'review' && m === 'PUT') {
      if (!teacher) bad('Only the teacher can review this.', 403);
      const b = await body(req);
      const notes = b.notes === undefined ? parseJ(sub.notes, []) : Array.isArray(b.notes) ? b.notes.slice(0, 200).map(n => ({ row: clean(n && n.row, 40), label: clean(n && n.label, 80), text: cleanML(n && n.text, 1000) })).filter(n => n.text) : [];
      const returned = b.returned === undefined ? sub.returned : (b.returned ? 1 : 0);
      const scores = b.scores === undefined ? parseJ(sub.scores, []) : Array.isArray(b.scores) ? b.scores.slice(0, 30).map(x => ({ c: clean(x && x.c, 120), pts: x && x.pts !== '' && x.pts != null && isFinite(+x.pts) ? Math.max(0, Math.min(1000, +x.pts)) : null, comment: cleanML(x && x.comment, 1000) })) : [];
      const args = [b.grade === undefined ? (sub.grade || '') : clean(b.grade, 40), b.feedback === undefined ? (sub.feedback || '') : cleanML(b.feedback, 8000), JSON.stringify(notes), JSON.stringify(scores), returned, Date.now()];
      if (sub.group_key) { const r2 = await env.DB.prepare('UPDATE submissions SET grade=?,feedback=?,notes=?,scores=?,returned=?,reviewed=? WHERE class_id=? AND assignment_id=? AND group_key=?').bind(...args, sub.class_id, sub.assignment_id, sub.group_key).run(); return json({ ok: true, returned: !!returned, group: r2.meta.changes }); }
      await env.DB.prepare('UPDATE submissions SET grade=?,feedback=?,notes=?,scores=?,returned=?,reviewed=? WHERE id=?').bind(...args, id).run();
      return json({ ok: true, returned: !!returned });
    }
    bad('Not found.', 404);
  }

  // /classes
  if (seg.length === 1 && m === 'GET') {
    const t = await env.DB.prepare(`SELECT c.*, (SELECT COUNT(*) FROM enrollments e WHERE e.class_id=c.id) students,
      (SELECT COUNT(*) FROM submissions s WHERE s.class_id=c.id AND s.returned=0 AND s.submitted>s.reviewed) to_review
      FROM classes c WHERE c.teacher_id=? ORDER BY c.archived, c.created DESC`).bind(u.id).all();
    const e = await env.DB.prepare(`SELECT c.id,c.name,c.archived,u.name teacher_name,u.email teacher_email,en.joined FROM enrollments en JOIN classes c ON c.id=en.class_id JOIN users u ON u.id=c.teacher_id WHERE en.user_id=? ORDER BY en.joined DESC`).bind(u.id).all();
    return json({ teaching: t.results.map(c => ({ id: c.id, name: c.name, code: c.code, archived: !!c.archived, students: c.students, to_review: c.to_review, created: c.created })),
      enrolled: e.results.map(c => ({ id: c.id, name: c.name, archived: !!c.archived, teacher: c.teacher_name || c.teacher_email, joined: c.joined })) });
  }
  if (seg.length === 1 && m === 'POST') {
    const b = await body(req); const name = clean(b.name, 100); if (!name) bad('Give the class a name.');
    const n = await env.DB.prepare('SELECT COUNT(*) n FROM classes WHERE teacher_id=?').bind(u.id).first(); if (n.n >= 50) bad('You can have up to 50 classes. Delete an old one first.', 409);
    const id = rid(12), code = await freshCode(env);
    await env.DB.prepare('INSERT INTO classes (id,code,name,teacher_id,created) VALUES (?,?,?,?,?)').bind(id, code, name, u.id, Date.now()).run();
    return json({ ok: true, id, code });
  }
  if (seg.length === 2 && seg[1] === 'join' && m === 'POST') {
    const b = await body(req); const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) bad('Class codes are 6 letters and numbers.');
    const miss = await guessCheck(env, req, 'join', 30);
    const c = await env.DB.prepare('SELECT * FROM classes WHERE code=?').bind(code).first();
    if (!c || c.archived) { await miss(); bad('No open class has that code. Check it with your teacher.', 404); }
    if (c.teacher_id === u.id) bad('That’s your own class. Students use this code to join it.');
    const k = await env.DB.prepare('SELECT COUNT(*) n FROM enrollments WHERE class_id=?').bind(c.id).first(); if (k.n >= 400) bad('This class is full.', 409);
    await env.DB.prepare('INSERT OR IGNORE INTO enrollments (class_id,user_id,joined) VALUES (?,?,?)').bind(c.id, u.id, Date.now()).run();
    return json({ ok: true, id: c.id, name: c.name });
  }
  const cls = await getClass(seg[1]), teacher = cls.teacher_id === u.id;
  if (!teacher && !(await enrolled(cls.id, u.id))) bad('Class not found.', 404);

  if (seg.length === 2 && m === 'GET') {
    const as = (await env.DB.prepare('SELECT id,title,due,instructions,rubric,created,app,gc_work FROM assignments WHERE class_id=? ORDER BY created').bind(cls.id).all()).results.map(a => ({ ...a, rubric: parseJ(a.rubric, []) }));
    const tch = await env.DB.prepare('SELECT name,email FROM users WHERE id=?').bind(cls.teacher_id).first();
    const base = { id: cls.id, name: cls.name, archived: !!cls.archived, teacher: tch ? (tch.name || tch.email) : '', assignments: as };
    if (teacher) {
      const st = (await env.DB.prepare('SELECT u.id,u.name,u.email,e.joined FROM enrollments e JOIN users u ON u.id=e.user_id WHERE e.class_id=? ORDER BY u.name COLLATE NOCASE, u.email').bind(cls.id).all()).results;
      const subs = (await env.DB.prepare('SELECT id,assignment_id,user_id,title,meta,submitted,versions,grade,feedback,notes,scores,returned,reviewed,group_key FROM submissions WHERE class_id=?').bind(cls.id).all()).results;
      return json({ class: { ...base, code: cls.code, gc_course: cls.gc_course || '', teacher_view: true, students: st, submissions: subs.map(r => subSummary(r, true)) } });
    }
    const subs = (await env.DB.prepare('SELECT id,assignment_id,user_id,title,meta,submitted,versions,grade,feedback,notes,scores,returned,reviewed,group_key FROM submissions WHERE class_id=? AND user_id=?').bind(cls.id, u.id).all()).results;
    return json({ class: { ...base, teacher_view: false, submissions: subs.map(r => subSummary(r, false)) } });
  }
  if (seg.length === 2 && m === 'PUT') {
    if (!teacher) bad('Only the teacher can change the class.', 403);
    const b = await body(req); const name = b.name !== undefined ? clean(b.name, 100) : cls.name; if (!name) bad('Give the class a name.');
    await env.DB.prepare('UPDATE classes SET name=?,archived=?,gc_course=? WHERE id=?').bind(name, b.archived === undefined ? cls.archived : (b.archived ? 1 : 0), b.gc_course === undefined ? (cls.gc_course || '') : clean(b.gc_course, 160), cls.id).run();
    return json({ ok: true });
  }
  if (seg.length === 2 && m === 'DELETE') {
    if (!teacher) bad('Only the teacher can delete the class.', 403);
    await env.DB.prepare('DELETE FROM submissions WHERE class_id=?').bind(cls.id).run();
    await env.DB.prepare('DELETE FROM assignments WHERE class_id=?').bind(cls.id).run();
    await env.DB.prepare('DELETE FROM enrollments WHERE class_id=?').bind(cls.id).run();
    for (const t of ['lti_contexts', 'lti_links']) await env.DB.prepare(`DELETE FROM ${t} WHERE class_id=?`).bind(cls.id).run();
    await env.DB.prepare('DELETE FROM classes WHERE id=?').bind(cls.id).run();
    return json({ ok: true });
  }
  if (seg.length === 3 && seg[2] === 'code' && m === 'POST') {
    if (!teacher) bad('Only the teacher can change the code.', 403);
    const code = await freshCode(env); await env.DB.prepare('UPDATE classes SET code=? WHERE id=?').bind(code, cls.id).run(); return json({ ok: true, code });
  }
  if (seg.length === 4 && seg[2] === 'students' && m === 'DELETE') {
    const sid = seg[3]; if (!isId(sid)) bad('Bad student id.');
    if (!teacher && sid !== u.id) bad('Only the teacher can remove students.', 403);
    await env.DB.prepare('DELETE FROM enrollments WHERE class_id=? AND user_id=?').bind(cls.id, sid).run();
    return json({ ok: true });
  }
  if (seg[2] === 'assignments') {
    if (!teacher) bad('Only the teacher can change assignments.', 403);
    if (seg.length === 3 && m === 'POST') {
      const b = await body(req); const title = clean(b.title, 120); if (!title) bad('Give the assignment a title.');
      const n = await env.DB.prepare('SELECT COUNT(*) n FROM assignments WHERE class_id=?').bind(cls.id).first(); if (n.n >= 100) bad('A class can have up to 100 assignments.', 409);
      const id = rid(12); await env.DB.prepare('INSERT INTO assignments (id,class_id,title,due,instructions,rubric,created,app) VALUES (?,?,?,?,?,?,?,?)').bind(id, cls.id, title, clean(b.due, 20), cleanML(b.instructions, 4000), JSON.stringify(cleanRubric(b.rubric)), Date.now(), appOf(b.app)).run();
      return json({ ok: true, id });
    }
    const aid = seg[3]; if (!isId(aid)) bad('Bad assignment id.');
    const a = await env.DB.prepare('SELECT * FROM assignments WHERE id=? AND class_id=?').bind(aid, cls.id).first(); if (!a) bad('Assignment not found.', 404);
    if (m === 'PUT') { const b = await body(req); const title = b.title !== undefined ? clean(b.title, 120) : a.title; if (!title) bad('Give the assignment a title.');
      await env.DB.prepare('UPDATE assignments SET title=?,due=?,instructions=?,rubric=?,gc_work=? WHERE id=?').bind(title, b.due !== undefined ? clean(b.due, 20) : a.due, b.instructions !== undefined ? cleanML(b.instructions, 4000) : a.instructions, b.rubric !== undefined ? JSON.stringify(cleanRubric(b.rubric)) : a.rubric, b.gc_work !== undefined ? clean(b.gc_work, 120) : (a.gc_work || ''), aid).run(); return json({ ok: true }); }
    if (m === 'DELETE') { await env.DB.prepare('DELETE FROM submissions WHERE class_id=? AND assignment_id=?').bind(cls.id, aid).run(); await env.DB.prepare('DELETE FROM assignments WHERE id=?').bind(aid).run(); return json({ ok: true }); }
  }
  if (seg.length === 3 && seg[2] === 'submissions' && m === 'POST') {
    if (teacher) bad('Teachers review work; students turn it in.');
    if (cls.archived) bad('This class is closed, so it isn’t taking work.', 409);
    const text = await req.text(); if (text.length > MAX_SUB_BYTES) bad('This show is too large to turn in (over 1.9 MB). Try a smaller ground plan image.', 413);
    const b = parseJ(text, null); if (!b || !b.show || !Array.isArray(b.show.rows)) bad('Turn-in is missing its show.');
    const aid = b.assignment_id ? String(b.assignment_id) : '';
    if (aid && !(await env.DB.prepare('SELECT 1 FROM assignments WHERE id=? AND class_id=?').bind(aid, cls.id).first())) bad('That assignment no longer exists.', 404);
    const meta = b.meta && typeof b.meta === 'object' ? { errors: +b.meta.errors || 0, warnings: +b.meta.warnings || 0, instruments: +b.meta.instruments || 0 } : {};
    const now = Date.now(), title = clean(b.show.name, 200), data = JSON.stringify(b.show), showId = clean(b.show.id, 40);
    // Group turn-in: a shared show goes in for every collaborator enrolled in this class.
    let groupIds = [];
    if (isId(showId) && (await env.DB.prepare('SELECT 1 FROM show_shares WHERE show_id=?').bind(showId).first()) && (await showAccess(env, showId, u)).member) {
      groupIds = (await env.DB.prepare('SELECT m.user_id FROM show_members m JOIN enrollments e ON e.user_id=m.user_id AND e.class_id=? WHERE m.show_id=?').bind(cls.id, showId).all()).results.map(x => x.user_id);
    }
    if (groupIds.length > 1) {
      const names = (await env.DB.prepare(`SELECT id,name,email FROM users WHERE id IN (${groupIds.map(() => '?').join(',')})`).bind(...groupIds).all()).results;
      const gmeta = JSON.stringify(Object.assign({}, meta, { by: nmOf(u), group: names.map(nmOf) }));
      let myId = '', vers = 1;
      for (const uid of groupIds) {
        const p = await env.DB.prepare('SELECT id,versions FROM submissions WHERE class_id=? AND assignment_id=? AND user_id=?').bind(cls.id, aid, uid).first();
        if (p) { await env.DB.prepare('UPDATE submissions SET show_id=?,title=?,data=?,meta=?,submitted=?,versions=versions+1,returned=0,group_key=? WHERE id=?').bind(showId, title, data, gmeta, now, showId, p.id).run(); if (uid === u.id) { myId = p.id; vers = p.versions + 1; } }
        else { const nid = rid(14); await env.DB.prepare('INSERT INTO submissions (id,class_id,assignment_id,user_id,show_id,title,data,meta,submitted,group_key) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(nid, cls.id, aid, uid, showId, title, data, gmeta, now, showId).run(); if (uid === u.id) myId = nid; }
      }
      return json({ ok: true, id: myId, versions: vers, group: names.map(nmOf) });
    }
    const prev = await env.DB.prepare('SELECT id,versions FROM submissions WHERE class_id=? AND assignment_id=? AND user_id=?').bind(cls.id, aid, u.id).first();
    if (prev) { await env.DB.prepare('UPDATE submissions SET show_id=?,title=?,data=?,meta=?,submitted=?,versions=versions+1,returned=0 WHERE id=?').bind(showId, title, data, JSON.stringify(meta), now, prev.id).run(); return json({ ok: true, id: prev.id, versions: prev.versions + 1 }); }
    const id = rid(14);
    await env.DB.prepare('INSERT INTO submissions (id,class_id,assignment_id,user_id,show_id,title,data,meta,submitted) VALUES (?,?,?,?,?,?,?,?,?)').bind(id, cls.id, aid, u.id, showId, title, data, JSON.stringify(meta), now).run();
    return json({ ok: true, id, versions: 1 });
  }
  bad('Not found.', 404);
}

// ---------- version history ----------
const AUTO_MS = 600000, MAX_AUTO = 40, MAX_NAMED = 30;
function verData(s) {
  const o = JSON.parse(JSON.stringify(s)); delete o._rev; delete o._share; delete o.owner;
  if (o.plan && o.plan.img) o.plan.img = '@img';
  if (o.focus && typeof o.focus === 'object') for (const k in o.focus) if (o.focus[k] && o.focus[k].photo) o.focus[k].photo = '@photo';
  return o;
}
function verSummary(s) {
  const rows = Array.isArray(s.rows) ? s.rows : [];
  return { n: rows.length, ch: new Set(rows.map(r => r && r.ch).filter(Boolean)).size, cues: Array.isArray(s.cues) ? s.cues.length : 0, pos: Array.isArray(s.hang) ? s.hang.length : 0, name: clean(s.name, 200) };
}
async function snapshot(env, showId, s, uid, rev, label, auto) {
  await env.DB.prepare('INSERT INTO show_versions (id,show_id,rev,user_id,saved,label,auto,summary,data) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(rid(14), showId, rev || 0, uid || '', Date.now(), clean(label, 120), auto ? 1 : 0, JSON.stringify(verSummary(s)), JSON.stringify(verData(s))).run();
  if (auto) await env.DB.prepare('DELETE FROM show_versions WHERE show_id=? AND auto=1 AND id NOT IN (SELECT id FROM show_versions WHERE show_id=? AND auto=1 ORDER BY saved DESC LIMIT ?)').bind(showId, showId, MAX_AUTO).run();
}
async function autoSnap(env, showId, s, uid, rev) {
  try {
    const last = await env.DB.prepare('SELECT MAX(saved) t FROM show_versions WHERE show_id=?').bind(showId).first();
    if (!last || !last.t || Date.now() - last.t > AUTO_MS) await snapshot(env, showId, s, uid, rev, '', true);
  } catch (e) { /* history is best effort; never block a save */ }
}
const verRow = x => ({ id: x.id, saved: x.saved, label: x.label, auto: !!x.auto, rev: x.rev, by: x.name || (x.email ? String(x.email).split('@')[0] : ''), summary: parseJ(x.summary, {}) });
async function verList(env, showId, until) {
  const r = await env.DB.prepare(`SELECT v.id,v.saved,v.label,v.auto,v.summary,v.rev,u.name,u.email FROM show_versions v LEFT JOIN users u ON u.id=v.user_id WHERE v.show_id=?${until ? ' AND v.saved<=?' : ''} ORDER BY v.saved DESC LIMIT 120`).bind(...(until ? [showId, until] : [showId])).all();
  return r.results.map(verRow);
}

// ---------- shows, sharing and collaboration ----------
const LOCK_MS = 120000, PRESENT_MS = 15000;
const nmOf = x => x ? (x.name || String(x.email || '').split('@')[0]) : '';
async function showAccess(env, id, u) {
  const row = await env.DB.prepare('SELECT id,user_id,rev FROM shows WHERE id=?').bind(id).first();
  if (!row) return { row: null, owner: false, member: false };
  const owner = row.user_id === u.id;
  const mem = owner ? true : !!(await env.DB.prepare('SELECT 1 FROM show_members WHERE show_id=? AND user_id=?').bind(id, u.id).first());
  return { row, owner, member: mem };
}
async function shareInfo(env, id, u) {
  const sh = await env.DB.prepare('SELECT * FROM show_shares WHERE show_id=?').bind(id).first(); if (!sh) return null;
  const own = await env.DB.prepare('SELECT u.id,u.name,u.email FROM shows s JOIN users u ON u.id=s.user_id WHERE s.id=?').bind(id).first();
  const mem = (await env.DB.prepare('SELECT m.user_id,m.seen,u.name,u.email FROM show_members m JOIN users u ON u.id=m.user_id WHERE m.show_id=? ORDER BY m.joined').bind(id).all()).results;
  const now = Date.now(), owner = own && own.id === u.id, fresh = sh.lock_user && now - sh.lock_at < LOCK_MS;
  const who = uid => uid === (own && own.id) ? nmOf(own) : nmOf(mem.find(x => x.user_id === uid));
  return {
    mode: sh.mode, code: owner ? sh.code : undefined, role: owner ? 'owner' : 'editor', owner: nmOf(own),
    members: mem.map(x => ({ id: x.user_id, name: nmOf(x), email: owner ? x.email : undefined, owner: own && x.user_id === own.id, me: x.user_id === u.id, active: x.user_id !== u.id && now - x.seen < PRESENT_MS })),
    lock: fresh ? { user: sh.lock_user, name: who(sh.lock_user), mine: sh.lock_user === u.id } : null,
  };
}
async function showRoutes(req, env, url, seg, m) {
  const u = await need(req, env);
  if (seg.length === 1 && m === 'GET') {
    const app = appOf(url.searchParams.get('app'));
    const r = await env.DB.prepare(`SELECT s.data,s.rev,s.user_id,sh.mode FROM shows s LEFT JOIN show_shares sh ON sh.show_id=s.id
      WHERE (s.user_id=? OR s.id IN (SELECT show_id FROM show_members WHERE user_id=?)) AND s.app=? ORDER BY s.updated DESC`).bind(u.id, u.id, app).all();
    return json({ shows: r.results.map(x => Object.assign(JSON.parse(x.data), { _rev: x.rev, _share: x.mode ? { mode: x.mode, role: x.user_id === u.id ? 'owner' : 'editor' } : null })) });
  }
  if (seg.length === 2 && seg[1] === 'join' && m === 'POST') {
    const b = await body(req); const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) bad('Share codes are 6 letters and numbers.');
    const miss = await guessCheck(env, req, 'join', 30);
    const sh = await env.DB.prepare('SELECT show_id FROM show_shares WHERE code=?').bind(code).first();
    if (!sh) { await miss(); bad('No shared show has that code. Check it with your partner.', 404); }
    const n = await env.DB.prepare('SELECT COUNT(*) n FROM show_members WHERE show_id=?').bind(sh.show_id).first(); if (n.n >= 12) bad('This show already has the most collaborators allowed (12).', 409);
    await env.DB.prepare('INSERT OR IGNORE INTO show_members (show_id,user_id,joined,seen) VALUES (?,?,?,?)').bind(sh.show_id, u.id, Date.now(), Date.now()).run();
    const r = await env.DB.prepare('SELECT data,rev,app FROM shows WHERE id=?').bind(sh.show_id).first();
    return json({ id: sh.show_id, app: r.app, show: JSON.parse(r.data), rev: r.rev, share: await shareInfo(env, sh.show_id, u) });
  }
  const id = seg[1]; if (!isId(id)) bad('Bad show id.');
  const acc = await showAccess(env, id, u);
  if (acc.row && !acc.member) bad('That show belongs to another account.', 403);
  const sub = seg[2] || '';

  if (!sub && m === 'GET') {
    if (!acc.row) bad('Show not found.', 404);
    const r = await env.DB.prepare('SELECT data,rev FROM shows WHERE id=?').bind(id).first();
    return json({ show: JSON.parse(r.data), rev: r.rev, share: await shareInfo(env, id, u) });
  }
  if (sub === 'sync' && m === 'GET') {
    if (!acc.row) bad('Show not found.', 404);
    const now = Date.now();
    await env.DB.prepare('UPDATE show_members SET seen=? WHERE show_id=? AND user_id=?').bind(now, id, u.id).run();
    if (url.searchParams.get('hold') === '1') await env.DB.prepare('UPDATE show_shares SET lock_at=? WHERE show_id=? AND lock_user=?').bind(now, id, u.id).run();
    const since = Number(url.searchParams.get('rev'));
    const out = { rev: acc.row.rev, share: await shareInfo(env, id, u) };
    if (since !== acc.row.rev) { const r = await env.DB.prepare('SELECT data,rev FROM shows WHERE id=?').bind(id).first(); out.show = JSON.parse(r.data); out.rev = r.rev; }
    return json(out);
  }
  if (!sub && m === 'PUT') {
    const text = await req.text(); if (text.length > MAX_SHOW_BYTES) bad('This show is too large to save (over 1.9 MB). Try a smaller ground plan image.', 413);
    let b; try { b = JSON.parse(text); } catch { bad('Show data is not valid JSON.'); }
    const s = b && b.show; if (!s || typeof s !== 'object' || !Array.isArray(s.rows)) bad('Show data is missing its instruments.');
    delete s._rev; delete s._share; delete s.owner;
    s.id = id; const updated = Number(s.updated) || Date.now(); s.updated = updated;
    if (!acc.row) {
      const c = await env.DB.prepare('SELECT COUNT(*) n FROM shows WHERE user_id=?').bind(u.id).first();
      if (c.n >= MAX_SHOWS) bad(`An account can keep up to ${MAX_SHOWS} shows. Delete some old ones first.`, 409);
      await env.DB.prepare('INSERT INTO shows (id,user_id,name,data,updated,rev,app) VALUES (?,?,?,?,?,1,?)').bind(id, u.id, clean(s.name, 200), JSON.stringify(s), updated, appOf(s.app)).run();
      await autoSnap(env, id, s, u.id, 1);
      return json({ ok: true, updated, rev: 1 });
    }
    const sh = await env.DB.prepare('SELECT mode,lock_user,lock_at FROM show_shares WHERE show_id=?').bind(id).first();
    if (sh && sh.mode === 'turns' && !(sh.lock_user === u.id && Date.now() - sh.lock_at < LOCK_MS)) {
      const r = await env.DB.prepare('SELECT data,rev FROM shows WHERE id=?').bind(id).first();
      return json({ error: 'It’s someone else’s turn to edit this show.', rev: r.rev, show: JSON.parse(r.data), share: await shareInfo(env, id, u) }, 423);
    }
    if (b.base_rev != null && Number(b.base_rev) !== acc.row.rev) {
      const r = await env.DB.prepare('SELECT data,rev FROM shows WHERE id=?').bind(id).first();
      return json({ error: 'Someone else changed this show. Merging…', rev: r.rev, show: JSON.parse(r.data) }, 409);
    }
    const res = await env.DB.prepare('UPDATE shows SET name=?,data=?,updated=?,rev=rev+1 WHERE id=? AND rev=?').bind(clean(s.name, 200), JSON.stringify(s), updated, id, acc.row.rev).run();
    if (!res.meta.changes) { const r = await env.DB.prepare('SELECT data,rev FROM shows WHERE id=?').bind(id).first(); return json({ error: 'Someone else changed this show. Merging…', rev: r.rev, show: JSON.parse(r.data) }, 409); }
    if (sh && sh.mode === 'turns') await env.DB.prepare('UPDATE show_shares SET lock_at=? WHERE show_id=? AND lock_user=?').bind(Date.now(), id, u.id).run();
    await autoSnap(env, id, s, u.id, acc.row.rev + 1);
    return json({ ok: true, updated, rev: acc.row.rev + 1 });
  }
  if (!sub && m === 'DELETE') {
    if (!acc.row) return json({ ok: true });
    if (acc.owner) {
      await env.DB.prepare('DELETE FROM show_members WHERE show_id=?').bind(id).run();
      await env.DB.prepare('DELETE FROM show_shares WHERE show_id=?').bind(id).run();
      await env.DB.prepare('DELETE FROM show_versions WHERE show_id=?').bind(id).run();
      await env.DB.prepare('DELETE FROM show_links WHERE show_id=?').bind(id).run();
      await env.DB.prepare('DELETE FROM shows WHERE id=?').bind(id).run();
      return json({ ok: true, deleted: true });
    }
    await env.DB.prepare('DELETE FROM show_members WHERE show_id=? AND user_id=?').bind(id, u.id).run();
    return json({ ok: true, left: true });
  }
  if (!acc.row) bad('Save the show first, then share it.', 404);
  if (sub === 'link') {
    const cur = await env.DB.prepare('SELECT token,user_id,created,views,last_view FROM show_links WHERE show_id=?').bind(id).first();
    const out = x => x ? { token: x.token, created: x.created, views: x.views, last_view: x.last_view } : null;
    if (m === 'GET') return json({ link: out(cur) });
    if (m === 'POST') {
      if (cur) return json({ link: out(cur) });
      const tok = rid(24), now = Date.now();
      await env.DB.prepare('INSERT INTO show_links (token,show_id,user_id,created) VALUES (?,?,?,?)').bind(tok, id, u.id, now).run();
      return json({ link: { token: tok, created: now, views: 0, last_view: 0 } });
    }
    if (m === 'DELETE') {
      if (cur && !acc.owner && cur.user_id !== u.id) bad('Only the person who made this link, or who started the show, can turn it off.', 403);
      await env.DB.prepare('DELETE FROM show_links WHERE show_id=?').bind(id).run();
      return json({ link: null });
    }
  }
  if (sub === 'versions') {
    const vid = seg[3];
    if (!vid && m === 'GET') return json({ versions: await verList(env, id) });
    if (!vid && m === 'POST') {
      const b = await body(req), label = clean(b.label, 120) || 'Saved version';
      const n = await env.DB.prepare('SELECT COUNT(*) n FROM show_versions WHERE show_id=? AND auto=0').bind(id).first();
      if (n.n >= MAX_NAMED) bad(`A show can keep up to ${MAX_NAMED} named versions. Delete an old one first.`, 409);
      const r = await env.DB.prepare('SELECT data,rev FROM shows WHERE id=?').bind(id).first();
      await snapshot(env, id, JSON.parse(r.data), u.id, r.rev, label, false);
      return json({ ok: true, versions: await verList(env, id) });
    }
    if (!isId(vid)) bad('Bad version id.');
    const v = await env.DB.prepare('SELECT * FROM show_versions WHERE id=? AND show_id=?').bind(vid, id).first(); if (!v) bad('That version is gone.', 404);
    if (m === 'GET') return json({ version: verRow(v), show: JSON.parse(v.data) });
    if (m === 'DELETE') {
      if (v.auto) bad('Automatic versions clear themselves out over time.');
      if (!acc.owner && v.user_id !== u.id) bad('Only the person who saved this version, or who started the show, can delete it.', 403);
      await env.DB.prepare('DELETE FROM show_versions WHERE id=?').bind(vid).run();
      return json({ ok: true, versions: await verList(env, id) });
    }
  }
  if (sub === 'share' && m === 'POST') {
    if (!acc.owner) bad('Only the person who started the show can share it.', 403);
    const b = await body(req); const mode = b.mode === 'turns' ? 'turns' : 'live';
    const ex = await env.DB.prepare('SELECT code FROM show_shares WHERE show_id=?').bind(id).first();
    if (ex) await env.DB.prepare('UPDATE show_shares SET mode=?,lock_user=NULL,lock_at=0 WHERE show_id=?').bind(mode, id).run();
    else {
      let code = ''; for (let i = 0; i < 8 && !code; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM show_shares WHERE code=? UNION SELECT 1 FROM classes WHERE code=?').bind(c, c).first())) code = c; }
      if (!code) bad('Could not make a share code. Try again.', 500);
      await env.DB.prepare('INSERT INTO show_shares (show_id,code,mode,created) VALUES (?,?,?,?)').bind(id, code, mode, Date.now()).run();
      await env.DB.prepare('INSERT OR IGNORE INTO show_members (show_id,user_id,joined,seen) VALUES (?,?,?,?)').bind(id, u.id, Date.now(), Date.now()).run();
    }
    return json({ ok: true, share: await shareInfo(env, id, u) });
  }
  if (sub === 'share' && m === 'DELETE') {
    if (!acc.owner) bad('Only the person who started the show can stop sharing.', 403);
    await env.DB.prepare('DELETE FROM show_members WHERE show_id=?').bind(id).run();
    await env.DB.prepare('DELETE FROM show_shares WHERE show_id=?').bind(id).run();
    return json({ ok: true });
  }
  if (sub === 'members' && seg[3] && m === 'DELETE') {
    const uid = seg[3]; if (!isId(uid)) bad('Bad member id.');
    if (!acc.owner && uid !== u.id) bad('Only the person who started the show can remove people.', 403);
    if (uid === acc.row.user_id) bad('The person who started the show can’t be removed. Stop sharing instead.');
    await env.DB.prepare('DELETE FROM show_members WHERE show_id=? AND user_id=?').bind(id, uid).run();
    await env.DB.prepare('UPDATE show_shares SET lock_user=NULL WHERE show_id=? AND lock_user=?').bind(id, uid).run();
    return json({ ok: true });
  }
  if (sub === 'lock' && m === 'POST') {
    const b = await body(req), now = Date.now();
    const sh = await env.DB.prepare('SELECT lock_user,lock_at FROM show_shares WHERE show_id=?').bind(id).first(); if (!sh) bad('This show isn’t shared.');
    if (b.take) {
      const free = !sh.lock_user || sh.lock_user === u.id || now - sh.lock_at >= LOCK_MS;
      if (!free) { const info = await shareInfo(env, id, u); bad(`${info.lock ? info.lock.name : 'Someone'} has the turn right now.`, 409); }
      await env.DB.prepare('UPDATE show_shares SET lock_user=?,lock_at=? WHERE show_id=?').bind(u.id, now, id).run();
    } else await env.DB.prepare('UPDATE show_shares SET lock_user=NULL WHERE show_id=? AND lock_user=?').bind(id, u.id).run();
    return json({ ok: true, share: await shareInfo(env, id, u) });
  }
  bad('Not found.', 404);
}
