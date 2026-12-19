// ---------- bench hooks: undo, saving and read-only views ----------
function benchCan(){if(viewLink){status('This is a view-only link, so changes can’t be saved. Choose Make my own copy to edit.');return false}
 if(typeof turnBlocked==='function'&&turnBlocked()){const L=show._share.lock;status(L?`It’s ${L.name}’s turn to edit. You can watch their changes as they make them.`:'Choose Take a turn at the top to edit this show.');return false}
 if(rev){status('This is a turned-in copy, so it can’t be changed. Use Back to return to your own work.');return false}return true}
function benchBefore(){hist.push(JSON.stringify(show));if(hist.length>80)hist.shift()}
let benchT=null;
function benchAfter(){dirty=true;if(show.sample)show.sample=false;save();header();clearTimeout(benchT);benchT=setTimeout(()=>{if(['cut','buy','check','opt'].includes(tab))keepFocus(renderTab)},120)}
function benchSelected(id){sel=id;if(rev&&id){rev.noteRow=id;if(tab==='class')renderTab()}}
// ---------- cut list and purchase list ----------
function cutRows(){const map=new Map();
 for(const p of show.rows){const s=STOCK[p.k],ct=cutText(p),key=s.tub?'tub':p.k+'|'+p.L+'|'+(s.ply?p.w:'')+'|'+ct;
  if(!map.has(key))map.set(key,{k:p.k,L:p.L,w:p.w,cuts:ct,n:0,ids:[]});const r=map.get(key);r.n++;r.ids.push(p.id)}
 return [...map.values()].sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:b.L-a.L)}
function totals(){const lin={},sq={};
 for(const p of show.rows){const s=STOCK[p.k];if(s.tub)continue;if(s.ply)sq[s.name]=(sq[s.name]||0)+p.w*p.L/144;else lin[s.name]=(lin[s.name]||0)+p.L/12}
 return Object.keys(lin).map(n=>n+': '+(Math.round(lin[n]*10)/10)+' lin ft').concat(Object.keys(sq).map(n=>n+': '+(Math.round(sq[n]*10)/10)+' sq ft'))}
const STD=[96,120,144,192],KERF=0.125;
function packLumber(lens){const buyLen=show.buyLen||96,boards=[];
 for(const c of lens.slice().sort((a,b)=>b-a)){const b=boards.find(x=>x.used+c<=x.len+1e-6);
  if(b){b.cuts.push(c);b.used+=KERF+c;continue}boards.push({len:c<=buyLen?buyLen:(STD.find(x=>x>=c)||c),cuts:[c],used:c})}
 for(const b of boards){const x=STD.find(v=>v>=b.used-KERF-1e-6);if(x&&x<b.len)b.len=x}return boards}
function packPly(rects){const sheets=[];let over=0;
 const rs=rects.map(r=>({a:Math.min(r.w,r.L),b:Math.max(r.w,r.L)})).sort((p,q)=>q.a-p.a||q.b-p.b);
 for(const r of rs){if(r.a>48+1e-6||r.b>96+1e-6){over++;continue}let done=false;
  for(const sh of sheets){for(const row of sh.rows){if(row.h>=r.a-1e-6&&row.used+r.b<=96+1e-6){row.used+=r.b;done=true;break}if(row.h>=r.b-1e-6&&row.used+r.a<=96+1e-6){row.used+=r.a;done=true;break}}
   if(done)break;if(sh.h+r.a<=48+1e-6){sh.rows.push({h:r.a,used:r.b});sh.h+=r.a;done=true;break}}
  if(!done)sheets.push({h:r.a,rows:[{h:r.a,used:r.b}]})}
 return {sheets:sheets.length,over}}
function ftLabel(len){return STD.indexOf(len)>=0?(len/12)+' ft':fmtFt(len)}
function buyData(){const rows=[],plan=[],notes=[];
 for(const k in STOCK){const s=STOCK[k],mine=show.rows.filter(p=>p.k===k);if(!mine.length)continue;
  if(s.tub){rows.push({n:mine.length,name:s.name,size:'30 1/2 × 20 1/2'});continue}
  if(s.ply){const r=packPly(mine);if(r.sheets)rows.push({n:r.sheets,name:s.name,size:'4 × 8 sheet'});if(r.over){rows.push({n:r.over,name:s.name,size:'oversize panel'});notes.push('Some '+s.name+' panels are bigger than a 4 × 8 sheet.')}continue}
  const boards=packLumber(mine.map(p=>p.L)),by=new Map();
  for(const b of boards){by.set(b.len,(by.get(b.len)||0)+1);plan.push({name:s.name,len:ftLabel(b.len),cuts:b.cuts.map(fmtIn).join(', '),left:fmtIn(Math.max(0,b.len-b.used))})}
  [...by.keys()].sort((a,b)=>a-b).forEach(len=>{rows.push({n:by.get(len),name:s.name,size:ftLabel(len)});if(len>192)notes.push('A '+s.name+' cut is longer than 16 ft, which most yards don’t stock.')})}
 return {rows,plan,notes}}
const cutText_=()=>'Cut list'+(show.name?' · '+show.name:'')+'\n'+cutRows().map(r=>{const s=STOCK[r.k];return s.tub?r.n+' x '+s.name+' '+TUB_DIMS:r.n+' x '+s.name+' @ '+(s.ply?fmtIn(r.w)+' x ':'')+fmtIn(r.L)+(r.cuts?'  ('+r.cuts+')':'')}).join('\n')+'\n\n'+totals().join('\n');
const buyText=()=>{const d=buyData();return 'Purchase list'+(show.name?' · '+show.name:'')+'\n'+d.rows.map(r=>r.n+' x '+r.name+' '+r.size).join('\n')+(d.plan.length?'\n\nCuts per board\n'+d.plan.map(p=>p.name+' '+p.len+': '+p.cuts+'  ('+p.left+' left)').join('\n'):'')};
function copyText(btn,text){const l=btn.textContent;const done=ok=>{btn.textContent=ok?'Copied':'Copy failed';setTimeout(()=>{btn.textContent=l},1500)};try{navigator.clipboard.writeText(text).then(()=>done(true),()=>done(false))}catch(e){done(false)}}
// ---------- header ----------
function boundsAll(){if(!show.rows.length)return null;const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(const p of show.rows){const b=boxOf(p);for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],b.min[i]);mx[i]=Math.max(mx[i],b.max[i])}}return {mn,mx}}
const overallText=()=>{const b=boundsAll();return b?fmtFt(b.mx[0]-b.mn[0])+' × '+fmtFt(b.mx[2]-b.mn[2])+' × '+fmtFt(b.mx[1]-b.mn[1])+' high':'—'};
function figs(){const is=check(),R=show.rows,lin=R.filter(p=>!STOCK[p.k].ply&&!STOCK[p.k].tub).reduce((t,p)=>t+p.L/12,0),d=buyData(),boards=d.rows.filter(r=>!/sheet|panel|×/.test(r.size)).reduce((t,r)=>t+r.n,0),sheets=d.rows.filter(r=>r.size==='4 × 8 sheet').reduce((t,r)=>t+r.n,0);
 $('#figs').innerHTML=`<div class="fg"><b>${R.length}</b><span>pieces</span></div><div class="fg"><b>${Math.round(lin)}</b><span>lin ft of lumber</span></div><div class="fg"><b>${boards}</b><span>boards to buy</span></div><div class="fg"><b>${sheets}</b><span>sheets to buy</span></div><div class="fg wide"><b>${esc(overallText())}</b><span>overall</span></div><div class="fg"><b class="${is.some(i=>i.lvl==='error')?'err':''}">${is.length}</b><span>to check</span></div>`;return is}
let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}
function header(){revUI();collabUI();viewUI();tutPill();
 $('#showName').textContent=show.name||'Untitled build';$('#meta').textContent=[show.item,show.designer&&'Design: '+show.designer,show.td&&'TD: '+show.td,show.venue,show.dates].filter(Boolean).join('  ·  ');
 $('#samp').hidden=!show.sample;$('#undo').disabled=!hist.length;const is=figs();
 $('#tabs').innerHTML='<div class="tablist" role="tablist" aria-label="Pages">'+TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${l}${k==='check'&&is.length?`<span class="badge">${is.length}</span>`:''}</button>`).join('')+'</div>'+`<button class="navmode" id="navMode">${navSide?'Show pages across the top':'Show pages down the side'}</button>`;
 document.body.classList.toggle('navside',navSide)}
// ---------- the bench band ----------
function readOnly(){return !!(viewLink||rev||(typeof turnBlocked==='function'&&turnBlocked()))}
function drawPlot(){if(!BENCH.ok)return;BENCH.setRO(readOnly());BENCH.sync()}
// ---------- pages ----------
const H2=(t,l)=>`<h2 class="v">${t}</h2><p class="lead">${l}</p>`;
function tbl(heads,rows){return `<div class="scroll"><table><thead><tr>${heads.map(h=>`<th class="${h[1]||''}">${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`}
const td=(v,c)=>`<td class="${c||''}">${esc(v)}</td>`;
const view=$('#view');
function renderCut(){const rows=cutRows();
 view.innerHTML=H2('Cut list','Every piece in the build, grouped by stock and size, with its end cuts and cutouts. Lengths are long-point lengths. Click a row to find those pieces in the drawing.')+
 `<div class="tool"><button class="btn" id="copyCut"${rows.length?'':' disabled'}>Copy cut list</button><button class="btn" data-x="cut">Print cut list</button><button class="btn" data-x="drawings">Print build drawings</button></div>`+
 (rows.length?tbl([['Qty','n'],['Stock'],['Size'],['Cuts']],rows.map(r=>{const s=STOCK[r.k];return `<tr class="click" data-find="${r.ids[0]}">${td(r.n+'×','n')}<td><b>${esc(s.name)}</b></td>${td(sizeText(r))}${td(r.cuts)}</tr>`}))+`<p class="note">${esc(totals().join(' · '))}</p>`:'<p class="empty">No pieces yet. Pick a stock in the panel beside the drawing and click the grid.</p>')}
function renderBuy(){const d=buyData();
 view.innerHTML=H2('Purchase list','What to buy at the lumber yard. Cuts are packed onto boards with 1/8″ for each saw cut. Plywood, lauan and Masonite sheet counts are estimates that ignore the saw cut.')+
 `<div class="tool"><label style="display:flex;gap:6px;align-items:center;margin:0">Board length to buy<select id="buyLen">${BUYLENS.map(v=>`<option value="${v}"${show.buyLen===v?' selected':''}>${v/12} ft</option>`).join('')}</select></label><button class="btn" id="copyBuy"${d.rows.length?'':' disabled'}>Copy purchase list</button><button class="btn" data-x="buy">Print purchase list</button></div>`+
 (d.rows.length?tbl([['Qty','n'],['Stock'],['Size']],d.rows.map(r=>`<tr>${td(r.n+'×','n')}<td><b>${esc(r.name)}</b></td>${td(r.size)}</tr>`))+(d.notes.length?`<p class="err">${esc(d.notes.join(' '))}</p>`:'')+
  (d.plan.length?`<h3>Which cuts come from which board</h3>`+tbl([['Board'],['Cuts'],['Left over','n']],d.plan.map(p=>`<tr>${td(p.name+' '+p.len)}${td(p.cuts)}${td(p.left,'n')}</tr>`)):''):'<p class="empty">Nothing to buy yet.</p>')}
function renderDraw(){const one=v=>BENCH.ok?BENCH.snapshot(v,900,600):'';
 view.innerHTML=H2('Build drawings','Four views of the build for the shop: an overview and three straight-on views. Print them with the cut list for whoever is building it.')+
 `<div class="tool"><button class="btn pri" data-x="drawings">Print build drawings</button><button class="btn" data-x="cut">Print cut list</button></div>`+
 (!show.rows.length?'<p class="empty">Build something first.</p>':!BENCH.ok?'<p class="err">This browser can’t draw in 3D, so there are no pictures to show.</p>':
  `<p><b>Overall size:</b> ${esc(overallText())} (width × depth × height)</p><div class="dviews">${[['iso','Overview'],['front','Front'],['top','Top'],['side','Side']].map(([v,l])=>`<figure><img src="${esc(one(v))}" alt="${l} view"><figcaption>${l}</figcaption></figure>`).join('')}</div>`)}
// saved parts: reusable assemblies kept in this browser
const PARTKEY='lps.parts';
let parts=[];try{const d=JSON.parse(localStorage.getItem(PARTKEY)||'[]');if(Array.isArray(d))parts=d.filter(x=>x&&typeof x.id==='string'&&Array.isArray(x.pieces)).map(x=>({id:x.id,name:S1(x.name,80),pieces:cleanPieces(x.pieces),t:+x.t||0}))}catch(e){}
const partsSave=()=>{try{localStorage.setItem(PARTKEY,JSON.stringify(parts))}catch(e){status('Couldn’t save parts in this browser')}};
let partArm=null;
function partAdd(name,ps){ps=cleanPieces(ps);if(!ps.length){status('Nothing to save yet');return}
 parts.push({id:'d'+rid(),name:(name||'').trim().slice(0,80)||'Part '+(parts.length+1),pieces:ps,t:Date.now()});partsSave();renderParts();status('Saved to your parts')}
function renderParts(){
 view.innerHTML=H2('Saved parts','Save a whole build or just the selected pieces, like a standard 4 × 8 platform or a flat frame, then drop it into any build. Saved parts stay in this browser. Copy one as text to move it to another computer.')+
 `<div class="panel"><div class="tool" style="margin:0"><input id="partName" placeholder="Name, e.g. 4×8 platform, 2×4 frame" maxlength="80" style="flex:1 1 16em" aria-label="Part name"><button class="btn pri" id="partAll">Save whole build</button><button class="btn" id="partSel">Save selected pieces</button></div></div>`+
 (parts.length?`<div class="list">${parts.slice().sort((a,b)=>b.t-a.t).map(it=>`<div class="item"><span><b>${esc(it.name)}</b> · ${it.pieces.length} piece${it.pieces.length===1?'':'s'}</span><span class="tool" style="margin:0"><button class="btn sm pri" data-pins="${it.id}">Insert</button><button class="btn sm" data-popen="${it.id}">Open</button><button class="btn sm" data-pcopy="${it.id}">Copy</button><button class="btn sm dng" data-pdel="${it.id}">${partArm===it.id?'Sure?':'Delete'}</button></span></div>`).join('')}</div>`:'<p class="empty">No saved parts yet.</p>')+
 `<details style="margin-top:14px"><summary>Bring in a part copied as text</summary><textarea id="partText" rows="4" style="width:100%;margin-top:6px" spellcheck="false" aria-label="Paste a copied part"></textarea><p><button class="btn" id="partImport">Add to saved parts</button></p></details>
 <p class="note"><b>Insert</b> adds the part to this build as one linked set, ready to click into place. <b>Open</b> replaces the whole build with it (Undo brings it back).</p>`}
function renderCheck(){const is=check();view.innerHTML=H2('Check','Problems the shop would catch before building. Errors mean the build won’t stand up as drawn; warnings are worth a look.')+(is.length?`<ul class="issues">${is.map(i=>`<li class="${i.lvl}"><span class="lvl">${i.lvl==='error'?'Error':'Warning'}</span><p>${esc(i.msg)}</p>${i.ids[0]?`<button class="btn sm" data-find="${i.ids[0]}">Show me</button>`:i.go?`<button class="btn sm" data-t="${i.go}">Go</button>`:''}</li>`).join('')}</ul>`:'<p class="ok">Nothing to fix. Every piece is supported, and everything can be bought.</p>')}
function renderShow(){const F=(k,l)=>`<label>${l}<input id="s-${k}" data-s="${k}" value="${esc(show[k])}"></label>`;
 const list=mine().sort((a,b)=>(b.updated||0)-(a.updated||0)),wh=mode()==='account'?`Saved to your account (${esc(acct.user.email)}).`:API?'Saved on this device only. Sign in to keep them in your account.':'Saved on this device.';
 view.innerHTML=`<h2 class="v">Show &amp; settings</h2><p class="lead">Title block details and your saved builds.</p>
 <div class="panel"><div class="fgrid">${F('name','Show title')}${F('item','What you’re building')}${F('designer','Scenic designer')}${F('td','Technical director')}${F('builder','Built by')}${F('director','Director')}${F('venue','Venue')}${F('dates','Dates')}${F('org','Producing organization')}${F('rev','Revision')}</div>
 <label style="display:block;margin-top:10px">Build notes (hardware, fasteners, finish)<textarea data-s="notes" id="s-notes" rows="4" style="width:100%">${esc(show.notes)}</textarea></label>
 <label style="display:flex;gap:6px;align-items:center;margin-top:10px">Snap to grid<select id="gridSel">${[[0.25,'1/4″'],[0.5,'1/2″'],[1,'1″'],[1.5,'1 1/2″'],[3.5,'3 1/2″'],[12,'1 ft'],[16,'16″ on center']].map(([v,l])=>`<option value="${v}"${show.grid===v?' selected':''}>${l}</option>`).join('')}</select></label></div>
 ${typeof linkPanel==='function'?linkPanel():''}${collabPanel()}<h3>Your builds<span>${list.length} saved · ${wh}</span></h3>
 <div class="list">${list.map(x=>`<div class="item"><span class="${x.id===show.id?'cur':''}">${esc(x.name||'Untitled build')} · ${x.rows.length} pieces${x._share?` <span class="chip approved">${x._share.role==='owner'?'shared':'shared with you'}</span>`:''}${x.id===show.id?' (open)':''}</span><span>${x.id===show.id?'':`<button class="btn sm" data-open="${x.id}">Open</button>`}</span></div>`).join('')||'<p class="empty">No saved builds yet.</p>'}</div>
 <p class="tool" style="margin-top:12px"><button class="btn pri" id="newShow">New blank build</button><button class="btn" id="dupShow">Duplicate this build</button><button class="btn" id="sampShow">Load the sample build</button><button class="btn dng" id="delShow">${show._share&&show._share.role==='editor'?'Leave this shared build':delArm===show.id?'Click again to delete':'Delete this build'}</button></p>
 <p class="note">The 3D build bench is based on the <b>Lumber Drafting Bench</b> by Kasey Willeby, used with permission.</p>`}
function renderTab(){if(tab==='class')return renderClass();if(tab==='learn')return renderTut();
 const m={cut:renderCut,buy:renderBuy,opt:renderOpt,draw:renderDraw,parts:renderParts,check:renderCheck,show:renderShow};(m[tab]||renderCut)()}
function renderAll(){acctUI();header();drawPlot();renderTab()}
function refresh(keep){header();drawPlot();if(!keep)renderTab()}
function keepFocus(fn){const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart;fn();if(id){const e=document.getElementById(id);if(e){e.focus();try{if(ss!=null)e.setSelectionRange(ss,ss)}catch(x){}}}}
function openShow(s){leaveView();rev=null;pendingIn=null;collabArm=null;show=s;hist=[];sel=null;delArm=null;renderAll();window.scrollTo(0,0);if(isShared(s))setTimeout(syncNow,50)}
function jump(id){sel=id;if(BENCH.ok)BENCH.select(id);$('#benchBand').scrollIntoView({block:'start',behavior:'smooth'})}
// ---------- printing ----------
const PCSS=`body{margin:0;font:10pt/1.35 Helvetica,Arial,sans-serif;color:#111}h1{font-size:17pt;margin:0}h2{font-size:13pt;color:#2236a8;border-bottom:2px solid #2236a8;padding-bottom:3px;margin:16px 0 6px}.m{color:#4b547a;margin:2px 0 10px}table{border-collapse:collapse;width:100%;font-size:10pt}th{text-align:left;border-bottom:1.5px solid #2236a8;padding:4px 5px}td{border-bottom:1px solid #ccd;padding:4px 5px;vertical-align:top}.n{text-align:right;white-space:nowrap}.pb{break-before:page}.views{display:grid;grid-template-columns:1fr 1fr;gap:10px}.views figure{margin:0;border:1px solid #ccd;padding:4px;text-align:center}.views img{width:100%;height:auto;max-height:3.1in;object-fit:contain}.views figcaption{font-weight:700;font-size:9pt}.box{border:1.5px solid #2236a8;padding:6px 9px;margin:8px 0}.ck{width:.35in}`;
const metaP=()=>[show.item,show.designer&&'Design: '+show.designer,show.td&&'TD: '+show.td,show.builder&&'Built by '+show.builder,show.venue,show.dates].filter(Boolean).join(' · ');
const page=(title,orient,body)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(show.name)} ${title}</title><style>@page{size:letter ${orient};margin:.4in}${PCSS}</style></head><body>${body}</body></html>`;
const headP=t=>`<h1>${esc(show.name||'Untitled build')} · ${t}</h1><p class="m">${esc([metaP(),'printed '+new Date().toLocaleDateString()].filter(Boolean).join(' · '))}</p>`;
const cutTable=()=>`<table><thead><tr><th class="ck">✓</th><th class="n">Qty</th><th>Stock</th><th>Size</th><th>Cuts</th></tr></thead><tbody>${cutRows().map(r=>`<tr><td>☐</td><td class="n">${r.n}×</td><td><b>${esc(STOCK[r.k].name)}</b></td><td>${esc(sizeText(r))}</td><td>${esc(r.cuts)}</td></tr>`).join('')}</tbody></table><p class="m">${esc(totals().join(' · '))}</p>`;
const buyTable=()=>{const d=buyData();return `<table><thead><tr><th class="ck">✓</th><th class="n">Qty</th><th>Stock</th><th>Size</th></tr></thead><tbody>${d.rows.map(r=>`<tr><td>☐</td><td class="n">${r.n}×</td><td><b>${esc(r.name)}</b></td><td>${esc(r.size)}</td></tr>`).join('')}</tbody></table>${d.notes.length?`<p class="m">${esc(d.notes.join(' '))}</p>`:''}${d.plan.length?`<h2>Which cuts come from which board</h2><table><thead><tr><th>Board</th><th>Cuts</th><th class="n">Left over</th></tr></thead><tbody>${d.plan.map(p=>`<tr><td>${esc(p.name+' '+p.len)}</td><td>${esc(p.cuts)}</td><td class="n">${esc(p.left)}</td></tr>`).join('')}</tbody></table>`:''}<p class="m">Boards allow 1/8″ for each saw cut. Sheet counts are estimates.</p>`};
function printHTML(x){
 if(x==='cut')return page('cut list','portrait',headP('Cut list')+cutTable()+(show.notes?`<h2>Build notes</h2><div class="box">${esc(show.notes).replace(/\n/g,'<br>')}</div>`:''));
 if(x==='buy')return page('purchase list','portrait',headP('Purchase list')+buyTable());
 if(x==='drawings'){const im=v=>BENCH.ok?BENCH.snapshot(v,1200,800):'';
  return page('build drawings','landscape',headP('Build drawings')+`<p><b>Overall:</b> ${esc(overallText())} (width × depth × height) · ${show.rows.length} pieces</p><div class="views">${[['iso','Overview'],['front','Front'],['top','Top'],['side','Side']].map(([v,l])=>`<figure><img src="${esc(im(v))}" alt=""><figcaption>${l}</figcaption></figure>`).join('')}</div>`+
   `<div class="pb">${headP('Cut list')}${cutTable()}${show.notes?`<h2>Build notes</h2><div class="box">${esc(show.notes).replace(/\n/g,'<br>')}</div>`:''}</div>`)}
 if(x==='cutsheets')return page('cut sheets','portrait',coPrint());
 return ''}
const PN={cut:'Cut list',buy:'Purchase list',drawings:'Build drawings',cutsheets:'Cut sheets'};
const fname=ext=>(String(show.name||'build').replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'build')+' scenic'+ext;
function blobOf(filename,data){return new Blob([data],{type:/\.html$/.test(filename)?'text/html':/\.json$/.test(filename)?'application/json':'text/csv'})}
async function dlSave(filename,data){if(dl){try{await dl.save({filename,data});status('Downloaded '+filename)}catch(e){status('Download cancelled')}return}const u=URL.createObjectURL(blobOf(filename,data)),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);status('Downloaded '+filename)}
function openPrint(html,label,file){if(!inClaude){const w=window.open(URL.createObjectURL(blobOf('p.html',html.replace('</body>','<script>addEventListener("load",()=>setTimeout(()=>print(),500))<\/script></body>'))),'_blank');if(w){status(label+' opened in a new tab to print');return}}return dlSave(fname(' '+file+'.html'),html)}
const csvQ=v=>/[",\n]/.test(String(v??''))?'"'+String(v).replace(/"/g,'""')+'"':String(v??'');
function doX(x){
 if(PN[x]){if(!show.rows.length&&!(x==='cutsheets'&&show.co.parts.length)){status('Build something first');return}return openPrint(printHTML(x),PN[x],PN[x].toLowerCase())}
 if(x==='cutcsv')return dlSave(fname(' cut list.csv'),[['Qty','Stock','Size','Cuts'].join(',')].concat(cutRows().map(r=>[r.n,STOCK[r.k].name,sizeText(r),r.cuts].map(csvQ).join(','))).join('\r\n'));
 if(x==='json'){const s=clone(show);delete s.owner;delete s._rev;delete s._share;return dlSave(fname('.json'),JSON.stringify(Object.assign(s,{format:'scenic-lab'}),null,1))}
 if(x==='open'){$('#fileIn').value='';$('#fileIn').click()}}
function readFile(file){if(!file)return;const rd=new FileReader();rd.onload=()=>{try{const s=JSON.parse(String(rd.result||''));
  // a Lumber Drafting Bench design copied as text also opens as a new build
  if(s&&s.lumberBench&&Array.isArray(s.pieces)){const ns=blankShow(String(s.name||file.name).slice(0,120));ns.rows=cleanPieces(s.pieces).map(p=>Object.assign(p,{id:rid()}));if(acct.user)ns.owner=acct.user.id;lib[ns.id]=ns;openShow(ns);save();status('Opened '+file.name);return}
  if(!s||!Array.isArray(s.rows)||s.app!=='scenic'&&s.format!=='scenic-lab')throw 0;
  const ns=normalize(Object.assign(clone(s),{id:rid(),owner:acct.user?acct.user.id:undefined,sample:false,updated:Date.now()}));lib[ns.id]=ns;openShow(ns);save();status('Opened '+file.name)}catch(e){status('That file isn’t a Scenic Lab build')}};rd.readAsText(file)}
function diffShows(a,b){b=normalize(clone(b));const out=[],S=o=>JSON.stringify(o),ma=new Map((a.rows||[]).map(x=>[x.id,x])),mb=new Map((b.rows||[]).map(x=>[x.id,x]));
 (b.rows||[]).forEach(x=>{const o=ma.get(x.id);if(!o)out.push('Added '+lab(x));else if(S(o)!==S(x))out.push('Changed '+lab(x))});(a.rows||[]).forEach(x=>{if(!mb.has(x.id))out.push('Removed '+lab(x))});
 ['name','item','designer','td','builder','venue','dates','notes'].forEach(k=>{if((a[k]||'')!==(b[k]||''))out.push('Changed '+k)});return out}
// ---------- events ----------
document.addEventListener('click',async e=>{
 const f=e.target.closest('[data-find]');if(f&&!e.target.closest('button:not([data-find])')){jump(f.dataset.find);return}
 const t=e.target.closest('button');if(!t)return;
 if(t.closest('#benchBand'))return;
 if(t.dataset.t){tab=t.dataset.t;header();renderTab();if(!t.closest('#tabs'))$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.go){tab=t.dataset.go;header();renderTab();$('#tabs').scrollIntoView({block:'start'});return}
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
 if(await clsAct(t))return;
 if(t.id==='navMode'){navSide=!navSide;try{localStorage.setItem('lpw.nav',navSide?'side':'top')}catch(x){}header();$('#tabs').scrollIntoView({block:'start'});return}
 if(t.id==='copyCut'){copyText(t,cutText_());return}
 if(t.id==='copyBuy'){copyText(t,buyText());return}
 if(t.id==='partAll'){partAdd($('#partName').value,show.rows);return}
 if(t.id==='partSel'){const ps=BENCH.selected();if(!ps.length){status('Choose Select above the drawing and pick the pieces to save first');return}const mn=[0,1,2].map(i=>Math.min(...ps.map(p=>p.p[i])));partAdd($('#partName').value,ps.map(p=>Object.assign({},p,{p:p.p.map((v,i)=>r4(v-mn[i]))})));return}
 if(t.dataset.pins){const it=parts.find(x=>x.id===t.dataset.pins);if(it)BENCH.insert(it.pieces,it.name);return}
 if(t.dataset.popen){const it=parts.find(x=>x.id===t.dataset.popen);if(it)BENCH.open(it.pieces,it.name);return}
 if(t.dataset.pcopy){const it=parts.find(x=>x.id===t.dataset.pcopy);if(it)copyText(t,JSON.stringify({lumberBench:1,name:it.name,pieces:it.pieces}));return}
 if(t.dataset.pdel){const id=t.dataset.pdel;if(partArm!==id){partArm=id;renderParts();return}partArm=null;parts=parts.filter(x=>x.id!==id);partsSave();renderParts();return}
 if(t.id==='partImport'){let d=null;try{d=JSON.parse($('#partText').value)}catch(x){}const ps=d&&cleanPieces(d.pieces);if(!ps||!ps.length){status('That text isn’t a copied part. Use Copy on a saved part, then paste all of it here.');return}partAdd(String(d.name||'Imported part'),ps);return}
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='buyLen'){const v=+t.value;commit(()=>{show.buyLen=v},true);keepFocus(renderBuy);return}
 if(t.id==='gridSel'){const v=+t.value;commit(()=>{show.grid=v},true);return}
 if(t.dataset.s){const k=t.dataset.s,v=k==='notes'?t.value.slice(0,4000):t.value.trim();commit(()=>{show[k]=v},true);return}
 if(t.id==='fileIn'){readFile(t.files[0]);return}
@@CMODE@@
});
@@INPUT@@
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
 if(e.key==='Enter'&&t.id==='partName')$('#partAll').click();
});
// ---------- tutorial ----------
const benchBtn=()=>document.querySelector('#benchBand');
const TUT=[
 {id:'start',t:'Start here',i:'A quick tour, and a build to practice on.',s:[
  {id:'pick',t:'Pick a build to practice on',d:'Start a fresh practice build, or explore the sample: a 4′ × 8′ platform with one mistake for the Check page to find.',btn:'<button class="btn sm pri" id="tutNew">Start a practice build</button><button class="btn sm" id="tutSample">Open the sample build</button>',done:()=>!show.sample},
  {id:'save',t:'Save your work',d:'Sign in so your builds save to your account. It’s the same account as all the other labs.',go:[null,'#signinBtn'],done:()=>mode()!=='local'}]},
 {id:'build',t:'Build it in 3D',i:'Put pieces together the way they’ll be built in the shop.',s:[
  {id:'stock',t:'Pick a stock and a length',d:'Choose 2×4, plywood, lauan or another stock beside the drawing, then type a length like 92 5/8 or 7′ 6.',go:[null,'#benchBand'],done:()=>show.rows.length>=1},
  {id:'place',t:'Place pieces',d:'Hover the floor or a board to choose where the piece goes, press <b>R</b> to turn it, and click to place it. It snaps against the boards it touches.',go:[null,'#benchBand'],done:()=>show.rows.length>=6},
  {id:'cuts',t:'Add end cuts',d:'Under End cuts, set a miter or bevel for the next piece, or select a piece to change its cuts. A 45° miter on both ends makes a picture-frame corner.',go:[null,'#benchBand'],done:()=>show.rows.some(p=>p.c)},
  {id:'measure',t:'Measure',d:'Choose Measure, then click two faces to check the gap between them.',go:[null,'#benchBand']}]},
 {id:'shop',t:'Get ready for the shop',i:'Everything the builders and the lumber yard need.',s:[
  {id:'cut',t:'Read the cut list',d:'Pieces of the same stock, length and cuts are grouped, so the shop cuts them all at once.',go:['cut'],done:()=>tab==='cut'&&show.rows.length>0},
  {id:'buy',t:'Make a purchase list',d:'Choose the board length you buy, and the list packs every cut onto boards and sheets.',go:['buy','#buyLen']},
  {id:'opt',t:'Plan the cuts',d:'The Cut optimizer lays every cut on boards and sheets with the fewest wasted inches, and shows the order to cut them. Add your own offcuts as stock so they get used first.',go:['opt','#coKerf'],done:()=>tab==='opt'&&show.rows.length>0},
  {id:'draw',t:'Print the build drawings',d:'Four views and the cut list on one printout for the shop.',go:['draw','[data-x=drawings]']},
  {id:'part',t:'Save a part to reuse',d:'Save a standard piece, like a platform or a flat frame, and insert it into any build.',go:['parts','#partName'],done:()=>parts.length>0}]},
 {id:'finish',t:'Check and turn in',i:'Get it ready for your teacher or technical director.',s:[
  {id:'chk',t:'Fix every error on the Check page',d:'An error means a piece isn’t touching anything, so it would fall.',go:['check'],done:()=>show.rows.length>0&&!check().some(i=>i.lvl==='error')},
  {id:'vlink',t:'Share a view-only link',d:'Under Show &amp; settings, a view-only link lets your TD or crew look without changing anything.',go:['show','#linkBox'],done:()=>!!linkInfo[show.id]},
  {id:'turnin',t:'Join your class and turn it in',d:'Open the menu under your name and choose <b>My classes &amp; grading</b>. Join with your teacher’s class code, then turn in your build.',go:['acct','#acctName']}]}];
const GLOSS=[['Stock','The lumber or sheet goods a piece is cut from, like a 2×4 or 3/4″ plywood.'],['Nominal size','A 2×4 is called that, but it really measures 1 1/2″ × 3 1/2″.'],['Lin ft','Linear feet: the total length of a stock, added up.'],['Kerf','The width of wood the saw blade turns to dust, about 1/8″.'],['Miter','An angled cut across the wide face of a board.'],['Bevel','An angled cut through the thickness of a board.'],['Long point','The longer edge of a board with an angled end. Lengths in the cut list are long-point lengths.'],['Toggle','A crosspiece inside a frame, like the inside rails of a platform or flat.'],['Platform','A raised floor, usually a 4′ × 8′ frame with a plywood lid on legs.'],['Flat','A frame covered with lauan or muslin that makes a wall.'],['Lauan','Thin plywood (1/4″) used to skin flats.'],['Masonite','Hardboard (1/8″ or 1/4″), often used as a smooth top layer on a platform.'],['On center','How far apart framing members are, measured center to center, like 16″ OC.'],['TD','Technical director: the person in charge of building and installing the scenery.']];
const PRINT_DOCS=[['cut','Cut list',1],['buy','Purchase list',1],['cutsheets','Cut sheets (optimized)',0],['drawings','Build drawings',0]].map(([k,l,d])=>[k,l,()=>printHTML(k),d]);
