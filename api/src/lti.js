// ---------- LTI 1.3 (Schoology and other LMSs) ----------
// The labs act as an LTI 1.3 tool. A platform (an LMS like Schoology) is registered once by the site admin.
// Launch: the LMS calls /lti/login, we send the browser to the LMS's authorization URL, the LMS posts a signed
// id_token to /lti/launch, we check it against the LMS's public keys, sign the person in, link the LMS course to
// a lab class and the LMS assignment link to a lab assignment, then send them to the landing page.
// Deep linking lets a teacher pick lab assignments from inside the LMS. Grades go back with the Assignment and
// Grade Services (AGS), using a token we request with a JWT signed by our own key (LTI_PRIVATE_JWK).
const C = {
  msg: 'https://purl.imsglobal.org/spec/lti/claim/message_type', ver: 'https://purl.imsglobal.org/spec/lti/claim/version',
  dep: 'https://purl.imsglobal.org/spec/lti/claim/deployment_id', ctx: 'https://purl.imsglobal.org/spec/lti/claim/context',
  link: 'https://purl.imsglobal.org/spec/lti/claim/resource_link', roles: 'https://purl.imsglobal.org/spec/lti/claim/roles',
  custom: 'https://purl.imsglobal.org/spec/lti/claim/custom', ags: 'https://purl.imsglobal.org/spec/lti-ags/claim/endpoint',
  dl: 'https://purl.imsglobal.org/spec/lti-dl/claim/deep_linking_settings', items: 'https://purl.imsglobal.org/spec/lti-dl/claim/content_items',
  data: 'https://purl.imsglobal.org/spec/lti-dl/claim/data',
};
const SCORE_SCOPE = 'https://purl.imsglobal.org/spec/lti-ags/scope/score';
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = s => b64u(enc.encode(s));
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const RS = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
const jwksCache = new Map();

export function makeLti(H) {
  const { json, bad, need, clean, rid, sha, parseJ, freshCode, SESSION_MS } = H;
  const base = (env, url) => (env.API_URL || url.origin).replace(/\/+$/, '');
  const hub = env => (env.HUB_URL || 'https://labs.mchstheatre.com').replace(/\/+$/, '');
  async function toolKey(env) {
    if (!env.LTI_PRIVATE_JWK) bad('This site isn’t set up for LMS connections yet.', 503);
    const jwk = JSON.parse(env.LTI_PRIVATE_JWK);
    const kid = jwk.kid || b64u(await crypto.subtle.digest('SHA-256', enc.encode(jwk.n))).slice(0, 16);
    return { kid, priv: await crypto.subtle.importKey('jwk', { ...jwk, alg: 'RS256', ext: true }, RS, false, ['sign']), pub: { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', use: 'sig', kid } };
  }
  async function signJwt(env, claims) {
    const k = await toolKey(env), head = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: k.kid })), body = b64uStr(JSON.stringify(claims));
    return head + '.' + body + '.' + b64u(await crypto.subtle.sign(RS, k.priv, enc.encode(head + '.' + body)));
  }
  async function platformKeys(url, force) {
    const c = jwksCache.get(url); if (c && !force && Date.now() - c.at < 3600000) return c.keys;
    const r = await fetch(url); if (!r.ok) bad('Couldn’t get the LMS’s keys.', 502);
    const keys = (await r.json()).keys || []; jwksCache.set(url, { keys, at: Date.now() }); return keys;
  }
  async function verifyJwt(token, p) {
    const parts = String(token || '').split('.'); if (parts.length !== 3) bad('The LMS sent a launch we couldn’t read.');
    const head = JSON.parse(new TextDecoder().decode(unb64u(parts[0]))), claims = JSON.parse(new TextDecoder().decode(unb64u(parts[1])));
    if (head.alg !== 'RS256') bad('The LMS launch isn’t signed the way LTI 1.3 requires.');
    let keys = await platformKeys(p.jwks_url), jwk = keys.find(k => !head.kid || k.kid === head.kid);
    if (!jwk) { keys = await platformKeys(p.jwks_url, true); jwk = keys.find(k => !head.kid || k.kid === head.kid); }
    if (!jwk) bad('The LMS launch was signed with a key we don’t know.');
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, RS, false, ['verify']);
    if (!(await crypto.subtle.verify(RS, key, unb64u(parts[2]), enc.encode(parts[0] + '.' + parts[1])))) bad('The LMS launch signature didn’t check out.', 401);
    const now = Date.now() / 1000, aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (claims.iss !== p.iss) bad('This launch came from a different LMS than expected.', 401);
    if (!aud.includes(p.client_id) || (aud.length > 1 && claims.azp && claims.azp !== p.client_id)) bad('This launch was meant for a different app.', 401);
    if (!(claims.exp > now - 60) || (claims.iat && claims.iat > now + 300)) bad('This launch has expired. Open it again from your LMS.', 401);
    return claims;
  }
  const page = (title, msg) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="font:17px/1.5 Arial,sans-serif;color:#141a2e;max-width:600px;margin:50px auto;padding:0 20px"><h1 style="color:#4659b0;font-size:24px">${title}</h1><p>${msg}</p></body></html>`, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  const go = to => new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Opening…</title></head><body style="font:16px Arial,sans-serif;padding:30px">Opening the labs…<script>location.replace(${JSON.stringify(to)})</script><noscript><a href="${to.replace(/"/g, '&quot;')}">Continue</a></noscript></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  const isTeacher = roles => (roles || []).some(r => /#(Instructor|Administrator|ContentDeveloper|TeachingAssistant)$|\/Instructor|Faculty/.test(String(r)));
  async function ssoCode(env, uid, dest) { const code = rid(32); await env.DB.prepare('INSERT INTO lti_codes (code_hash,user_id,dest,expires) VALUES (?,?,?,?)').bind(await sha(code), uid, JSON.stringify(dest || {}), Date.now() + 120000).run(); return code; }
  async function ltiUser(env, p, c) {
    const sub = clean(c.sub, 255); if (!sub) bad('The LMS didn’t say who you are.');
    const name = clean(c.name || [c.given_name, c.family_name].filter(Boolean).join(' '), 80), email = clean(c.email, 254).toLowerCase();
    const m = await env.DB.prepare('SELECT u.* FROM lti_users l JOIN users u ON u.id=l.user_id WHERE l.platform_id=? AND l.sub=?').bind(p.id, sub).first();
    if (m) { if (!m.name && name) await env.DB.prepare('UPDATE users SET name=? WHERE id=?').bind(name, m.id).run(); return m; }
    let u = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first() : null;
    const now = Date.now();
    if (!u) { u = { id: rid(16), email: email || `lti-${(await sha(p.id + ':' + sub)).slice(0, 20)}@lms.invalid`, name, created: now, last_seen: now };
      await env.DB.prepare('INSERT INTO users (id,email,name,created,last_seen) VALUES (?,?,?,?,?)').bind(u.id, u.email, u.name, now, now).run(); }
    await env.DB.prepare('INSERT OR IGNORE INTO lti_users (platform_id,sub,user_id) VALUES (?,?,?)').bind(p.id, sub, u.id).run();
    return u;
  }
  async function ltiClass(env, p, dep, ctx, u, teacher) {
    const cid = clean(ctx && ctx.id, 255); if (!cid) return null;
    const row = await env.DB.prepare('SELECT x.class_id,c.teacher_id,c.name FROM lti_contexts x JOIN classes c ON c.id=x.class_id WHERE x.platform_id=? AND x.deployment=? AND x.context_id=?').bind(p.id, dep, cid).first();
    if (row) { if (row.teacher_id !== u.id) await env.DB.prepare('INSERT OR IGNORE INTO enrollments (class_id,user_id,joined) VALUES (?,?,?)').bind(row.class_id, u.id, Date.now()).run(); return { id: row.class_id, owner: row.teacher_id === u.id, name: row.name }; }
    if (!teacher) return { missing: true };
    const id = rid(12), code = await freshCode(env), name = clean(ctx.title || ctx.label, 100) || 'Class from your LMS';
    await env.DB.prepare('INSERT INTO classes (id,code,name,teacher_id,created) VALUES (?,?,?,?,?)').bind(id, code, name, u.id, Date.now()).run();
    await env.DB.prepare('INSERT INTO lti_contexts (platform_id,deployment,context_id,class_id,title) VALUES (?,?,?,?,?)').bind(p.id, dep, cid, id, name).run();
    return { id, owner: true, name };
  }
  async function login(req, env, url) {
    const q = req.method === 'POST' ? Object.fromEntries(await req.formData()) : Object.fromEntries(url.searchParams);
    const iss = clean(q.iss, 255), cl = clean(q.client_id, 255);
    const rows = (await env.DB.prepare('SELECT * FROM lti_platforms WHERE iss=?').bind(iss).all()).results, p = cl ? rows.find(r => r.client_id === cl) : (rows.length === 1 ? rows[0] : null);
    if (!p) return page('This LMS isn’t connected yet', 'Ask the person who runs the Theatre Labs to connect your LMS. Tell them the issuer: ' + (iss ? iss.replace(/</g, '&lt;') : '(none)') + (cl ? ' and client ID ' + cl.replace(/</g, '&lt;') : '') + '.');
    const state = rid(32), nonce = rid(32);
    await env.DB.prepare('INSERT INTO lti_state (state,nonce,platform_id,expires) VALUES (?,?,?,?)').bind(state, nonce, p.id, Date.now() + 600000).run();
    await env.DB.prepare('DELETE FROM lti_state WHERE expires<?').bind(Date.now()).run();
    const a = new URL(p.auth_url);
    Object.entries({ scope: 'openid', response_type: 'id_token', response_mode: 'form_post', prompt: 'none', client_id: p.client_id, redirect_uri: base(env, url) + '/lti/launch', login_hint: clean(q.login_hint, 2000), state, nonce }).forEach(([k, v]) => a.searchParams.set(k, v));
    if (q.lti_message_hint) a.searchParams.set('lti_message_hint', clean(q.lti_message_hint, 4000));
    return Response.redirect(a.toString(), 302);
  }
  async function launch(req, env, url) {
    const f = Object.fromEntries(await req.formData());
    if (f.error) return page('The LMS stopped the launch', clean(f.error_description || f.error, 300).replace(/</g, '&lt;'));
    const st = await env.DB.prepare('SELECT * FROM lti_state WHERE state=?').bind(clean(f.state, 64)).first();
    if (!st || st.expires < Date.now()) return page('That launch expired', 'Go back to your LMS and open the assignment again.');
    await env.DB.prepare('DELETE FROM lti_state WHERE state=?').bind(st.state).run();
    const p = await env.DB.prepare('SELECT * FROM lti_platforms WHERE id=?').bind(st.platform_id).first(); if (!p) return page('This LMS isn’t connected anymore', 'Ask the person who runs the Theatre Labs.');
    const c = await verifyJwt(f.id_token, p);
    if (c.nonce !== st.nonce) bad('This launch was already used. Open it again from your LMS.', 401);
    const dep = clean(c[C.dep], 255), kind = c[C.msg], teacher = isTeacher(c[C.roles]), u = await ltiUser(env, p, c);
    const cls = await ltiClass(env, p, dep, c[C.ctx], u, teacher);
    if (cls && cls.missing) return page('Not ready yet', 'Your teacher needs to open the Theatre Labs from this course once to set it up. Try again after that.');
    if (kind === 'LtiDeepLinkingRequest') {
      if (!teacher || !cls) return page('Only teachers can add lab assignments', 'Ask your teacher to add the assignment.');
      const s = c[C.dl] || {}, id = rid(24);
      await env.DB.prepare('INSERT INTO lti_dl (id,platform_id,deployment,user_id,class_id,return_url,data,expires) VALUES (?,?,?,?,?,?,?,?)').bind(id, p.id, dep, u.id, cls.id, clean(s.deep_link_return_url, 2000), clean(s.data, 4000), Date.now() + 3600000).run();
      return go(`${hub(env)}/?sso=${await ssoCode(env, u.id, { kind: 'dl', dl: id, class_id: cls.id, multi: !!s.accept_multiple })}`);
    }
    if (kind !== 'LtiResourceLinkRequest') return page('Unsupported launch', 'The labs can’t open this kind of LMS launch.');
    const lk = c[C.link] || {}, linkId = clean(lk.id, 255), custom = c[C.custom] || {}, ags = c[C.ags] || {};
    let aid = clean(custom.assignment, 40);
    if (cls && linkId) {
      const prev = await env.DB.prepare('SELECT * FROM lti_links WHERE platform_id=? AND deployment=? AND link_id=?').bind(p.id, dep, linkId).first();
      if (aid && !(await env.DB.prepare('SELECT 1 FROM assignments WHERE id=? AND class_id=?').bind(aid, cls.id).first())) aid = '';
      if (!aid && prev) aid = prev.assignment_id;
      const li = clean(ags.lineitem, 2000) || (prev && prev.lineitem) || '';
      await env.DB.prepare('INSERT INTO lti_links (platform_id,deployment,link_id,class_id,assignment_id,lineitem,title) VALUES (?,?,?,?,?,?,?) ON CONFLICT(platform_id,deployment,link_id) DO UPDATE SET assignment_id=excluded.assignment_id,lineitem=excluded.lineitem,class_id=excluded.class_id,title=excluded.title')
        .bind(p.id, dep, linkId, cls.id, aid || '', li, clean(lk.title, 200)).run();
    }
    const a = aid ? await env.DB.prepare('SELECT id,app FROM assignments WHERE id=?').bind(aid).first() : null;
    if (!a && !teacher) return page('Not ready yet', 'Your teacher hasn’t chosen which lab assignment this opens. Let them know, then try again.');
    return go(`${hub(env)}/?sso=${await ssoCode(env, u.id, { kind: a ? 'open' : 'pick', class_id: cls && cls.id, assignment_id: a && a.id, app: a && a.app, link: linkId ? { p: p.id, d: dep, l: linkId } : null, teacher })}`);
  }
  // the session swap: a one-time code from a launch (or from the landing page, to open a lab signed in)
  async function sso(req, env) {
    const b = await H.body(req), code = clean(b.code, 64), row = code ? await env.DB.prepare('SELECT * FROM lti_codes WHERE code_hash=?').bind(await sha(code)).first() : null;
    if (!row || row.expires < Date.now()) bad('That sign-in link expired. Open it again.', 401);
    await env.DB.prepare('DELETE FROM lti_codes WHERE code_hash=? OR expires<?').bind(row.code_hash, Date.now()).run();
    const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(row.user_id).first(); if (!u) bad('That account is gone.', 404);
    const token = rid(40), now = Date.now();
    await env.DB.prepare('INSERT INTO sessions (token_hash,user_id,created,expires) VALUES (?,?,?,?)').bind(await sha(token), u.id, now, now + SESSION_MS).run();
    return json({ token, user: H.pub(u, env), dest: parseJ(row.dest, {}) });
  }
  async function ssoNew(req, env) { const u = await need(req, env); return json({ code: await ssoCode(env, u.id, {}) }); }
  async function pickLink(req, env) {
    const u = await need(req, env), b = await H.body(req), L = b.link || {}, aid = clean(b.assignment_id, 40);
    const row = await env.DB.prepare('SELECT x.*,c.teacher_id FROM lti_links x JOIN classes c ON c.id=x.class_id WHERE x.platform_id=? AND x.deployment=? AND x.link_id=?').bind(clean(L.p, 40), clean(L.d, 255), clean(L.l, 255)).first();
    if (!row || row.teacher_id !== u.id) bad('Only the teacher of this class can choose.', 403);
    if (!(await env.DB.prepare('SELECT 1 FROM assignments WHERE id=? AND class_id=?').bind(aid, row.class_id).first())) bad('That assignment isn’t in this class.');
    await env.DB.prepare('UPDATE lti_links SET assignment_id=? WHERE platform_id=? AND deployment=? AND link_id=?').bind(aid, row.platform_id, row.deployment, row.link_id).run();
    return json({ ok: true });
  }
  async function dlRespond(req, env, url, id) {
    const u = await need(req, env), b = await H.body(req);
    const d = await env.DB.prepare('SELECT * FROM lti_dl WHERE id=?').bind(clean(id, 40)).first();
    if (!d || d.user_id !== u.id || d.expires < Date.now()) bad('This choice expired. Start again from your LMS.', 410);
    const p = await env.DB.prepare('SELECT * FROM lti_platforms WHERE id=?').bind(d.platform_id).first();
    const ids = (Array.isArray(b.assignment_ids) ? b.assignment_ids : []).slice(0, 20).map(x => clean(x, 40));
    const items = [];
    for (const aid of ids) {
      const a = await env.DB.prepare('SELECT * FROM assignments WHERE id=? AND class_id=?').bind(aid, d.class_id).first(); if (!a) continue;
      const max = parseJ(a.rubric, []).reduce((t, r) => t + (+r.p || 0), 0) || 100;
      items.push({ type: 'ltiResourceLink', title: a.title, text: clean(a.instructions, 500), url: base(env, url) + '/lti/launch', custom: { assignment: a.id }, lineItem: { scoreMaximum: max, label: a.title, resourceId: a.id } });
    }
    const now = Math.floor(Date.now() / 1000);
    const jwt = await signJwt(env, { iss: p.client_id, aud: p.iss, iat: now, exp: now + 600, nonce: rid(24), [C.dep]: d.deployment, [C.msg]: 'LtiDeepLinkingResponse', [C.ver]: '1.3.0', [C.items]: items, ...(d.data ? { [C.data]: d.data } : {}) });
    await env.DB.prepare('DELETE FROM lti_dl WHERE id=?').bind(d.id).run();
    return json({ return_url: d.return_url, jwt, count: items.length });
  }
  async function agsToken(env, p) {
    const now = Math.floor(Date.now() / 1000);
    const assertion = await signJwt(env, { iss: p.client_id, sub: p.client_id, aud: p.token_aud || p.token_url, iat: now, exp: now + 300, jti: rid(24) });
    const r = await fetch(p.token_url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer', client_assertion: assertion, scope: SCORE_SCOPE }) });
    const d = await r.json().catch(() => ({})); if (!r.ok || !d.access_token) { console.error('ags token failed with status', r.status); bad('The LMS didn’t let us send grades (' + (d.error || r.status) + ').', 502); }
    return d.access_token;
  }
  const scoresUrl = li => { const u = new URL(li); u.pathname = u.pathname.replace(/\/+$/, '') + '/scores'; return u.toString(); };
  const points = s => { const sc = parseJ(s.scores, []); if (sc.some(x => x && x.pts != null)) return Math.round(sc.reduce((t, x) => t + (+(x && x.pts) || 0), 0) * 100) / 100; const m = String(s.grade || '').trim().match(/^(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?\s*%?$/); return m ? { v: +m[1], max: m[2] ? +m[2] : null } : null; };
  async function sendGrades(req, env) {
    const u = await need(req, env), b = await H.body(req), aid = clean(b.assignment_id, 40);
    const a = await env.DB.prepare('SELECT a.*,c.teacher_id FROM assignments a JOIN classes c ON c.id=a.class_id WHERE a.id=?').bind(aid).first();
    if (!a || a.teacher_id !== u.id) bad('Only the teacher can send grades.', 403);
    const links = (await env.DB.prepare("SELECT * FROM lti_links WHERE assignment_id=? AND lineitem<>''").bind(aid).all()).results;
    if (!links.length) bad('This assignment isn’t linked to an LMS gradebook column yet. Add it from your LMS first.');
    const subs = (await env.DB.prepare('SELECT * FROM submissions WHERE assignment_id=? AND class_id=?').bind(aid, a.class_id).all()).results;
    const rmax = parseJ(a.rubric, []).reduce((t, r) => t + (+r.p || 0), 0);
    let sent = 0; const skipped = [];
    for (const L of links) {
      const p = await env.DB.prepare('SELECT * FROM lti_platforms WHERE id=?').bind(L.platform_id).first(); if (!p) continue;
      const tok = await agsToken(env, p);
      for (const s of subs) {
        const nm = await env.DB.prepare('SELECT name,email FROM users WHERE id=?').bind(s.user_id).first(), who = nm ? (nm.name || nm.email) : 'a student';
        const pt = points(s); if (pt == null) { if (s.grade || s.returned) skipped.push(`${who} (grade “${s.grade}” isn’t a number)`); continue; }
        const v = typeof pt === 'number' ? pt : pt.v, max = rmax || (typeof pt === 'object' && pt.max) || 100;
        const lu = await env.DB.prepare('SELECT sub FROM lti_users WHERE platform_id=? AND user_id=?').bind(p.id, s.user_id).first();
        if (!lu) { skipped.push(`${who} (hasn’t opened it from the LMS)`); continue; }
        const r = await fetch(scoresUrl(L.lineitem), { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/vnd.ims.lis.v1.score+json' },
          body: JSON.stringify({ userId: lu.sub, scoreGiven: v, scoreMaximum: max, activityProgress: 'Completed', gradingProgress: 'FullyGraded', timestamp: new Date().toISOString(), ...(s.returned && s.feedback ? { comment: String(s.feedback).slice(0, 1000) } : {}) }) });
        if (r.ok) sent++; else { console.error('ags score failed with status', r.status); skipped.push(`${who} (the LMS said ${r.status})`); }
      }
    }
    return json({ sent, skipped });
  }
  async function admin(req, env) { const u = await need(req, env); if (!H.pub(u, env).admin) bad('Only the site admin can connect an LMS.', 403); return u; }
  async function platforms(req, env, url, m, id) {
    await admin(req, env);
    const tool = { login_url: base(env, url) + '/lti/login', redirect_url: base(env, url) + '/lti/launch', jwks_url: base(env, url) + '/lti/jwks', domain: new URL(base(env, url)).host, key_ready: !!env.LTI_PRIVATE_JWK };
    if (m === 'GET') return json({ tool, platforms: (await env.DB.prepare('SELECT * FROM lti_platforms ORDER BY created').all()).results });
    if (m === 'POST') {
      const b = await H.body(req), row = { id: rid(12), name: clean(b.name, 80) || 'LMS', iss: clean(b.iss, 255), client_id: clean(b.client_id, 255), auth_url: clean(b.auth_url, 500), token_url: clean(b.token_url, 500), jwks_url: clean(b.jwks_url, 500), token_aud: clean(b.token_aud, 500) };
      if (row.token_aud && !/^https?:\/\//.test(row.token_aud)) bad('The token audience should be a web address, or left blank.');
      if (!row.iss || !row.client_id || !/^https?:\/\//.test(row.auth_url) || !/^https?:\/\//.test(row.token_url) || !/^https?:\/\//.test(row.jwks_url)) bad('Fill in the issuer, client ID and the three LMS addresses.');
      if (await env.DB.prepare('SELECT 1 FROM lti_platforms WHERE iss=? AND client_id=?').bind(row.iss, row.client_id).first()) bad('That LMS and client ID are already connected.');
      await env.DB.prepare('INSERT INTO lti_platforms (id,name,iss,client_id,auth_url,token_url,jwks_url,token_aud,created) VALUES (?,?,?,?,?,?,?,?,?)').bind(row.id, row.name, row.iss, row.client_id, row.auth_url, row.token_url, row.jwks_url, row.token_aud, Date.now()).run();
      return json({ ok: true, id: row.id });
    }
    if (m === 'DELETE' && id) { await env.DB.prepare('DELETE FROM lti_platforms WHERE id=?').bind(clean(id, 40)).run(); return json({ ok: true }); }
    bad('Not found.', 404);
  }

  // ---- one-link setup: LTI Dynamic Registration ----
  // The admin makes a one-time link: <api>/lti/register/<secret>. A school's LMS admin pastes it into the LMS, which
  // opens it with ?openid_configuration=…&registration_token=…. We read the LMS's settings, register the labs with it,
  // and save the connection. The secret is single-use and expires, so only schools the admin approves can connect.
  const REG_DAYS = 14;
  const LMS_NAMES = { moodle: 'Moodle', canvas: 'Canvas', desire2learn: 'Brightspace', d2l: 'Brightspace', brightspace: 'Brightspace', blackboard: 'Blackboard', schoology: 'Schoology', sakai: 'Sakai' };
  async function regs(req, env, url, m, id) {
    const u = await admin(req, env);
    if (m === 'GET') {
      const rows = (await env.DB.prepare('SELECT r.id,r.note,r.created,r.expires,r.used,p.name AS platform FROM lti_regs r LEFT JOIN lti_platforms p ON p.id=r.platform_id ORDER BY r.created DESC LIMIT 50').all()).results;
      return json({ regs: rows });
    }
    if (m === 'POST') {
      const b = await H.body(req), secret = rid(32), row = { id: rid(12), note: clean(b.note, 80), created: Date.now() };
      await env.DB.prepare('INSERT INTO lti_regs (id,token_hash,note,created_by,created,expires) VALUES (?,?,?,?,?,?)').bind(row.id, await sha(secret), row.note, u.id, row.created, row.created + REG_DAYS * 864e5).run();
      return json({ ok: true, id: row.id, url: base(env, url) + '/lti/register/' + secret, days: REG_DAYS });
    }
    if (m === 'DELETE' && id) { await env.DB.prepare('DELETE FROM lti_regs WHERE id=?').bind(clean(id, 40)).run(); return json({ ok: true }); }
    bad('Not found.', 404);
  }
  const httpsOk = (env, v) => { try { const x = new URL(v); return x.protocol === 'https:' || (!!env.DEV_SHOW_CODE && x.protocol === 'http:'); } catch (e) { return false; } };
  const regPage = (title, msg, ok) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="font:17px/1.5 Arial,sans-serif;color:#141a2e;max-width:620px;margin:40px auto;padding:0 20px"><h1 style="font-size:24px;color:${ok ? '#1a7a3a' : '#4659b0'}">${title}</h1><p>${msg}</p>${ok ? '<p><button id="close" style="font:inherit;padding:8px 16px;border-radius:8px;border:1px solid #4659b0;background:#4659b0;color:#fff;cursor:pointer">Close</button></p>' : ''}<script>function done(){(window.opener||window.parent).postMessage({subject:'org.imsglobal.lti.close'},'*')}${ok ? "document.getElementById('close').onclick=done;" : ''}</script></body></html>`, { status: ok ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  async function register(req, env, url, secret) {
    const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const r = secret ? await env.DB.prepare('SELECT * FROM lti_regs WHERE token_hash=?').bind(await sha(clean(secret, 80))).first() : null;
    if (!r) return regPage('This setup link doesn’t work', 'Check that the whole link was pasted. If it still doesn’t work, ask the person who runs the Theatre Labs for a new one.');
    if (r.used) return regPage('This setup link was already used', 'Each setup link connects one LMS, once. If you need to connect again, ask the person who runs the Theatre Labs for a new link.');
    if (r.expires < Date.now()) return regPage('This setup link has expired', `Setup links last ${REG_DAYS} days. Ask the person who runs the Theatre Labs for a new one.`);
    const cfgUrl = url.searchParams.get('openid_configuration') || '', regTok = url.searchParams.get('registration_token') || '';
    if (!cfgUrl) return regPage('Paste this link into your LMS', 'This is a one-link setup for the Theatre Labs. Don’t open it in a browser: paste it into your LMS where it asks for a tool or registration URL. In Moodle, that’s <b>Site administration → Plugins → Activity modules → External tool → Manage tools</b>, in the <b>Tool URL</b> box, then <b>Add LTI Advantage</b>. In Canvas, it’s <b>Developer Keys → + Developer Key → + LTI Registration</b>.');
    if (!httpsOk(env, cfgUrl)) return regPage('The LMS sent an address we can’t use', 'The LMS’s settings address must start with https://.');
    let cfg;
    try { const x = await fetch(cfgUrl, { headers: { Accept: 'application/json', ...(regTok ? { Authorization: 'Bearer ' + regTok } : {}) } }); if (!x.ok) throw new Error('status ' + x.status); cfg = await x.json(); }
    catch (e) { console.error('lti reg config', String(e)); return regPage('Couldn’t read the LMS’s settings', 'The labs couldn’t reach your LMS to read its settings. Try again in a minute, or connect it by hand with the addresses on the labs’ help page.'); }
    const iss = clean(cfg.issuer, 255).replace(/\/+$/, '');
    const fields = ['authorization_endpoint', 'token_endpoint', 'jwks_uri', 'registration_endpoint'];
    if (!iss || !fields.every(k => httpsOk(env, cfg[k]))) return regPage('The LMS’s settings are incomplete', 'Your LMS didn’t send everything LTI 1.3 setup needs (issuer, sign-in, token, keys and registration addresses).');
    // the settings must come from the LMS they describe
    if (!(cfgUrl === iss || cfgUrl.startsWith(iss + '/'))) return regPage('The LMS’s settings don’t match', 'The settings address and the LMS it describes are different sites, so the labs didn’t connect.');
    const pc = cfg['https://purl.imsglobal.org/spec/lti-platform-configuration'] || {};
    const family = String(pc.product_family_code || '').toLowerCase(), product = LMS_NAMES[family] || clean(pc.product_family_code, 40) || 'LMS';
    const B = base(env, url), host = new URL(B).host;
    const body = {
      application_type: 'web', response_types: ['id_token'], grant_types: ['implicit', 'client_credentials'],
      initiate_login_uri: B + '/lti/login', redirect_uris: [B + '/lti/launch'], client_name: 'Theatre Design Labs', jwks_uri: B + '/lti/jwks',
      client_uri: hub(env), policy_uri: 'https://lightlab.mchstheatre.com/about.html', tos_uri: 'https://lightlab.mchstheatre.com/about.html',
      token_endpoint_auth_method: 'private_key_jwt',
      scope: ['https://purl.imsglobal.org/spec/lti-ags/scope/score', 'https://purl.imsglobal.org/spec/lti-ags/scope/lineitem'].filter(x => !Array.isArray(cfg.scopes_supported) || cfg.scopes_supported.includes(x)).join(' '),
      'https://purl.imsglobal.org/spec/lti-tool-configuration': {
        domain: host, target_link_uri: B + '/lti/launch', description: 'Free lighting, sound, props, scenic, costume, fly system and stage management design labs for theatre classes.',
        claims: ['iss', 'sub', 'name', 'given_name', 'family_name', 'email'],
        messages: [
          { type: 'LtiDeepLinkingRequest', target_link_uri: B + '/lti/launch', label: 'Theatre Labs', placements: ['ContentArea', 'link_selection', 'assignment_selection'], supported_types: ['ltiResourceLink'] },
          { type: 'LtiResourceLinkRequest', target_link_uri: B + '/lti/launch', label: 'Theatre Labs' }],
      },
    };
    let out;
    try {
      const x = await fetch(cfg.registration_endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(regTok ? { Authorization: 'Bearer ' + regTok } : {}) }, body: JSON.stringify(body) });
      out = await x.json().catch(() => ({}));
      if (!x.ok) throw new Error('status ' + x.status + ' ' + JSON.stringify(out).slice(0, 300));
    } catch (e) { console.error('lti reg post', String(e)); return regPage('Your LMS didn’t accept the setup', 'The labs asked your LMS to register them, and it said no. Check that you’re signed in as an LMS admin, then try the link again.'); }
    const clientId = clean(out.client_id, 255);
    if (!clientId) return regPage('Your LMS didn’t finish the setup', 'Your LMS didn’t send back a client ID, so the labs couldn’t save the connection.');
    // Brightspace and others name a separate audience for grade tokens
    const aud = httpsOk(env, cfg.authorization_server) ? clean(cfg.authorization_server, 500) : '';
    const name = clean([r.note, product].filter(Boolean).join(' · '), 80);
    const prev = await env.DB.prepare('SELECT id FROM lti_platforms WHERE iss=? AND client_id=?').bind(iss, clientId).first();
    const pid = prev ? prev.id : rid(12);
    if (prev) await env.DB.prepare('UPDATE lti_platforms SET name=?,auth_url=?,token_url=?,jwks_url=?,token_aud=? WHERE id=?').bind(name, clean(cfg.authorization_endpoint, 500), clean(cfg.token_endpoint, 500), clean(cfg.jwks_uri, 500), aud, pid).run();
    else await env.DB.prepare('INSERT INTO lti_platforms (id,name,iss,client_id,auth_url,token_url,jwks_url,token_aud,created) VALUES (?,?,?,?,?,?,?,?,?)').bind(pid, name, iss, clientId, clean(cfg.authorization_endpoint, 500), clean(cfg.token_endpoint, 500), clean(cfg.jwks_uri, 500), aud, Date.now()).run();
    await env.DB.prepare('UPDATE lti_regs SET used=?,platform_id=? WHERE id=?').bind(Date.now(), pid, r.id).run();
    const after = family === 'moodle' ? ' In Moodle, find <b>Theatre Design Labs</b> under Manage tools and click <b>Activate</b>. Then, in a course, add an <b>External tool</b> activity and choose it.' : family === 'canvas' ? ' In Canvas, turn the new developer key <b>On</b>, copy its Client ID, and add the app to your account or course with <b>Settings → Apps → + App → By Client ID</b>.' : ' Your LMS may ask you to review and turn on the new tool before teachers can use it.';
    return regPage('The Theatre Labs are connected', `${esc(product)} at ${esc(iss)} is now connected.${after}`, true);
  }
  return async function ltiRoute(req, env, url, seg, m) {
    const p = seg[1];
    if (p === 'jwks' && m === 'GET') { if (!env.LTI_PRIVATE_JWK) return json({ keys: [] }); return json({ keys: [(await toolKey(env)).pub] }); }
    if (p === 'login') return login(req, env, url);
    if (p === 'launch' && m === 'POST') { try { return await launch(req, env, url); } catch (e) { if (e && e.status) return page('The launch didn’t work', String(e.message).replace(/</g, '&lt;')); throw e; } }
    if (p === 'sso' && m === 'POST') return sso(req, env);
    if (p === 'sso-new' && m === 'POST') return ssoNew(req, env);
    if (p === 'pick' && m === 'POST') return pickLink(req, env);
    if (p === 'dl' && seg[2] && m === 'POST') return dlRespond(req, env, url, seg[2]);
    if (p === 'grades' && m === 'POST') return sendGrades(req, env);
    if (p === 'class' && seg[2] && m === 'GET') {
      const u = await need(req, env), c = await env.DB.prepare('SELECT teacher_id FROM classes WHERE id=?').bind(clean(seg[2], 40)).first();
      if (!c || c.teacher_id !== u.id) bad('Not your class.', 403);
      const links = (await env.DB.prepare("SELECT x.assignment_id,x.title,x.lineitem<>'' AS graded,p.name FROM lti_links x JOIN lti_platforms p ON p.id=x.platform_id WHERE x.class_id=?").bind(clean(seg[2], 40)).all()).results;
      const ctx = (await env.DB.prepare('SELECT x.title,p.name FROM lti_contexts x JOIN lti_platforms p ON p.id=x.platform_id WHERE x.class_id=?').bind(clean(seg[2], 40)).all()).results;
      return json({ links, contexts: ctx });
    }
    if (p === 'platforms') return platforms(req, env, url, m, seg[2]);
    if (p === 'regs') return regs(req, env, url, m, seg[2]);
    if (p === 'register' && m === 'GET') return register(req, env, url, seg[2]);
    bad('Not found.', 404);
  };
}
