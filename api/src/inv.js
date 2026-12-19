// ---------- theatre inventory: every department's stock, checkouts, rentals, loans, borrowing and invoices ----------
// A team ("inventory") has managers, editors and viewers. Managers run rentals and invoices; editors keep the
// stock list and check things in and out; viewers can look things up. Renters sign agreements online from a
// private link (no account), and anyone can browse a public catalog if the managers turn it on.
const DEPTS = ['costume', 'props', 'furniture', 'scenic', 'lighting', 'sound', 'rigging', 'wigs', 'tools', 'other'];
const PREFIX = { costume: 'C', props: 'P', furniture: 'F', scenic: 'S', lighting: 'L', sound: 'A', rigging: 'R', wigs: 'W', tools: 'T', other: 'O' };
const RANK = { viewer: 0, editor: 1, manager: 2 };
const STATES = ['ok', 'repair', 'lost', 'retired'];
const UNITS = ['day', 'week', 'run', 'flat'];
const KINDS = ['rent', 'loan', 'borrow', 'hold'];
const RSTAT = ['request', 'draft', 'sent', 'signed', 'held', 'out', 'returned', 'closed', 'cancelled'];
const STR = ['cat', 'tags', 'color', 'period', 'size', 'cut', 'fabric', 'mat', 'style', 'dims', 'mfr', 'model', 'serial', 'type', 'watt', 'lens', 'wll', 'insp', 'len', 'loc', 'cond', 'src', 'bought', 'care', 'svc'];
const MEAS = ['chest', 'waist', 'hip', 'inseam', 'neck', 'sleeve', 'girth', 'length', 'head', 'shoe'];
const MAX_ITEMS = 6000, MAX_PHOTOS = 4, MAX_IMG = 450_000, MAX_THUMB = 40_000, MAX_DB_PHOTO_BYTES = 40_000_000;

export function makeInv(H) {
  const { json, bad, need, clean, cleanML, rid, parseJ, body, newCode, ipLimit, guessCheck } = H;
  const now = () => Date.now();
  const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
  const num = (v, lo = 0, hi = 1e7) => { const n = Math.round(Number(String(v ?? '').replace(/[$,]/g, '')) * 100) / 100; return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; };
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
  const email = v => { v = clean(v, 200).toLowerCase(); return /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(v) ? v : ''; };
  const url = v => { v = clean(v, 400); return /^https:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; };
  const pad = (n, w = 4) => String(n).padStart(w, '0');

  // ----- cleaning what the browser sends -----
  function cleanSettings(v, old) {
    v = v && typeof v === 'object' ? v : {}; old = old || {};
    const c = v.contact && typeof v.contact === 'object' ? v.contact : {};
    const locs = (Array.isArray(v.locs) ? v.locs : []).slice(0, 400).map(l => ({ id: clean(l && l.id, 20) || rid(6), name: clean(l && l.name, 80) })).filter(l => l.name);
    return {
      contact: { name: clean(c.name, 120), email: email(c.email), phone: clean(c.phone, 40), addr: cleanML(c.addr, 400), web: url(c.web) },
      depts: (Array.isArray(v.depts) ? v.depts : DEPTS).filter(d => DEPTS.includes(d)),
      locs, terms: cleanML(v.terms, 12000), tax: num(v.tax, 0, 30), payTo: cleanML(v.payTo, 1000), payUrl: url(v.payUrl),
      invNote: cleanML(v.invNote, 1000), catNote: cleanML(v.catNote, 1000), credit: clean(v.credit, 200),
      rpre: clean(v.rpre, 8).replace(/[^A-Za-z0-9-]/g, '') || 'R', npre: clean(v.npre, 8).replace(/[^A-Za-z0-9-]/g, '') || 'INV',
      reqOn: v.reqOn !== false, remind: v.remind !== false, digest: v.digest !== false,
      counts: old.counts && typeof old.counts === 'object' ? old.counts : {},
    };
  }
  function cleanItemData(v, old) {
    v = v && typeof v === 'object' ? v : {}; old = old || {};
    const d = {};
    for (const k of STR) { const s = clean(v[k], 200); if (s) d[k] = s; }
    const notes = cleanML(v.notes, 3000), priv = cleanML(v.priv, 2000), desc = cleanML(v.desc, 600);
    if (notes) d.notes = notes; if (priv) d.priv = priv; if (desc) d.desc = desc;
    for (const k of ['val', 'cost', 'rate']) { if (v[k] !== '' && v[k] != null) { const n = num(v[k]); if (n) d[k] = n; } }
    d.rateU = UNITS.includes(v.rateU) ? v.rateU : 'week';
    const m = v.m && typeof v.m === 'object' ? v.m : {}, mo = {};
    for (const k of MEAS) { const s = clean(m[k], 20); if (s) mo[k] = s; }
    if (Object.keys(mo).length) d.m = mo;
    // kept by the server: photos and what's checked out
    const keep = Array.isArray(old.photos) ? old.photos : [];
    d.photos = Array.isArray(v.photos) ? v.photos.filter(p => keep.includes(p)).concat(keep.filter(p => !v.photos.includes(p))) : keep;
    d.outs = Array.isArray(old.outs) ? old.outs : [];
    if (Array.isArray(old.maint) && old.maint.length) d.maint = old.maint;
    if (v.kit) d.kit = true; const par = clean(v.parent, 40); if (par) d.parent = par;
    if (old.counted) d.counted = old.counted;
    return d;
  }
  function cleanRental(v, kind) {
    v = v && typeof v === 'object' ? v : {};
    const w = v.who && typeof v.who === 'object' ? v.who : {};
    const lines = (Array.isArray(v.lines) ? v.lines : []).slice(0, 250).map(l => {
      l = l && typeof l === 'object' ? l : {};
      return { id: clean(l.id, 20) || rid(8), item: clean(l.item, 40), name: clean(l.name, 160), tag: clean(l.tag, 40), qty: int(l.qty || 1, 1, 9999),
        rate: kind === 'rent' ? num(l.rate) : 0, unit: UNITS.includes(l.unit) ? l.unit : 'week', val: num(l.val), note: clean(l.note, 300),
        back: l.back == null || l.back === '' ? null : int(l.back, 0, 9999), cond: clean(l.cond, 60), dmg: num(l.dmg), dnote: clean(l.dnote, 300) };
    }).filter(l => l.name);
    return {
      who: { name: clean(w.name, 120), org: clean(w.org, 160), email: email(w.email), phone: clean(w.phone, 40), addr: cleanML(w.addr, 400) },
      show: clean(v.show, 160), out: isDate(v.out), due: isDate(v.due), lines,
      fees: (Array.isArray(v.fees) ? v.fees : []).slice(0, 20).map(f => ({ name: clean(f && f.name, 80), amt: num(f && f.amt, -1e6, 1e6) })).filter(f => f.name),
      dep: num(v.dep), tax: num(v.tax, 0, 30), late: num(v.late), terms: cleanML(v.terms, 12000), msg: cleanML(v.msg, 2000), notes: cleanML(v.notes, 3000),
      reqNote: cleanML(v.reqNote, 2000), prod: clean(v.prod, 40), pname: clean(v.pname, 120),
    };
  }
  // What the renter agrees to. Changing any of it after they sign clears the signature.
  const agreed = (r, d) => JSON.stringify({ kind: r.kind, who: d.who, show: d.show, out: d.out, due: d.due, lines: d.lines.map(l => [l.item, l.name, l.tag, l.qty, l.rate, l.unit, l.val, l.note]), fees: d.fees, dep: d.dep, tax: d.tax, terms: d.terms });
  async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''); }
  function cleanInvoice(v) {
    v = v && typeof v === 'object' ? v : {};
    const t = v.to && typeof v.to === 'object' ? v.to : {};
    return {
      to: { name: clean(t.name, 120), org: clean(t.org, 160), email: email(t.email), addr: cleanML(t.addr, 400) },
      date: isDate(v.date), due: isDate(v.due), rnum: clean(v.rnum, 30), show: clean(v.show, 160),
      lines: (Array.isArray(v.lines) ? v.lines : []).slice(0, 250).map(l => ({ d: clean(l && l.d, 240), qty: num(l && l.qty, -1e5, 1e5), amt: num(l && l.amt, -1e6, 1e6) })).filter(l => l.d),
      tax: num(v.tax, 0, 30), notes: cleanML(v.notes, 2000),
      pays: (Array.isArray(v.pays) ? v.pays : []).slice(0, 60).map(p => ({ id: clean(p && p.id, 20) || rid(8), date: isDate(p && p.date), amt: num(p && p.amt, -1e6, 1e6), method: clean(p && p.method, 40), note: clean(p && p.note, 200) })).filter(p => p.amt),
    };
  }
  const totals = d => { const sub = Math.round(d.lines.reduce((t, l) => t + l.qty * l.amt, 0) * 100) / 100, tax = Math.round(sub * (d.tax || 0)) / 100, total = Math.round((sub + tax) * 100) / 100, paid = Math.round(d.pays.reduce((t, p) => t + p.amt, 0) * 100) / 100; return { sub, tax, total, paid, bal: Math.round((total - paid) * 100) / 100 }; };

  // ----- access -----
  async function orgOf(env, id, u, min = 'viewer') {
    const o = await env.DB.prepare('SELECT * FROM inv_orgs WHERE id=?').bind(clean(id, 40)).first(); if (!o) bad('Inventory not found.', 404);
    const m = await env.DB.prepare('SELECT role FROM inv_members WHERE org_id=? AND user_id=?').bind(o.id, u.id).first();
    if (!m) bad('You’re not on this inventory’s team. Join it with its code.', 403);
    if (RANK[m.role] < RANK[min]) bad(min === 'manager' ? 'Only a manager can do that.' : 'Ask a manager to let you edit this inventory.', 403);
    return { o, role: m.role, set: parseJ(o.settings, {}) };
  }
  const itemOut = (r, role) => { const d = parseJ(r.data, {}); if (RANK[role] < 1) { delete d.priv; delete d.cost; } return { id: r.id, tag: r.tag, dept: r.dept, name: r.name, qty: r.qty, state: r.state, public: !!r.public, data: d, updated: r.updated }; };
  const rentalOut = r => ({ id: r.id, num: r.num, kind: r.kind, status: r.status, token: r.token, data: parseJ(r.data, {}), sig: sigOut(parseJ(r.sig, null), true), lsig: sigOut(parseJ(r.lsig, null), true), created: r.created, updated: r.updated });
  const sigOut = (s, full) => s ? Object.assign({ name: s.name, at: s.at, img: s.img, hash: s.hash, typed: !!s.typed }, s.email ? { email: s.email } : {}, full ? { ip: s.ip, ua: s.ua, by: s.by } : {}) : null;
  const invoiceOut = r => { const d = parseJ(r.data, {}); return { id: r.id, num: r.num, rental_id: r.rental_id, status: r.status, token: r.token, data: d, totals: totals(Object.assign({ lines: [], pays: [] }, d)), created: r.created, updated: r.updated }; };
  async function getItem(env, o, id) { const r = await env.DB.prepare('SELECT * FROM inv_items WHERE id=? AND org_id=?').bind(clean(id, 40), o.id).first(); if (!r) bad('That item isn’t in this inventory any more.', 404); return r; }
  async function logIt(env, o, item, u, what) { await env.DB.prepare('INSERT INTO inv_log (org_id,item_id,at,who,what) VALUES (?,?,?,?,?)').bind(o.id, item, now(), clean(u && (u.name || String(u.email || '').split('@')[0]) || u, 80), clean(what, 400)).run(); }
  const uname = u => u.name || String(u.email).split('@')[0];
  async function bump(env, o, col) { const r = await env.DB.prepare(`UPDATE inv_orgs SET ${col}=${col}+1 WHERE id=? RETURNING ${col} AS n`).bind(o.id).first(); return r.n; }
  async function freshTag(env, o, dept) {
    for (let i = 0; i < 20; i++) { const t = PREFIX[dept] + '-' + pad(await bump(env, o, 'iseq')); if (!(await env.DB.prepare('SELECT 1 FROM inv_items WHERE org_id=? AND tag=?').bind(o.id, t).first())) return t; }
    bad('Couldn’t number this item. Give it a tag yourself.');
  }
  async function managers(env, o) { return (await env.DB.prepare("SELECT u.email FROM inv_members m JOIN users u ON u.id=m.user_id WHERE m.org_id=? AND m.role='manager'").bind(o.id).all()).results.map(r => r.email).filter(e => e && !/@lms\.invalid$/.test(e)); }
  async function mail(env, to, subject, text, opt = {}) {
    if (env.DEV_SHOW_CODE) console.log('MAIL', JSON.stringify({ to, subject, text: text.slice(0, 400), from: opt.from, reply: opt.reply }));
    if (!env.RESEND_API_KEY || !env.EMAIL_FROM || !to.length) return;
    const addr = (String(env.EMAIL_FROM).match(/<([^>]+)>/) || [, env.EMAIL_FROM])[1];
    try { const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ from: `"${String(opt.from || 'Theatre Inventory').replace(/["<>\r\n]/g, '').slice(0, 80)}" <${addr}>`, to: to.slice(0, 10), subject, text }, opt.reply ? { reply_to: opt.reply } : {})) }); if (!r.ok) console.error('inventory email failed', r.status); } catch (e) { console.error('inventory email failed', e); }
  }
  const hub = env => (env.HUB_URL || 'https://labs.mchstheatre.com').replace(/\/+$/, '');
  const pageUrl = (env, q) => `${hub(env)}/inventory.html?${q}`;

  // ----- photos (Cloudflare R2 when the bucket is bound, otherwise in the database) -----
  function dataUrl(s, max) {
    const m = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(String(s || '')); if (!m) bad('That picture couldn’t be read. Try a JPEG or PNG.');
    const bytes = Math.floor(m[2].length * 3 / 4); if (bytes > max) bad('That picture is too big even after shrinking. Try a smaller one.', 413);
    return { type: m[1], b64: m[2], bytes };
  }
  const b64bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function delPhotos(env, ids) {
    if (!ids.length) return;
    if (env.INV_PHOTOS) { try { await env.INV_PHOTOS.delete(ids.flatMap(id => ['p/' + id, 't/' + id])); } catch (e) { console.error(e); } }
    for (const id of ids) {
      const p = await env.DB.prepare('SELECT org_id,bytes,data FROM inv_photos WHERE id=?').bind(id).first(); if (!p) continue;
      if (p.data) await env.DB.prepare('UPDATE inv_orgs SET pbytes=MAX(0,pbytes-?) WHERE id=?').bind(p.bytes, p.org_id).run();
      await env.DB.prepare('DELETE FROM inv_photos WHERE id=?').bind(id).run();
    }
  }
  async function servePhoto(env, id, thumb) {
    id = clean(id, 40); const p = await env.DB.prepare('SELECT type,data,thumb FROM inv_photos WHERE id=?').bind(id).first();
    if (!p) return new Response('Not found', { status: 404 });
    const h = { 'Content-Type': p.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' };
    if (p.data == null && env.INV_PHOTOS) { const o = await env.INV_PHOTOS.get((thumb ? 't/' : 'p/') + id); if (!o) return new Response('Not found', { status: 404 }); return new Response(o.body, { headers: h }); }
    const s = thumb ? p.thumb : p.data; if (!s) return new Response('Not found', { status: 404 });
    return new Response(b64bin(s), { headers: h });
  }

  // ----- checking things out and in -----
  const avail = (row, d) => row.qty - (d.outs || []).reduce((t, x) => t + x.qty, 0);
  async function addOut(env, o, row, out, force) {
    const d = parseJ(row.data, {}); d.outs = d.outs || [];
    if (row.state !== 'ok' && !force) bad(`${row.name} (${row.tag}) is marked ${row.state === 'repair' ? 'needs repair' : row.state}.`, 409);
    if (avail(row, d) < out.qty && !force) bad(`Only ${Math.max(0, avail(row, d))} of ${row.name} (${row.tag}) ${avail(row, d) === 1 ? 'is' : 'are'} in.`, 409);
    d.outs.push(out); await env.DB.prepare('UPDATE inv_items SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), row.id).run();
  }

  // ----- public pages: catalog, rental requests, agreements and invoices -----
  async function publicRoutes(req, env, seg, m) {
    if (seg[1] === 'p' && seg[2] && m === 'GET') { const t = /\.t$/.test(seg[2]); return servePhoto(env, seg[2].replace(/\.t$/, ''), t); }
    if (seg[1] === 'pub' && seg[2]) {
      const o = await env.DB.prepare('SELECT * FROM inv_orgs WHERE pub=?').bind(clean(seg[2], 12).toUpperCase()).first();
      if (!o) { await (await guessCheck(env, req, 'catalog', 60))(); bad('This catalog isn’t open. Check the link with the theatre.', 404); }
      const set = parseJ(o.settings, {});
      if (seg.length === 3 && m === 'GET') {
        const rows = (await env.DB.prepare("SELECT * FROM inv_items WHERE org_id=? AND public=1 AND state='ok' ORDER BY dept,name LIMIT 6000").bind(o.id).all()).results;
        const items = rows.map(r => { const d = parseJ(r.data, {}); const pick = {}; for (const k of ['cat', 'size', 'cut', 'period', 'color', 'dims', 'mat', 'style', 'mfr', 'model', 'type', 'desc', 'rate', 'rateU', 'val', 'm']) if (d[k] != null) pick[k] = d[k]; return { id: r.id, tag: r.tag, dept: r.dept, name: r.name, qty: r.qty, avail: Math.max(0, avail(r, d)), data: pick, photos: (d.photos || []).slice(0, MAX_PHOTOS) }; });
        return json({ name: o.name, contact: set.contact || {}, note: set.catNote || '', reqOn: set.reqOn !== false, depts: set.depts || DEPTS, items });
      }
      if (seg[3] === 'request' && m === 'POST') {
        if (set.reqOn === false) bad('This theatre isn’t taking requests online. Contact them directly.', 403);
        await ipLimit(env, req, 'invreq', 8);
        const b = await body(req); if (b.website) return json({ ok: true }); // a field people can't see; robots fill it in
        const n = (await env.DB.prepare("SELECT COUNT(*) n FROM inv_rentals WHERE org_id=? AND status='request' AND created>?").bind(o.id, now() - 3600000).first()).n;
        if (n >= 15) bad('This theatre has a lot of requests right now. Try again later, or contact them directly.', 429);
        const who = { name: clean(b.name, 120), org: clean(b.org, 160), email: email(b.email), phone: clean(b.phone, 40) };
        if (!who.name || !who.email) bad('Add your name and a working email address.');
        const want = (Array.isArray(b.items) ? b.items : []).slice(0, 80);
        if (!want.length) bad('Pick at least one item first.');
        const lines = [];
        for (const w of want) { const r = await env.DB.prepare('SELECT * FROM inv_items WHERE id=? AND org_id=? AND public=1').bind(clean(w && w.id, 40), o.id).first(); if (!r) continue; const d = parseJ(r.data, {}); lines.push({ id: rid(8), item: r.id, name: r.name, tag: r.tag, qty: int(w.qty || 1, 1, r.qty), rate: d.rate || 0, unit: d.rateU || 'week', val: d.val || 0 }); }
        if (!lines.length) bad('Those items aren’t available any more.');
        const data = cleanRental({ who, show: b.show, out: b.out, due: b.due, lines, reqNote: b.note, terms: set.terms || '', tax: set.tax || 0 }, 'rent');
        const id = rid(14), num = (set.rpre || 'R') + '-' + pad(await bump(env, o, 'rseq'));
        await env.DB.prepare('INSERT INTO inv_rentals (id,org_id,num,kind,status,data,created,updated) VALUES (?,?,?,?,?,?,?,?)').bind(id, o.id, num, 'rent', 'request', JSON.stringify(data), now(), now()).run();
        await mail(env, await managers(env, o), `Rental request ${num} from ${who.name}`, `${who.name}${who.org ? ' (' + who.org + ')' : ''} asked to rent from ${o.name}.\n\n${lines.map(l => `• ${l.qty} × ${l.name} (${l.tag})`).join('\n')}\n\nDates: ${data.out || '?'} to ${data.due || '?'}\nEmail: ${who.email}${who.phone ? '\nPhone: ' + who.phone : ''}${data.reqNote ? '\n\nNote: ' + data.reqNote : ''}\n\nOpen it: ${pageUrl(env, 'org=' + o.id + '&r=' + id)}`);
        return json({ ok: true, num });
      }
    }
    if (seg[1] === 'a' && seg[2]) {
      const r = await env.DB.prepare('SELECT * FROM inv_rentals WHERE token=?').bind(clean(seg[2], 60)).first();
      if (!r || r.status === 'cancelled') bad('This agreement link doesn’t work any more. Ask the theatre for a new one.', 404);
      const o = await env.DB.prepare('SELECT name,settings FROM inv_orgs WHERE id=?').bind(r.org_id).first(); const set = parseJ(o.settings, {}), d = parseJ(r.data, {});
      if (seg.length === 3 && m === 'GET') {
        delete d.notes; delete d.reqNote; d.lines.forEach(l => { delete l.back; delete l.cond; delete l.dmg; delete l.dnote; });
        return json({ org: o.name, contact: set.contact || {}, num: r.num, kind: r.kind, status: r.status, data: d, sig: sigOut(parseJ(r.sig, null)), lsig: sigOut(parseJ(r.lsig, null)), credit: set.credit || '' });
      }
      if (seg[3] === 'sign' && m === 'POST') {
        await ipLimit(env, req, 'invsig', 20);
        if (r.status !== 'sent') bad(r.sig ? 'This agreement is already signed.' : 'This agreement isn’t ready to sign. Ask the theatre to send it again.', 409);
        const b = await body(req), name = clean(b.name, 120);
        if (!b.agree) bad('Tick the box to agree to the terms.');
        if (name.length < 2) bad('Type your full name.');
        const img = b.img ? dataUrl(b.img, 120_000) : null; if (!img || img.type !== 'image/png') bad('Sign in the box with your finger or mouse.');
        const sig = { name, email: email(b.email), img: `data:image/png;base64,${img.b64}`, typed: !!b.typed, at: now(), ip: clean(req.headers.get('CF-Connecting-IP') || '', 60), ua: clean(req.headers.get('User-Agent') || '', 300), hash: await hash(agreed(r, d)) };
        const ok = await env.DB.prepare("UPDATE inv_rentals SET sig=?,status='signed',updated=? WHERE id=? AND status='sent'").bind(JSON.stringify(sig), now(), r.id).run();
        if (!ok.meta.changes) bad('This agreement changed while you were signing. Reload the page.', 409);
        const ro = await env.DB.prepare('SELECT * FROM inv_orgs WHERE id=?').bind(r.org_id).first();
        await mail(env, await managers(env, ro), `${r.num} signed by ${name}`, `${name} signed rental agreement ${r.num}${d.show ? ' for ' + d.show : ''}.\n\nOpen it: ${pageUrl(env, 'org=' + r.org_id + '&r=' + r.id)}`);
        return json({ ok: true, sig: sigOut(sig) });
      }
    }
    if (seg[1] === 'i' && seg[2] && m === 'GET') {
      const r = await env.DB.prepare('SELECT * FROM inv_invoices WHERE token=?').bind(clean(seg[2], 60)).first();
      if (!r || r.status === 'draft') bad('This invoice link doesn’t work any more. Ask the theatre for a new one.', 404);
      const o = await env.DB.prepare('SELECT name,settings FROM inv_orgs WHERE id=?').bind(r.org_id).first(); const set = parseJ(o.settings, {});
      const iv = invoiceOut(r); delete iv.token; delete iv.rental_id;
      return json({ org: o.name, contact: set.contact || {}, payTo: set.payTo || '', payUrl: set.payUrl || '', note: set.invNote || '', invoice: iv });
    }
    return null;
  }

  async function detail(env, o, role, u) {
    const items = (await env.DB.prepare('SELECT * FROM inv_items WHERE org_id=? ORDER BY dept,name').bind(o.id).all()).results.map(r => itemOut(r, role));
    const members = (await env.DB.prepare('SELECT m.user_id,m.role,m.joined,u.name,u.email FROM inv_members m JOIN users u ON u.id=m.user_id WHERE m.org_id=? ORDER BY m.joined').bind(o.id).all()).results
      .map(x => ({ id: x.user_id, name: x.name || '', email: /@lms\.invalid$/.test(x.email) ? '' : (role === 'manager' || x.user_id === u.id ? x.email : ''), role: x.role, owner: x.user_id === o.owner_id }));
    const out = { id: o.id, name: o.name, role, me: u.id, owner: o.owner_id === u.id, code: role === 'manager' ? o.code : '', pub: o.pub || '', settings: parseJ(o.settings, {}), items, members, photosInDb: !env.INV_PHOTOS, pbytes: o.pbytes };
    if (RANK[role] >= 1) out.rentals = (await env.DB.prepare('SELECT * FROM inv_rentals WHERE org_id=? ORDER BY created DESC LIMIT 2000').bind(o.id).all()).results.map(r => { const x = rentalOut(r); if (role !== 'manager') { delete x.token; delete x.data.notes; } return x; });
    if (role === 'manager') out.invoices = (await env.DB.prepare('SELECT * FROM inv_invoices WHERE org_id=? ORDER BY created DESC LIMIT 2000').bind(o.id).all()).results.map(invoiceOut);
    return out;
  }
  const DEFAULT_TERMS = `1. The renter is responsible for every item from pickup until it is checked back in by {org}, including loss, theft and damage beyond normal wear.
2. Items are returned by the return date. Late items are charged at the item’s rate for each extra rental period.
3. Items may not be cut, dyed, painted, glued or permanently changed without written permission from {org}.
4. Costumes are returned as they were received. Don’t wash or dry-clean them unless {org} asks you to; a cleaning fee may be charged.
5. Damaged or missing items are charged up to the replacement value listed in this agreement.
6. The deposit is returned after the items are checked in, less any charges.
7. Please credit {org} in your program.`;

  async function prodLink(env, u, d) {
    if (!d.prod) { d.pname = ''; return; }
    const pr = await env.DB.prepare('SELECT p.id,p.name FROM productions p JOIN production_members m ON m.production_id=p.id WHERE p.id=? AND m.user_id=?').bind(d.prod, u.id).first();
    if (pr) { d.prod = pr.id; d.pname = clean(pr.name, 120); } else { d.prod = ''; d.pname = ''; }
  }
  // ----- reminder emails, once a day (Cloudflare cron) -----
  async function cron(env, when = new Date()) {
    const day = when.toISOString().slice(0, 10), dnum = s => Math.round((new Date(s + 'T12:00Z') - new Date(day + 'T12:00Z')) / 864e5), monday = when.getUTCDay() === 1, sent = { renter: 0, digest: 0 };
    const fd = s => new Date(s + 'T12:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
    for (const o of (await env.DB.prepare('SELECT * FROM inv_orgs').all()).results) {
      try {
        const set = parseJ(o.settings, {}), c = set.contact || {}, from = `${o.name}`.slice(0, 70), reply = c.email || '';
        const rentals = (await env.DB.prepare("SELECT * FROM inv_rentals WHERE org_id=? AND status IN ('out','sent','held','request')").bind(o.id).all()).results;
        const sign = `\n\n${o.name}${c.phone ? '\n' + c.phone : ''}${c.email ? '\n' + c.email : ''}`;
        for (const r of rentals) {
          if (r.status !== 'out' || !['rent', 'loan'].includes(r.kind) || set.remind === false) continue;
          const d = parseJ(r.data, {}), to = d.who && d.who.email; if (!to || !d.due) continue;
          const left = dnum(d.due), rem = d.rem || {}; let subj = '', body = '';
          const list = d.lines.map(l => `• ${l.qty > 1 ? l.qty + ' × ' : ''}${l.name}${l.tag ? ' (' + l.tag + ')' : ''}`).join('\n');
          if (left >= 0 && left <= 2 && !rem.soon) { rem.soon = day; subj = `Reminder: ${r.num} is due back ${left === 0 ? 'today' : fd(d.due)}`; body = `Hi ${d.who.name || ''},\n\nThis is a reminder that the items you ${r.kind === 'loan' ? 'borrowed' : 'rented'} from ${o.name}${d.show ? ' for ' + d.show : ''} are due back ${left === 0 ? 'today' : 'on ' + fd(d.due)}:\n\n${list}\n\nThank you!${sign}`; }
          else if (left < 0 && (!rem.late || dnum(rem.late) <= -7)) { rem.late = day; subj = `Overdue: ${r.num} was due back ${fd(d.due)}`; body = `Hi ${d.who.name || ''},\n\nThe items you ${r.kind === 'loan' ? 'borrowed' : 'rented'} from ${o.name}${d.show ? ' for ' + d.show : ''} were due back on ${fd(d.due)}, ${-left} day${left === -1 ? '' : 's'} ago:\n\n${list}\n\nPlease return them as soon as you can, or reply to arrange a time.${r.kind === 'rent' ? ' Late returns may be charged as your agreement says.' : ''}${sign}`; }
          if (!subj) continue;
          await mail(env, [to], subj, body, { from, reply }); sent.renter++; d.rem = rem;
          await env.DB.prepare('UPDATE inv_rentals SET data=? WHERE id=?').bind(JSON.stringify(d), r.id).run();
        }
        if (!monday || set.digest === false) continue;
        const items = (await env.DB.prepare("SELECT * FROM inv_items WHERE org_id=? AND state<>'retired'").bind(o.id).all()).results.map(r => Object.assign(r, { d: parseJ(r.data, {}) }));
        const lines = [], sec = (t, L) => { if (L.length) lines.push(`${t} (${L.length})\n${L.slice(0, 25).join('\n')}${L.length > 25 ? '\n…and ' + (L.length - 25) + ' more' : ''}`); };
        sec('Overdue checkouts', items.flatMap(i => (i.d.outs || []).filter(x => !x.r && x.due && x.due < day).map(x => `• ${i.name} (${i.tag}) with ${x.to}, due ${x.due}`)));
        const R = rentals.map(r => Object.assign(r, { d: parseJ(r.data, {}) }));
        sec('Rentals and loans overdue', R.filter(r => r.status === 'out' && ['rent', 'loan', 'hold'].includes(r.kind) && r.d.due && r.d.due < day).map(r => `• ${r.num} ${r.d.who.org || r.d.who.name || r.d.show || ''}, due ${r.d.due}`));
        sec('Borrowed things to give back soon', R.filter(r => r.status === 'out' && r.kind === 'borrow' && r.d.due && dnum(r.d.due) <= 7).map(r => `• ${r.d.lines.map(l => l.name).join(', ')} to ${r.d.who.org || r.d.who.name}, due ${r.d.due}`));
        sec('Reserved for shows this week (time to pull)', R.filter(r => r.status === 'held' && r.d.out && dnum(r.d.out) <= 7).map(r => `• ${r.num} ${r.d.show || r.d.who.name || ''}: ${r.d.lines.length} item${r.d.lines.length === 1 ? '' : 's'} from ${r.d.out}`));
        sec('Agreements waiting for a signature', R.filter(r => r.status === 'sent' && now() - r.updated > 3 * 864e5).map(r => `• ${r.num} ${r.d.who.name || ''}`));
        sec('Rental requests waiting', R.filter(r => r.status === 'request').map(r => `• ${r.num} ${r.d.who.name || ''}${r.d.who.org ? ' (' + r.d.who.org + ')' : ''}`));
        sec('Maintenance due this week', items.filter(i => i.d.svc && dnum(i.d.svc) <= 7).map(i => `• ${i.name} (${i.tag}), ${i.d.svc < day ? 'overdue since' : 'due'} ${i.d.svc}`));
        sec('Needs repair', items.filter(i => i.state === 'repair').map(i => `• ${i.name} (${i.tag})`));
        const inv = (await env.DB.prepare("SELECT * FROM inv_invoices WHERE org_id=? AND status='sent'").bind(o.id).all()).results.map(n => { const d = parseJ(n.data, {}); return { n, d, t: totals(Object.assign({ lines: [], pays: [] }, d)) }; });
        sec('Invoices past due', inv.filter(x => x.d.due && x.d.due < day && x.t.bal > 0).map(x => `• ${x.n.num} ${x.d.to && (x.d.to.org || x.d.to.name) || ''}: $${x.t.bal.toFixed(2)} due ${x.d.due}`));
        if (!lines.length) continue;
        await mail(env, await managers(env, o), `${o.name}: this week in the inventory`, `Here’s what needs attention in ${o.name}.\n\n${lines.join('\n\n')}\n\nOpen the inventory: ${pageUrl(env, 'org=' + o.id)}\n\nYou get this on Mondays as a manager. Turn it off in the inventory’s Settings.`); sent.digest++;
      } catch (e) { console.error('inventory reminders failed for', o.id, e && e.stack || e); }
    }
    console.log('inventory reminders', day, JSON.stringify(sent));
    return sent;
  }
  const route = async function route(req, env, url, seg, m) {
    // seg[0] === 'inv'
    const pubRes = ['p', 'pub', 'a', 'i'].includes(seg[1]) ? await publicRoutes(req, env, seg, m) : null; if (pubRes) return pubRes;
    const u = await need(req, env);
    if (seg.length === 1 && m === 'GET') {
      const rows = (await env.DB.prepare('SELECT o.id,o.name,o.owner_id,m.role,(SELECT COUNT(*) FROM inv_items i WHERE i.org_id=o.id) items FROM inv_members m JOIN inv_orgs o ON o.id=m.org_id WHERE m.user_id=? ORDER BY o.name').bind(u.id).all()).results;
      return json({ orgs: rows.map(r => ({ id: r.id, name: r.name, role: r.role, owner: r.owner_id === u.id, items: r.items })) });
    }
    if (seg.length === 1 && m === 'POST') {
      const b = await body(req), name = clean(b.name, 120); if (!name) bad('Name the inventory first, like “Mayde Creek Theatre”.');
      const n = (await env.DB.prepare('SELECT COUNT(*) n FROM inv_orgs WHERE owner_id=?').bind(u.id).first()).n; if (n >= 10) bad('You can start up to 10 inventories.');
      let code; for (let i = 0; i < 8 && !code; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM inv_orgs WHERE code=?').bind(c).first())) code = c; }
      if (!code) bad('Couldn’t make a code. Try again.');
      const id = rid(14), set = cleanSettings({ terms: DEFAULT_TERMS, contact: { name, email: /@lms\.invalid$/.test(u.email) ? '' : u.email } });
      await env.DB.batch([env.DB.prepare('INSERT INTO inv_orgs (id,name,code,owner_id,settings,created,updated) VALUES (?,?,?,?,?,?,?)').bind(id, name, code, u.id, JSON.stringify(set), now(), now()),
        env.DB.prepare('INSERT INTO inv_members (org_id,user_id,role,joined) VALUES (?,?,?,?)').bind(id, u.id, 'manager', now())]);
      const o = await env.DB.prepare('SELECT * FROM inv_orgs WHERE id=?').bind(id).first();
      return json({ org: await detail(env, o, 'manager', u) });
    }
    if (seg[1] === 'join' && m === 'POST') {
      const b = await body(req), code = clean(b.code, 12).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const miss = await guessCheck(env, req, 'join', 30);
      const o = await env.DB.prepare('SELECT * FROM inv_orgs WHERE code=?').bind(code).first(); if (!o) { await miss(); bad('No inventory has that code. Check it with your teacher or manager.', 404); }
      const had = await env.DB.prepare('SELECT role FROM inv_members WHERE org_id=? AND user_id=?').bind(o.id, u.id).first();
      if (!had) { const n = (await env.DB.prepare('SELECT COUNT(*) n FROM inv_members WHERE org_id=?').bind(o.id).first()).n; if (n >= 300) bad('This inventory’s team is full.'); await env.DB.prepare('INSERT INTO inv_members (org_id,user_id,role,joined) VALUES (?,?,?,?)').bind(o.id, u.id, 'viewer', now()).run(); }
      return json({ org: await detail(env, o, had ? had.role : 'viewer', u), already: !!had });
    }

    if (seg[1] === 'find' && m === 'GET') {
      const ms = (await env.DB.prepare('SELECT o.id,o.name,m.role FROM inv_members m JOIN inv_orgs o ON o.id=m.org_id WHERE m.user_id=?').bind(u.id).all()).results;
      if (!ms.length) return json({ orgs: [], items: [] });
      const depts = String(url.searchParams.get('dept') || '').split(',').filter(d => DEPTS.includes(d));
      const words = clean(url.searchParams.get('q'), 120).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
      let sql = `SELECT * FROM inv_items WHERE org_id IN (${ms.map(() => '?').join(',')}) AND state='ok'`; const args = ms.map(x => x.id);
      if (depts.length) { sql += ` AND dept IN (${depts.map(() => '?').join(',')})`; args.push(...depts); }
      for (const w of words) { sql += ' AND (LOWER(name) LIKE ? OR LOWER(tag) LIKE ? OR LOWER(data) LIKE ?)'; const l = '%' + w.replace(/[%_]/g, '') + '%'; args.push(l, l, l); }
      sql += ' ORDER BY name LIMIT 400';
      const rows = (await env.DB.prepare(sql).bind(...args).all()).results;
      const role = Object.fromEntries(ms.map(x => [x.id, x.role]));
      const pubText = r => { const d = parseJ(r.data, {}); delete d.priv; delete d.cost; delete d.outs; delete d.maint; return (r.name + ' ' + r.tag + ' ' + JSON.stringify(d)).toLowerCase(); };
      const items = rows.filter(r => words.every(w => pubText(r).includes(w))).map(r => { const d = parseJ(r.data, {}), pick = {}; for (const k of ['cat', 'size', 'cut', 'period', 'color', 'fabric', 'loc', 'cond', 'dims', 'mat', 'style', 'desc', 'val', 'm', 'mfr', 'model']) if (d[k] != null) pick[k] = d[k];
        return { id: r.id, org: r.org_id, tag: r.tag, dept: r.dept, name: r.name, qty: r.qty, avail: Math.max(0, avail(r, d)), data: pick, photo: (d.photos || [])[0] || '', out: (d.outs || []).map(x => ({ to: x.to, due: x.due, qty: x.qty })) }; });
      return json({ orgs: ms.map(x => ({ id: x.id, name: x.name, role: x.role })), items });
    }
    const { o, role, set } = await orgOf(env, seg[1], u);
    const B = async () => body(req);
    const touch = () => env.DB.prepare('UPDATE inv_orgs SET updated=? WHERE id=?').bind(now(), o.id).run();
    if (seg.length === 2) {
      if (m === 'GET') return json({ org: await detail(env, o, role, u) });
      if (m === 'PUT') {
        await orgOf(env, o.id, u, 'manager'); const b = await B();
        const name = clean(b.name, 120) || o.name, s = b.settings ? cleanSettings(b.settings, set) : set;
        await env.DB.prepare('UPDATE inv_orgs SET name=?,settings=?,updated=? WHERE id=?').bind(name, JSON.stringify(s), now(), o.id).run();
        return json({ ok: true, name, settings: s });
      }
      if (m === 'DELETE') {
        if (o.owner_id !== u.id) bad('Only the person who started this inventory can delete it.', 403);
        await removeOrg(env, o.id); return json({ ok: true });
      }
    }
    const sub = seg[2];
    if (sub === 'count' && m === 'POST') {
      await orgOf(env, o.id, u, 'editor'); const b = await B(), loc = clean(b.loc, 200), day = new Date().toISOString().slice(0, 10);
      const ids = k => (Array.isArray(b[k]) ? b[k] : []).slice(0, 3000).map(x => clean(x, 40));
      const found = ids('found'), move = new Set(ids('move')), lost = ids('lost');
      for (const id of found) { const r = await env.DB.prepare('SELECT * FROM inv_items WHERE id=? AND org_id=?').bind(id, o.id).first(); if (!r) continue; const d = parseJ(r.data, {}); d.counted = day; let what = 'Counted' + (loc ? ' at ' + loc : '');
        if (move.has(id) && loc) { d.loc = loc; what = 'Found during a count and moved to ' + loc; }
        const state = r.state === 'lost' ? 'ok' : r.state; if (state !== r.state) what += '. No longer lost';
        await env.DB.prepare('UPDATE inv_items SET data=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), state, now(), id).run(); await logIt(env, o, id, u, what); }
      for (const id of lost) { const r = await env.DB.prepare('SELECT id FROM inv_items WHERE id=? AND org_id=?').bind(id, o.id).first(); if (!r) continue; await env.DB.prepare("UPDATE inv_items SET state='lost',updated=? WHERE id=?").bind(now(), id).run(); await logIt(env, o, id, u, `Not found during a count${loc ? ' of ' + loc : ''}. Marked lost`); }
      const set2 = parseJ((await env.DB.prepare('SELECT settings FROM inv_orgs WHERE id=?').bind(o.id).first()).settings, {}); set2.counts = set2.counts || {};
      set2.counts[loc || '*'] = { date: day, by: uname(u), found: found.length, missing: int(b.missing, 0, 99999), lost: lost.length };
      const keys = Object.keys(set2.counts); if (keys.length > 300) delete set2.counts[keys[0]];
      await env.DB.prepare('UPDATE inv_orgs SET settings=?,updated=? WHERE id=?').bind(JSON.stringify(set2), now(), o.id).run();
      return json({ ok: true, counts: set2.counts });
    }
    if (sub === 'stats' && m === 'GET') {
      const used = (await env.DB.prepare("SELECT item_id, COUNT(*) n FROM inv_log WHERE org_id=? AND (what LIKE 'Checked out%' OR what LIKE 'Rented out%' OR what LIKE 'Loaned out%') GROUP BY item_id ORDER BY n DESC LIMIT 25").bind(o.id).all()).results;
      return json({ used: used.map(r => ({ item: r.item_id, n: r.n })) });
    }
    if (sub === 'code' && m === 'POST') {
      await orgOf(env, o.id, u, 'manager'); let code; for (let i = 0; i < 8 && !code; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM inv_orgs WHERE code=?').bind(c).first())) code = c; }
      await env.DB.prepare('UPDATE inv_orgs SET code=? WHERE id=?').bind(code, o.id).run(); return json({ code });
    }
    if (sub === 'catalog' && m === 'POST') {
      await orgOf(env, o.id, u, 'manager'); const b = await B(); let pub = null;
      if (b.on) { pub = o.pub; for (let i = 0; i < 8 && !pub; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM inv_orgs WHERE pub=?').bind(c).first())) pub = c; } }
      await env.DB.prepare('UPDATE inv_orgs SET pub=? WHERE id=?').bind(pub, o.id).run(); return json({ pub: pub || '' });
    }
    if (sub === 'members' && seg[3]) {
      const uid = clean(seg[3], 40);
      if (m === 'DELETE') {
        if (uid !== u.id) await orgOf(env, o.id, u, 'manager');
        if (uid === o.owner_id) bad(uid === u.id ? 'You started this inventory, so you can’t leave it. Delete it instead, or ask for help moving it.' : 'The person who started this inventory can’t be removed.', 403);
        await env.DB.prepare('DELETE FROM inv_members WHERE org_id=? AND user_id=?').bind(o.id, uid).run(); return json({ ok: true });
      }
      if (m === 'PUT') {
        await orgOf(env, o.id, u, 'manager'); const b = await B(); if (!RANK.hasOwnProperty(b.role)) bad('Pick manager, editor or viewer.');
        if (uid === o.owner_id && b.role !== 'manager') bad('The person who started this inventory is always a manager.', 403);
        await env.DB.prepare('UPDATE inv_members SET role=? WHERE org_id=? AND user_id=?').bind(b.role, o.id, uid).run(); return json({ ok: true });
      }
    }

    // ----- items -----
    if (sub === 'items') {
      if (seg.length === 3 && m === 'POST') {
        await orgOf(env, o.id, u, 'editor'); const b = await B();
        const list = Array.isArray(b.items) ? b.items.slice(0, 500) : [b.item || b];
        const have = (await env.DB.prepare('SELECT COUNT(*) n FROM inv_items WHERE org_id=?').bind(o.id).first()).n;
        if (have + list.length > MAX_ITEMS) bad(`An inventory can hold up to ${MAX_ITEMS} items.`);
        const made = [];
        for (const v of list) {
          const dept = DEPTS.includes(v && v.dept) ? v.dept : 'other', name = clean(v && v.name, 160); if (!name) { if (list.length === 1) bad('Name the item first.'); continue; }
          let tag = clean(v.tag, 40);
          if (tag && await env.DB.prepare('SELECT 1 FROM inv_items WHERE org_id=? AND tag=?').bind(o.id, tag).first()) { if (list.length === 1) bad(`Another item already has the tag ${tag}.`, 409); tag = ''; }
          if (!tag) tag = await freshTag(env, o, dept);
          const id = rid(14), data = cleanItemData(v.data, {}); data.photos = []; data.outs = [];
          await env.DB.prepare('INSERT INTO inv_items (id,org_id,tag,dept,name,qty,state,public,data,created,updated) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
            .bind(id, o.id, tag, dept, name, int(v.qty ?? 1, 1, 99999), STATES.includes(v.state) ? v.state : 'ok', v.public ? 1 : 0, JSON.stringify(data), now(), now()).run();
          await logIt(env, o, id, u, list.length > 1 ? 'Imported' : 'Added to the inventory');
          made.push(itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(id).first(), role));
        }
        await touch(); return json({ items: made });
      }
      if (seg[3] === 'bulk' && m === 'PUT') {
        await orgOf(env, o.id, u, 'editor'); const b = await B(), ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 2000).map(x => clean(x, 40)), ch = b.set || {};
        let n = 0;
        for (const id of ids) {
          const r = await env.DB.prepare('SELECT * FROM inv_items WHERE id=? AND org_id=?').bind(id, o.id).first(); if (!r) continue;
          const d = parseJ(r.data, {}); let pub = r.public, state = r.state; const what = [];
          if (ch.loc != null) { d.loc = clean(ch.loc, 200); what.push('Moved to ' + (d.loc || 'no location')); }
          if (ch.public != null) { pub = ch.public ? 1 : 0; what.push(pub ? 'Shown in the public catalog' : 'Hidden from the public catalog'); }
          if (ch.state && STATES.includes(ch.state)) { state = ch.state; what.push('Marked ' + state); }
          if (ch.parent != null) { const par = clean(ch.parent, 40); if (par && par !== id) { const k = await env.DB.prepare('SELECT name FROM inv_items WHERE id=? AND org_id=?').bind(par, o.id).first(); if (k) { d.parent = par; what.push('Put in ' + k.name); } } else if (!par && d.parent) { delete d.parent; what.push('Taken out of its kit or bin'); } }
          await env.DB.prepare('UPDATE inv_items SET data=?,public=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), pub, state, now(), id).run();
          if (what.length) await logIt(env, o, id, u, what.join('; ')); n++;
        }
        return json({ ok: true, n });
      }
      if (seg[3] === 'bulk' && m === 'DELETE') {
        await orgOf(env, o.id, u, 'manager'); const b = await B(), ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 2000).map(x => clean(x, 40));
        for (const id of ids) { const r = await env.DB.prepare('SELECT data FROM inv_items WHERE id=? AND org_id=?').bind(id, o.id).first(); if (!r) continue; await delPhotos(env, parseJ(r.data, {}).photos || []); await env.DB.batch([env.DB.prepare('DELETE FROM inv_items WHERE id=?').bind(id), env.DB.prepare('DELETE FROM inv_log WHERE item_id=?').bind(id)]); }
        return json({ ok: true });
      }
      const row = await getItem(env, o, seg[3]);
      if (seg.length === 4 && m === 'PUT') {
        await orgOf(env, o.id, u, 'editor'); const b = await B(), old = parseJ(row.data, {});
        const dept = DEPTS.includes(b.dept) ? b.dept : row.dept, name = clean(b.name, 160) || row.name;
        let tag = clean(b.tag, 40) || row.tag;
        if (tag !== row.tag && await env.DB.prepare('SELECT 1 FROM inv_items WHERE org_id=? AND tag=? AND id<>?').bind(o.id, tag, row.id).first()) bad(`Another item already has the tag ${tag}.`, 409);
        if (b.updated && b.updated < row.updated && !b.force) bad('Someone else changed this item while you were editing. Reload it to see their changes.', 409);
        const d = cleanItemData(b.data, old); if (RANK[role] < 1) { d.priv = old.priv; d.cost = old.cost; }
        const state = STATES.includes(b.state) ? b.state : row.state, qty = int(b.qty ?? row.qty, 1, 99999);
        const what = []; if (state !== row.state) what.push('Marked ' + ({ ok: 'in good shape', repair: 'needs repair', lost: 'lost', retired: 'retired' })[state]);
        if ((d.loc || '') !== (old.loc || '')) what.push('Moved to ' + (d.loc || 'no location')); if ((d.cond || '') !== (old.cond || '')) what.push('Condition: ' + (d.cond || 'not set'));
        if (qty !== row.qty) what.push(`Quantity ${row.qty} → ${qty}`);
        await env.DB.prepare('UPDATE inv_items SET tag=?,dept=?,name=?,qty=?,state=?,public=?,data=?,updated=? WHERE id=?').bind(tag, dept, name, qty, state, b.public ? 1 : 0, JSON.stringify(d), now(), row.id).run();
        await logIt(env, o, row.id, u, what.length ? what.join('; ') : 'Edited'); await touch();
        return json({ item: itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(row.id).first(), role) });
      }
      if (seg.length === 4 && m === 'DELETE') {
        await orgOf(env, o.id, u, 'manager'); const d = parseJ(row.data, {}); if ((d.outs || []).length) bad('Check this item in before deleting it.', 409);
        await delPhotos(env, d.photos || []); await env.DB.batch([env.DB.prepare('DELETE FROM inv_items WHERE id=?').bind(row.id), env.DB.prepare('DELETE FROM inv_log WHERE item_id=?').bind(row.id)]); return json({ ok: true });
      }
      if (seg[4] === 'maint' && m === 'POST') {
        await orgOf(env, o.id, u, 'editor'); const b = await B(), d = parseJ(row.data, {});
        const e = { id: rid(8), date: isDate(b.date) || new Date().toISOString().slice(0, 10), what: clean(b.what, 300), cost: num(b.cost), by: clean(b.by, 80) || uname(u) };
        if (!e.what) bad('Say what was done.');
        d.maint = [e].concat(Array.isArray(d.maint) ? d.maint : []).slice(0, 150);
        if (b.next !== undefined) { const n = isDate(b.next); if (n) d.svc = n; else delete d.svc; }
        const state = b.fixed && row.state === 'repair' ? 'ok' : row.state;
        await env.DB.prepare('UPDATE inv_items SET data=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), state, now(), row.id).run();
        await logIt(env, o, row.id, u, `Maintenance: ${e.what}${e.cost ? ' ($' + e.cost.toFixed(2) + ')' : ''}${state !== row.state ? '. Back in good shape' : ''}`);
        return json({ item: itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(row.id).first(), role) });
      }
      if (seg[4] === 'maint' && seg[5] && m === 'DELETE') {
        await orgOf(env, o.id, u, 'editor'); const d = parseJ(row.data, {}); d.maint = (d.maint || []).filter(x => x.id !== clean(seg[5], 20));
        await env.DB.prepare('UPDATE inv_items SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), row.id).run();
        return json({ item: itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(row.id).first(), role) });
      }
      if (seg[4] === 'log' && m === 'GET') return json({ log: (await env.DB.prepare('SELECT at,who,what FROM inv_log WHERE item_id=? ORDER BY at DESC, id DESC LIMIT 200').bind(row.id).all()).results });
      if (seg[4] === 'photos' && m === 'POST') {
        await orgOf(env, o.id, u, 'editor'); const b = await B(), d = parseJ(row.data, {}); d.photos = d.photos || [];
        if (d.photos.length >= MAX_PHOTOS) bad(`Each item can have up to ${MAX_PHOTOS} pictures.`);
        const img = dataUrl(b.img, MAX_IMG), th = dataUrl(b.thumb, MAX_THUMB), id = rid(20);
        if (env.INV_PHOTOS) {
          await env.INV_PHOTOS.put('p/' + id, b64bin(img.b64), { httpMetadata: { contentType: img.type } }); await env.INV_PHOTOS.put('t/' + id, b64bin(th.b64), { httpMetadata: { contentType: th.type } });
          await env.DB.prepare('INSERT INTO inv_photos (id,org_id,item_id,type,bytes,created) VALUES (?,?,?,?,?,?)').bind(id, o.id, row.id, img.type, img.bytes + th.bytes, now()).run();
        } else {
          if (o.pbytes + img.bytes + th.bytes > MAX_DB_PHOTO_BYTES) bad('This inventory is out of picture space. Delete some pictures, or ask the site owner to turn on photo storage.', 413);
          const all = (await env.DB.prepare('SELECT COALESCE(SUM(pbytes),0) n FROM inv_orgs').first()).n; if (all > 300_000_000) bad('The labs are out of picture space for now. Save the item without a picture, and let the site owner know.', 507);
          if (th.type !== img.type) bad('The picture and its thumbnail must be the same kind of image.');
          await env.DB.batch([env.DB.prepare('INSERT INTO inv_photos (id,org_id,item_id,type,bytes,data,thumb,created) VALUES (?,?,?,?,?,?,?,?)').bind(id, o.id, row.id, img.type, img.bytes + th.bytes, img.b64, th.b64, now()),
            env.DB.prepare('UPDATE inv_orgs SET pbytes=pbytes+? WHERE id=?').bind(img.bytes + th.bytes, o.id)]);
        }
        d.photos.push(id); await env.DB.prepare('UPDATE inv_items SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), row.id).run();
        return json({ id, item: itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(row.id).first(), role) });
      }
      if (seg[4] === 'photos' && seg[5] && m === 'DELETE') {
        await orgOf(env, o.id, u, 'editor'); const d = parseJ(row.data, {}), pid = clean(seg[5], 40); if (!(d.photos || []).includes(pid)) bad('That picture is already gone.', 404);
        await delPhotos(env, [pid]); d.photos = d.photos.filter(x => x !== pid); await env.DB.prepare('UPDATE inv_items SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), row.id).run();
        return json({ item: itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(row.id).first(), role) });
      }
    }
    // ----- checking out to a show or a person, and back in -----
    if (sub === 'checkout' && m === 'POST') {
      await orgOf(env, o.id, u, 'editor'); const b = await B(), to = clean(b.to, 160), due = isDate(b.due), note = clean(b.note, 300);
      if (!to) bad('Say who or which show it’s going to.');
      const want = (Array.isArray(b.items) ? b.items : []).slice(0, 500); if (!want.length) bad('Pick something to check out.');
      const rows = []; for (const w of want) rows.push([await getItem(env, o, w.id), int(w.qty || 1, 1, 99999)]);
      if (!b.force) for (const [r, q] of rows) { const d = parseJ(r.data, {}); if (r.state !== 'ok' || avail(r, d) < q) bad(r.state !== 'ok' ? `${r.name} (${r.tag}) is marked ${r.state === 'repair' ? 'needs repair' : r.state}.` : `Only ${Math.max(0, avail(r, d))} of ${r.name} (${r.tag}) ${avail(r, d) === 1 ? 'is' : 'are'} in.`, 409); }
      let prod = null;
      if (b.prod) { const pr = await env.DB.prepare('SELECT p.id,p.name FROM productions p JOIN production_members m ON m.production_id=p.id WHERE p.id=? AND m.user_id=?').bind(clean(b.prod, 40), u.id).first(); if (pr) prod = pr; }
      for (const [r, q] of rows) { await addOut(env, o, r, Object.assign({ id: rid(8), qty: q, to, due, at: now(), by: uname(u), note }, prod ? { prod: prod.id, pname: clean(prod.name, 120) } : {}), true); await logIt(env, o, r.id, u, `Checked out ${q > 1 ? q + ' ' : ''}to ${to}${due ? ', due ' + due : ''}${note ? ' (' + note + ')' : ''}`); }
      await touch(); return json({ ok: true });
    }
    if (sub === 'checkin' && m === 'POST') {
      await orgOf(env, o.id, u, 'editor'); const b = await B(), r = await getItem(env, o, b.item), d = parseJ(r.data, {}), oid = clean(b.out, 20);
      const x = (d.outs || []).find(z => z.id === oid); if (!x) bad('That checkout was already checked in.', 409);
      if (x.r) bad('This one is out on a rental. Check it in from the rental.', 409);
      const q = int(b.qty || x.qty, 1, x.qty); x.qty -= q; d.outs = d.outs.filter(z => z.qty > 0);
      const cond = clean(b.cond, 60), state = STATES.includes(b.state) ? b.state : r.state; if (cond) d.cond = cond;
      await env.DB.prepare('UPDATE inv_items SET data=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), state, now(), r.id).run();
      await logIt(env, o, r.id, u, `Checked in ${q > 1 ? q + ' ' : ''}from ${x.to}${cond ? '. Condition: ' + cond : ''}${state !== r.state && state === 'repair' ? '. Needs repair' : ''}${b.note ? '. ' + clean(b.note, 300) : ''}`);
      await touch(); return json({ item: itemOut(await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(r.id).first(), role) });
    }

    // ----- rentals, loans and borrowing (managers) -----
    if (sub === 'rentals') {
      await orgOf(env, o.id, u, 'editor');
      if (seg.length === 3 && m === 'POST') {
        const b = await B(), kind = KINDS.includes(b.kind) ? b.kind : 'rent';
        if (kind !== 'hold') await orgOf(env, o.id, u, 'manager');
        const data = cleanRental(Object.assign({ terms: ['borrow', 'hold'].includes(kind) ? '' : set.terms || '', tax: kind === 'rent' ? set.tax || 0 : 0 }, b.data || {}), kind);
        if (kind === 'hold') await prodLink(env, u, data);
        const id = rid(14), num = (kind === 'hold' ? 'H' : (set.rpre || 'R')) + '-' + pad(await bump(env, o, 'rseq'));
        await env.DB.prepare('INSERT INTO inv_rentals (id,org_id,num,kind,status,data,created,updated) VALUES (?,?,?,?,?,?,?,?)').bind(id, o.id, num, kind, 'draft', JSON.stringify(data), now(), now()).run();
        return json({ rental: rentalOut(await env.DB.prepare('SELECT * FROM inv_rentals WHERE id=?').bind(id).first()) });
      }
      const r = await env.DB.prepare('SELECT * FROM inv_rentals WHERE id=? AND org_id=?').bind(clean(seg[3], 40), o.id).first(); if (!r) bad('That rental is gone.', 404);
      if (r.kind !== 'hold') await orgOf(env, o.id, u, 'manager');
      const old = parseJ(r.data, {}), again = async () => json({ rental: rentalOut(await env.DB.prepare('SELECT * FROM inv_rentals WHERE id=?').bind(r.id).first()) });
      const save = (d, status, extra = '') => env.DB.prepare(`UPDATE inv_rentals SET data=?,status=?,updated=?${extra} WHERE id=?`).bind(JSON.stringify(d), status, now(), r.id).run();
      if (seg.length === 4 && m === 'PUT') {
        const b = await B(), kind = KINDS.includes(b.kind) && ['request', 'draft'].includes(r.status) && (b.kind === 'hold') === (r.kind === 'hold') ? b.kind : r.kind;
        const d = cleanRental(b.data, kind);
        for (const k of ['rem', 'outAt', 'backAt']) if (old[k] != null) d[k] = old[k];
        if (kind === 'hold') await prodLink(env, u, d);
        // return details are kept from the server copy unless this is the return step
        if (!['out', 'returned', 'closed'].includes(r.status)) d.lines.forEach(l => { l.back = null; l.dmg = 0; l.cond = ''; l.dnote = ''; });
        const changed = agreed({ kind }, d) !== agreed(r, old);
        if (['out', 'returned', 'closed'].includes(r.status) && changed && r.kind !== 'borrow') bad('These items are already out, so the agreement can’t change. Add charges on the invoice instead.', 409);
        if (r.sig && changed && r.kind !== 'borrow') { if (!b.resign) bad('The renter already signed this agreement. Changing it clears their signature, and they’ll need to sign again.', 409); await save(d, 'draft', ',sig=NULL,lsig=NULL,kind=\'' + kind + '\''); return again(); }
        if (r.lsig && changed) { await save(d, ['sent', 'signed'].includes(r.status) ? 'draft' : r.status, ',lsig=NULL'); return again(); }
        await env.DB.prepare('UPDATE inv_rentals SET kind=?,data=?,status=?,updated=? WHERE id=?').bind(kind, JSON.stringify(d), r.status === 'request' && b.accept ? 'draft' : r.status, now(), r.id).run();
        return again();
      }
      if (seg.length === 4 && m === 'DELETE') {
        if (['out'].includes(r.status)) bad('Check the items in before deleting this.', 409);
        if (await env.DB.prepare('SELECT 1 FROM inv_invoices WHERE rental_id=? AND status<>\'void\'').bind(r.id).first()) bad('This has an invoice. Void or delete the invoice first.', 409);
        await env.DB.prepare('DELETE FROM inv_rentals WHERE id=?').bind(r.id).run(); return json({ ok: true });
      }
      const act = seg[4];
      if (act === 'send' && m === 'POST') {
        if (['borrow', 'hold'].includes(r.kind)) bad('Only rentals and loans have an agreement link.');
        if (!['draft', 'request', 'sent'].includes(r.status)) bad(r.sig ? 'This agreement is already signed.' : 'This can’t be sent now.', 409);
        if (!old.lines.length) bad('Add the items first.');
        if (!old.who.name) bad('Add who’s renting first.');
        if (!old.out || !old.due) bad('Add the pickup and return dates first.');
        if (old.due < old.out) bad('The return date is before the pickup date.');
        const token = r.token || rid(32);
        await env.DB.prepare("UPDATE inv_rentals SET status='sent',token=?,updated=? WHERE id=?").bind(token, now(), r.id).run(); return again();
      }
      if (act === 'reserve' && m === 'POST') {
        if (r.kind !== 'hold' || r.status !== 'draft') bad('This can’t be reserved now.', 409);
        if (!old.lines.length) bad('Add the items first.'); if (!old.out || !old.due) bad('Add the dates first.'); if (old.due < old.out) bad('The end date is before the start date.');
        await env.DB.prepare("UPDATE inv_rentals SET status='held',updated=? WHERE id=?").bind(now(), r.id).run(); return again();
      }
      if (act === 'unsend' && m === 'POST') { if (r.status !== 'sent') bad('Only a sent agreement can be taken back.', 409); await env.DB.prepare("UPDATE inv_rentals SET status='draft',updated=? WHERE id=?").bind(now(), r.id).run(); return again(); }
      if (act === 'countersign' && m === 'POST') {
        const b = await B(), name = clean(b.name, 120); if (name.length < 2) bad('Type your full name.');
        const img = b.img ? dataUrl(b.img, 120_000) : null; if (!img || img.type !== 'image/png') bad('Sign in the box first.');
        const s = { name, img: `data:image/png;base64,${img.b64}`, typed: !!b.typed, at: now(), by: u.id, ip: clean(req.headers.get('CF-Connecting-IP') || '', 60), hash: await hash(agreed(r, old)) };
        await env.DB.prepare('UPDATE inv_rentals SET lsig=?,updated=? WHERE id=?').bind(JSON.stringify(s), now(), r.id).run(); return again();
      }
      if (act === 'out' && m === 'POST') {
        const b = await B();
        if (r.kind !== 'borrow') {
          if (!['signed', 'sent', 'draft', 'held'].includes(r.status)) bad('This can’t be checked out now.', 409);
          if (r.kind !== 'hold' && !r.sig && !b.unsigned) bad('The renter hasn’t signed yet. Check out anyway?', 428);
          const rows = []; for (const l of old.lines) if (l.item) { const it = await env.DB.prepare('SELECT * FROM inv_items WHERE id=? AND org_id=?').bind(l.item, o.id).first(); if (it) rows.push([it, l]); }
          if (!b.force) for (const [it, l] of rows) { const d = parseJ(it.data, {}), need = rows.filter(x => x[0].id === it.id).reduce((t, x) => t + x[1].qty, 0); if (it.state !== 'ok' || avail(it, d) < need) bad(it.state !== 'ok' ? `${it.name} (${it.tag}) is marked ${it.state === 'repair' ? 'needs repair' : it.state}.` : `Only ${Math.max(0, avail(it, d))} of ${it.name} (${it.tag}) ${avail(it, d) === 1 ? 'is' : 'are'} in.`, 409); }
          const hold = r.kind === 'hold', to = hold ? (old.show || old.who.name || 'Reserved') : old.who.org || old.who.name;
          for (const [it, l] of rows) { const fresh = await env.DB.prepare('SELECT * FROM inv_items WHERE id=?').bind(it.id).first(); await addOut(env, o, fresh, Object.assign({ id: 'r' + l.id, qty: l.qty, to: `${to} (${r.num})`, due: old.due, at: now(), by: uname(u), r: r.id }, hold && old.prod ? { prod: old.prod, pname: old.pname } : {}), true); await logIt(env, o, it.id, u, `${hold ? 'Checked out' : r.kind === 'loan' ? 'Loaned out' : 'Rented out'} ${l.qty > 1 ? l.qty + ' ' : ''}to ${to} on ${r.num}${old.due ? ', due ' + old.due : ''}`); }
        } else if (!['draft', 'request'].includes(r.status)) bad('This is already marked received.', 409);
        old.lines.forEach(l => { l.back = null; }); old.outAt = now();
        await save(old, 'out'); return again();
      }
      if (act === 'return' && m === 'POST') {
        if (r.status !== 'out') bad('These items aren’t out.', 409);
        const b = await B(), back = Array.isArray(b.lines) ? b.lines : [];
        for (const l of old.lines) {
          const g = back.find(x => x && x.id === l.id) || {};
          l.back = g.back == null || g.back === '' ? l.qty : int(g.back, 0, l.qty); l.cond = clean(g.cond, 60); l.dmg = num(g.dmg); l.dnote = clean(g.dnote, 300);
          if (r.kind === 'borrow' || !l.item) continue;
          const it = await env.DB.prepare('SELECT * FROM inv_items WHERE id=? AND org_id=?').bind(l.item, o.id).first(); if (!it) continue;
          const d = parseJ(it.data, {}); const x = (d.outs || []).find(z => z.id === 'r' + l.id && z.r === r.id);
          if (x) { x.qty = l.qty - l.back; if (x.qty > 0) x.note = 'Not returned'; d.outs = d.outs.filter(z => z.qty > 0); }
          if (l.cond) d.cond = l.cond; const state = g.repair ? 'repair' : l.back < l.qty && g.lost ? 'lost' : it.state;
          await env.DB.prepare('UPDATE inv_items SET data=?,state=?,updated=? WHERE id=?').bind(JSON.stringify(d), state, now(), it.id).run();
          await logIt(env, o, it.id, u, `Returned from ${old.who.org || old.who.name} on ${r.num}: ${l.back} of ${l.qty}${l.cond ? '. Condition: ' + l.cond : ''}${l.dmg ? '. Charge $' + l.dmg.toFixed(2) : ''}${l.dnote ? ' (' + l.dnote + ')' : ''}`);
        }
        old.backAt = isDate(b.date) || new Date().toISOString().slice(0, 10); old.late = num(b.late);
        await save(old, 'returned'); return again();
      }
      if (act === 'status' && m === 'POST') {
        const b = await B(), to = b.status;
        const ok = { closed: ['returned', 'out'], cancelled: ['request', 'draft', 'sent', 'signed', 'held'], draft: ['cancelled', 'closed', 'request', 'held'], returned: ['closed'] };
        if (!ok[to] || !ok[to].includes(r.status)) bad('That change isn’t possible now.', 409);
        if (to === 'closed' && r.status === 'out' && r.kind !== 'borrow') bad('Check the items in first.', 409);
        await env.DB.prepare('UPDATE inv_rentals SET status=?,updated=? WHERE id=?').bind(to, now(), r.id).run(); return again();
      }
    }

    // ----- invoices (managers) -----
    if (sub === 'invoices') {
      await orgOf(env, o.id, u, 'manager');
      if (seg.length === 3 && m === 'POST') {
        const b = await B(); let rid0 = null;
        if (b.rental) { const r = await env.DB.prepare('SELECT id FROM inv_rentals WHERE id=? AND org_id=?').bind(clean(b.rental, 40), o.id).first(); if (!r) bad('That rental is gone.', 404); rid0 = r.id; }
        const d = cleanInvoice(Object.assign({ tax: set.tax || 0, date: new Date().toISOString().slice(0, 10) }, b.data || {}));
        const id = rid(14), num = (set.npre || 'INV') + '-' + pad(await bump(env, o, 'nseq'));
        await env.DB.prepare('INSERT INTO inv_invoices (id,org_id,rental_id,num,status,data,created,updated) VALUES (?,?,?,?,?,?,?,?)').bind(id, o.id, rid0, num, 'draft', JSON.stringify(d), now(), now()).run();
        return json({ invoice: invoiceOut(await env.DB.prepare('SELECT * FROM inv_invoices WHERE id=?').bind(id).first()) });
      }
      const r = await env.DB.prepare('SELECT * FROM inv_invoices WHERE id=? AND org_id=?').bind(clean(seg[3], 40), o.id).first(); if (!r) bad('That invoice is gone.', 404);
      const again = async () => json({ invoice: invoiceOut(await env.DB.prepare('SELECT * FROM inv_invoices WHERE id=?').bind(r.id).first()) });
      if (seg.length === 4 && m === 'PUT') {
        const b = await B(), d = cleanInvoice(b.data);
        if (r.status === 'void') bad('This invoice is void. Make a new one instead.', 409);
        await env.DB.prepare('UPDATE inv_invoices SET data=?,updated=? WHERE id=?').bind(JSON.stringify(d), now(), r.id).run(); return again();
      }
      if (seg.length === 4 && m === 'DELETE') { if (r.status !== 'draft') bad('Only a draft can be deleted. Void a sent invoice instead, so its number stays on record.', 409); await env.DB.prepare('DELETE FROM inv_invoices WHERE id=?').bind(r.id).run(); return json({ ok: true }); }
      if (seg[4] === 'send' && m === 'POST') { if (r.status === 'void') bad('This invoice is void.', 409); const token = r.token || rid(32); await env.DB.prepare("UPDATE inv_invoices SET status='sent',token=?,updated=? WHERE id=?").bind(token, now(), r.id).run(); return again(); }
      if (seg[4] === 'void' && m === 'POST') { await env.DB.prepare("UPDATE inv_invoices SET status='void',updated=? WHERE id=?").bind(now(), r.id).run(); return again(); }
    }
    bad('Not found.', 404);
  };

  async function removeOrg(env, id) {
    const ph = (await env.DB.prepare('SELECT id FROM inv_photos WHERE org_id=?').bind(id).all()).results.map(r => r.id);
    if (env.INV_PHOTOS) for (let i = 0; i < ph.length; i += 500) { try { await env.INV_PHOTOS.delete(ph.slice(i, i + 500).flatMap(p => ['p/' + p, 't/' + p])); } catch (e) { console.error(e); } }
    await env.DB.batch(['inv_photos', 'inv_items', 'inv_rentals', 'inv_invoices', 'inv_log', 'inv_members'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE org_id=?`).bind(id)).concat([env.DB.prepare('DELETE FROM inv_orgs WHERE id=?').bind(id)]));
  }
  route.cron = cron;
  route.deleteUser = async (env, uid) => {
    for (const r of (await env.DB.prepare('SELECT id FROM inv_orgs WHERE owner_id=?').bind(uid).all()).results) await removeOrg(env, r.id);
    await env.DB.prepare('DELETE FROM inv_members WHERE user_id=?').bind(uid).run();
  };
  return route;
}
