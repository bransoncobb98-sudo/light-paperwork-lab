// ---------- reports, settings, labels, spreadsheets, public pages, events and start-up ----------
function reportsHTML(){const I=org.items.filter(i=>i.state!=='retired'),pcs=I.reduce((t,i)=>t+i.qty,0),val=I.reduce((t,i)=>t+(i.data.val||0)*i.qty,0),outs=org.items.flatMap(i=>outsOf(i)),late=outs.filter(overdue).length;
 const by=(key,f)=>{const m=new Map();I.forEach(i=>{const k=key(i)||'(none)';const o=m.get(k)||{n:0,p:0,v:0,o:0};o.n++;o.p+=i.qty;o.v+=(i.data.val||0)*i.qty;o.o+=outQty(i);m.set(k,o)});return [...m].sort((a,b)=>f?f(a[0],b[0]):a[0].localeCompare(b[0]))};
 const tbl=(h,rows)=>`<div class="scroll"><table class="atable"><thead><tr><th>${h}</th><th class="r">Items</th><th class="r">Pieces</th><th class="r">Out</th><th class="r">Replacement value</th></tr></thead><tbody>${rows.map(([k,o])=>`<tr><td>${esc(k)}</td><td class="r">${o.n}</td><td class="r">${o.p}</td><td class="r">${o.o}</td><td class="r">${money(o.v)}</td></tr>`).join('')}</tbody></table></div>`;
 const yr=String(new Date().getFullYear()),inv=(org.invoices||[]).filter(n=>n.status!=='void'),billed=inv.filter(n=>(n.data.date||'').startsWith(yr)).reduce((t,n)=>t+n.totals.total,0),got=inv.flatMap(n=>n.data.pays||[]).filter(p=>(p.date||'').startsWith(yr)).reduce((t,p)=>t+p.amt,0),owed=inv.filter(n=>n.status==='sent').reduce((t,n)=>t+Math.max(0,n.totals.bal),0);
 const card=(n,l,c)=>`<div class="kpi${c?' '+c:''}"><b>${n}</b><span>${l}</span></div>`;
 return `<div class="kpis" style="margin-top:14px">${card(I.length,'items')}${card(pcs,'pieces in all')}${card(money(val),'replacement value')}${card(outs.length,'checked out now')}${card(late,'overdue',late?'bad':'')}${card(org.items.filter(i=>i.state==='repair').length,'need repair')}${card(org.items.filter(i=>i.state==='lost').length,'lost')}</div>
 ${can('manager')?`<div class="kpis">${card(money(billed),'invoiced in '+yr)}${card(money(got),'payments in '+yr)}${card(money(owed),'still owed',owed?'warn':'')}</div>`:''}
 <p class="tool"><button class="btn" id="prValue">Print the value report (for insurance)</button><button class="btn" id="prList">Print the full stock list</button><button class="btn" id="prOut2">Print what’s checked out</button><button class="btn" id="csvOut2">Download as a spreadsheet</button></p>
 ${maintHTML()}${countsHTML()}${usedHTML()}${can('manager')?incomeHTML():''}
 <h3>By department</h3>${tbl('Department',by(i=>DEPT[i.dept][1],(a,b)=>DEPTS.findIndex(d=>d[1]===a)-DEPTS.findIndex(d=>d[1]===b)))}
 <h3>By location</h3>${tbl('Location',by(i=>i.data.loc))}
 <h3>By condition</h3>${tbl('Condition',by(i=>i.data.cond,(a,b)=>CONDS.indexOf(a)-CONDS.indexOf(b)))}`}
function countsHTML(){const C=Object.entries(org.settings.counts||{}).sort((a,b)=>b[1].date.localeCompare(a[1].date));return `<h3>Counts</h3>${C.length?`<div class="scroll"><table class="atable"><thead><tr><th>Where</th><th>Last counted</th><th class="r">Found</th><th class="r">Missing</th></tr></thead><tbody>${C.map(([k,c])=>`<tr><td>${esc(k==='*'?'Everywhere':k)}</td><td>${esc(fdate(c.date))}<small>${esc(c.by)}</small></td><td class="r">${c.found}</td><td class="r">${c.missing}${c.lost?` <small>${c.lost} marked lost</small>`:''}</td></tr>`).join('')}</tbody></table></div>`:''}${can('editor')?`<p><button class="btn sm" id="countBtn">${C.length?'Count a location':'Count your stock'}</button></p>`:''}`}
function maintHTML(){const soon=new Date();soon.setDate(soon.getDate()+30);const lim=soon.toISOString().slice(0,10),due=org.items.filter(i=>i.state!=='retired'&&i.data.svc&&i.data.svc<=lim).sort((a,b)=>a.data.svc.localeCompare(b.data.svc)),rep=org.items.filter(i=>i.state==='repair'),yr=String(new Date().getFullYear()),spent=org.items.flatMap(i=>i.data.maint||[]).filter(x=>(x.date||'').startsWith(yr)).reduce((t,x)=>t+(x.cost||0),0);
 const row=(i,c,late)=>`<li${late?' class="late"':''}><span><button class="tutlink" data-open="${i.id}"><b>${esc(i.name)}</b></button><small>${esc(i.tag)} · ${esc(DEPT[i.dept][1])}${i.data.loc?' · '+esc(i.data.loc):''}</small></span><small>${c||''}</small></li>`;
 return `<h3>Maintenance${spent?` <span class="note">${money(spent)} spent in ${yr}</span>`:''}</h3><div class="cols2"><div><p class="note" style="margin:0">Service or inspection due in the next 30 days</p>${due.length?`<ul class="outs">${due.map(i=>row(i,i.data.svc<today()?'Overdue since '+esc(fdate(i.data.svc)):'Due '+esc(fdate(i.data.svc)),i.data.svc<today())).join('')}</ul>`:'<p>Nothing due.</p>'}</div>
 <div><p class="note" style="margin:0">Needs repair</p>${rep.length?`<ul class="outs">${rep.map(i=>row(i,'')).join('')}</ul>`:'<p>Nothing waiting for repair.</p>'}</div></div>${due.length||rep.length?'<p><button class="btn sm" id="prMaint">Print the maintenance list</button></p>':''}`}
function usedHTML(){if(!st.stats){loadStats();return '<h3>Used most</h3><p class="note">Loading…</p>'}const U=st.stats.used.map(u=>[item(u.item),u.n]).filter(x=>x[0]).slice(0,12),max=U.length?U[0][1]:1;
 return `<h3>Used most <span class="note">times checked out, rented or loaned</span></h3>${U.length?`<div class="bars">${U.map(([i,n])=>`<div class="bar"><button class="tutlink" data-open="${i.id}">${esc(i.name)}</button><span class="bt"><span style="width:${Math.max(4,n/max*100)}%"></span></span><b>${n}</b></div>`).join('')}</div>`:'<p class="note">Nothing has gone out yet.</p>'}`}
async function loadStats(){if(st.statsBusy)return;st.statsBusy=1;try{st.stats=await api('GET',`/inv/${org.id}/stats`)}catch(e){st.stats={used:[]}}st.statsBusy=0;if(tab==='reports')renderTab()}
function incomeHTML(){const ms=[];const d=new Date();d.setDate(1);for(let i=11;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);ms.push(x.toISOString().slice(0,7))}
 const pays=(org.invoices||[]).filter(n=>n.status!=='void').flatMap(n=>n.data.pays||[]),by=ms.map(m=>[m,pays.filter(p=>(p.date||'').startsWith(m)).reduce((t,p)=>t+p.amt,0)]),max=Math.max(1,...by.map(x=>x[1]));if(!pays.length)return '';
 return `<h3>Payments received, last 12 months</h3><div class="mbars">${by.map(([m,v])=>`<div title="${money(v)}"><span style="height:${Math.max(v>0?3:0,v/max*100)}%"></span><small>${new Date(m+'-15').toLocaleDateString('en-US',{month:'short'})}</small><b>${v?money(v).replace('.00',''):''}</b></div>`).join('')}</div>`}
function maintDoc(){const due=org.items.filter(i=>i.state!=='retired'&&i.data.svc).sort((a,b)=>a.data.svc.localeCompare(b.data.svc)),rep=org.items.filter(i=>i.state==='repair');
 return `<article class="doc"><header class="dh">${contactHTML(org.settings.contact||{},org.name)}<div class="dtitle"><h1>Maintenance</h1><p>${esc(fdate(today()))}</p></div></header>
 ${rep.length?`<h2>Needs repair</h2><table class="dtab"><thead><tr><th>Tag</th><th>Item</th><th>Location</th><th>Notes</th><th>Done</th></tr></thead><tbody>${rep.map(i=>`<tr><td>${esc(i.tag)}</td><td>${esc(i.name)}</td><td>${esc(i.data.loc||'')}</td><td>${esc(i.data.notes||'')}</td><td>☐</td></tr>`).join('')}</tbody></table>`:''}
 ${due.length?`<h2>Service and inspections</h2><table class="dtab"><thead><tr><th>Due</th><th>Tag</th><th>Item</th><th>Last done</th><th>Done</th></tr></thead><tbody>${due.map(i=>`<tr><td>${esc(fdate(i.data.svc))}${i.data.svc<today()?' <b>overdue</b>':''}</td><td>${esc(i.tag)}</td><td>${esc(i.name)}</td><td>${esc((i.data.maint||[])[0]?fdate(i.data.maint[0].date)+' · '+i.data.maint[0].what:'')}</td><td>☐</td></tr>`).join('')}</tbody></table>`:''}</article>`}
function openFit(){const f=st.fit||{};openDlg(`<h2>Find a fit</h2><p class="note">Type the actor’s measurements in inches (shoe as a size). Costumes are ranked by how their garment measurements compare, with room for normal ease and what a stitcher can let out or take in.</p>
 <div class="fgrid mgrid">${FIT_KEYS.map(([k,,l])=>`<label>${l}<input data-fitm="${k}" value="${esc(f[k]||'')}" inputmode="decimal" maxlength="10"></label>`).join('')}</div><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" id="fitGo">Find costumes</button></div>`,1)}
function stockDoc(value){const I=org.items.filter(i=>i.state!=='retired'),tot=I.reduce((t,i)=>t+(i.data.val||0)*i.qty,0);
 return `<article class="doc"><header class="dh">${contactHTML(org.settings.contact||{},org.name)}<div class="dtitle"><h1>${value?'Inventory value report':'Stock list'}</h1><p>${esc(fdate(today()))}</p></div></header>
 ${DEPTS.filter(d=>I.some(i=>i.dept===d[0])).map(([k,l])=>{const L=I.filter(i=>i.dept===k),v=L.reduce((t,i)=>t+(i.data.val||0)*i.qty,0);return `<h2>${esc(l)} <small>${L.length} items${value?' · '+money(v):''}</small></h2><table class="dtab"><thead><tr><th>Tag</th><th>Item</th><th>Details</th><th>Location</th><th>Condition</th><th class="r">Qty</th>${value?'<th class="r">Each</th><th class="r">Value</th>':''}</tr></thead><tbody>${L.map(i=>`<tr><td>${esc(i.tag)}</td><td>${esc(i.name)}</td><td>${esc(sumOf(i))}</td><td>${esc(i.data.loc||'')}</td><td>${esc(i.data.cond||'')}</td><td class="r">${i.qty}</td>${value?`<td class="r">${i.data.val?money(i.data.val):''}</td><td class="r">${money((i.data.val||0)*i.qty)}</td>`:''}</tr>`).join('')}</tbody></table>`}).join('')}
 ${value?`<table class="dsum"><tr class="b"><td>Total replacement value</td><td>${money(tot)}</td></tr></table><p class="dfine">Values are replacement values entered by ${esc(org.name)}. Items marked retired are left out.</p>`:''}</article>`}
function outDoc(){const rows=org.items.flatMap(it=>outsOf(it).map(x=>({it,x}))).sort((a,b)=>a.x.to.localeCompare(b.x.to));
 return `<article class="doc"><header class="dh">${contactHTML(org.settings.contact||{},org.name)}<div class="dtitle"><h1>Checked out</h1><p>${esc(fdate(today()))}</p></div></header><table class="dtab"><thead><tr><th>Out to</th><th>Tag</th><th>Item</th><th class="r">Qty</th><th>Since</th><th>Due</th></tr></thead><tbody>${rows.map(({it,x})=>`<tr><td>${esc(x.to)}</td><td>${esc(it.tag)}</td><td>${esc(it.name)}</td><td class="r">${x.qty}</td><td>${esc(new Date(x.at).toLocaleDateString())}</td><td>${esc(fdate(x.due))}${overdue(x)?' <b>overdue</b>':''}</td></tr>`).join('')}</tbody></table></article>`}

// ----- settings and the team -----
function settingsHTML(){const s=org.settings,c=s.contact||{},M=can('manager'),mem=org.members||[];
 const team=`<h3>Team</h3>${M?`<div class="panel cbar"><div><p style="margin:0">Join code <b class="code">${esc(org.code)}</b> <button class="btn sm" data-copy="${esc(org.code)}">Copy</button> <button class="btn sm" id="newCode">Make a new code</button></p><p class="note" style="margin:4px 0 0">People join at <b>${esc(location.host+location.pathname)}</b> with this code. New people are viewers until you change them.</p></div></div>`:''}
  <div class="scroll"><table class="atable"><thead><tr><th>Name</th>${M?'<th>Email</th>':''}<th>Can</th><th></th></tr></thead><tbody>${mem.map(m=>`<tr><td>${esc(m.name||m.email.split('@')[0]||'Someone')}${m.owner?' <small>started this inventory</small>':''}</td>${M?`<td>${esc(m.email)}</td>`:''}
   <td>${M&&!m.owner?`<select data-mrole="${m.id}" aria-label="Role">${[['manager','Manage everything'],['editor','Edit stock and check out'],['viewer','Look things up']].map(([k,l])=>`<option value="${k}"${m.role===k?' selected':''}>${l}</option>`).join('')}</select>`:esc({manager:'Manage everything',editor:'Edit stock and check out',viewer:'Look things up'}[m.role])}</td>
   <td class="r">${m.id===org.me&&!m.owner?'<button class="btn sm" id="leaveOrg">Leave</button>':M&&!m.owner?`<button class="btn sm" data-mdel="${m.id}">Remove</button>`:''}</td></tr>`).join('')}</tbody></table></div>`;
 if(!M)return team;
 return `<div class="sgrid"><section><h3>Your theatre</h3><div class="fgrid"><label style="grid-column:1/-1">Inventory name<input data-sf="name" value="${esc(org.name)}" maxlength="120"></label><label>Contact name or department<input data-sf="contact.name" value="${esc(c.name)}" maxlength="120"></label><label>Email<input type="email" data-sf="contact.email" value="${esc(c.email)}" maxlength="200"></label><label>Phone<input data-sf="contact.phone" value="${esc(c.phone)}" maxlength="40"></label><label>Website<input data-sf="contact.web" value="${esc(c.web)}" placeholder="https://" maxlength="400"></label><label style="grid-column:1/-1">Address<textarea data-sf="contact.addr" rows="2" maxlength="400">${esc(c.addr)}</textarea></label></div><p class="note">This goes at the top of agreements, invoices and the public catalog.</p></section>
 <section><h3>Departments you keep</h3><div class="ckgrid">${DEPTS.map(([k,l])=>`<label class="ck"><input type="checkbox" data-sdept="${k}"${!s.depts||s.depts.includes(k)?' checked':''}> ${l}</label>`).join('')}</div>
  <h3>Storage locations</h3><p class="note" style="margin-top:0">Shown as choices when you set where an item lives.</p>${(s.locs||[]).map((l,i)=>`<div class="fee"><input data-sloc="${i}" value="${esc(l.name)}" maxlength="80" aria-label="Location"><button class="btn sm" data-slocdel="${i}" aria-label="Remove">✕</button></div>`).join('')}<p class="tool"><button class="btn sm" id="locAdd">Add a location</button></p></section></div>
 <section><h3>Rentals and loans</h3><label>Default terms <small class="note">new rentals and loans start with these. {org} becomes your theatre’s name.</small><textarea data-sf="terms" rows="9" maxlength="12000">${esc(s.terms)}</textarea></label>
  <div class="fgrid"><label>Program credit you ask for<input data-sf="credit" value="${esc(s.credit)}" maxlength="200" placeholder="e.g. Costumes courtesy of Mayde Creek Theatre"></label><label>Sales tax %<input data-sf="tax" value="${s.tax||''}" inputmode="decimal" placeholder="0"></label><label>Rental numbers start with<input data-sf="rpre" value="${esc(s.rpre||'R')}" maxlength="8"></label><label>Invoice numbers start with<input data-sf="npre" value="${esc(s.npre||'INV')}" maxlength="8"></label></div></section>
 <section><h3>Invoices</h3><div class="fgrid"><label style="grid-column:1/-1">How to pay <small class="note">printed on every invoice</small><textarea data-sf="payTo" rows="3" maxlength="1000" placeholder="e.g. Make checks payable to Mayde Creek HS Theatre and mail them to the address above.">${esc(s.payTo)}</textarea></label>
  <label>Your own payment link <small class="note">optional: a school payment page, PayPal or similar</small><input data-sf="payUrl" value="${esc(s.payUrl)}" placeholder="https://" maxlength="400"></label><label>Note at the bottom<input data-sf="invNote" value="${esc(s.invNote)}" maxlength="1000" placeholder="e.g. Thank you for supporting student theatre!"></label></div></section>
 <section><h3>Public catalog</h3><p class="note" style="margin-top:0">A page anyone with the link can browse: only the items you tick “Show in the public catalog”, with their pictures, sizes and rates. Private notes, costs and locations stay hidden.</p>
  ${org.pub?`<div class="panel linkbox"><span class="joinrow" style="width:100%"><input readonly value="${esc(linkOf('c',org.pub))}" style="flex:1" aria-label="Catalog link"><button class="btn" data-copy="${esc(linkOf('c',org.pub))}">Copy</button><a class="btn" href="${esc(linkOf('c',org.pub))}" target="_blank" rel="noopener">Open it</a><button class="btn" id="catOff">Turn it off</button></span><p class="note" style="margin:6px 0 0">${org.items.filter(i=>i.public).length} items showing. Select items on the Stock page, then “Public catalog…” to show or hide many at once.</p></div>
   <label class="ck"><input type="checkbox" data-sreq${s.reqOn!==false?' checked':''}> Let visitors ask to rent (you get an email, and the request waits for you under Rentals & loans)</label><label>Note at the top of the catalog<textarea data-sf="catNote" rows="2" maxlength="1000" placeholder="e.g. Rentals are for schools and community theatres. Pickup only.">${esc(s.catNote)}</textarea></label>`
  :`<p><button class="btn pri" id="catOn">Turn on the public catalog</button></p>`}</section>
 <section><h3>Reminder emails</h3><label class="ck"><input type="checkbox" data-sremind${s.remind!==false?' checked':''}> Email renters and borrowers two days before items are due back, and once a week while they’re overdue</label><label class="ck"><input type="checkbox" data-sdigest${s.digest!==false?' checked':''}> Email managers a summary every Monday: overdue items, reservations to pull, unsigned agreements, requests, maintenance and unpaid invoices</label><p class="note">Emails to renters come from “${esc(org.name)}”, and replies go to the email under Your theatre${s.contact&&s.contact.email?'':' (add one so they can reply)'}.</p></section>
 ${team}
 <section><h3>Pictures</h3><p class="note">${org.photosInDb?`Pictures are stored with your inventory: ${(org.pbytes/1e6).toFixed(1)} MB of 40 MB used.`:'Pictures are stored in the labs’ photo storage.'}</p></section>
 ${org.owner?`<section><h3>Delete this inventory</h3><p class="note" style="margin-top:0">Deletes every item, picture, rental and invoice for everyone. Download a spreadsheet first if you want to keep a copy.</p><span class="joinrow"><input id="delName" placeholder="Type the inventory’s name" aria-label="Type the inventory’s name to delete it"><button class="btn dng" id="delOrg">Delete</button></span></section>`:''}`}
let sTimer=null;
function sEdit(fn){fn(org.settings);clearTimeout(sTimer);sTimer=setTimeout(sSave,500)}
async function sSave(){clearTimeout(sTimer);try{const r=await api('PUT',`/inv/${org.id}`,{name:org.name,settings:org.settings});org.name=r.name;org.settings=r.settings;const o=orgs.find(x=>x.id===org.id);if(o)o.name=r.name;status('Saved')}catch(e){status(e.message)}}

// ----- labels (Avery 5160: 30 a sheet, or 5163: 10 a sheet) -----
const LBL={'5160':{n:'Avery 5160 / 8160 (30 a sheet, 1″ × 2⅝″)',w:2.625,h:1,cols:3,rows:10,top:.5,left:.1875,gx:.125,gy:0,qr:.86,bw:1.45,bh:.2},
 '5163':{n:'Avery 5163 / 8163 (10 a sheet, 2″ × 4″)',w:4,h:2,cols:2,rows:5,top:.5,left:.156,gx:.188,gy:0,qr:1.6,bw:2.1,bh:.42},
 '5167':{n:'Avery 5167 / 8167 small labels (80 a sheet, ½″ × 1¾″), for small props and jewelry boxes',w:1.75,h:.5,cols:4,rows:20,top:.5,left:.3,gx:.3,gy:0,qr:.42,mini:1,bw:1.3,bh:.2},
 '8371':{n:'Hang tags: Avery 8371 / 5371 card stock (10 a sheet, 2″ × 3½″). Punch a hole and tie them on',w:3.5,h:2,cols:2,rows:5,top:.5,left:.75,gx:0,gy:0,qr:1.45,tag:1,bw:1.75,bh:.36},
 'fab':{n:'Costume labels: printable fabric or plain paper, cut apart (21 a sheet, 1½″ × 2¾″). Sew on or iron on',w:2.75,h:1.5,cols:3,rows:7,top:.25,left:.125,gx:0,gy:0,qr:1.15,cut:1,bw:1.35,bh:.28}};
function openLabels(ids){const L=ids.map(item).filter(Boolean);if(!L.length)return;let last={};try{last=JSON.parse(localStorage.getItem('inv.lbl')||'{}')}catch(e){}
 openDlg(`<h2>Print labels</h2><p class="note">${L.length} item${L.length===1?'':'s'}. Each label has a QR code that opens the item when you scan it with a phone.</p>
 <div class="fgrid"><label style="grid-column:1/-1">Label sheet<select id="lbFmt">${Object.entries(LBL).map(([k,f])=>`<option value="${k}"${last.f===k?' selected':''}>${esc(f.n)}</option>`).join('')}</select></label><label>Start at label number<input type="number" id="lbSkip" value="1" min="1" max="80"></label>
 <label class="ck" style="grid-column:1/-1"><input type="checkbox" id="lbBar"${last.bar?' checked':''}> Add a line barcode too, for basic (1D) barcode scanners</label>
 <p class="note" style="grid-column:1/-1;margin:0"><a href="gear.html" target="_blank" rel="noopener">Which labels, printers and scanners to buy</a></p>
 ${L.some(i=>i.qty>1)?`<label class="ck" style="grid-column:1/-1"><input type="checkbox" id="lbEach"> One label for each piece (items with a quantity get that many)</label>`:''}</div>
 <p class="note">For fabric labels, use printable fabric sheets made for your kind of printer, and follow their directions for setting the ink. Print a test page on plain paper first and hold it behind the sheet against a window to check it lines up.</p>
 <div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" id="lbGo" data-ids="${esc(L.map(i=>i.id).join(','))}">Preview</button></div>`)}
function printLabels(ids,fmt,skip,each,bar){const F=LBL[fmt],per=F.cols*F.rows,list=[];try{localStorage.setItem('inv.lbl',JSON.stringify({f:fmt,bar}))}catch(e){}ids.map(item).filter(Boolean).forEach(it=>{for(let i=0;i<(each?it.qty:1);i++)list.push(it)});
 const slots=Array(Math.max(0,Math.min(per-1,skip-1))).fill(null).concat(list),pages=[];for(let i=0;i<slots.length;i+=per)pages.push(slots.slice(i,i+per));
 const qr=it=>qrSVG(itemURL(it),96).replace(/width="96" height="96"/,`width="${F.qr*96}" height="${F.qr*96}" style="width:${F.qr}in;height:${F.qr}in"`);
 const docs=pages.map(p=>`<div class="lsheet">${p.map((it,i)=>{if(!it)return '';const c=i%F.cols,r=Math.floor(i/F.cols),x=F.left+c*(F.w+F.gx),y=F.top+r*(F.h+F.gy),pos=`left:${x}in;top:${y}in;width:${F.w}in;height:${F.h}in`;
  if(F.mini)return `<div class="lb lmini${F.cut?' cut':''}" style="${pos}">${bar?`<div class="mb">${c128SVG(it.tag,F.bw,F.bh)}<b>${esc(it.tag)}</b></div>`:`${qr(it)}<div><b>${esc(it.tag)}</b><span class="ln1">${esc(it.name)}</span></div>`}</div>`;
  return `<div class="lb l${fmt}${F.cut?' cut':''}${F.tag?' htag':''}" style="${pos}">${F.tag?'<span class="hole"></span>':''}${qr(it)}<div><b>${esc(it.tag)}</b><span class="ln1">${esc(it.name)}</span><small>${esc([DEPT[it.dept][1],it.data.size&&'Size '+it.data.size,it.data.kit?'Kit or bin':'',it.data.loc].filter(Boolean).join(' · '))}</small>${bar?c128SVG(it.tag,F.bw,F.bh):''}<small class="org">${esc(org.name)}</small></div></div>`}).join('')}</div>`);
 printDocs(docs,'@page{size:letter;margin:0}','lbl')}

// ----- spreadsheets in and out -----
const commit=fn=>fn();
const CSV_CFG={items:{label:'stock items',hint:'One row for each item. A Department column (costumes, props, lighting…) sorts them; without one they go under the department you’re looking at.',need:'name',match:'Tags already in your stock are given new numbers.',
 fields:[['name','Name',['item','item name','description','title']],['dept','Department',['dept','category department','area']],['tag','Tag',['barcode','item #','item number','asset','asset tag','id']],['qty','Quantity',['qty','count','how many','pieces']],['cat','Type',['kind','category','item type']],['size','Size'],['color','Color',['colour']],['period','Period',['era','period or era']],['loc','Location',['where','storage','bin','rack','shelf']],['cond','Condition'],['val','Value',['replacement value','replacement']],['rate','Rental rate',['rate','rent','rental']],['notes','Notes',['comments','note']]],
 apply(recs){importItems(recs);return `Importing ${recs.length} items…`}}};
function deptGuess(v){v=low(v);return /cost|wardrobe/.test(v)?'costume':/prop/.test(v)?'props':/furn/.test(v)?'furniture':/scen|set\b|flat|platform/.test(v)?'scenic':/light|elec/.test(v)?'lighting':/sound|audio/.test(v)?'sound':/rig|fly/.test(v)?'rigging':/wig|make|hair/.test(v)?'wigs':/tool|shop/.test(v)?'tools':DEPT[v]?v:v?'other':(st.dept!=='all'?st.dept:'other')}
async function importItems(recs){const num=v=>{const n=parseFloat(String(v||'').replace(/[$,]/g,''));return isFinite(n)?n:''};
 const items=recs.map(r=>({name:r.name,dept:deptGuess(r.dept),tag:r.tag,qty:Math.max(1,parseInt(r.qty)||1),data:{cat:r.cat,size:r.size,color:r.color,period:r.period,loc:r.loc,cond:CONDS.find(c=>low(c)===low(r.cond))||r.cond,val:num(r.val),rate:num(r.rate),notes:r.notes,rateU:'week'}}));
 let n=0;try{for(let i=0;i<items.length;i+=200){const got=(await api('POST',`/inv/${org.id}/items`,{items:items.slice(i,i+200)})).items;n+=got.length;status(`Imported ${n} of ${items.length}…`)}status(`Imported ${n} items`)}catch(e){status(`Imported ${n}, then: ${e.message}`)}await reload()}
function downloadCSV(){const cols=[['Tag',i=>i.tag],['Name',i=>i.name],['Department',i=>DEPT[i.dept][1]],['Quantity',i=>i.qty],['Status',i=>STATE[i.state]],['Out',i=>outQty(i)],['Location',i=>i.data.loc],['Condition',i=>i.data.cond],...Object.entries(FL).filter(([k])=>k!=='src'&&k!=='bought').map(([k,l])=>[l,i=>i.data[k]]),...MEASN.map(([k,l])=>['Measure: '+l,i=>(i.data.m||{})[k]]),['Value each',i=>i.data.val],['Rental rate',i=>i.data.rate],['Rate per',i=>i.data.rate?UNITN[i.data.rateU||'week']:''],['Came from',i=>i.data.src],['Date it came in',i=>i.data.bought],['Public',i=>i.public?'yes':''],['Notes',i=>i.data.notes],...(can('editor')?[['Cost each',i=>i.data.cost],['Private notes',i=>i.data.priv]]:[])];
 const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},csv=[cols.map(c=>q(c[0])).join(',')].concat(org.items.map(i=>cols.map(c=>q(c[1](i))).join(','))).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=org.name.replace(/[^\w ]+/g,'').trim()+' inventory '+today()+'.csv';document.body.appendChild(a);a.click();a.remove()}

// ----- scanning a label -----
let scanStop=null;
async function openScan(){const has='BarcodeDetector' in window;
 openDlg(`<h2>Scan a label</h2>${has?`<video id="scanV" playsinline muted style="width:100%;border-radius:10px;background:#000;max-height:50vh"></video><p class="note" id="scanMsg">Point the camera at a QR label.</p>`:`<p>On a phone, scan the QR label with the camera app. It opens the item right here.</p>`}
 <label style="margin-top:8px">Or type a tag, or use a USB barcode scanner<input id="scanTag" placeholder="e.g. C-0042" autocomplete="off"></label><p class="note" style="margin:4px 0 0"><a href="gear.html" target="_blank" rel="noopener">Scanners that work with the inventory</a></p><p class="err" id="scanErr"></p><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Close</button></div>`);
 if(!has)return;try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),v=$('#scanV');v.srcObject=s;await v.play();const bd=new BarcodeDetector({formats:['qr_code','code_128','code_39','ean_13','upc_a']});let on=true;scanStop=()=>{on=false;s.getTracks().forEach(t=>t.stop())};
  const tick=async()=>{if(!on||!$('#scanV'))return scanStop&&scanStop();try{const r=await bd.detect(v);if(r[0]){scanFound(r[0].rawValue);return}}catch(e){}requestAnimationFrame(tick)};tick()}catch(e){const m=$('#scanMsg');if(m)m.textContent='The camera didn’t start. Allow camera access, or type the tag below.'}}
function scanFound(v){if(scanStop){scanStop();scanStop=null}let id=null;try{const u=new URL(v);id=u.searchParams.get('item')}catch(e){}const it=id?item(id):org.items.find(i=>low(i.tag)===low(v));
 if(!it){const e=$('#scanErr');if(e)e.textContent=id?'That label is from another inventory.':`No item has the tag ${v}.`;return}closeDlg();openItem(it.id)}

// ----- public pages: the catalog, signing an agreement, an invoice -----
let pub=null;
function setHeader(t,sub){$('#hTitle').textContent=t;$('#hApp').textContent=sub||''}
async function startPublic(kind,code){pubMode=kind;pub={kind,code,cart:new Map(),q:'',dept:'all'};document.body.classList.add('public');render();
 try{if(kind==='c'){pub.d=await api('GET','/inv/pub/'+encodeURIComponent(code));setHeader(pub.d.name,'Rental catalog');document.title=pub.d.name+' · Rental catalog'}
  else if(kind==='a'){pub.d=await api('GET','/inv/a/'+encodeURIComponent(code));setHeader(pub.d.org,(pub.d.kind==='loan'?'Loan':'Rental')+' agreement '+pub.d.num);document.title=pub.d.num+' · '+pub.d.org}
  else {pub.d=await api('GET','/inv/i/'+encodeURIComponent(code));setHeader(pub.d.org,'Invoice '+pub.d.invoice.num);document.title=pub.d.invoice.num+' · '+pub.d.org}}
 catch(e){pub.err=e.message}render()}
function renderPublic(){const m=$('#main');if(pub.err){m.innerHTML=`<div class="panel" style="margin-top:20px"><p>${esc(pub.err)}</p></div>`;return}if(!pub.d){m.innerHTML='<p class="note" style="margin-top:20px">Loading…</p>';return}
 if(pub.kind==='a'){const v=pub.d,signed=!!v.sig;m.innerHTML=`<p class="tool noprint" style="margin-top:16px"><button class="btn" id="pubPrint">Print or save as PDF</button></p><div class="pdoc onscreen">${agreementDoc(v)}</div>
  ${v.status==='sent'?`<section class="panel signbox noprint"><h2 class="v" style="margin-top:0">Sign the agreement</h2><p>Read the agreement above. Signing it means you agree to its terms for everything listed.</p><div class="fgrid"><label>Your full name<input id="sgName" maxlength="120" autocomplete="name"></label><label>Your email <small class="note">optional, for your records</small><input id="sgEmail" type="email" maxlength="200" autocomplete="email"></label></div>
   ${sigPadHTML('sgPad')}<label class="ck"><input type="checkbox" id="sgAgree"> I agree to the terms above, and I agree that my typed name and the signature I drew are my electronic signature on this agreement.</label><p class="err" id="sgErr" aria-live="polite"></p><p><button class="btn pri" id="sgGo">Sign</button></p></section>`
  :signed?`<p class="panel noprint" style="margin-top:12px"><b>Signed. Thank you!</b> ${v.status==='signed'?`${esc(v.org)} has been told, and will let you know about pickup.`:''} Print a copy or save it as a PDF for your records.</p>`:`<p class="panel noprint">This agreement isn’t open for signing right now.</p>`}`;return}
 if(pub.kind==='i'){m.innerHTML=`<p class="tool noprint" style="margin-top:16px"><button class="btn" id="pubPrint">Print or save as PDF</button></p><div class="pdoc onscreen">${invoiceDoc(pub.d)}</div>`;return}
 const d=pub.d,q=low(pub.q).split(/\s+/).filter(Boolean),L=d.items.filter(it=>(pub.dept==='all'||it.dept===pub.dept)&&(!q.length||(h=>q.every(w=>h.includes(w)))(low([it.name,it.tag,DEPT[it.dept][1],...Object.values(it.data).filter(v=>typeof v==='string')].join(' '))))),n=[...pub.cart.values()].reduce((a,b)=>a+b,0);
 const ds=DEPTS.filter(x=>d.items.some(i=>i.dept===x[0]));
 m.innerHTML=`${d.note?`<p class="lead3">${esc(d.note).replace(/\n/g,'<br>')}</p>`:''}${contactHTML(d.contact||{},d.name).replace('class="dorg"','class="dorg pubc"')}
 <div class="tool sbar" style="margin-top:12px"><input type="search" id="pq" value="${esc(pub.q)}" placeholder="Search" aria-label="Search the catalog" style="flex:1 1 16em">${d.reqOn&&n?`<button class="btn pri" id="cartGo">Request ${n} item${n===1?'':'s'}</button>`:''}</div>
 ${ds.length>1?`<div class="dchips"><button class="dchip${pub.dept==='all'?' on':''}" data-pdept="all">All</button>${ds.map(([k,l,c])=>`<button class="dchip${pub.dept===k?' on':''}" data-pdept="${k}" style="--dc:${c}">${l}</button>`).join('')}</div>`:''}
 ${L.length?`<div class="igrid pubg">${L.map(it=>{const inC=pub.cart.get(it.id)||0;return `<article class="icard">${it.photos.length?`<img class="th" src="${esc(photoURL(it.photos[0],1))}" alt="" loading="lazy" data-zoom="${photoURL(it.photos[0])}">`:`<span class="th ph" style="--dc:${DEPT[it.dept][2]}">${esc(DEPT[it.dept][1][0])}</span>`}<div class="ib"><b>${esc(it.name)}</b><small>${esc(it.tag)} · ${esc(DEPT[it.dept][1])}</small><small>${esc(sumOf(it))}</small>${it.data.desc?`<small>${esc(it.data.desc)}</small>`:''}
  <span class="irow">${it.data.rate?`<b class="rate">${money(it.data.rate)} / ${esc(UNITN[it.data.rateU||'week'])}</b>`:''}<small>${it.qty>1?`${it.avail} of ${it.qty} in`:it.avail?'In':'Out right now'}</small></span>
  ${d.reqOn?`<span class="irow">${inC?`<input type="number" min="0" max="${it.qty}" value="${inC}" data-cq="${it.id}" style="width:5em" aria-label="How many"><button class="tutlink" data-cdel="${it.id}">Remove</button>`:`<button class="btn sm" data-cadd="${it.id}">Add to request</button>`}</span>`:''}</div></article>`}).join('')}</div>`:'<p class="note">Nothing matches.</p>'}`}
function openRequest(){const d=pub.d,list=[...pub.cart].map(([id,q])=>[d.items.find(i=>i.id===id),q]).filter(x=>x[0]);
 openDlg(`<h2>Ask to rent</h2><p class="note">${esc(d.name)} gets your request and will reply by email. Nothing is reserved until they confirm.</p><ul class="outs">${list.map(([it,q])=>`<li><span><b>${q>1?q+' × ':''}${esc(it.name)}</b><small>${esc(it.tag)}</small></span></li>`).join('')}</ul>
 <div class="fgrid"><label>Your name<input id="rqName" maxlength="120" autocomplete="name"></label><label>School or theatre<input id="rqOrg" maxlength="160" autocomplete="organization"></label><label>Email<input id="rqEmail" type="email" maxlength="200" autocomplete="email"></label><label>Phone<input id="rqPhone" maxlength="40" autocomplete="tel"></label><label style="grid-column:1/-1">For which show<input id="rqShow" maxlength="160"></label><label>Pickup<input type="date" id="rqOut"></label><label>Return<input type="date" id="rqDue"></label><label style="grid-column:1/-1">Anything else<textarea id="rqNote" rows="3" maxlength="2000"></textarea></label></div>
 <input id="rqWeb" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp"><p class="err" id="rqErr"></p><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" id="rqGo">Send the request</button></div>`,1)}
async function sendRequest(){const v=id=>$('#'+id).value.trim();try{const r=await api('POST','/inv/pub/'+encodeURIComponent(pub.code)+'/request',{name:v('rqName'),org:v('rqOrg'),email:v('rqEmail'),phone:v('rqPhone'),show:v('rqShow'),out:v('rqOut'),due:v('rqDue'),note:v('rqNote'),website:v('rqWeb'),items:[...pub.cart].map(([id,qty])=>({id,qty}))});
 pub.cart.clear();openDlg(`<h2>Request sent</h2><p>Your request number is <b>${esc(r.num||'')}</b>. ${esc(pub.d.name)} will reply by email.</p><div class="dfoot"><span style="flex:1"></span><button class="btn pri" data-x>Done</button></div>`);render()}catch(e){$('#rqErr').textContent=e.message}}
async function sign(){const name=$('#sgName').value.trim();if(!name){$('#sgErr').textContent='Type your full name.';return}const img=sigOrTyped('sgPad',name);if(!img){$('#sgErr').textContent='Sign in the box with your finger or mouse, or tick the box to use your typed name.';return}if(!$('#sgAgree').checked){$('#sgErr').textContent='Tick the box to agree.';return}
 $('#sgErr').textContent='Signing…';try{const r=await api('POST','/inv/a/'+encodeURIComponent(pub.code)+'/sign',{name,email:$('#sgEmail').value.trim(),img,agree:true,typed:sigIsTyped('sgPad')});pub.d.sig=r.sig;pub.d.status='signed';render();window.scrollTo(0,0)}catch(e){$('#sgErr').textContent=e.message}}

// ----- events -----
function afterRender(){}
document.addEventListener('click',async e=>{const t=e.target.closest('button,a,[data-open],[data-ropen],[data-nopen],img[data-zoom],label.pick');if(!t)return;
 if(t.matches('label.pick')||e.target.matches('input[data-sel]'))return;
 if(await csvAct(t))return;
 if(t.id==='signinBtn'||t.id==='signinBig'){openSignin();return}
 if(t.id==='sinClose'){$('#signin').close();return}
 if(t.id==='emSend'){const em=$('#em').value.trim();$('#sinErr').textContent='Sending…';t.disabled=true;try{const d=await api('POST','/auth/email/start',{email:em,app:'hub'});$('#codeRow').hidden=false;$('#sinErr').textContent=d.dev_code?'Test mode code: '+d.dev_code:'Check your email for a 6-digit code (look in spam too).';$('#emCode').focus()}catch(err){$('#sinErr').textContent=err.message}t.disabled=false;return}
 if(t.id==='emVerify'){finishSignin(api('POST','/auth/email/verify',{email:$('#em').value.trim(),code:$('#emCode').value.trim()}));return}
 if(t.id==='signoutBtn'||t.id==='signoutAll'){$('#acctMenu').open=false;try{await api('POST',t.id==='signoutAll'?'/auth/logout-all':'/auth/logout')}catch(x){}signedOut(t.id==='signoutAll'?'Signed out on every device':'Signed out');return}
 if(t.dataset.copy!=null){try{await navigator.clipboard.writeText(t.dataset.copy);status('Copied')}catch(x){status('Copy didn’t work. Select the text and copy it.')}return}
 if(t.dataset.zoom){openDlg(`<img src="${esc(t.dataset.zoom)}" alt="" style="width:100%;border-radius:8px"><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Close</button></div>`,1);return}
 if(t.dataset.x!=null){if(askRes)askDone(false);else{if(scanStop){scanStop();scanStop=null}closeDlg()}return}
 if(t.id==='askYes'){askDone(true);return}if(t.id==='askNo'){askDone(false);return}
 if(t.id==='pvPrint'){window.print();return}if(t.id==='pvClose'){$('#printArea').hidden=true;$('#printArea').innerHTML='';document.body.classList.remove('pv');return}
 if(t.dataset.sigclear){const c=document.getElementById(t.dataset.sigclear);c.getContext('2d').clearRect(0,0,c.width,c.height);sigInk[c.id]=0;return}
 // public pages
 if(pubMode){if(t.id==='pubPrint'){window.print();return}if(t.id==='sgGo'){sign();return}if(t.dataset.pdept){pub.dept=t.dataset.pdept;render();return}
  if(t.dataset.cadd){pub.cart.set(t.dataset.cadd,1);render();return}if(t.dataset.cdel){pub.cart.delete(t.dataset.cdel);render();return}if(t.id==='cartGo'){openRequest();return}if(t.id==='rqGo'){sendRequest();return}return}
 // start, join, switch
 if(t.id==='newOrgBtn'){const n=$('#newOrg').value.trim();if(!n){status('Name it first.');return}try{const d=await api('POST','/inv',{name:n});orgs.push({id:d.org.id,name:d.org.name,role:'manager',owner:true});org=d.org;tab='stock';try{localStorage.setItem('inv.org',org.id)}catch(x){}render();status('Your inventory is ready. Add your first item.')}catch(x){status(x.message)}return}
 if(t.id==='joinOrgBtn'){try{const d=await api('POST','/inv/join',{code:$('#joinOrg').value});if(!orgs.some(o=>o.id===d.org.id))orgs.push({id:d.org.id,name:d.org.name,role:d.org.role});org=d.org;tab='stock';try{localStorage.setItem('inv.org',org.id)}catch(x){}render();status(d.already?'You were already on this team.':'You joined '+d.org.name)}catch(x){status(x.message)}return}
 if(t.id==='orgMore'){org=null;render();return}if(t.id==='backOrg'){loadOrgs();return}
 if(!org)return;
 if(t.dataset.tab){if(cntStop)cntStop();tab=t.dataset.tab;rCur=nCur=null;if(tab==='reports')st.stats=null;render();return}
 if(t.id==='addItem'||t.id==='addItem2'){openItem(null);return}
 if(t.id==='scanBtn'){openScan();return}
 if(t.id==='quickAdd'){openQuick();return}if(t.id==='qaGo'){quickSave();return}if(t.id==='qaDone'){closeDlg();return}
 if(t.id==='countBtn'){startCount();return}if(t.id==='cntCam'){cntCam();return}if(t.id==='cntDone'){finishCount();return}if(t.id==='cntSave'){saveCountNow();return}if(t.id==='cntPrint'){const h=missDoc();closeDlg();printDocs([h]);return}
 if(t.id==='cntQuit'){if(st.count.found.length&&!(await ask('Stop counting? What you’ve scanned so far won’t be saved.','Stop',1)))return;if(cntStop)cntStop();st.count=null;try{localStorage.removeItem(cntKey())}catch(x){}renderTab();return}
 if(t.dataset.cfound){cntHit(item(t.dataset.cfound).tag);return}
 if(t.dataset.cunfound){const c=st.count;c.found=c.found.filter(x=>x!==t.dataset.cunfound);c.move=c.move.filter(x=>x!==t.dataset.cunfound);saveCount();paintCount();return}
 if(t.id==='bKit'){openKit();return}
 if(t.id==='kitNew'){const ids=[...st.sel],first=item(ids[0]);closeDlg();try{const k=(await api('POST',`/inv/${org.id}/items`,{item:{name:'New kit or bin',dept:first?first.dept:'other',data:{kit:true,loc:first?first.data.loc:'',rateU:'week'}}})).items[0];upsert(k);await api('PUT',`/inv/${org.id}/items/bulk`,{ids,set:{parent:k.id}});st.sel.clear();await reload();openItem(k.id);status('Name the new kit or bin, then save it.')}catch(x){status(x.message)}return}
 if(t.dataset.kitto!=null){const k=t.dataset.kitto;closeDlg();await bulk({parent:k});st.sel.clear();renderTab();return}
 if(t.dataset.rview){st.rview=t.dataset.rview;rCur=null;renderTab();return}
 if(t.dataset.cal){st.cal=t.dataset.cal;renderTab();return}
 if(t.dataset.dept){st.dept=t.dataset.dept;st.more=120;renderTab();return}
 if(t.dataset.view){st.view=t.dataset.view;renderTab();return}
 if(t.id==='more'){st.more+=240;renderTab();return}
 if(t.id==='selAll'){const L=filtered(),all=L.length&&L.every(i=>st.sel.has(i.id));L.forEach(i=>all?st.sel.delete(i.id):st.sel.add(i.id));renderTab();return}
 if(t.id==='bClear'){st.sel.clear();renderTab();return}
 if(t.id==='bOut'){openCheckout([...st.sel]);return}
 if(t.id==='bLabels'){openLabels([...st.sel]);return}
 if(t.id==='bRent'){const open=(org.rentals||[]).filter(r=>['draft','request'].includes(r.status)&&r.kind!=='borrow'&&(can('manager')||r.kind==='hold'));openDlg(`<h2>${can('manager')?'Add to a rental or reservation':'Reserve for a show'}</h2><p class="note">${st.sel.size} item${st.sel.size===1?'':'s'}</p><div class="milist">${open.map(r=>`<button class="btn" data-addto="${r.id}">${esc(r.num)} · ${esc(r.kind==='hold'?(r.data.show||'Reservation'):r.data.who.org||r.data.who.name||'(no name yet)')}</button>`).join('')}<button class="btn pri" data-addto="hold">Reserve them for a show</button>${can('manager')?'<button class="btn" data-addto="rent">Start a new rental</button><button class="btn" data-addto="loan">Start a new loan</button>':''}</div><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button></div>`);return}
 if(t.dataset.addto){const ids=[...st.sel],v=t.dataset.addto;closeDlg();st.sel.clear();if(v==='rent'||v==='loan'){newRental(v,ids.map(item).filter(Boolean).flatMap(it=>linesFor(it,v)).filter((l,i,a)=>a.findIndex(x=>x.item===l.item)===i));return}if(v==='hold'){newRental('hold',ids.map(item).filter(Boolean).flatMap(it=>linesFor(it,'hold')).filter((l,i,a)=>a.findIndex(x=>x.item===l.item)===i));return}const r=rental(v);ids.map(item).filter(Boolean).flatMap(it=>linesFor(it,r.kind)).forEach(l=>{if(!r.data.lines.some(x=>x.item===l.item))r.data.lines.push(l)});tab='rentals';rCur=r.id;rDirty=r;await rSave();render();return}
 if(t.id==='bMove'){const locs=[...new Set((org.settings.locs||[]).map(l=>l.name).concat(org.items.map(i=>i.data.loc).filter(Boolean)))];openDlg(`<h2>Move ${st.sel.size} item${st.sel.size===1?'':'s'}</h2><label>To<input id="mvTo" list="dl_mv" maxlength="200"></label><datalist id="dl_mv">${locs.map(l=>`<option value="${esc(l)}">`).join('')}</datalist><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" id="mvGo">Move</button></div>`);return}
 if(t.id==='mvGo'){await bulk({loc:$('#mvTo').value.trim()});closeDlg();return}
 if(t.id==='bPub'){openDlg(`<h2>Public catalog</h2><p>${st.sel.size} item${st.sel.size===1?'':'s'}</p>${org.pub?'':'<p class="note">The catalog is off. Turn it on in Settings so people can see it.</p>'}<div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn" data-bpub="0">Hide them</button><button class="btn pri" data-bpub="1">Show them</button></div>`);return}
 if(t.dataset.bpub){await bulk({public:t.dataset.bpub==='1'});closeDlg();return}
 if(t.id==='bState'){openDlg(`<h2>Mark ${st.sel.size} item${st.sel.size===1?'':'s'} as</h2><div class="milist">${Object.entries(STATE).map(([k,l])=>`<button class="btn" data-bstate="${k}">${l}</button>`).join('')}</div><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button></div>`);return}
 if(t.dataset.bstate){await bulk({state:t.dataset.bstate});closeDlg();return}
 if(t.id==='bDel'){const ids=[...st.sel],outN=ids.map(item).filter(i=>i&&outQty(i)).length;if(outN){status(`Check in the ${outN} checked-out item${outN===1?'':'s'} first, or unselect ${outN===1?'it':'them'}.`);return}if(!(await ask(`Delete ${ids.length} item${ids.length===1?'':'s'}, with their pictures and history? This can’t be undone.`,'Delete',1)))return;try{await api('DELETE',`/inv/${org.id}/items/bulk`,{ids});st.sel.clear();await reload();status('Deleted')}catch(x){status(x.message)}return}
 if(t.id==='csvOut'||t.id==='csvOut2'){downloadCSV();return}
 if(t.id==='fitBtn'||t.id==='fitBtn2'){openFit();return}
 if(t.id==='fitClear'){st.fit=null;renderTab();return}
 if(t.id==='fitGo'){const m={};$$('[data-fitm]').forEach(i=>{if(i.value.trim())m[i.dataset.fitm]=i.value.trim()});closeDlg();st.fit=Object.keys(m).length?m:null;if(st.fit){st.dept='all';st.view='grid'}renderTab();return}
 if(t.id==='prMaint'){printDocs([maintDoc()]);return}
 if(t.id==='mAdd'){const what=$('#mWhat').value.trim();if(!what){$('#iErr').textContent='Say what was done.';$('#mWhat').focus();return}readItem();
  try{const it=(await api('POST',`/inv/${org.id}/items/${ed.id}/maint`,{date:$('#mDate').value,what,cost:$('#mCost').value,fixed:$('#mFixed')?$('#mFixed').checked:false})).item;upsert(it);ed.data.maint=it.data.maint;ed.state=it.state;ed.updated=it.updated;paintItem();renderTab();status('Logged')}catch(x){$('#iErr').textContent=x.message}return}
 if(t.dataset.mdel2){readItem();try{const it=(await api('DELETE',`/inv/${org.id}/items/${ed.id}/maint/${t.dataset.mdel2}`)).item;upsert(it);ed.data.maint=it.data.maint;ed.updated=it.updated;paintItem()}catch(x){$('#iErr').textContent=x.message}return}
 if(t.id==='prValue'){printDocs([stockDoc(true)]);return}if(t.id==='prList'){printDocs([stockDoc(false)]);return}if(t.id==='prOut'||t.id==='prOut2'){printDocs([outDoc()]);return}
 // dialogs
 if(t.id==='coGo'){doCheckout();return}if(t.id==='ciGo'){doCheckin();return}if(t.id==='rbGo'){doReturn();return}if(t.id==='lsGo'){doLSign();return}if(t.id==='miGo'){doMakeInv();return}
 if(t.id==='lbGo'){const ids=t.dataset.ids.split(','),f=$('#lbFmt').value,sk=parseInt($('#lbSkip').value)||1,each=$('#lbEach')&&$('#lbEach').checked,bar=$('#lbBar').checked;closeDlg();printLabels(ids,f,sk,each,bar);return}
 // item editor
 if(t.dataset.cin){openCheckin(t.dataset.cit||ed.id,t.dataset.cin);return}
 if(t.id==='iX'||t.id==='iCancel'){$('#itemDlg').close();ed=null;return}
 if(t.id==='iSave'){saveItem();return}
 if(t.id==='iOut'){const id=ed.id;$('#itemDlg').close();openCheckout([id]);return}
 if(t.id==='iLabel'){openLabels([ed.id]);return}
 if(t.id==='iCopy'){const c=readItem();ed={id:null,name:c.name+' (copy)',tag:'',dept:c.dept,qty:c.qty,state:'ok',public:c.public,data:Object.assign({},c.data,{photos:[],outs:[]})};edLog=null;edPend=[];paintItem();status('This is a copy. Save it to add it.');return}
 if(t.id==='iDel'){if(outsOf(ed).length){$('#iErr').textContent='Check it in before deleting it.';return}if(!(await ask(`Delete ${ed.name}, with its pictures and history?`,'Delete',1)))return;try{await api('DELETE',`/inv/${org.id}/items/${ed.id}`);org.items=org.items.filter(i=>i.id!==ed.id);$('#itemDlg').close();ed=null;renderTab();status('Deleted')}catch(x){status(x.message)}return}
 if(t.dataset.pdel){if(!(await ask('Delete this picture?','Delete',1)))return;readItem();try{const it=(await api('DELETE',`/inv/${org.id}/items/${ed.id}/photos/${t.dataset.pdel}`)).item;upsert(it);ed.data.photos=it.data.photos;ed.updated=it.updated;paintItem();renderTab()}catch(x){$('#iErr').textContent=x.message}return}
 if(t.dataset.ppdel!=null){readItem();edPend.splice(+t.dataset.ppdel,1);paintItem();return}
 // rentals
 if(t.dataset.rf&&t.tagName==='BUTTON'){st.rf=t.dataset.rf;renderTab();return}
 if(t.dataset.rnew){newRental(t.dataset.rnew);return}
 if(t.dataset.ropen){const r=rental(t.dataset.ropen);if(!r){status('Only managers can open rentals.');return}if(r.kind==='hold')await loadProds();if($('#itemDlg').open){$('#itemDlg').close();ed=null}tab='rentals';rCur=r.id;st.rpq='';render();window.scrollTo(0,0);return}
 if(t.id==='rBack'){if(rDirty)await rSave();rCur=null;renderTab();return}
 if(t.dataset.ract){rAct(t.dataset.ract);return}
 if(t.dataset.radd){const it=item(t.dataset.radd);rEdit(d=>{const ex=d.lines.find(l=>l.item===it.id);if(ex)ex.qty++;else linesFor(it,rental(rCur).kind).forEach(l=>{if(!d.lines.some(x=>x.item===l.item))d.lines.push(l)})});st.rpq='';renderTab();const q=$('#rpQ');if(q)q.focus();return}
 if(t.id==='rlAdd'){rEdit(d=>d.lines.push({id:rnd(8),item:'',name:'',tag:'',qty:1,rate:0,unit:'week',val:0,note:''}));renderTab();const ins=$$('[data-rl$="|name"]');if(ins.length)ins[ins.length-1].focus();return}
 if(t.dataset.rldel){rEdit(d=>{d.lines=d.lines.filter(l=>l.id!==t.dataset.rldel)});renderTab();return}
 if(t.id==='feeAdd'||t.dataset.feeq){rEdit(d=>{d.fees=d.fees||[];d.fees.push({name:t.dataset.feeq||'',amt:0})});renderTab();const f=$$('[data-rfee$="|amt"]');if(f.length)f[f.length-1].focus();return}
 if(t.dataset.rfeedel!=null){rEdit(d=>d.fees.splice(+t.dataset.rfeedel,1));renderTab();return}
 // invoices
 if(t.dataset.nf2){st.nf=t.dataset.nf2;renderTab();return}
 if(t.dataset.nopen){tab='invoices';nCur=t.dataset.nopen;render();window.scrollTo(0,0);return}
 if(t.id==='nBack'){nCur=null;renderTab();return}
 if(t.id==='nNew'){try{const due=new Date();due.setDate(due.getDate()+30);const n=(await api('POST',`/inv/${org.id}/invoices`,{data:{due:due.toISOString().slice(0,10),lines:[{d:'',qty:1,amt:0}]}})).invoice;n.data.lines=[];org.invoices=[n,...(org.invoices||[])];nCur=n.id;renderTab()}catch(x){status(x.message)}return}
 if(t.dataset.nact){nAct(t.dataset.nact);return}
 if(t.id==='nlAdd'){nEdit(d=>d.lines.push({d:'',qty:1,amt:0}));renderTab();const f=$$('[data-nl$="|d"]');if(f.length)f[f.length-1].focus();return}
 if(t.dataset.nldel!=null){nEdit(d=>d.lines.splice(+t.dataset.nldel,1));renderTab();return}
 if(t.dataset.npdel!=null){if(!(await ask('Remove this payment?','Remove',1)))return;nEdit(d=>d.pays.splice(+t.dataset.npdel,1));renderTab();return}
 if(t.id==='pAdd'){const amt=parseFloat(String($('#pAmt').value).replace(/[$,]/g,''));if(!amt){status('Type the amount first.');return}const how=$('#pHow').value;nEdit(d=>{d.pays=d.pays||[];d.pays.push({id:rnd(8),date:$('#pDate').value,amt:how==='Refund'?-Math.abs(amt):amt,method:how,note:$('#pNote').value})});await nSave(invoice(nCur));status('Payment recorded');return}
 // settings
 if(t.id==='newCode'){if(!(await ask('Make a new join code? The old one stops working. People already on the team stay.','Make a new code')))return;try{org.code=(await api('POST',`/inv/${org.id}/code`)).code;renderTab()}catch(x){status(x.message)}return}
 if(t.id==='catOn'||t.id==='catOff'){try{org.pub=(await api('POST',`/inv/${org.id}/catalog`,{on:t.id==='catOn'})).pub;renderTab();status(org.pub?'The catalog is on. Copy the link to share it.':'The catalog is off.')}catch(x){status(x.message)}return}
 if(t.id==='locAdd'){sEdit(s=>{s.locs=s.locs||[];s.locs.push({id:rnd(6),name:'New location'})});renderTab();const f=$$('[data-sloc]');if(f.length){f[f.length-1].focus();f[f.length-1].select()}return}
 if(t.dataset.slocdel!=null){sEdit(s=>s.locs.splice(+t.dataset.slocdel,1));renderTab();return}
 if(t.dataset.mdel){if(!(await ask('Remove this person from the team?','Remove',1)))return;try{await api('DELETE',`/inv/${org.id}/members/${t.dataset.mdel}`);org.members=org.members.filter(m=>m.id!==t.dataset.mdel);renderTab()}catch(x){status(x.message)}return}
 if(t.id==='leaveOrg'){if(!(await ask(`Leave ${org.name}? You’ll need the code to join again.`,'Leave',1)))return;try{await api('DELETE',`/inv/${org.id}/members/${org.me}`);orgs=orgs.filter(o=>o.id!==org.id);org=null;try{localStorage.removeItem('inv.org')}catch(x){}loadOrgs()}catch(x){status(x.message)}return}
 if(t.id==='delOrg'){if($('#delName').value.trim()!==org.name){status('Type the inventory’s name exactly to delete it.');return}if(!(await ask(`Delete ${org.name} and everything in it, for everyone?`,'Delete',1)))return;try{await api('DELETE',`/inv/${org.id}`);orgs=orgs.filter(o=>o.id!==org.id);org=null;try{localStorage.removeItem('inv.org')}catch(x){}loadOrgs();status('Deleted')}catch(x){status(x.message)}return}
 // opening an item (last, since cards contain other buttons)
 const op=t.closest('[data-open]');if(op&&!e.target.closest('input')){if(rDirty)await rSave();openItem(op.dataset.open);return}});
async function bulk(set){try{await api('PUT',`/inv/${org.id}/items/bulk`,{ids:[...st.sel],set});await reload();status('Done')}catch(x){status(x.message)}}
const setPath=(o,p,v)=>{const k=p.split('.');let x=o;while(k.length>1){const a=k.shift();x=x[a]=x[a]||{}}x[k[0]]=v};
const numIn=v=>{const n=parseFloat(String(v).replace(/[$,]/g,''));return isFinite(n)?Math.round(n*100)/100:0};
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='orgPick'){if(t.value==='+'){org=null;render()}else openOrg(t.value);return}
 if(t.dataset.sel){t.checked?st.sel.add(t.dataset.sel):st.sel.delete(t.dataset.sel);renderTab();return}
 if(t.id==='filt'){st.filt=t.value;st.more=120;renderTab();return}if(t.id==='locf'){st.loc=t.value;renderTab();return}
 if(t.id==='iPhoto'&&t.files[0]){const f=t.files[0];readItem();$('#iErr').textContent='Shrinking the picture…';try{const p=await shrink(f);if(ed.id){$('#iErr').textContent='Uploading…';const it=(await api('POST',`/inv/${org.id}/items/${ed.id}/photos`,p)).item;upsert(it);ed.data.photos=it.data.photos;ed.updated=it.updated;renderTab()}else edPend.push(p);paintItem();$('#iErr').textContent=''}catch(x){$('#iErr').textContent=x.message}return}
 if(t.id==='iDept'){readItem();paintItem();return}
 if(t.dataset.rf&&t.tagName!=='BUTTON'){const k=t.dataset.rf,v=['dep','tax'].includes(k)?numIn(t.value):t.value;rEdit(d=>setPath(d,k,v));if(['out','due','dep','tax'].includes(k))renderTab();return}
 if(t.dataset.rl){const [id,k]=t.dataset.rl.split('|');rEdit(d=>{const l=d.lines.find(x=>x.id===id);if(l)l[k]=k==='qty'?Math.max(1,parseInt(t.value)||1):['rate','val'].includes(k)?numIn(t.value):t.value});if(['qty','rate','unit'].includes(k))keepFocus(renderTab);return}
 if(t.dataset.rfee){const [i,k]=t.dataset.rfee.split('|');rEdit(d=>{d.fees[+i][k]=k==='amt'?numIn(t.value):t.value});if(k==='amt')keepFocus(renderTab);return}
 if(t.dataset.nf){const k=t.dataset.nf;nEdit(d=>setPath(d,k,k==='tax'?numIn(t.value):t.value));if(k==='tax')keepFocus(renderTab);return}
 if(t.dataset.nl){const [i,k]=t.dataset.nl.split('|');nEdit(d=>{d.lines[+i][k]=k==='d'?t.value:numIn(t.value)});if(k!=='d')keepFocus(renderTab);return}
 if(t.dataset.sf){const k=t.dataset.sf;if(k==='name'){org.name=t.value.trim()||org.name;sEdit(()=>{});return}sEdit(s=>setPath(s,k,k==='tax'?numIn(t.value):t.value));return}
 if(t.dataset.sdept){sEdit(s=>{const all=s.depts||DEPTS.map(d=>d[0]);s.depts=t.checked?[...new Set(all.concat(t.dataset.sdept))]:all.filter(d=>d!==t.dataset.sdept)});return}
 if(t.dataset.sloc!=null){sEdit(s=>{s.locs[+t.dataset.sloc].name=t.value});return}
 if(t.dataset.sreq!=null){sEdit(s=>{s.reqOn=t.checked});return}
 if(t.dataset.sremind!=null){sEdit(s=>{s.remind=t.checked});return}if(t.dataset.sdigest!=null){sEdit(s=>{s.digest=t.checked});return}
 if(t.id==='cntLoc'){if(st.count.found.length&&t.value!==st.count.loc&&!(await ask('Start over in a different place? What you’ve scanned here won’t be kept.','Start over',1))){t.value=st.count.loc;return}st.count={loc:t.value,found:[],move:[],at:Date.now()};saveCount();renderTab();const i=$('#cntIn');if(i)i.focus();return}
 if(t.dataset.cmove){const c=st.count,id=t.dataset.cmove;c.move=c.move.filter(x=>x!==id);if(t.checked)c.move.push(id);saveCount();return}
 if(t.id==='qaPhoto'&&t.files[0]){const keep={name:$('#qaName').value,qty:$('#qaQty').value,loc:$('#qaLoc').value,size:$('#qaSize').value,dept:$('#qaDept').value};$('#qaErr').textContent='Shrinking the picture…';try{st.qa.photo=await shrink(t.files[0]);st.qa.dept=keep.dept;st.qa.loc=keep.loc;paintQuick();$('#qaName').value=keep.name;$('#qaQty').value=keep.qty;$('#qaSize').value=keep.size;$('#qaName').focus()}catch(x){$('#qaErr').textContent=x.message}return}
 if(t.dataset.mrole){try{await api('PUT',`/inv/${org.id}/members/${t.dataset.mrole}`,{role:t.value});const m=org.members.find(x=>x.id===t.dataset.mrole);if(m)m.role=t.value;status('Saved')}catch(x){status(x.message);renderTab()}return}
 if(t.dataset.cq){const n=parseInt(t.value)||0;if(n>0)pub.cart.set(t.dataset.cq,n);else pub.cart.delete(t.dataset.cq);render();return}});
let qTimer=null;
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){st.q=t.value;st.more=120;clearTimeout(qTimer);qTimer=setTimeout(()=>keepFocus(renderTab),150);return}
 if(t.id==='rpQ'){st.rpq=t.value;clearTimeout(qTimer);qTimer=setTimeout(()=>keepFocus(renderTab),150);return}
 if(t.id==='pq'){pub.q=t.value;clearTimeout(qTimer);qTimer=setTimeout(()=>keepFocus(render),150);return}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter')return;
 if(t.id==='em')$('#emSend').click();if(t.id==='emCode')$('#emVerify').click();if(t.id==='newOrg')$('#newOrgBtn').click();if(t.id==='joinOrg')$('#joinOrgBtn').click();
 if(t.id==='scanTag'){scanFound(t.value.trim());return}
 if(t.id==='cntIn'){e.preventDefault();const v=t.value.trim();t.value='';if(v)cntHit(v);return}
 if(t.id==='qaName'){e.preventDefault();quickSave();return}
 // a barcode scanner types the tag and presses Enter: open the item if exactly one tag matches
 if(t.id==='q'&&org){const it=org.items.find(i=>low(i.tag)===low(t.value));if(it){e.preventDefault();openItem(it.id)}}});
window.addEventListener('beforeunload',e=>{if(rDirty)rSave()});

// ---------- start-up ----------
render();
(async()=>{const sp=new URLSearchParams(location.search);
 for(const k of ['c','a','i'])if(sp.get(k)){startPublic(k,sp.get(k));return}
 if(!API)return;const go={org:sp.get('org'),item:sp.get('item'),r:sp.get('r')};if(go.org)history.replaceState(null,'',location.pathname);
 try{cfg=await (await fetch(API+'/config')).json()}catch(e){cfg=null}
 if(!acct.token){render();if(go.org)status('Sign in to open that item.');return}
 try{const d=await api('GET','/me');acct.user=d.user;try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}}catch(e){if(e.status!==401)status('Couldn’t reach your account right now');render();return}
 await loadOrgs(go.org);
 if(go.org&&org&&org.id===go.org){if(go.item)openItem(go.item);else if(go.r&&rental(go.r)){tab='rentals';rCur=go.r;render()}}})();

// ----- counting stock: scan a shelf, see what's missing -----
const cntKey=()=>'inv.count.'+org.id;
function startCount(){let c=null;try{c=JSON.parse(localStorage.getItem(cntKey())||'null')}catch(e){}st.count=c&&c.found?c:{loc:'',found:[],move:[],at:Date.now()};tab='stock';render()}
function saveCount(){try{localStorage.setItem(cntKey(),JSON.stringify(st.count))}catch(e){}}
function cntExpected(){const c=st.count;return org.items.filter(i=>i.state!=='retired'&&(c.loc==='*'||(i.data.loc||'')===c.loc))}
function countHTML(){const c=st.count,locs=[...new Set((org.settings.locs||[]).map(l=>l.name).concat(org.items.map(i=>i.data.loc).filter(Boolean)))].sort(),last=(org.settings.counts||{})[c.loc||'—'];
 return `<div class="panel countp"><div class="shead" style="margin:0"><h3 style="margin:0">Counting${c.loc&&c.loc!=='*'?' '+esc(c.loc):c.loc==='*'?' everything':''}</h3><span class="tool" style="margin:0"><button class="btn pri" id="cntDone"${c.loc?'':' disabled'}>Finish the count</button><button class="btn" id="cntQuit">Stop without saving</button></span></div>
 <div class="fgrid" style="margin-top:8px"><label>Where are you counting?<select id="cntLoc"><option value="">Pick a location…</option>${locs.map(l=>`<option${c.loc===l?' selected':''}>${esc(l)}</option>`).join('')}<option value="*"${c.loc==='*'?' selected':''}>Everywhere (the whole inventory)</option></select></label>
 <label>Scan or type a tag<input id="cntIn" autocomplete="off" placeholder="e.g. C-0042, then Enter"${c.loc?'':' disabled'}></label></div>
 ${'BarcodeDetector' in window?`<p class="tool" style="margin:6px 0 0"><button class="btn" id="cntCam"${c.loc?'':' disabled'}>${cntCamOn?'Stop the camera':'Scan with the camera'}</button></p><video id="cntV" playsinline muted ${cntCamOn?'':'hidden'}></video>`:`<p class="note" style="margin:6px 0 0">On a phone, scan labels with a USB or Bluetooth barcode scanner into the box above, or tap items below as you see them.</p>`}
 <p class="cntmsg" id="cntMsg" aria-live="polite"></p>${last?`<p class="note" style="margin:0">Last counted ${esc(fdate(last.date))} by ${esc(last.by)}: ${last.found} found, ${last.missing} missing.</p>`:''}</div><div id="cntLists">${c.loc?cntListsHTML():'<p class="note">Pick the shelf, rack, room or bin you’re counting. Your progress is kept on this device if you stop halfway.</p>'}</div>`}
function cntListsHTML(){const c=st.count,F=new Set(c.found),E=cntExpected(),out=E.filter(i=>outQty(i)>=i.qty),want=E.filter(i=>outQty(i)<i.qty),todo=want.filter(i=>!F.has(i.id)),done=want.filter(i=>F.has(i.id)),extra=c.found.map(item).filter(i=>i&&!E.includes(i));
 const row=(i,btn)=>`<li><span><b>${esc(i.name)}</b><small>${esc(i.tag)}${i.qty>1?` · ${i.qty-outQty(i)} should be here`:''}${i.data.parent&&item(i.data.parent)?' · in '+esc(item(i.data.parent).name):''}${i.state==='lost'?' · marked lost':''}</small></span>${btn}</li>`;
 return `<div class="cntbar"><span style="width:${want.length?Math.round(done.length/want.length*100):100}%"></span></div><p><b>${done.length} of ${want.length}</b> found${extra.length?` · ${extra.length} from somewhere else`:''}</p>
 <div class="cols2"><div><h3>Still to find <span class="note">${todo.length}</span></h3>${todo.length?`<ul class="outs cntl">${todo.map(i=>row(i,`<button class="btn sm" data-cfound="${i.id}">Found it</button>`)).join('')}</ul>`:'<p>Everything here is accounted for.</p>'}</div>
 <div><h3>Found <span class="note">${done.length}</span></h3>${done.length?`<ul class="outs cntl ok">${done.map(i=>row(i,`<button class="tutlink" data-cunfound="${i.id}">Undo</button>`)).join('')}</ul>`:'<p class="note">Nothing yet.</p>'}
 ${extra.length?`<h3>Found here, but listed somewhere else</h3><ul class="outs cntl">${extra.map(i=>row(i,`${c.loc!=='*'?`<label class="ck" style="min-height:0"><input type="checkbox" data-cmove="${i.id}"${c.move.includes(i.id)?' checked':''}> Move here</label>`:''}<button class="tutlink" data-cunfound="${i.id}">Undo</button>`).replace('</small>',` · listed at ${esc(i.data.loc||'no location')}</small>`)).join('')}</ul>`:''}
 ${out.length?`<h3>Checked out, so not expected</h3><ul class="outs cntl">${out.map(i=>row(i,`<small>${esc(outsOf(i).map(x=>x.to).join(', '))}</small>`)).join('')}</ul>`:''}</div></div>`}
function paintCount(){const b=$('#cntLists');if(b)b.innerHTML=cntListsHTML()}
function cntHit(v){const c=st.count,m=$('#cntMsg');let id=null;try{id=new URL(v).searchParams.get('item')}catch(e){}const it=id?item(id):org.items.find(i=>low(i.tag)===low(v));
 if(!it){if(m){m.textContent=id?'That label is from another inventory.':`No item has the tag ${v}.`;m.className='cntmsg bad'}return}
 const add=[it,...(it.data.kit?kidsOf(it.id):[])];let n=0;add.forEach(x=>{if(!c.found.includes(x.id)){c.found.push(x.id);n++;if(c.loc!=='*'&&(x.data.loc||'')!==c.loc&&!c.move.includes(x.id)&&x===it)c.move.push(x.id)}});
 saveCount();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}if(m){m.textContent=n?`✓ ${it.name} (${it.tag})${add.length>1?`, and the ${add.length-1} things inside it`:''}`:`Already counted ${it.name}`;m.className='cntmsg'+(n?' ok':'')}paintCount()}
let cntCamOn=false,cntStop=null;
async function cntCam(){if(cntCamOn){cntStop&&cntStop();return}const v=$('#cntV');try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});v.srcObject=s;v.hidden=false;await v.play();cntCamOn=true;$('#cntCam').textContent='Stop the camera';
 const bd=new BarcodeDetector({formats:['qr_code','code_128','code_39','ean_13','upc_a']}),seen=new Map();let on=true;cntStop=()=>{on=false;cntCamOn=false;s.getTracks().forEach(t=>t.stop());const vv=$('#cntV');if(vv)vv.hidden=true;const b=$('#cntCam');if(b)b.textContent='Scan with the camera'};
 const tick=async()=>{if(!on)return;if(!$('#cntV')||!st.count){cntStop();return}try{for(const r of await bd.detect(v)){const k=r.rawValue,t=seen.get(k)||0;if(Date.now()-t>2500){seen.set(k,Date.now());cntHit(k)}}}catch(e){}setTimeout(tick,150)};tick()}
 catch(e){const m=$('#cntMsg');if(m){m.textContent='The camera didn’t start. Allow camera access, or type tags in the box.';m.className='cntmsg bad'}}}
function finishCount(){const c=st.count,F=new Set(c.found),want=cntExpected().filter(i=>outQty(i)<i.qty),miss=want.filter(i=>!F.has(i.id));
 openDlg(`<h2>Finish the count</h2><p><b>${c.found.length}</b> found${c.move.length?`, <b>${c.move.length}</b> moved to ${esc(c.loc)}`:''}, <b>${miss.length}</b> missing.</p>
 ${miss.length?`<details><summary>What’s missing</summary><ul>${miss.slice(0,200).map(i=>`<li>${esc(i.name)} <small>${esc(i.tag)}</small></li>`).join('')}</ul></details><label class="ck"><input type="checkbox" id="cntLost"> Mark the ${miss.length} missing item${miss.length===1?'':'s'} lost</label><p class="note">Leave this off if they might just be somewhere else. You can print the missing list from the preview.</p>`:'<p>Nothing is missing. 🎉</p>'}
 <p class="err" id="cntErr"></p><div class="dfoot">${miss.length?'<button class="btn" id="cntPrint">Print what’s missing</button>':''}<span style="flex:1"></span><button class="btn" data-x>Keep counting</button><button class="btn pri" id="cntSave">Save the count</button></div>`)}
async function saveCountNow(){const c=st.count,F=new Set(c.found),miss=cntExpected().filter(i=>outQty(i)<i.qty&&!F.has(i.id)),lost=$('#cntLost')&&$('#cntLost').checked?miss.map(i=>i.id):[];
 try{const r=await api('POST',`/inv/${org.id}/count`,{loc:c.loc==='*'?'':c.loc,found:c.found,move:c.move,lost,missing:miss.length});org.settings.counts=r.counts;if(cntStop)cntStop();st.count=null;try{localStorage.removeItem(cntKey())}catch(e){}closeDlg();await reload();status(`Count saved: ${c.found.length} found, ${miss.length} missing`)}catch(e){$('#cntErr').textContent=e.message}}
function missDoc(){const c=st.count,F=new Set(c.found),miss=cntExpected().filter(i=>outQty(i)<i.qty&&!F.has(i.id));
 return `<article class="doc"><header class="dh">${contactHTML({},org.name)}<div class="dtitle"><h1>Missing after a count</h1><p>${esc(c.loc==='*'?'Everywhere':c.loc)} · ${esc(fdate(today()))}</p></div></header><table class="dtab"><thead><tr><th>Tag</th><th>Item</th><th>Department</th><th>Listed at</th><th>Found?</th></tr></thead><tbody>${miss.map(i=>`<tr><td>${esc(i.tag)}</td><td>${esc(i.name)}</td><td>${esc(DEPT[i.dept][1])}</td><td>${esc(i.data.loc||'')}</td><td>☐</td></tr>`).join('')}</tbody></table></article>`}

// ----- quick add: picture, name, next -----
function openQuick(){st.qa=st.qa||{dept:st.dept!=='all'?st.dept:'props',loc:st.loc||'',n:0};st.qa.photo=null;paintQuick()}
function paintQuick(){const q=st.qa,locs=[...new Set((org.settings.locs||[]).map(l=>l.name).concat(org.items.map(i=>i.data.loc).filter(Boolean)))];
 openDlg(`<h2>Quick add</h2><p class="note">${q.n?`Added ${q.n} so far. `:''}Picture, name, save, next. Fill in the details later.</p>
 <label class="btn qphoto">${q.photo?`<img src="${esc(q.photo.thumb)}" alt="">Retake the picture`:'📷 Take or choose a picture'}<input type="file" id="qaPhoto" accept="image/*" capture="environment" hidden></label>
 <div class="fgrid"><label style="grid-column:1/-1">Name<input id="qaName" maxlength="160" autocomplete="off"></label>
 <label>Department<select id="qaDept">${deptsOn(q.dept).map(([k,l])=>`<option value="${k}"${q.dept===k?' selected':''}>${l}</option>`).join('')}</select></label><label>How many<input type="number" id="qaQty" value="1" min="1"></label>
 <label>Location<input id="qaLoc" value="${esc(q.loc)}" list="dl_qloc" maxlength="200"></label><label>Size<input id="qaSize" maxlength="60" placeholder="Optional"></label></div><datalist id="dl_qloc">${locs.map(l=>`<option value="${esc(l)}">`).join('')}</datalist>
 <p class="err" id="qaErr" aria-live="polite"></p><div class="dfoot"><span style="flex:1"></span><button class="btn" id="qaDone">Done</button><button class="btn pri" id="qaGo">Save and add another</button></div>`);setTimeout(()=>$('#qaName')&&$('#qaName').focus(),40)}
async function quickSave(){const q=st.qa,name=$('#qaName').value.trim();if(!name){$('#qaErr').textContent='Name it first.';$('#qaName').focus();return}q.dept=$('#qaDept').value;q.loc=$('#qaLoc').value.trim();
 $('#qaErr').textContent='Saving…';$('#qaGo').disabled=true;try{let it=(await api('POST',`/inv/${org.id}/items`,{item:{name,dept:q.dept,qty:parseInt($('#qaQty').value)||1,data:{loc:q.loc,size:$('#qaSize').value.trim(),rateU:'week'}}})).items[0];
  if(q.photo){try{it=(await api('POST',`/inv/${org.id}/items/${it.id}/photos`,{img:q.photo.img,thumb:q.photo.thumb})).item}catch(e){status('The picture didn’t upload: '+e.message)}}
  upsert(it);q.n++;q.photo=null;status(`Added ${it.tag}`);renderTab();paintQuick()}catch(e){$('#qaErr').textContent=e.message;$('#qaGo').disabled=false}}

// ----- kits and bins -----
function openKit(){const kits=org.items.filter(i=>i.data.kit&&!st.sel.has(i.id));
 openDlg(`<h2>Put ${st.sel.size} item${st.sel.size===1?'':'s'} in a kit or bin</h2>${kits.length?`<div class="milist">${kits.map(k=>`<button class="btn" data-kitto="${k.id}">📦 ${esc(k.name)} <small>${esc(k.tag)}${k.data.loc?' · '+esc(k.data.loc):''} · ${kidsOf(k.id).length} inside</small></button>`).join('')}</div>`:'<p class="note">You don’t have any kits or bins yet.</p>'}
 <p class="tool"><button class="btn" id="kitNew">Make a new kit or bin for them</button><button class="btn" data-kitto="">Take them out of their kit or bin</button></p><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button></div>`)}
// accessibility: name the empty header cells over checkbox and button columns
{let t=0;const f=()=>{t=0;document.querySelectorAll('th:empty').forEach(h=>{h.innerHTML=`<span class="vh">${h.cellIndex===0?'Select':h.cellIndex===1?'Picture':'Actions'}</span>`})};new MutationObserver(()=>{if(!t)t=requestAnimationFrame(f)}).observe(document.body,{childList:true,subtree:true})}
// for automated tests
function invT(){return {org,rCur,nCur,availOf,rental,invoice,itemURL,reload,rTotals,sigInk,sigPadHTML,st,cntHit}}
