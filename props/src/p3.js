function renderTab(){if(tab==='class')return renderClass();if(tab==='learn')return renderTut();if(tab==='stock'&&!stock){loadStock()}
 const m={list:renderList,track:renderTrack,tables:renderTables,budget:renderBudget,build:renderBuild,stock:renderStock,binder:renderBinder,check:renderCheck,show:renderShow};(m[tab]||renderList)()}
function renderAll(){acctUI();header();drawPlot();renderTab()}
function refresh(keep){header();drawPlot();if(!keep)renderTab()}
function keepFocus(fn){const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart;fn();if(id){const e=document.getElementById(id);if(e){e.focus();try{if(ss!=null)e.setSelectionRange(ss,ss)}catch(x){}}}}
function openShow(s){leaveView();rev=null;pendingIn=null;collabArm=null;show=s;hist=[];sel=null;delArm=null;bSel=null;renderAll();window.scrollTo(0,0);if(isShared(s))setTimeout(syncNow,50)}
function jump(id){tab='list';sel=id;header();renderTab();const tr=view.querySelector(`tr[data-rid="${id}"]`);if(tr){tr.classList.add('flash');tr.scrollIntoView({block:'center'})}}
function goTo(t,id){tab=t;if(id)sel=id;header();renderTab();drawPlot();const tr=id&&view.querySelector(`tr[data-rid="${id}"]`);if(tr){tr.classList.add('flash');tr.scrollIntoView({block:'center'})}else $('#tabs').scrollIntoView({block:'start'})}
// ---------- photos ----------
function pickImages(multi,cb){const i=document.createElement('input');i.type='file';i.accept='image/*';if(multi)i.multiple=true;i.onchange=async()=>{const out=[];for(const f of [...i.files].slice(0,12)){try{out.push(await shrink(f,multi?720:480))}catch(e){status('Couldn’t read '+f.name)}}if(out.length)cb(out)};i.click()}
async function shrink(file,max){const url=URL.createObjectURL(file),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url});const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/jpeg',.62)}
const roomFor=add=>{if(JSON.stringify(show).length+add>1800000){status('This show is too big for more photos (1.8 MB). Remove some photos first.');return false}return true};
// ---------- printing ----------
const PCSS=`body{margin:0;font:10pt/1.35 Helvetica,Arial,sans-serif;color:#111}h1{font-size:17pt;margin:0}h2{font-size:13pt;color:#2236a8;border-bottom:2px solid #2236a8;padding-bottom:3px;margin:16px 0 6px}h3{font-size:11pt;margin:12px 0 4px}.m{color:#4b547a;margin:2px 0 10px}table{border-collapse:collapse;width:100%;font-size:9.5pt}th{text-align:left;border-bottom:1.5px solid #2236a8;padding:3px 4px}td{border-bottom:1px solid #ccd;padding:4px;vertical-align:top}.n{text-align:right;white-space:nowrap}tr{break-inside:avoid}.pb{break-before:page}.txt{white-space:pre-wrap}svg{display:block;width:100%;height:auto}.tl{font:700 18px Helvetica,Arial,sans-serif;fill:#111}.tm{font:13px Helvetica,Arial,sans-serif;fill:#4b547a}.tsl{font:700 12px/1.15 Helvetica,Arial,sans-serif;color:#111;overflow:hidden;height:100%}.tsl small{display:block;font-weight:400;font-size:12px;color:#4b547a}.th img{width:.7in;height:.7in;object-fit:cover;border-radius:4px}.ph{display:grid;grid-template-columns:1fr 1fr;gap:.15in}.ph figure{margin:0;break-inside:avoid}.ph img{width:100%;max-height:3.4in;object-fit:contain;border:1px solid #ccd}.ph figcaption{font-size:9pt;color:#333;margin-top:2px}.rc img{max-width:100%;max-height:4in;border:1px solid #ccd}.tg td,.tg th{border:1px solid #ccd;font-size:8.5pt;text-align:center}.tg td:first-child,.tg th:first-child{text-align:left}@media screen{body{margin:20px}}`;
const metaP=()=>[show.designer&&'Props: '+show.designer,show.venue,show.dates].filter(Boolean).join(' · ');
const page=(title,orient,body)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(show.name)} ${title}</title><style>@page{size:letter ${orient};margin:.4in}${PCSS}</style></head><body>${body}</body></html>`;
const headP=t=>`<h1>${esc(show.name||'Untitled show')} · ${t}</h1><p class="m">${esc([metaP(),'printed '+new Date().toLocaleDateString()].filter(Boolean).join(' · '))}</p>`;
const listTable=()=>`<table><thead><tr><th></th><th>Prop</th><th class="n">Qty</th><th>Used by</th><th>Scenes</th><th>Preset</th><th>Source</th><th>Status</th><th>Safety</th><th>Notes</th></tr></thead><tbody>${propsSorted().map(p=>`<tr><td class="th">${p.photo?`<img src="${esc(p.photo)}" alt="">`:''}</td><td><b>${esc(lab(p))}</b>${p.desc?`<br><small>${esc(p.desc)}</small>`:''}</td><td class="n">${esc(p.qty)}</td><td>${esc(p.who)}</td><td>${esc(scenesOf(p))}</td><td>${esc(p.pre)}</td><td>${esc(p.src)}</td><td>${esc(p.status)}</td><td>${p.risk?`<b>${esc(p.risk)}:</b> `:''}${esc(p.safety)}</td><td>${esc(p.notes)}</td></tr>`).join('')}</tbody></table>`;
function presetHTML(){const g={};show.rows.forEach(p=>{(g[p.pre]=g[p.pre]||[]).push(p)});return PRES.filter(k=>g[k]).map(k=>`<h2>${esc(k)}</h2><table><thead><tr><th style="width:.4in">✓</th><th>Prop</th><th class="n">Qty</th><th>Used by</th><th>First scene</th><th>Notes</th></tr></thead><tbody>${g[k].sort((a,b)=>firstScene(a)-firstScene(b)).map(p=>`<tr><td>☐</td><td><b>${esc(lab(p))}</b></td><td class="n">${esc(p.qty)}</td><td>${esc(p.who)}</td><td>${esc((show.scenes[firstScene(p)]||{}).name||'')}</td><td>${p.consum?'Consumable: restock each show. ':''}${esc(p.notes)}</td></tr>`).join('')}</tbody></table>`).join('')}
const trackTable=()=>`<table class="tg"><thead><tr><th>Prop</th>${show.scenes.map(s=>`<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${byPos().map(p=>`<tr><td><b>${esc(lab(p))}</b><br><small>${esc(p.pre)}</small></td>${show.scenes.map(s=>`<td>${esc(ACTN[(show.mv[p.id]||{})[s.id]||'']==='—'?'':ACTN[(show.mv[p.id]||{})[s.id]||''])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const expTable=pid=>{const ex=show.exp.filter(e=>pid==null||e.prop===pid),t=ex.reduce((s,e)=>s+(+e.amt||0),0);return `<table><thead><tr><th>Date</th><th>Item</th><th>Store</th><th>For prop</th><th class="n">Amount</th></tr></thead><tbody>${ex.map(e=>`<tr><td>${esc(e.date)}</td><td>${esc(e.item)}</td><td>${esc(e.store)}</td><td>${esc(e.prop?lab(show.rows.find(p=>p.id===e.prop)||{}):'')}</td><td class="n">${money(e.amt)}</td></tr>`).join('')}<tr><td colspan="4"><b>Total</b></td><td class="n"><b>${money(t)}</b></td></tr></tbody></table>`};
const receipts=pid=>{const r=show.exp.filter(e=>(pid==null||e.prop===pid)&&e.receipt);return r.length?`<div class="ph">${r.map(e=>`<figure><img src="${esc(e.receipt)}" alt=""><figcaption>${esc(e.item)} · ${esc(e.store)} · ${money(e.amt)}</figcaption></figure>`).join('')}</div>`:''};
const buildBody=p=>{const b=show.build[p.id]||{mat:[],steps:'',photos:[]};return `<h2>Materials</h2><table><thead><tr><th>Material</th><th>Qty</th><th>Where from</th><th class="n">Cost</th></tr></thead><tbody>${b.mat.map(m=>`<tr><td>${esc(m.item)}</td><td>${esc(m.qty)}</td><td>${esc(m.src)}</td><td class="n">${m.cost?money(m.cost):''}</td></tr>`).join('')}</tbody></table><h2>Method</h2><div class="txt">${esc(b.steps)}</div>${b.photos.length?`<h2>Build photos</h2><div class="ph">${b.photos.map((ph,i)=>`<figure><img src="${esc(ph.img)}" alt=""><figcaption>${i+1}. ${esc(ph.cap)}</figcaption></figure>`).join('')}</div>`:''}`};
function labelsHTML(){const items=show.rows.filter(p=>show.spots[p.id]).map(p=>({p,t:show.tables.find(t=>t.id===show.spots[p.id].t)})),pages=[];for(let i=0;i<items.length;i+=30)pages.push(items.slice(i,i+30));
 const css='@page{size:letter;margin:0}body{margin:0;font-family:Helvetica,Arial,sans-serif}.pg{position:relative;width:8.5in;height:11in;break-after:page;overflow:hidden}.pg:last-child{break-after:auto}.lb{position:absolute;width:2.625in;height:1in;box-sizing:border-box;padding:.08in .14in;display:flex;flex-direction:column;justify-content:center}.lb b{font-size:13pt;line-height:1.1}.lb span{font-size:9pt;color:#333}';
 return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(show.name)} prop table labels</title><style>${css}</style></head><body>${pages.map(pg=>`<div class="pg">${pg.map((x,i)=>`<div class="lb" style="left:${(0.1875+(i%3)*2.75).toFixed(4)}in;top:${(0.5+Math.floor(i/3)).toFixed(4)}in"><b>${esc(lab(x.p))}${+x.p.qty>1?' ×'+esc(x.p.qty):''}</b><span>${esc(x.t?x.t.name:'')}${x.p.who?' · '+esc(x.p.who):''}</span></div>`).join('')}</div>`).join('')||'<p>No props have table spots yet.</p>'}</body></html>`}
function printHTML(x){const fp=show.rows.find(p=>p.id===show.packet.fprop),pk=show.packet;
 if(x==='list')return page('props list','landscape',headP('Props list')+listTable());
 if(x==='preset')return page('preset sheet','portrait',headP('Preset sheet')+presetHTML());
 if(x==='running')return page('running sheet','landscape',headP('Props running sheet')+runningHTML());
 if(x==='tracking')return page('tracking grid','landscape',headP('Props tracking')+trackTable());
 if(x==='tablemap')return page('prop table maps','landscape',show.tables.map((t,i)=>{const [m,vb]=tablesMarkup(true,t.id);return `<div class="${i?'pb':''}">${headP(esc(t.name))}<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="max-height:6.6in">${m}</svg><p class="m">Each outline is drawn to scale on a ${t.w}′ × ${t.d}′ table.</p></div>`}).join(''));
 if(x==='shopping'){const need=show.rows.filter(p=>p.status==='Needed'||p.status==='Rehearsal sub');return page('shopping list','portrait',headP('Shopping & sourcing list')+`<table><thead><tr><th>✓</th><th>Prop</th><th class="n">Qty</th><th>How</th><th class="n">Budget</th><th>Notes</th></tr></thead><tbody>${need.map(p=>`<tr><td>☐</td><td><b>${esc(lab(p))}</b>${p.desc?`<br><small>${esc(p.desc)}</small>`:''}</td><td class="n">${esc(p.qty)}</td><td>${esc(p.src)}</td><td class="n">${p.cost?money(p.cost):''}</td><td>${esc(p.notes)}</td></tr>`).join('')}</tbody></table>`)}
 if(x==='expenses')return page('expense sheet','portrait',headP('Expense sheet')+expTable(null)+(show.exp.some(e=>e.receipt)?`<div class="pb">${headP('Receipts')}${receipts(null)}</div>`:''));
 if(x==='buildlog'){const p=show.rows.find(q=>q.id===bSel);return p?page('build log','portrait',headP('Build log: '+esc(lab(p)))+buildBody(p)):''}
 if(x==='binder'){const sec=(t,v)=>v.trim()?`<h2>${t}</h2><div class="txt">${esc(v)}</div>`:'';
  return page('festival binder','portrait',`<div style="text-align:center;padding-top:2.2in"><h1 style="font-size:28pt">${esc(fp?lab(fp):'Prop construction')}</h1><p style="font-size:15pt">for <i>${esc(show.name)}</i></p><p style="font-size:13pt">${esc(show.designer||'')}</p><p class="m">${esc([show.troupe&&'Troupe '+show.troupe,show.org].filter(Boolean).join(' · '))}</p>${fp&&fp.photo?`<img src="${esc(fp.photo)}" style="max-width:4in;max-height:3.5in;margin-top:.3in" alt="">`:''}</div>`+
   `<div class="pb">${headP('Synopsis and props list')}${sec('Synopsis',pk.synopsis)}<h2>Props list</h2>${listTable()}</div>`+
   `<div class="pb">${headP('Design')}${sec('Artistic intent',pk.intent)}${sec('Purpose and use',pk.purpose)}${fp&&fp.safety?`<h2>Safety</h2><div class="txt">${esc(fp.safety)}</div>`:''}${sec('Research',pk.research)}${pk.rimgs.length?`<div class="ph">${pk.rimgs.map(r=>`<figure><img src="${esc(r.img)}" alt=""><figcaption>${esc(r.cap)}</figcaption></figure>`).join('')}</div>`:''}</div>`+
   (fp?`<div class="pb">${headP('Materials and methods')}${buildBody(fp)}</div><div class="pb">${headP('Itemized expense sheet')}${expTable(fp.id)}<p class="m">Materials limit: $100.00</p>${receipts(fp.id)}</div>`:''))}
 return ''}
const PN={list:'Props list',preset:'Preset sheet',running:'Running sheet',tracking:'Tracking grid',tablemap:'Prop table maps',shopping:'Shopping list',expenses:'Expense sheet',buildlog:'Build log',binder:'Festival binder'};
const fname=ext=>(String(show.name||'show').replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'show')+' props'+ext;
function blobOf(filename,data){return new Blob([data],{type:/\.html$/.test(filename)?'text/html':/\.json$/.test(filename)?'application/json':'text/csv'})}
async function dlSave(filename,data){if(dl){try{await dl.save({filename,data});status('Downloaded '+filename)}catch(e){status('Download cancelled')}return}const u=URL.createObjectURL(blobOf(filename,data)),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);status('Downloaded '+filename)}
function openPrint(html,label,file){if(!inClaude){const w=window.open(URL.createObjectURL(blobOf('p.html',html.replace('</body>','<script>addEventListener("load",()=>setTimeout(()=>print(),500))<\/script></body>'))),'_blank');if(w){status(label+' opened in a new tab to print');return}}return dlSave(fname(' '+file+'.html'),html)}
const csvQ=v=>/[",\n]/.test(String(v??''))?'"'+String(v).replace(/"/g,'""')+'"':String(v??'');
function doX(x){
 if(PN[x]){if(x==='buildlog'&&!show.rows.find(q=>q.id===bSel)){status('Pick a prop on the Build log page first');return}return openPrint(printHTML(x),PN[x],PN[x].toLowerCase())}
 if(x==='labels')return openPrint(labelsHTML(),'Labels','table labels');
 if(x==='listcsv')return dlSave(fname(' list.csv'),[['Prop','Qty','Used by','Scenes','Preset','Source','Status','Est. cost','Safety risk','Safety plan','Description','Notes'].join(',')].concat(propsSorted().map(p=>[p.name,p.qty,p.who,scenesOf(p),p.pre,p.src,p.status,p.cost,p.risk,p.safety,p.desc,p.notes].map(csvQ).join(','))).join('\r\n'));
 if(x==='json'){const s=clone(show);delete s.owner;delete s._rev;delete s._share;return dlSave(fname('.json'),JSON.stringify(Object.assign(s,{format:'props-lab'}),null,1))}
 if(x==='open'){$('#fileIn').value='';$('#fileIn').click()}}
function readFile(file){if(!file)return;const rd=new FileReader();rd.onload=()=>{try{const s=JSON.parse(String(rd.result||''));if(!s||!Array.isArray(s.rows)||s.app!=='props'&&s.format!=='props-lab')throw 0;const ns=normalize(Object.assign(clone(s),{id:rid(),owner:acct.user?acct.user.id:undefined,sample:false,updated:Date.now()}));lib[ns.id]=ns;openShow(ns);save();status('Opened '+file.name)}catch(e){status('That file isn’t a Props Lab show file')}};rd.readAsText(file)}
function diffShows(a,b){b=normalize(clone(b));const out=[],S=o=>JSON.stringify(o),cmp=(name,A,B,lbl)=>{const ma=new Map((A||[]).map(x=>[x.id,x])),mb=new Map((B||[]).map(x=>[x.id,x]));(B||[]).forEach(x=>{const o=ma.get(x.id);if(!o)out.push(`Added ${name} ${lbl(x)}`);else if(S(o)!==S(x))out.push(`Changed ${name} ${lbl(x)}`)});(A||[]).forEach(x=>{if(!mb.has(x.id))out.push(`Removed ${name} ${lbl(x)}`)})};
 cmp('prop',a.rows,b.rows,lab);cmp('scene',a.scenes,b.scenes,c=>c.name);cmp('expense',a.exp,b.exp,e=>e.item);cmp('table',a.tables,b.tables,t=>t.name);if(S(a.mv)!==S(b.mv))out.push('Tracking changed');if(S(a.spots)!==S(b.spots))out.push('Prop table layout changed');if(S(a.build)!==S(b.build))out.push('Build log changed');if(S(a.packet)!==S(b.packet))out.push('Festival binder changed');return out}
// ---------- events ----------
const swapArr=(a,id,d)=>{const i=a.findIndex(x=>x.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]};
const bOf=id=>show.build[id]=show.build[id]||{mat:[],steps:'',photos:[]};
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.t){tab=t.dataset.t;header();renderTab();if(!t.closest('#tabs'))$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.go){tab=t.dataset.go;header();renderTab();$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.goto){const [g,id]=t.dataset.goto.split('|');goTo(g,id);return}
 if(t.dataset.jump){jump(t.dataset.jump);return}
@@INFRA_CLICK@@
 if(t.id==='undo')return undo();
@@INFRA_SHOW@@
 if(t.dataset.x){$('#menu').open=false;doX(t.dataset.x);return}
@@INFRA_ACCT@@
 if(await verAct(t))return;
 if(t.id==='verBtn'){openVer();return}
 if(t.id==='verBack'&&rev&&rev.subShow){show=rev.subShow;rev.subShow=null;rev.verView=null;sel=null;renderAll();status('Back to the turned-in version');return}
 if(await collabAct(t))return;
 if(await csvAct(t))return;
 if(await clsAct(t))return;
 if(t.id==='navMode'){navSide=!navSide;try{localStorage.setItem('lpw.nav',navSide?'side':'top')}catch(x){}header();$('#tabs').scrollIntoView({block:'start'});return}
 if(t.id==='prAdd'||t.id==='topAdd'){const p=blankProp();commit(()=>show.rows.push(p),true);sel=p.id;tab='list';header();renderList();const i=$('#pk-'+p.id+'-name');if(i){i.focus();i.scrollIntoView({block:'center'})}return}
 if(t.dataset.prdel){const id=t.dataset.prdel;if(pArm!==id){pArm=id;renderList();return}pArm=null;commit(()=>{show.rows=show.rows.filter(p=>p.id!==id);delete show.mv[id];delete show.spots[id];delete show.build[id]},true);renderList();return}
 if(t.dataset.pphoto){const p=show.rows.find(x=>x.id===t.dataset.pphoto);pickImages(false,([img])=>{if(!roomFor(img.length))return;commit(()=>{p.photo=img},true);renderList()});return}
 if(t.id==='scAdd'){const s={id:rid(),name:'Sc '+(show.scenes.length+1),title:''};commit(()=>show.scenes.push(s),true);renderTrack();const i=$('#scn-'+s.id);if(i){i.focus();i.select()}return}
 if(t.dataset.scmv){const [id,d]=t.dataset.scmv.split(':');commit(()=>swapArr(show.scenes,id,+d),true);renderTrack();return}
 if(t.dataset.scdel){const id=t.dataset.scdel;if(pArm!=='sc'+id){pArm='sc'+id;renderTrack();return}pArm=null;commit(()=>{show.scenes=show.scenes.filter(s=>s.id!==id);for(const k in show.mv)delete show.mv[k][id]},true);renderTrack();return}
 if(t.id==='tbAdd'){commit(()=>show.tables.push({id:rid(),name:'Prop table '+(show.tables.length+1),side:'SL',w:6,d:2.5}),true);renderTables();return}
 if(t.dataset.tbdel!=null){const i=+t.dataset.tbdel;if(pArm!=='tb'+i){pArm='tb'+i;renderTables();return}pArm=null;const id=show.tables[i].id;commit(()=>{show.tables.splice(i,1);for(const k in show.spots)if(show.spots[k].t===id)delete show.spots[k]},true);renderTables();return}
 if(t.id==='spOff'&&sel){commit(()=>{delete show.spots[sel]},true);renderTables();return}
 if(t.id==='exAdd'){const x={id:rid(),prop:show.packet.fprop||'',item:'',store:'',date:new Date().toISOString().slice(0,10),amt:'',receipt:''};commit(()=>show.exp.push(x),true);renderBudget();const i=$('#ek-'+x.id+'-item');if(i)i.focus();return}
 if(t.dataset.exdel){const id=t.dataset.exdel;if(pArm!=='e'+id){pArm='e'+id;renderBudget();return}pArm=null;commit(()=>{show.exp=show.exp.filter(x=>x.id!==id)},true);renderBudget();return}
 if(t.dataset.erec){const x=show.exp.find(y=>y.id===t.dataset.erec);pickImages(false,([img])=>{if(!roomFor(img.length))return;commit(()=>{x.receipt=img},true);renderBudget()});return}
 if(t.id==='bFest'){commit(()=>{show.packet.fprop=bSel},true);renderBuild();status('Festival prop chosen. Its build log and expenses go in the festival binder.');return}
 if(t.id==='mtAdd'){const m={id:rid(),item:'',qty:'',cost:'',src:''};commit(()=>bOf(bSel).mat.push(m),true);renderBuild();const i=$('#mt-'+m.id+'-item');if(i)i.focus();return}
 if(t.dataset.mtdel){commit(()=>{const b=bOf(bSel);b.mat=b.mat.filter(m=>m.id!==t.dataset.mtdel)},true);renderBuild();return}
 if(t.id==='bAddPh'){pickImages(true,imgs=>{const b=bOf(bSel),room=24-b.photos.length;imgs=imgs.slice(0,room);if(!imgs.length||!roomFor(imgs.join('').length))return;commit(()=>imgs.forEach(img=>b.photos.push({id:rid(),img,cap:''})),true);renderBuild();status(`Added ${imgs.length} photo${imgs.length===1?'':'s'}`)});return}
 if(t.dataset.bmv){const [id,d]=t.dataset.bmv.split(':');commit(()=>swapArr(bOf(bSel).photos,id,+d),true);renderBuild();return}
 if(t.dataset.bdel){commit(()=>{const b=bOf(bSel);b.photos=b.photos.filter(p=>p.id!==t.dataset.bdel)},true);renderBuild();return}
 if(t.id==='rAddPh'){pickImages(true,imgs=>{imgs=imgs.slice(0,8-show.packet.rimgs.length);if(!imgs.length||!roomFor(imgs.join('').length))return;commit(()=>imgs.forEach(img=>show.packet.rimgs.push({id:rid(),img,cap:''})),true);renderBinder()});return}
 if(t.dataset.rdel){commit(()=>{show.packet.rimgs=show.packet.rimgs.filter(p=>p.id!==t.dataset.rdel)},true);renderBinder();return}
 if(t.id==='stAdd'){const x={id:rid(),name:'',cat:'',loc:'',qty:'1',notes:'',photo:''};stock.mine.unshift(x);saveStock();renderStock();const i=$('#st-'+x.id+'-name');if(i)i.focus();return}
 if(t.dataset.stdel){const id=t.dataset.stdel;if(pArm!=='st'+id){pArm='st'+id;renderStock();return}pArm=null;stock.mine=stock.mine.filter(x=>x.id!==id);saveStock();renderStock();return}
 if(t.dataset.sphoto){const x=stock.mine.find(y=>y.id===t.dataset.sphoto);pickImages(false,([img])=>{x.photo=img;saveStock();renderStock()});return}
 if(t.id==='ivfProps'){ivFind({title:'Pull from the theatre inventory',dept:['props','furniture','other'],to:show.name||'this show',link:1,note:'Props',
  onPick:async(it,info)=>{const photo=await ivfThumb(it);const p=blankProp({name:it.name.slice(0,120),src:'Stock',status:'Sourced',notes:(`Inventory ${it.tag}${it.data.loc?' · '+it.data.loc:''}${info.pulled?' · checked out':''}`).slice(0,300),photo,desc:String(it.data.desc||[it.data.period,it.data.color,it.data.mat].filter(Boolean).join(', ')).slice(0,400)});
   commit(()=>show.rows.push(p),true);tab='list';renderAll();status(`${it.name} added to the props list${info.pulled?' and checked out to this show':''}`)}});return}
 if(t.dataset.stuse){const x=stock.mine.concat(...stock.shared.map(s=>s.items)).find(y=>y.id===t.dataset.stuse);if(!x)return;const p=blankProp({name:x.name,src:'Stock',status:'Sourced',notes:x.loc?'From storage: '+x.loc:'From storage',photo:x.photo,desc:x.notes});commit(()=>show.rows.push(p),true);status(`${x.name} added to the props list`);return}
});
document.addEventListener('change',async e=>{const t=e.target,rowOf=()=>t.closest('tr')&&t.closest('tr').dataset.rid;
 if(t.dataset.pk){const p=show.rows.find(x=>x.id===rowOf());if(!p)return;const k=t.dataset.pk,v=t.value.trim();commit(()=>{p[k]=v},true);if(['pre','status','risk'].includes(k)||k==='name')keepFocus(renderList);return}
 if(t.id==='prSort'){sortP=t.value;renderList();return}
 if(t.dataset.tc){const [pid,sid]=t.dataset.tc.split('|'),v=t.value;commit(()=>{const m=show.mv[pid]=show.mv[pid]||{};if(v)m[sid]=v;else delete m[sid];if(!Object.keys(m).length)delete show.mv[pid]},true);keepFocus(renderTrack);return}
 if(t.dataset.scn||t.dataset.sct){const s=show.scenes.find(x=>x.id===(t.dataset.scn||t.dataset.sct));if(!s)return;const v=t.value.trim();if(t.dataset.scn&&!v){t.value=s.name;return}commit(()=>{if(t.dataset.scn)s.name=v;else s.title=v},true);return}
 if(t.dataset.tb){const [i,k]=t.dataset.tb.split(':'),tb=show.tables[+i];if(!tb)return;let v=t.value.trim();if(k==='w'||k==='d'){v=parseFloat(v);if(!(v>0)){t.value=tb[k];status('Type a size in feet');return}v=Math.min(k==='w'?30:12,v)}commit(()=>{tb[k]=v},true);keepFocus(renderTables);return}
 if(t.dataset.spw&&sel&&show.spots[sel]){const v=parseFloat(t.value);if(!(v>0)){status('Type a size in inches');return}const sp=show.spots[sel],tb=show.tables.find(x=>x.id===sp.t);commit(()=>{sp[t.dataset.spw]=Math.min(v/12,t.dataset.spw==='w'?tb.w-sp.x:tb.d-sp.y)},true);keepFocus(renderTables);return}
 if(t.dataset.ek){const x=show.exp.find(y=>y.id===rowOf());if(!x)return;const k=t.dataset.ek,v=t.value.trim();if(k==='amt'&&v&&isNaN(parseFloat(v.replace('$','')))){status('Type an amount like 12.50');t.value=x.amt;return}commit(()=>{x[k]=k==='amt'&&v?String(Math.round(parseFloat(v.replace('$',''))*100)/100):v},true);keepFocus(renderBudget);return}
 if(t.id==='bSel'){bSel=t.value;renderBuild();return}
 if(t.dataset.mt){const b=bOf(bSel),m=b.mat.find(x=>x.id===rowOf());if(!m)return;const k=t.dataset.mt,v=t.value.trim();commit(()=>{m[k]=v},true);if(k==='cost')keepFocus(renderBuild);return}
 if(t.dataset.bsteps){const v=t.value;commit(()=>{bOf(bSel).steps=v.slice(0,8000)},true);return}
 if(t.dataset.bcap){const ph=bOf(bSel).photos.find(p=>p.id===t.dataset.bcap);if(ph){const v=t.value.trim();commit(()=>{ph.cap=v},true)}return}
 if(t.dataset.rcap){const ph=show.packet.rimgs.find(p=>p.id===t.dataset.rcap);if(ph){const v=t.value.trim();commit(()=>{ph.cap=v},true)}return}
 if(t.id==='fprop'){const v=t.value;commit(()=>{show.packet.fprop=v},true);renderBinder();return}
 if(t.dataset.pkt){const k=t.dataset.pkt,v=t.value;commit(()=>{show.packet[k]=v.slice(0,8000)},true);keepFocus(renderBinder);return}
 if(t.dataset.st){const x=stock.mine.find(y=>y.id===rowOf());if(!x)return;x[t.dataset.st]=t.value.trim();saveStock();return}
 if(t.dataset.s){const k=t.dataset.s,v=t.value.trim();commit(()=>{show[k]=v},true);if(k==='budget'&&tab==='budget')keepFocus(renderBudget);return}
 if(t.id==='fileIn'){readFile(t.files[0]);return}
@@CMODE@@
});
@@INPUT@@
document.addEventListener('input',e=>{if(e.target.id==='stQ'){stQ=e.target.value;keepFocus(renderStock)}});
document.addEventListener('keydown',e=>{const t=e.target,typing=/INPUT|SELECT|TEXTAREA/.test(t.tagName);
 if(e.key==='Enter'&&t.id==='em'){$('#emSend').click();return}
 if(e.key==='Enter'&&t.id==='emCode'){$('#emVerify').click();return}
 if(e.key==='Enter'&&t.id==='verLabel'){$('#verSave').click();return}
 if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!e.shiftKey&&!typing){e.preventDefault();undo()}
 if(e.key==='Escape'){$('#menu').open=false;$('#acctMenu').open=false}
 if(e.key==='Enter'&&t.id==='joinCode')$('#joinBtn').click();
 if(e.key==='Enter'&&t.id==='joinShowCode')$('#joinShow').click();
 if(e.key==='Enter'&&t.id==='newCls')$('#newClsBtn').click();
 if(e.key==='Enter'&&t.id==='rvText')$('#rvAdd').click();
});
// ---------- tutorial ----------
const TUT=[
 {id:'start',t:'Start here',i:'A quick tour, and a show to practice on.',s:[
  {id:'pick',t:'Pick a show to practice on',d:'Start a fresh practice show, or explore the sample <i>Our Town</i> props, which has two mistakes for the Check page to find.',btn:'<button class="btn sm pri" id="tutNew">Start a practice show</button><button class="btn sm" id="tutSample">Open the sample show</button>',done:()=>!show.sample},
  {id:'save',t:'Save your work',d:'Sign in so your shows save to your account. It’s the same account as Light Lab and Sound Lab.',go:[null,'#signinBtn'],done:()=>mode()!=='local'}]},
 {id:'list',t:'Build the props list',i:'Read the script and list every object an actor touches.',s:[
  {id:'add',t:'Add props',d:'One row per prop. If there are several of the same thing, use Qty. Say who uses it.',go:['list','#prAdd'],done:()=>show.rows.filter(p=>p.name).length>=5},
  {id:'src',t:'Decide where each prop comes from',d:'Pull from storage, borrow, buy, rent or build. Give an estimated cost for anything you’ll buy.',go:['list','.plist [data-pk=src]'],done:()=>show.rows.some(p=>p.src!=='Buy')},
  {id:'risk',t:'Plan for safety',d:'Mark props that are weapons, food, glass or flame, and write a safety plan for each.',go:['list','.plist [data-pk=risk]'],done:()=>show.rows.some(p=>p.risk&&p.safety)},
  {id:'stock',t:'Pull from props storage',d:'If your teacher has listed the storage room, add props straight from it.',go:['stock','#stQ']}]},
 {id:'track',t:'Track props through the show',i:'Know where every prop is at every moment.',s:[
  {id:'sc',t:'Add the scenes',d:'Add each scene in order, like I-1, I-2.',go:['track','#scAdd'],done:()=>show.scenes.length>=2},
  {id:'mv',t:'Mark how each prop moves',d:'For each scene, choose whether a prop is brought on, taken off, or set by the crew, and from which side. The page flags a prop that goes off one side and is needed on the other.',go:['track','.tgrid'],done:()=>Object.keys(show.mv).length>=3},
  {id:'run',t:'Print the running and preset sheets',d:'The preset sheet is the checklist before every show. The running sheet tells the crew what happens on each side in each scene.',go:['track','[data-x=running]']}]},
 {id:'tables',t:'Lay out the prop tables',i:'Every prop gets a taped outline.',s:[
  {id:'place',t:'Put props on the tables',d:'Drag props from the tray in the drawing at the top onto the SL or SR table.',go:['tables','#plot'],done:()=>Object.keys(show.spots).length>=2},
  {id:'lbl',t:'Print the table maps and labels',d:'Print a map of each table, and Avery 5160 labels to stick inside each taped outline.',go:['tables','[data-x=labels]']}]},
 {id:'money',t:'Budget and build',i:'Keep track of every dollar, and document what you make.',s:[
  {id:'bud',t:'Set the budget and log expenses',d:'Type the props budget, then add each purchase with a photo of the receipt.',go:['budget','#budget'],done:()=>+show.budget>0&&show.exp.length>0},
  {id:'bld',t:'Keep a build log',d:'For a prop you’re making, list the materials, write the method step by step, and add photos as you go.',go:['build','#mtAdd'],done:()=>Object.values(show.build).some(b=>b.mat.length&&b.steps.trim())}]},
 {id:'finish',t:'Present and turn in',i:'Get it ready for your teacher or festival.',s:[
  {id:'chk',t:'Fix every error on the Check page',d:'Errors will go wrong in performance, like a prop that’s on the wrong side of the stage.',go:['check'],done:()=>show.rows.length>0&&!check().some(i=>i.lvl==='error')},
  {id:'bind',t:'Put together the festival binder',d:'Choose your festival prop, write the synopsis, intent, purpose and research, then print the whole binder.',go:['binder','#fprop'],done:()=>!!show.packet.fprop&&!!show.packet.intent.trim()},
  {id:'vlink',t:'Share a view-only link',d:'Under Show &amp; settings, a view-only link lets your director or crew look without changing anything.',go:['show','#linkBox'],done:()=>!!linkInfo[show.id]},
  {id:'turnin',t:'Join your class and turn it in',d:'Open the menu under your name and choose <b>My classes &amp; grading</b>. Join with your teacher’s class code, then turn in your show.',go:['acct','#acctName']}]}];
const GLOSS=[['Prop','Short for property: any object an actor handles onstage.'],['Hand prop','A prop an actor carries, like a letter or a cup.'],['Set dressing','Objects that decorate the set but aren’t handled, like pictures on a wall.'],['Consumable','A prop used up each performance, like food or a torn letter.'],['Rehearsal sub','A stand-in prop used in rehearsal until the real one is ready.'],['Preset','Where a prop is placed before the show starts.'],['Prop table','A table backstage where props wait between uses, each in a taped outline.'],['Running sheet','The crew’s list of what moves where in each scene.'],['Preset sheet','The checklist of where everything starts, checked before every performance.'],['Strike','To remove something from the stage.'],['Shift','A scene change, when the crew moves scenery and props.'],['Stage left / right','Directions from the actor’s point of view, facing the audience.'],['Props master','The person in charge of finding, building and running the props.'],['Distressing','Making a new prop look old and used.'],['Breakaway','A prop built to break safely onstage, like a sugar-glass bottle.']];

const PRINT_DOCS=[['list','Props list',1],['preset','Preset sheet',1],['running','Running sheet',1],['tracking','Tracking grid',1],['tablemap','Prop table maps',1],['shopping','Shopping list',1],['expenses','Expense sheet',1],['binder','Festival binder',0]].map(([k,l,d])=>[k,l,()=>printHTML(k),d]);
