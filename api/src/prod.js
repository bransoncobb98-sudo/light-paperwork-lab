// ---------- productions: a team code that links everyone's lab shows, with department budgets ----------
// Anyone signed in can start a production and becomes its technical director (TD). Others join with the code.
// Members link their own lab shows; every member can then read those shows (to import from them), but only
// the owner (and anyone they share it with) can change them. TDs set the budget for each department.
const DEPTS = ['scenic', 'light', 'sound', 'props', 'costume', 'sm', 'hair', 'other'];
const APP_DEPT = { light: 'light', sound: 'sound', props: 'props', costume: 'costume', scenic: 'scenic', sm: 'sm', oap: 'other', fly: 'scenic' };
export function makeProd(H) {
  const { json, bad, need, clean, cleanML, rid, parseJ, body, newCode, showAccess, appOf } = H;
  const cleanData = v => {
    v = v && typeof v === 'object' ? v : {};
    const budgets = {};
    for (const d of DEPTS) { const b = v.budgets && v.budgets[d]; const n = b === '' || b == null ? null : Math.round(Number(String(b).replace(/[$,]/g, '')) * 100) / 100; if (n != null && isFinite(n) && n >= 0 && n < 1e7) budgets[d] = n; }
    const extra = (Array.isArray(v.extra) ? v.extra : []).slice(0, 12).map(x => ({ id: clean(x && x.id, 40) || rid(8), name: clean(x && x.name, 60), amount: Math.max(0, Math.min(1e7, Math.round(Number(String(x && x.amount || 0).replace(/[$,]/g, '')) * 100) / 100 || 0)) })).filter(x => x.name);
    return { budgets, extra, dates: clean(v.dates, 120), venue: clean(v.venue, 120), notes: cleanML(v.notes, 2000), total: v.total === '' || v.total == null ? null : Math.max(0, Math.min(1e8, Number(String(v.total).replace(/[$,]/g, '')) || 0)) };
  };
  const spentOf = (app, data) => (app === 'props' || app === 'costume') && Array.isArray(data.exp) ? Math.round(data.exp.reduce((t, e) => t + (Number(e && e.amt) || 0), 0) * 100) / 100 : null;
  async function memberOf(env, pid, u) { return env.DB.prepare('SELECT * FROM production_members WHERE production_id=? AND user_id=?').bind(pid, u.id).first(); }
  async function getProd(env, id, u, td) {
    const p = await env.DB.prepare('SELECT * FROM productions WHERE id=?').bind(clean(id, 40)).first(); if (!p) bad('Production not found.', 404);
    const m = await memberOf(env, p.id, u); if (!m) bad('You’re not on this production’s team. Join it with its code.', 403);
    if (td && m.role !== 'td') bad('Only the technical director can change that.', 403);
    return { p, m };
  }
  async function detail(env, p, m) {
    const members = (await env.DB.prepare('SELECT pm.user_id,pm.role,pm.dept,pm.joined,u.name,u.email FROM production_members pm JOIN users u ON u.id=pm.user_id WHERE pm.production_id=? ORDER BY pm.joined').bind(p.id).all()).results
      .map(x => ({ id: x.user_id, name: x.name || '', email: /@lms\.invalid$/.test(x.email) ? '' : x.email, role: x.role, dept: x.dept, joined: x.joined }));
    const rows = (await env.DB.prepare('SELECT ps.show_id,ps.added_by,s.app,s.name,s.updated,s.user_id,s.data,u.name uname,u.email uemail FROM production_shows ps JOIN shows s ON s.id=ps.show_id JOIN users u ON u.id=s.user_id WHERE ps.production_id=?').bind(p.id).all()).results;
    const shows = rows.map(r => ({ id: r.show_id, app: appOf(r.app), name: clean(r.name, 200), updated: r.updated, owner: r.uname || String(r.uemail || '').split('@')[0], mine: r.user_id === m.user_id, added_by: r.added_by, spent: spentOf(appOf(r.app), parseJ(r.data, {})) }));
    // things pulled from a theatre inventory for this production
    const pulls = [];
    for (const r of (await env.DB.prepare("SELECT i.name,i.tag,i.dept,i.data,o.name oname FROM inv_items i JOIN inv_orgs o ON o.id=i.org_id WHERE i.data LIKE ? LIMIT 500").bind('%"prod":"' + p.id + '"%').all()).results) {
      for (const x of (parseJ(r.data, {}).outs || [])) if (x.prod === p.id) pulls.push({ name: r.name, tag: r.tag, dept: r.dept, inv: r.oname, qty: x.qty, to: x.to, due: x.due || '', by: x.by || '', at: x.at });
    }
    return { pulls, id: p.id, code: p.code, name: p.name, created: p.created, updated: p.updated, data: parseJ(p.data, {}), role: m.role, dept: m.dept, me: m.user_id, members, shows };
  }
  async function freshCode(env) { for (let i = 0; i < 8; i++) { const c = newCode(); if (!(await env.DB.prepare('SELECT 1 FROM productions WHERE code=? UNION SELECT 1 FROM classes WHERE code=? UNION SELECT 1 FROM show_shares WHERE code=?').bind(c, c, c).first())) return c; } bad('Could not make a code. Try again.', 500); }
  return async function prodRoute(req, env, url, seg, m) {
    const u = await need(req, env);
    if (seg.length === 1 && m === 'GET') {
      const r = (await env.DB.prepare('SELECT p.*,pm.role,pm.dept,(SELECT COUNT(*) FROM production_members x WHERE x.production_id=p.id) n,(SELECT COUNT(*) FROM production_shows y WHERE y.production_id=p.id) ns FROM production_members pm JOIN productions p ON p.id=pm.production_id WHERE pm.user_id=? ORDER BY p.updated DESC').bind(u.id).all()).results;
      return json({ productions: r.map(p => ({ id: p.id, code: p.code, name: p.name, role: p.role, dept: p.dept, members: p.n, shows: p.ns, updated: p.updated })) });
    }
    if (seg.length === 1 && m === 'POST') {
      const b = await body(req), name = clean(b.name, 120); if (!name) bad('Give the production a name.');
      const n = await env.DB.prepare('SELECT COUNT(*) n FROM productions WHERE owner_id=?').bind(u.id).first(); if (n.n >= 40) bad('You can start up to 40 productions. Delete an old one first.', 409);
      const id = rid(14), code = await freshCode(env), now = Date.now();
      await env.DB.prepare('INSERT INTO productions (id,code,name,owner_id,data,created,updated) VALUES (?,?,?,?,?,?,?)').bind(id, code, name, u.id, JSON.stringify(cleanData({})), now, now).run();
      await env.DB.prepare("INSERT INTO production_members (production_id,user_id,role,dept,joined) VALUES (?,?,'td',?,?)").bind(id, u.id, DEPTS.includes(b.dept) ? b.dept : '', now).run();
      return json({ ok: true, id, code });
    }
    // shows linked to any of my productions, with their data, for importing in the labs
    if (seg[1] === 'library' && m === 'GET') {
      const app = appOf(url.searchParams.get('app'));
      const r = (await env.DB.prepare(`SELECT DISTINCT s.id,s.app,s.name,s.data,s.updated,s.user_id,u.name uname,u.email uemail,p.name pname FROM production_members pm JOIN production_shows ps ON ps.production_id=pm.production_id
        JOIN shows s ON s.id=ps.show_id JOIN productions p ON p.id=pm.production_id JOIN users u ON u.id=s.user_id WHERE pm.user_id=? AND s.app=? AND s.user_id<>?`).bind(u.id, app, u.id).all()).results;
      const seen = new Set();
      // the team sees the show's work, not the private details of the people in it
      const scrub = (app, sh) => {
        if (app !== 'sm') return sh;
        const priv = new Set((Array.isArray(sh.ccols) ? sh.ccols : []).filter(k => k && k.priv !== 0).map(k => k.id));
        if (Array.isArray(sh.rows)) sh.rows = sh.rows.map(c => ({ ...c, email: '', phone: '', ec: '', ecp: '', cx: Object.fromEntries(Object.entries(c && c.cx && typeof c.cx === 'object' ? c.cx : {}).filter(([k]) => !priv.has(k))) }));
        sh.dist = []; sh.sent = []; sh.cans = {}; return sh;
      };
      return json({ shows: r.filter(x => !seen.has(x.id) && seen.add(x.id)).map(x => Object.assign(scrub(appOf(x.app), parseJ(x.data, {})), { id: x.id, app: appOf(x.app), name: clean(x.name, 200), updated: x.updated, _prod: { production: x.pname, owner: x.uname || String(x.uemail || '').split('@')[0] } })) });
    }
    // the production a show is linked to, and its department budget (the labs show it next to their budget)
    if (seg[1] === 'for-show' && m === 'GET') {
      const sid = clean(url.searchParams.get('id'), 40);
      const acc = await showAccess(env, sid, u); if (!acc.row) return json({ productions: [] });
      const s = await env.DB.prepare('SELECT app FROM shows WHERE id=?').bind(sid).first(), dept = APP_DEPT[appOf(s && s.app)];
      const r = (await env.DB.prepare('SELECT p.id,p.name,p.code,p.data FROM production_shows ps JOIN productions p ON p.id=ps.production_id WHERE ps.show_id=?').bind(sid).all()).results;
      return json({ productions: r.map(p => { const d = parseJ(p.data, {}); return { id: p.id, name: p.name, budget: d.budgets && d.budgets[dept] != null ? d.budgets[dept] : null, dept }; }) });
    }
    if (seg[1] === 'join' && m === 'POST') {
      const b = await body(req), code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) bad('Production codes are 6 letters and numbers.');
      const miss = await H.guessCheck(env, req, 'join', 30);
      const p = await env.DB.prepare('SELECT * FROM productions WHERE code=?').bind(code).first(); if (!p) { await miss(); bad('No production has that code. Check it with your technical director.', 404); }
      const k = await env.DB.prepare('SELECT COUNT(*) n FROM production_members WHERE production_id=?').bind(p.id).first(); if (k.n >= 150) bad('This production’s team is full.', 409);
      const had = await memberOf(env, p.id, u);
      if (!had) await env.DB.prepare("INSERT INTO production_members (production_id,user_id,role,dept,joined) VALUES (?,?,'member',?,?)").bind(p.id, u.id, DEPTS.includes(b.dept) ? b.dept : '', Date.now()).run();
      else if (DEPTS.includes(b.dept)) await env.DB.prepare('UPDATE production_members SET dept=? WHERE production_id=? AND user_id=?').bind(b.dept, p.id, u.id).run();
      return json({ ok: true, id: p.id, name: p.name, already: !!had });
    }
    const { p, m: me } = await getProd(env, seg[1], u, false);
    const isTD = me.role === 'td';
    if (seg.length === 2 && m === 'GET') return json({ production: await detail(env, p, me) });
    if (seg.length === 2 && m === 'PUT') {
      if (!isTD) bad('Only the technical director can change that.', 403);
      const b = await body(req), name = b.name === undefined ? p.name : clean(b.name, 120) || p.name;
      const data = b.data === undefined ? parseJ(p.data, {}) : cleanData(b.data);
      await env.DB.prepare('UPDATE productions SET name=?,data=?,updated=? WHERE id=?').bind(name, JSON.stringify(data), Date.now(), p.id).run();
      return json({ ok: true });
    }
    if (seg.length === 2 && m === 'DELETE') {
      if (p.owner_id !== u.id) bad('Only the person who started the production can delete it.', 403);
      for (const t of ['production_shows', 'production_members']) await env.DB.prepare(`DELETE FROM ${t} WHERE production_id=?`).bind(p.id).run();
      await env.DB.prepare('DELETE FROM productions WHERE id=?').bind(p.id).run(); return json({ ok: true });
    }
    if (seg[2] === 'members' && seg[3]) {
      const uid = clean(seg[3], 40), them = await env.DB.prepare('SELECT * FROM production_members WHERE production_id=? AND user_id=?').bind(p.id, uid).first(); if (!them) bad('Not on this team.', 404);
      if (m === 'PUT') {
        const b = await body(req);
        if (uid !== u.id && !isTD) bad('Only the technical director can change someone else.', 403);
        const dept = b.dept === undefined ? them.dept : DEPTS.includes(b.dept) ? b.dept : '';
        let role = them.role; if (b.role !== undefined) { if (!isTD) bad('Only the technical director can change roles.', 403); role = b.role === 'td' ? 'td' : 'member'; if (uid === p.owner_id) role = 'td'; }
        await env.DB.prepare('UPDATE production_members SET dept=?,role=? WHERE production_id=? AND user_id=?').bind(dept, role, p.id, uid).run(); return json({ ok: true });
      }
      if (m === 'DELETE') {
        if (uid !== u.id && !isTD) bad('Only the technical director can remove someone.', 403);
        if (uid === p.owner_id) bad('The person who started the production can’t leave it. Delete it instead.', 409);
        await env.DB.prepare('DELETE FROM production_members WHERE production_id=? AND user_id=?').bind(p.id, uid).run();
        await env.DB.prepare('DELETE FROM production_shows WHERE production_id=? AND show_id IN (SELECT id FROM shows WHERE user_id=?)').bind(p.id, uid).run();
        return json({ ok: true });
      }
    }
    if (seg[2] === 'shows') {
      if (seg.length === 3 && m === 'POST') {
        const b = await body(req), sid = clean(b.show_id, 40), acc = await showAccess(env, sid, u);
        if (!acc.row) bad('Save that show to your account first.', 404); if (!acc.member) bad('You can only link your own shows, or ones shared with you.', 403);
        const k = await env.DB.prepare('SELECT COUNT(*) n FROM production_shows WHERE production_id=?').bind(p.id).first(); if (k.n >= 60) bad('This production has the most linked shows it can hold.', 409);
        await env.DB.prepare('INSERT OR IGNORE INTO production_shows (production_id,show_id,added_by,added) VALUES (?,?,?,?)').bind(p.id, sid, u.id, Date.now()).run();
        await env.DB.prepare('UPDATE productions SET updated=? WHERE id=?').bind(Date.now(), p.id).run();
        return json({ ok: true });
      }
      if (seg.length === 4 && m === 'DELETE') {
        const sid = clean(seg[3], 40), row = await env.DB.prepare('SELECT ps.added_by,s.user_id FROM production_shows ps JOIN shows s ON s.id=ps.show_id WHERE ps.production_id=? AND ps.show_id=?').bind(p.id, sid).first();
        if (!row) return json({ ok: true });
        if (!isTD && row.added_by !== u.id && row.user_id !== u.id) bad('Only the person who linked it, its owner or the TD can unlink it.', 403);
        await env.DB.prepare('DELETE FROM production_shows WHERE production_id=? AND show_id=?').bind(p.id, sid).run(); return json({ ok: true });
      }
    }
    bad('Not found.', 404);
  };
}
