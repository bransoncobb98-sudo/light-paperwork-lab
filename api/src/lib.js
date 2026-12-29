// Script Library: a program's own scripts (titles, numbered copies, checkouts) and rental
// materials from licensors (numbered books, who has each, the return date). Script files are
// never stored here: only the facts about the books.
const RANK = { viewer: 0, editor: 1, manager: 2 };
const KINDS = ['Play', 'Musical', 'Anthology', 'Monologues', 'Scenes', 'Textbook', 'Reference', 'Other'];
const CSTATES = ['ok', 'worn', 'lost', 'retired'];
const RSTAT = ['ordered', 'here', 'out', 'collected', 'shipped', 'closed'];
const MAX_TITLES = 4000, MAX_COPIES = 12000, MAX_RENTALS = 400;

export function makeLib(H) {
  const { json, bad, need, clean, cleanML, rid, parseJ, body, newCode, guessCheck, ipLimit } = H;
  const now = () => Date.now();
  const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
  const money = v => { const n = Math.round(Number(String(v ?? '').replace(/[$,]/g, '')) * 100) / 100; return isFinite(n) && n > 0 ? Math.min(n, 1e6) : 0; };
  const pad = n => String(n).padStart(4, '0');
  const uname = u => u.name || String(u.email).split('@')[0];
  const low = s => String(s || '').toLowerCase().trim();

  // the library's own kinds of titles and rental books, added by a manager
  function kindList(a) { const out = []; for (const x of Array.isArray(a) ? a : []) { const s = clean(x, 40).replace(/\s+/g, ' '); if (s && !out.some(o => o.toLowerCase() === s.toLowerCase())) out.push(s); if (out.length >= 40) break; } return out; }
  function cleanSettings(v, old) {
    v = v && typeof v === 'object' ? v : {}; old = old || {};
    return { days: int(v.days ?? old.days ?? 14, 1, 365), pre: clean(v.pre ?? old.pre ?? 'S', 6).replace(/[^A-Za-z0-9]/g, '') || 'S', digest: v.digest ?? old.digest ?? true ? true : false, school: clean(v.school ?? old.school, 120), approve: !!(v.approve ?? old.approve), selfIn: !!(v.selfIn ?? old.selfIn), rosterOnly: !!(v.rosterOnly ?? old.rosterOnly), kinds: kindList(v.kinds ?? old.kinds), bookKinds: kindList(v.bookKinds ?? old.bookKinds) };
  }
  // Who may check a title out: lock = managers only (with a reason); ok === false = waiting for
  // a manager's okay. Only managers can change either; everyone else keeps what was there.
  function cleanTitle(v, old, mgr) {
    v = v && typeof v === 'object' ? v : {}; old = old || {};
    const d = {}; for (const [k, n] of [['pub', 120], ['isbn', 30], ['ed', 60], ['cast', 80], ['shelf', 80], ['tags', 200]]) { const s = clean(v[k], n); if (s) d[k] = s; }
    d.kind = clean(v.kind, 60).replace(/\s+/g, ' ') || 'Play'; const notes = cleanML(v.notes, 2000); if (notes) d.notes = notes;
    const src = mgr ? v : old;
    if (src.lock) { d.lock = true; const w = clean(src.lockWhy, 160); if (w) d.lockWhy = w; }
    if (src.ok === false) d.ok = false;
    if (src.okBy && !(mgr && v.ok === false)) { d.okBy = clean(src.okBy, 80); d.okAt = Number(src.okAt) || 0; }
    return d;
  }
  function cleanCopy(v, old) {
    v = v && typeof v === 'object' ? v : {}; old = old || {};
    const d = {}; for (const [k, n] of [['cond', 20], ['note', 300], ['src', 40]]) { const s = clean(v[k], n); if (s) d[k] = s; }
    const cost = money(v.cost); if (cost) d.cost = cost; const got = isDate(v.got); if (got) d.got = got;
    if (old.out) d.out = old.out;          // the server keeps the current checkout
    return d;
  }
  function cleanRental(v) {
    v = v && typeof v === 'object' ? v : {};
    const s = (k, n) => clean(v[k], n);
    const ship = x => { x = x && typeof x === 'object' ? x : {}; return { carrier: clean(x.carrier, 40), track: clean(x.track, 80), date: isDate(x.date) }; };
    return {
      title: s('title', 160), lic: s('lic', 80), prod: s('prod', 160), order: s('order', 60), contact: s('contact', 160),
      arrive: isDate(v.arrive), arrived: isDate(v.arrived), first: isDate(v.first), last: isDate(v.last), due: isDate(v.due),
      dep: money(v.dep), fee: money(v.fee), notes: cleanML(v.notes, 3000), sin: ship(v.sin), sout: ship(v.sout),
      books: (Array.isArray(v.books) ? v.books : []).slice(0, 400).map(b => {
        b = b && typeof b === 'object' ? b : {};
        return { id: clean(b.id, 20) || rid(8), kind: clean(b.kind, 60) || 'Script', num: clean(b.num, 20), who: clean(b.who, 120), part: clean(b.part, 80),
          out: isDate(b.out), back: isDate(b.back), erased: !!b.erased, dmg: clean(b.dmg, 300) };
      }),
    };
  }

  // ----- looking up a book by its ISBN (Open Library, then Google Books) -----
  const isbnOk = s => { if (/^97[89]\d{10}$/.test(s)) { let t = 0; for (let i = 0; i < 12; i++) t += (+s[i]) * (i % 2 ? 3 : 1); return (10 - t % 10) % 10 === +s[12]; } return false; };
  const PREFIX_PUB = [['9780822', 'Dramatists Play Service'], ['9780573', 'Samuel French']];
  async function getJSON(u) { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 6000); try { const r = await fetch(u, { signal: ac.signal, headers: { 'User-Agent': 'TheatreLabs-ScriptLibrary/1.0 (+https://labs.mchstheatre.com)', Accept: 'application/json' } }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(tm); } }
  async function lookupIsbn(isbn) {
    const out = { isbn, found: false, title: '', author: '', pub: '', year: '', src: '' };
    const ol = await getJSON(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`), b = ol && ol['ISBN:' + isbn];
    if (b && b.title) Object.assign(out, { found: true, src: 'Open Library', title: clean([b.title, b.subtitle].filter(Boolean).join(': '), 200), author: clean((b.authors || []).map(a => a.name).join(', '), 160), pub: clean((b.publishers || []).map(p => p.name)[0], 120), year: clean(String(b.publish_date || '').match(/\d{4}/)?.[0], 4) });
    if (!out.found) {
      const g = await getJSON(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`), v = g && g.items && g.items[0] && g.items[0].volumeInfo;
      if (v && v.title) Object.assign(out, { found: true, src: 'Google Books', title: clean([v.title, v.subtitle].filter(Boolean).join(': '), 200), author: clean((v.authors || []).join(', '), 160), pub: clean(v.publisher, 120), year: clean(String(v.publishedDate || '').slice(0, 4), 4) });
    }
    if (!out.pub) { const p = PREFIX_PUB.find(([k]) => isbn.startsWith(k)); if (p) out.pub = p[1]; }
    return out;
  }

  async function libOf(env, id, u, min = 'viewer') {
    const o = await env.DB.prepare('SELECT * FROM sl_libs WHERE id=?').bind(clean(id, 40)).first(); if (!o) bad('Library not found.', 404);
    const m = await env.DB.prepare('SELECT role FROM sl_members WHERE lib_id=? AND user_id=?').bind(o.id, u.id).first();
    if (!m) bad('You’re not on this library’s team. Join it with its code.', 403);
    if (RANK[m.role] < RANK[min]) bad(min === 'manager' ? 'Only a manager can do that.' : 'Ask a manager to let you edit this library.', 403);
    return { o, role: m.role, set: cleanSettings(parseJ(o.settings, {})) };
  }
  const cleanSid = v => clean(v, 30).replace(/\s+/g, '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const shortName = n => { const p = String(n || '').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : p[0] || ''; };
  async function personBySid(env, o, sid) { sid = cleanSid(sid); return sid ? await env.DB.prepare('SELECT * FROM sl_people WHERE lib_id=? AND sid=?').bind(o.id, sid).first() : null; }
  async function freshSid(env, o) { for (let i = 0; i < 40; i++) { const n = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); if (!(await env.DB.prepare('SELECT 1 FROM sl_people WHERE lib_id=? AND sid=?').bind(o.id, n).first())) return n; } bad('Couldn’t make an ID number. Try again.'); }
  const allowed = d => !d.lock && d.ok !== false;
  const whyNot = d => d.lock ? 'only a manager can check it out' + (d.lockWhy ? ' (' + d.lockWhy + ')' : '') : 'it’s waiting for a manager’s okay';
  const copyOut = (c, role) => { const d = parseJ(c.data, {}); if (d.out && RANK[role] < 1) d.out = { due: d.out.due }; if (RANK[role] < 1) delete d.chk; return { id: c.id, title: c.title_id, tag: c.tag, state: c.state, data: d }; };
  async function detail(env, o, role, u) {
    const set = cleanSettings(parseJ(o.settings, {}));
    const titles = (await env.DB.prepare('SELECT id,title,author,data,updated FROM sl_titles WHERE lib_id=? ORDER BY title COLLATE NOCASE').bind(o.id).all()).results.map(t => ({ id: t.id, title: t.title, author: t.author, data: parseJ(t.data, {}), updated: t.updated }));
    const copies = (await env.DB.prepare('SELECT * FROM sl_copies WHERE lib_id=?').bind(o.id).all()).results.map(c => copyOut(c, role));
    const rentals = RANK[role] >= 1 ? (await env.DB.prepare('SELECT * FROM sl_rentals WHERE lib_id=? ORDER BY created DESC').bind(o.id).all()).results.map(r => ({ id: r.id, num: r.num, status: r.status, data: parseJ(r.data, {}), created: r.created, updated: r.updated })) : [];
    const members = (await env.DB.prepare('SELECT m.user_id,m.role,u.name,u.email FROM sl_members m JOIN users u ON u.id=m.user_id WHERE m.lib_id=? ORDER BY m.joined').bind(o.id).all()).results
      .map(r => ({ id: r.user_id, role: r.role, name: r.name || String(r.email).split('@')[0], email: role === 'manager' && !/@lms\.invalid$/.test(r.email) ? r.email : '', owner: r.user_id === o.owner_id }));
    const people = RANK[role] >= 1 ? (await env.DB.prepare('SELECT id,sid,name,grp FROM sl_people WHERE lib_id=? ORDER BY name COLLATE NOCASE').bind(o.id).all()).results.map(p => role === 'manager' ? p : { id: p.id, name: p.name, grp: p.grp }) : [];
    return { people, id: o.id, name: o.name, role, owner: o.owner_id === u.id, me: u.id, code: role === 'manager' ? o.code : '', kiosk: role === 'manager' ? o.kiosk || '' : '', settings: set, titles, copies, rentals, members };
  }
  async function bump(env, o, col) { return (await env.DB.prepare(`UPDATE sl_libs SET ${col}=${col}+1 WHERE id=? RETURNING ${col} AS n`).bind(o.id).first()).n; }
  async function freshTag(env, o, pre) {
    for (let i = 0; i < 30; i++) { const t = pre + '-' + pad(await bump(env, o, 'cseq')); if (!(await env.DB.prepare('SELECT 1 FROM sl_copies WHERE lib_id=? AND tag=?').bind(o.id, t).first())) return t; }
    bad('Couldn’t number this copy. Try again.');
  }
  async function addCopies(env, o, set, titleId, n, data) {
    const have = (await env.DB.prepare('SELECT COUNT(*) n FROM sl_copies WHERE lib_id=?').bind(o.id).first()).n;
    if (have + n > MAX_COPIES) bad(`A library can hold up to ${MAX_COPIES} copies.`);
    const made = [];
    for (let i = 0; i < n; i++) { const id = rid(14), tag = await freshTag(env, o, set.pre); await env.DB.prepare('INSERT INTO sl_copies (id,lib_id,title_id,tag,state,data,created,updated) VALUES (?,?,?,?,?,?,?,?)').bind(id, o.id, titleId, tag, 'ok', JSON.stringify(cleanCopy(data)), now(), now()).run(); made.push(id); }
    return made;
  }
  async function managers(env, o) { return (await env.DB.prepare("SELECT u.email FROM sl_members m JOIN users u ON u.id=m.user_id WHERE m.lib_id=? AND m.role='manager'").bind(o.id).all()).results.map(r => r.email).filter(e => e && !/@lms\.invalid$/.test(e)); }
  async function mail(env, to, subject, text) {
    if (env.DEV_SHOW_CODE) console.log('MAIL', JSON.stringify({ to, subject, text: text.slice(0, 600) }));
    if (!env.RESEND_API_KEY || !env.EMAIL_FROM || !to.length) return;
    const addr = (String(env.EMAIL_FROM).match(/<([^>]+)>/) || [, env.EMAIL_FROM])[1];
    try { const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: `"Script Library" <${addr}>`, to, subject, text }) }); if (!r.ok) console.error('mail failed', r.status); } catch (e) { console.error('mail failed', e); }
  }
  const pageUrl = (env, q) => (env.SCRIPT_URL || 'https://scriptlab.mchstheatre.com') + '/' + (q ? '?' + q : '');

  // Mondays: what needs attention, to each library's managers. Every day: names on checkouts
  // returned more than a year ago are cleared.
  async function cron(env, when = new Date()) {
    const day = when.toISOString().slice(0, 10), dnum = s => Math.round((new Date(s + 'T12:00Z') - new Date(day + 'T12:00Z')) / 864e5), sent = { digest: 0 };
    await env.DB.prepare("UPDATE sl_loans SET who='',grp='' WHERE back IS NOT NULL AND back<? AND who<>''").bind(when.getTime() - 365 * 864e5).run();
    if (when.getUTCDay() !== 1) return sent;
    for (const o of (await env.DB.prepare('SELECT * FROM sl_libs').all()).results) {
      try {
        const set = cleanSettings(parseJ(o.settings, {})); if (!set.digest) continue;
        const lines = [], sec = (t, L) => { if (L.length) lines.push(`${t} (${L.length})\n${L.slice(0, 25).join('\n')}${L.length > 25 ? '\n…and ' + (L.length - 25) + ' more' : ''}`); };
        const trows = (await env.DB.prepare('SELECT id,title,data FROM sl_titles WHERE lib_id=?').bind(o.id).all()).results, titles = Object.fromEntries(trows.map(t => [t.id, t.title]));
        sec('Titles waiting for your okay before anyone can check them out', trows.filter(t => parseJ(t.data, {}).ok === false).map(t => `• ${t.title}`));
        const outs = (await env.DB.prepare("SELECT * FROM sl_copies WHERE lib_id=? AND data LIKE '%\"out\"%'").bind(o.id).all()).results.map(c => ({ c, d: parseJ(c.data, {}) })).filter(x => x.d.out);
        sec('Returned through self check-in, waiting for a look', outs.length >= 0 ? (await env.DB.prepare("SELECT * FROM sl_copies WHERE lib_id=? AND data LIKE '%\"chk\"%'").bind(o.id).all()).results.map(c => ({ c, d: parseJ(c.data, {}) })).filter(x => x.d.chk).map(x => `• ${titles[x.c.title_id] || 'Script'} (${x.c.tag}), returned by ${x.d.chk.who}`) : []);
        sec('Overdue scripts', outs.filter(x => x.d.out.due && x.d.out.due < day).map(x => `• ${titles[x.c.title_id] || 'Script'} (${x.c.tag}) with ${x.d.out.who}, due ${x.d.out.due}`));
        const R = (await env.DB.prepare("SELECT * FROM sl_rentals WHERE lib_id=? AND status NOT IN ('shipped','closed')").bind(o.id).all()).results.map(r => ({ r, d: parseJ(r.data, {}) }));
        sec('Rental materials due back to the licensor within two weeks', R.filter(x => x.d.due && dnum(x.d.due) <= 14).map(x => { const left = x.d.books.filter(b => b.out && !b.back).length; return `• ${x.d.title} (${x.d.lic || 'licensor'}): ${dnum(x.d.due) < 0 ? 'overdue since' : 'ship by'} ${x.d.due}${left ? `, ${left} book${left === 1 ? '' : 's'} not collected yet` : ''}`; }));
        sec('Rental materials that haven’t arrived', R.filter(x => x.r.status === 'ordered' && x.d.arrive && x.d.arrive < day).map(x => `• ${x.d.title} (${x.d.lic || 'licensor'}), expected ${x.d.arrive}`));
        if (!lines.length) continue;
        await mail(env, await managers(env, o), `${o.name}: this week in the script library`, `Here’s what needs attention in ${o.name}.\n\n${lines.join('\n\n')}\n\nOpen the library: ${pageUrl(env, 'lib=' + o.id)}\n\nYou get this on Mondays as a manager. Turn it off under Team & settings.`);
        sent.digest++;
      } catch (e) { console.error('script library digest failed for', o.id, e && e.stack || e); }
    }
    return sent;
  }

  // ----- self checkout: public, by the library's link. Students give their name and the copy
  // number (or pick a title). No borrower names ever go back out from here.
  async function kiosk(req, env, seg, m) {
    const tok = clean(seg[2], 40); if (!/^[A-Za-z0-9_-]{16,40}$/.test(tok)) bad('That self-checkout link isn’t right. Ask your teacher for the current one.', 404);
    const miss = await guessCheck(env, req, 'slk', 40);
    const o = await env.DB.prepare('SELECT * FROM sl_libs WHERE kiosk=?').bind(tok).first(); if (!o) { await miss(); bad('Self checkout is turned off for this library, or the link changed. Ask your teacher.', 404); }
    const set = cleanSettings(parseJ(o.settings, {}));
    const titles = async () => {
      const ts = (await env.DB.prepare('SELECT id,title,author,data FROM sl_titles WHERE lib_id=? ORDER BY title COLLATE NOCASE').bind(o.id).all()).results.filter(t => allowed(parseJ(t.data, {})));
      const cs = (await env.DB.prepare("SELECT title_id,state,data FROM sl_copies WHERE lib_id=? AND state IN ('ok','worn')").bind(o.id).all()).results;
      const free = {}, all = {}; cs.forEach(c => { all[c.title_id] = (all[c.title_id] || 0) + 1; if (!parseJ(c.data, {}).out) free[c.title_id] = (free[c.title_id] || 0) + 1; });
      return ts.filter(t => all[t.id]).map(t => ({ id: t.id, title: t.title, author: t.author, kind: parseJ(t.data, {}).kind || '', free: free[t.id] || 0, copies: all[t.id] }));
    };
    const hasRoster = !!(await env.DB.prepare('SELECT 1 FROM sl_people WHERE lib_id=? LIMIT 1').bind(o.id).first());
    // who's at the kiosk: an ID number from the roster, or (unless the roster is required) a name
    async function kwho(b) {
      if (b.sid) { const bad3 = await guessCheck(env, req, 'slsid', 100); const pr = await personBySid(env, o, b.sid); if (!pr) { await bad3(); bad('That ID number isn’t on this library’s list. Check it, or ask your teacher.', 404); } return { who: pr.name, grp: clean(b.grp, 120) || pr.grp, pid: pr.id, show: shortName(pr.name) }; }
      if (set.rosterOnly) bad('Type your ID number.');
      const who = clean(b.who, 120).replace(/\s+/g, ' '); if (who.length < 3 || !/\s/.test(who)) bad('Type your first and last name.');
      return { who, grp: clean(b.grp, 120), pid: '', show: who };
    }
    if (seg.length === 3 && m === 'GET') return json({ name: o.name, school: set.school, days: set.days, selfIn: set.selfIn, roster: hasRoster, rosterOnly: set.rosterOnly && hasRoster, titles: await titles() });
    if (seg[3] === 'in' && m === 'POST') {
      if (!set.selfIn) bad('Self check-in is turned off. Give the script to your teacher.', 403);
      await ipLimit(env, req, 'slk-in', 300);
      const b = await body(req), want = clean(b.copy, 400), K = await kwho(b), who = K.who;
      let id = ''; try { id = new URL(want).searchParams.get('copy') || ''; } catch { }
      const c = id ? await env.DB.prepare('SELECT * FROM sl_copies WHERE id=? AND lib_id=?').bind(clean(id, 40), o.id).first() : await env.DB.prepare('SELECT * FROM sl_copies WHERE lib_id=? AND LOWER(tag)=?').bind(o.id, want.toLowerCase()).first();
      if (!want || !c) bad(`No script here is numbered “${want.slice(0, 30)}”. The number is on the label inside the front cover.`, 404);
      const d = parseJ(c.data, {}); if (!d.out) bad(`${c.tag} is already checked in. Put it back where scripts go.`, 409);
      const had = d.out.who || ''; delete d.out; d.chk = { who, at: now(), had: low(had) !== low(who) ? had : '' };
      const t = await env.DB.prepare('SELECT title FROM sl_titles WHERE id=?').bind(c.title_id).first();
      await env.DB.batch([env.DB.prepare('UPDATE sl_copies SET data=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), c.state === 'lost' ? 'ok' : c.state, now(), c.id),
        env.DB.prepare('UPDATE sl_loans SET back=?,by_back=? WHERE copy_id=? AND back IS NULL').bind(now(), ('Self check-in: ' + who).slice(0, 120), c.id),
        env.DB.prepare('UPDATE sl_libs SET updated=? WHERE id=?').bind(now(), o.id)]);
      return json({ ok: true, tag: c.tag, title: t ? t.title : '', who: K.show });
    }
    if (seg[3] === 'out' && m === 'POST') {
      await ipLimit(env, req, 'slk-out', 300);
      const b = await body(req), K = await kwho(b), who = K.who, grp = K.grp;
      let c = null; const want = clean(b.copy, 400);
      if (want) {
        let id = ''; try { id = new URL(want).searchParams.get('copy') || ''; } catch { }
        c = id ? await env.DB.prepare('SELECT * FROM sl_copies WHERE id=? AND lib_id=?').bind(clean(id, 40), o.id).first()
          : await env.DB.prepare('SELECT * FROM sl_copies WHERE lib_id=? AND LOWER(tag)=?').bind(o.id, want.toLowerCase()).first();
        if (!c) bad(`No script here is numbered “${want.slice(0, 30)}”. The number is on the label inside the front cover.`, 404);
        if (parseJ(c.data, {}).out) bad(`${c.tag} is already checked out. If you have it in your hands, give it to your teacher.`, 409);
        if (!['ok', 'worn'].includes(c.state)) bad(`${c.tag} isn’t available to check out. Give it to your teacher.`, 409);
        const td = parseJ((await env.DB.prepare('SELECT data FROM sl_titles WHERE id=?').bind(c.title_id).first() || {}).data, {});
        if (!allowed(td)) bad(`This script isn’t available for checkout right now. Ask your teacher.`, 403);
      } else {
        const tid = clean(b.title, 40), tt = await env.DB.prepare('SELECT data FROM sl_titles WHERE id=? AND lib_id=?').bind(tid, o.id).first();
        if (!tt || !allowed(parseJ(tt.data, {}))) bad('That script isn’t available for checkout right now. Ask your teacher.', 403);
        const cs = (await env.DB.prepare("SELECT * FROM sl_copies WHERE lib_id=? AND title_id=? AND state IN ('ok','worn')").bind(o.id, tid).all()).results.filter(x => !parseJ(x.data, {}).out).sort((a, z) => a.tag.localeCompare(z.tag, undefined, { numeric: true }));
        if (!cs.length) bad('Every copy of that script is checked out right now.', 409);
        c = cs[0];
      }
      const t = await env.DB.prepare('SELECT title FROM sl_titles WHERE id=?').bind(c.title_id).first();
      const due = new Date(Date.now() + set.days * 864e5).toISOString().slice(0, 10), d = parseJ(c.data, {});
      d.out = Object.assign({ who, grp, due, note: 'Self checkout', at: now(), by: 'Self checkout' }, K.pid ? { pid: K.pid } : {});
      await env.DB.batch([env.DB.prepare('UPDATE sl_copies SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), c.id),
        env.DB.prepare('INSERT INTO sl_loans (lib_id,copy_id,title_id,who,grp,out,due,by_out) VALUES (?,?,?,?,?,?,?,?)').bind(o.id, c.id, c.title_id, who, grp, now(), due, 'Self checkout'),
        env.DB.prepare('UPDATE sl_libs SET updated=? WHERE id=?').bind(now(), o.id)]);
      return json({ ok: true, tag: c.tag, title: t ? t.title : '', due, library: o.name, who: K.show });
    }
    bad('Not found.', 404);
  }

  const route = async function route(req, env, url, seg, m) {
    if (seg[1] === 'k') return kiosk(req, env, seg, m);
    const u = await need(req, env);
    if (seg.length === 1 && m === 'GET') {
      const rows = (await env.DB.prepare('SELECT l.id,l.name,l.owner_id,m.role,(SELECT COUNT(*) FROM sl_copies c WHERE c.lib_id=l.id) copies FROM sl_members m JOIN sl_libs l ON l.id=m.lib_id WHERE m.user_id=? ORDER BY l.name').bind(u.id).all()).results;
      return json({ libs: rows.map(r => ({ id: r.id, name: r.name, role: r.role, owner: r.owner_id === u.id, copies: r.copies })) });
    }
    if (seg.length === 1 && m === 'POST') {
      const b = await body(req), name = clean(b.name, 120); if (!name) bad('Name the library first, like “Mayde Creek Theatre scripts”.');
      if ((await env.DB.prepare('SELECT COUNT(*) n FROM sl_libs WHERE owner_id=?').bind(u.id).first()).n >= 10) bad('You can start up to 10 libraries.');
      let code; for (let i = 0; i < 8 && !code; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM sl_libs WHERE code=?').bind(c).first())) code = c; }
      if (!code) bad('Couldn’t make a code. Try again.');
      const id = rid(14);
      await env.DB.batch([env.DB.prepare('INSERT INTO sl_libs (id,name,code,owner_id,settings,created,updated) VALUES (?,?,?,?,?,?,?)').bind(id, name, code, u.id, JSON.stringify(cleanSettings({})), now(), now()),
        env.DB.prepare('INSERT INTO sl_members (lib_id,user_id,role,joined) VALUES (?,?,?,?)').bind(id, u.id, 'manager', now())]);
      return json({ lib: await detail(env, await env.DB.prepare('SELECT * FROM sl_libs WHERE id=?').bind(id).first(), 'manager', u) });
    }
    if (seg[1] === 'join' && m === 'POST') {
      const b = await body(req), code = clean(b.code, 12).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const miss = await guessCheck(env, req, 'join', 30);
      const o = await env.DB.prepare('SELECT * FROM sl_libs WHERE code=?').bind(code).first(); if (!o) { await miss(); bad('No script library has that code. Check it with your teacher.', 404); }
      const had = await env.DB.prepare('SELECT role FROM sl_members WHERE lib_id=? AND user_id=?').bind(o.id, u.id).first();
      if (!had) { if ((await env.DB.prepare('SELECT COUNT(*) n FROM sl_members WHERE lib_id=?').bind(o.id).first()).n >= 400) bad('This library’s team is full.'); await env.DB.prepare('INSERT INTO sl_members (lib_id,user_id,role,joined) VALUES (?,?,?,?)').bind(o.id, u.id, 'viewer', now()).run(); }
      return json({ lib: await detail(env, o, had ? had.role : 'viewer', u), already: !!had });
    }
    const { o, role, set } = await libOf(env, seg[1], u);
    const B = () => body(req), sub = seg[2];
    const touch = () => env.DB.prepare('UPDATE sl_libs SET updated=? WHERE id=?').bind(now(), o.id).run();
    const again = async () => json({ lib: await detail(env, await env.DB.prepare('SELECT * FROM sl_libs WHERE id=?').bind(o.id).first(), role, u) });
    if (seg.length === 2) {
      if (m === 'GET') return json({ lib: await detail(env, o, role, u) });
      if (m === 'PUT') { await libOf(env, o.id, u, 'manager'); const b = await B(); const name = clean(b.name, 120) || o.name, s = cleanSettings(b.settings || {}, set);
        await env.DB.prepare('UPDATE sl_libs SET name=?,settings=?,updated=? WHERE id=?').bind(name, JSON.stringify(s), now(), o.id).run(); return json({ ok: true, name, settings: s }); }
      if (m === 'DELETE') { if (o.owner_id !== u.id) bad('Only the person who started this library can delete it.', 403); await removeLib(env, o.id); return json({ ok: true }); }
    }
    if (sub === 'kiosk' && m === 'POST') {
      await libOf(env, o.id, u, 'manager'); const b = await B(); let k = null;
      if (b.on) { k = b.rotate ? null : o.kiosk; for (let i = 0; i < 8 && !k; i++) { const c = rid(22); if (!(await env.DB.prepare('SELECT 1 FROM sl_libs WHERE kiosk=?').bind(c).first())) k = c; } }
      await env.DB.prepare('UPDATE sl_libs SET kiosk=? WHERE id=?').bind(k, o.id).run(); return json({ kiosk: k || '' });
    }
    if (sub === 'people') {
      if (seg[3] === 'find' && m === 'GET') { await libOf(env, o.id, u, 'editor'); await ipLimit(env, req, 'slpf', 600); const pr = await personBySid(env, o, url.searchParams.get('sid')); if (!pr) bad('Nobody on the roster has that ID number.', 404); return json({ id: pr.id, name: pr.name, grp: pr.grp }); }
      await libOf(env, o.id, u, 'manager');
      if (seg.length === 3 && m === 'POST') {
        const b = await B(), list = (Array.isArray(b.people) ? b.people : [b]).slice(0, 1500); let added = 0, updated = 0; const bad2 = [];
        if ((await env.DB.prepare('SELECT COUNT(*) n FROM sl_people WHERE lib_id=?').bind(o.id).first()).n + list.length > 5000) bad('A roster can hold up to 5,000 people.');
        for (const v of list) {
          const name = clean(v && v.name, 120).replace(/\s+/g, ' '), grp = clean(v && v.grp, 120); let sid = cleanSid(v && v.sid);
          if (!name) { if (sid) bad2.push(sid); continue; }
          const had = sid ? await personBySid(env, o, sid) : null;
          if (had) { await env.DB.prepare('UPDATE sl_people SET name=?,grp=? WHERE id=?').bind(name, grp || had.grp, had.id).run(); updated++; continue; }
          if (!sid) sid = await freshSid(env, o);
          await env.DB.prepare('INSERT INTO sl_people (id,lib_id,sid,name,grp,created) VALUES (?,?,?,?,?,?)').bind(rid(14), o.id, sid, name, grp, now()).run(); added++;
        }
        const r = await detail(env, await env.DB.prepare('SELECT * FROM sl_libs WHERE id=?').bind(o.id).first(), role, u); return json({ lib: r, added, updated, skipped: bad2 });
      }
      if (seg[3] === 'remove' && m === 'POST') { const b = await B(), ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 5000).map(x => clean(x, 40));
        for (let i = 0; i < ids.length; i += 50) await env.DB.batch(ids.slice(i, i + 50).map(id => env.DB.prepare('DELETE FROM sl_people WHERE id=? AND lib_id=?').bind(id, o.id)));
        return again(); }
      if (seg[3] && m === 'PUT') { const pr = await env.DB.prepare('SELECT * FROM sl_people WHERE id=? AND lib_id=?').bind(clean(seg[3], 40), o.id).first(); if (!pr) bad('That person isn’t on the roster any more.', 404);
        const b = await B(), name = clean(b.name, 120).replace(/\s+/g, ' ') || pr.name, sid = cleanSid(b.sid) || pr.sid;
        if (sid !== pr.sid && await personBySid(env, o, sid)) bad(`Someone else already has ID ${sid}.`, 409);
        await env.DB.prepare('UPDATE sl_people SET sid=?,name=?,grp=? WHERE id=?').bind(sid, name, clean(b.grp, 120), pr.id).run(); return again(); }
    }
    if (sub === 'isbn' && seg[3] && m === 'GET') {
      await libOf(env, o.id, u, 'editor'); const isbn = clean(seg[3], 20).replace(/[^0-9]/g, '');
      if (!isbnOk(isbn)) bad('That isn’t a book barcode (ISBN). Scan the barcode on the back cover that starts with 978 or 979.');
      await ipLimit(env, req, 'slisbn', 600);
      return json(await lookupIsbn(isbn));
    }
    if (sub === 'code' && m === 'POST') {
      await libOf(env, o.id, u, 'manager'); let code; for (let i = 0; i < 8 && !code; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM sl_libs WHERE code=?').bind(c).first())) code = c; }
      await env.DB.prepare('UPDATE sl_libs SET code=? WHERE id=?').bind(code, o.id).run(); return json({ code });
    }
    if (sub === 'members' && seg[3]) {
      const uid = clean(seg[3], 40);
      if (m === 'DELETE') {
        if (uid !== u.id) await libOf(env, o.id, u, 'manager');
        if (uid === o.owner_id) bad(uid === u.id ? 'You started this library, so you can’t leave it. Delete it instead.' : 'The person who started this library can’t be removed.', 403);
        await env.DB.prepare('DELETE FROM sl_members WHERE lib_id=? AND user_id=?').bind(o.id, uid).run(); return json({ ok: true });
      }
      if (m === 'PUT') {
        await libOf(env, o.id, u, 'manager'); const b = await B(); if (!RANK.hasOwnProperty(b.role)) bad('Pick manager, editor or viewer.');
        if (uid === o.owner_id && b.role !== 'manager') bad('The person who started this library is always a manager.', 403);
        await env.DB.prepare('UPDATE sl_members SET role=? WHERE lib_id=? AND user_id=?').bind(b.role, o.id, uid).run(); return json({ ok: true });
      }
    }
    // ----- titles and copies -----
    if (sub === 'titles') {
      if (seg.length === 3 && m === 'POST') {
        await libOf(env, o.id, u, 'editor'); const b = await B(), list = Array.isArray(b.titles) ? b.titles.slice(0, 500) : [b];
        if ((await env.DB.prepare('SELECT COUNT(*) n FROM sl_titles WHERE lib_id=?').bind(o.id).first()).n + list.length > MAX_TITLES) bad(`A library can hold up to ${MAX_TITLES} titles.`);
        const made = [];
        for (const v of list) {
          const title = clean(v && v.title, 200); if (!title) { if (list.length === 1) bad('Type the title first.'); continue; }
          const mgr = role === 'manager', td = cleanTitle(v.data || v, set.approve && !mgr ? { ok: false } : {}, mgr);
          if (set.approve && !mgr) td.ok = false; if (mgr && td.ok !== false && set.approve) { td.okBy = uname(u); td.okAt = now(); }
          const id = rid(14); await env.DB.prepare('INSERT INTO sl_titles (id,lib_id,title,author,data,created,updated) VALUES (?,?,?,?,?,?,?)').bind(id, o.id, title, clean(v.author, 160), JSON.stringify(td), now(), now()).run();
          await addCopies(env, o, set, id, int(v.copies ?? 1, 0, 200), v.copy || {}); made.push(id);
        }
        await touch(); const r = await again(); return r;
      }
      const t = await env.DB.prepare('SELECT * FROM sl_titles WHERE id=? AND lib_id=?').bind(clean(seg[3], 40), o.id).first(); if (!t) bad('That title isn’t in this library any more.', 404);
      if (seg.length === 4 && m === 'PUT') { await libOf(env, o.id, u, 'editor'); const b = await B(); const title = clean(b.title, 200) || t.title;
        await env.DB.prepare('UPDATE sl_titles SET title=?,author=?,data=?,updated=? WHERE id=?').bind(title, clean(b.author, 160), JSON.stringify(cleanTitle(b.data, parseJ(t.data, {}), role === 'manager')), now(), t.id).run(); await touch(); return again(); }
      if (seg[4] === 'ok' && m === 'POST') { await libOf(env, o.id, u, 'manager'); const b = await B(), d = parseJ(t.data, {});
        if (b.ok === false) { d.ok = false; delete d.okBy; delete d.okAt; } else { delete d.ok; d.okBy = uname(u); d.okAt = now(); }
        if (b.lock != null) { if (b.lock) { d.lock = true; const w = clean(b.lockWhy, 160); if (w) d.lockWhy = w; else delete d.lockWhy; } else { delete d.lock; delete d.lockWhy; } }
        await env.DB.prepare('UPDATE sl_titles SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), t.id).run(); await touch(); return again(); }
      if (seg.length === 4 && m === 'DELETE') { await libOf(env, o.id, u, 'editor');
        if ((await env.DB.prepare("SELECT COUNT(*) n FROM sl_copies WHERE title_id=? AND data LIKE '%\"out\"%'").bind(t.id).first()).n) bad('Some copies are checked out. Check them in first.', 409);
        await env.DB.batch([env.DB.prepare('DELETE FROM sl_copies WHERE title_id=?').bind(t.id), env.DB.prepare('DELETE FROM sl_loans WHERE title_id=?').bind(t.id), env.DB.prepare('DELETE FROM sl_titles WHERE id=?').bind(t.id)]); await touch(); return again(); }
      if (seg[4] === 'copies' && m === 'POST') { await libOf(env, o.id, u, 'editor'); const b = await B(); await addCopies(env, o, set, t.id, int(b.n || 1, 1, 200), b.copy || {}); await touch(); return again(); }
      if (seg[4] === 'history' && m === 'GET') { await libOf(env, o.id, u, 'editor');
        const rows = (await env.DB.prepare('SELECT l.*,c.tag FROM sl_loans l LEFT JOIN sl_copies c ON c.id=l.copy_id WHERE l.title_id=? ORDER BY l.out DESC LIMIT 300').bind(t.id).all()).results;
        return json({ loans: rows.map(r => ({ tag: r.tag || '', who: r.who, grp: r.grp, out: r.out, due: r.due, back: r.back, by_out: r.by_out, by_back: r.by_back })) }); }
    }
    if (sub === 'copies' && seg[3]) {
      const c = await env.DB.prepare('SELECT * FROM sl_copies WHERE id=? AND lib_id=?').bind(clean(seg[3], 40), o.id).first(); if (!c) bad('That copy isn’t in this library any more.', 404);
      await libOf(env, o.id, u, 'editor'); const old = parseJ(c.data, {});
      if (m === 'PUT') { const b = await B(); let tag = clean(b.tag, 40) || c.tag;
        if (tag !== c.tag && await env.DB.prepare('SELECT 1 FROM sl_copies WHERE lib_id=? AND tag=?').bind(o.id, tag).first()) bad(`Another copy already has the tag ${tag}.`, 409);
        const state = CSTATES.includes(b.state) ? b.state : c.state;
        await env.DB.prepare('UPDATE sl_copies SET tag=?,state=?,data=?,updated=? WHERE id=?').bind(tag, state, JSON.stringify(cleanCopy(b.data, old)), now(), c.id).run(); await touch(); return again(); }
      if (m === 'DELETE') { if (old.out) bad('This copy is checked out. Check it in first.', 409); await env.DB.batch([env.DB.prepare('DELETE FROM sl_copies WHERE id=?').bind(c.id), env.DB.prepare('DELETE FROM sl_loans WHERE copy_id=?').bind(c.id)]); await touch(); return again(); }
    }
    // ----- checking out and in -----
    if ((sub === 'out' || sub === 'in') && m === 'POST') {
      await libOf(env, o.id, u, 'editor'); const b = await B(), ids = (Array.isArray(b.copies) ? b.copies : []).slice(0, 300).map(x => clean(x, 40));
      if (!ids.length) bad('Pick at least one copy.');
      let who = clean(b.who, 120), grp = clean(b.grp, 120), pid = '', sid = ''; const due = isDate(b.due), note = clean(b.note, 300), by = uname(u); let n = 0; const skipped = [];
      if (sub === 'out') {
        const pr = b.pid ? await env.DB.prepare('SELECT * FROM sl_people WHERE id=? AND lib_id=?').bind(clean(b.pid, 40), o.id).first() : b.sid ? await personBySid(env, o, b.sid) : null;
        if ((b.pid || b.sid) && !pr) bad('Nobody on the roster has that ID number.', 404);
        if (pr) { who = pr.name; pid = pr.id; sid = pr.sid; if (!grp) grp = pr.grp; }
        if (!who) bad('Who is taking the script?');
        if (set.rosterOnly && !pr && role !== 'manager') bad('Only students on the roster can check out scripts. Use their ID number, or ask a manager to add them.', 403);
      }
      for (const id of ids) {
        const c = await env.DB.prepare('SELECT * FROM sl_copies WHERE id=? AND lib_id=?').bind(id, o.id).first(); if (!c) continue; const d = parseJ(c.data, {});
        if (sub === 'out') {
          if (d.out) { skipped.push(c.tag); continue; } if (c.state === 'lost' || c.state === 'retired') { skipped.push(c.tag); continue; }
          const td = parseJ((await env.DB.prepare('SELECT data FROM sl_titles WHERE id=?').bind(c.title_id).first() || {}).data, {});
          if (!allowed(td) && role !== 'manager') { skipped.push(`${c.tag} (${whyNot(td)})`); continue; }
          d.out = Object.assign({ who, grp, due, note, at: now(), by }, pid ? { pid } : {});
          await env.DB.batch([env.DB.prepare('UPDATE sl_copies SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), c.id),
            env.DB.prepare('INSERT INTO sl_loans (lib_id,copy_id,title_id,who,grp,out,due,by_out) VALUES (?,?,?,?,?,?,?,?)').bind(o.id, c.id, c.title_id, who, grp, now(), due, by)]);
        } else {
          if (!d.out) { if (d.chk) { delete d.chk; await env.DB.prepare('UPDATE sl_copies SET data=? WHERE id=?').bind(JSON.stringify(d), c.id).run(); n++; continue; } skipped.push(c.tag); continue; } delete d.out; delete d.chk; const state = b.state && CSTATES.includes(b.state) ? b.state : c.state === 'lost' ? 'ok' : c.state;
          if (b.cond) d.cond = clean(b.cond, 20);
          await env.DB.batch([env.DB.prepare('UPDATE sl_copies SET data=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), state, now(), c.id),
            env.DB.prepare('UPDATE sl_loans SET back=?,by_back=? WHERE copy_id=? AND back IS NULL').bind(now(), by, c.id)]);
        }
        n++;
      }
      await touch(); const r = await detail(env, await env.DB.prepare('SELECT * FROM sl_libs WHERE id=?').bind(o.id).first(), role, u);
      return json({ lib: r, n, skipped });
    }
    // ----- rental materials -----
    if (sub === 'rentals') {
      await libOf(env, o.id, u, 'editor');
      if (seg.length === 3 && m === 'POST') {
        if ((await env.DB.prepare('SELECT COUNT(*) n FROM sl_rentals WHERE lib_id=?').bind(o.id).first()).n >= MAX_RENTALS) bad(`A library can keep up to ${MAX_RENTALS} rentals. Delete old ones first.`);
        const b = await B(), d = cleanRental(b.data); if (!d.title) bad('Type the show’s title first.');
        const id = rid(14), num = 'R-' + pad(await bump(env, o, 'rseq'));
        await env.DB.prepare('INSERT INTO sl_rentals (id,lib_id,num,status,data,created,updated) VALUES (?,?,?,?,?,?,?)').bind(id, o.id, num, RSTAT.includes(b.status) ? b.status : 'ordered', JSON.stringify(d), now(), now()).run();
        await touch(); const r = await detail(env, await env.DB.prepare('SELECT * FROM sl_libs WHERE id=?').bind(o.id).first(), role, u); return json({ lib: r, id });
      }
      const r = await env.DB.prepare('SELECT * FROM sl_rentals WHERE id=? AND lib_id=?').bind(clean(seg[3], 40), o.id).first(); if (!r) bad('That rental isn’t here any more.', 404);
      if (m === 'PUT') { const b = await B(), d = cleanRental(b.data); if (!d.title) bad('Type the show’s title first.');
        await env.DB.prepare('UPDATE sl_rentals SET status=?,data=?,updated=? WHERE id=?').bind(RSTAT.includes(b.status) ? b.status : r.status, JSON.stringify(d), now(), r.id).run(); await touch(); return again(); }
      if (m === 'DELETE') { await env.DB.prepare('DELETE FROM sl_rentals WHERE id=?').bind(r.id).run(); await touch(); return again(); }
    }
    bad('Not found.', 404);
  };
  async function removeLib(env, id) {
    await env.DB.batch(['sl_copies', 'sl_titles', 'sl_loans', 'sl_rentals', 'sl_people', 'sl_members'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE lib_id=?`).bind(id)).concat([env.DB.prepare('DELETE FROM sl_libs WHERE id=?').bind(id)]));
  }
  route.cron = cron;
  route.deleteUser = async (env, uid) => {
    for (const r of (await env.DB.prepare('SELECT id FROM sl_libs WHERE owner_id=?').bind(uid).all()).results) await removeLib(env, r.id);
    await env.DB.prepare('DELETE FROM sl_members WHERE user_id=?').bind(uid).run();
  };
  route.exportUser = async (env, uid) => {
    const out = [];
    for (const l of (await env.DB.prepare('SELECT l.*,m.role FROM sl_members m JOIN sl_libs l ON l.id=m.lib_id WHERE m.user_id=?').bind(uid).all()).results) {
      const titles = (await env.DB.prepare('SELECT id,title,author,data FROM sl_titles WHERE lib_id=?').bind(l.id).all()).results;
      const copies = (await env.DB.prepare('SELECT title_id,tag,state,data FROM sl_copies WHERE lib_id=?').bind(l.id).all()).results;
      out.push({ name: l.name, role: l.role, titles: titles.map(t => ({ title: t.title, author: t.author, data: parseJ(t.data, {}), copies: copies.filter(c => c.title_id === t.id).map(c => ({ tag: c.tag, state: c.state, data: parseJ(c.data, {}) })) })),
        rentals: l.role === 'manager' ? (await env.DB.prepare('SELECT num,status,data FROM sl_rentals WHERE lib_id=?').bind(l.id).all()).results.map(r => ({ num: r.num, status: r.status, data: parseJ(r.data, {}) })) : undefined,
        roster: l.role === 'manager' ? (await env.DB.prepare('SELECT sid,name,grp FROM sl_people WHERE lib_id=?').bind(l.id).all()).results : undefined });
    }
    return out;
  };
  return route;
}
