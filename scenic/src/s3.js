// ---------- cut optimizer: plan every cut on boards, sheets and rolls ----------
// Parts come from the 3D build plus any extra parts typed in. Stock is what you have (including offcuts)
// and what you can buy. Lumber is packed in one dimension; sheets and rolls are cut in strips the way a
// panel or table saw works: rip a strip, crosscut it into parts, then rip any part stacked beside another.
const CO_KINDS=[['lin','Lumber or lengths'],['sheet','Sheets'],['roll','Rolls (fabric)']];
function coNorm(v){v=v&&typeof v==='object'?v:{};const N=(x,max)=>{const n=parseLen(x);return isFinite(n)&&n>0&&n<=max?r4(n):0};
 const mat=m=>String(m||'').slice(0,64);
 return {kerf:[0,0.0625,0.09375,0.125,0.1875,0.25].includes(+v.kerf)?+v.kerf:0.125,build:v.build===0?0:1,keep:[6,12,18,24].includes(+v.keep)?+v.keep:12,grain:v.grain&&typeof v.grain==='object'?Object.fromEntries(Object.entries(v.grain).filter(([k,x])=>x).slice(0,40).map(([k])=>[mat(k),1])):{},
  stock:(Array.isArray(v.stock)?v.stock:[]).slice(0,200).map(s=>({id:String(s.id||rid()).slice(0,40),mat:mat(s.mat),kind:['lin','sheet','roll'].includes(s.kind)?s.kind:'lin',L:N(s.L,3600),W:N(s.W,240),qty:s.qty===''||s.qty==null?'':Math.max(0,Math.min(999,Math.floor(+s.qty)||0)),price:s.price===''||s.price==null?'':Math.max(0,Math.min(99999,Math.round(+String(s.price).replace(/[$,]/g,'')*100)/100||0)),off:s.off?1:0})).filter(s=>s.mat&&s.L>0),
  parts:(Array.isArray(v.parts)?v.parts:[]).slice(0,300).map(p=>({id:String(p.id||rid()).slice(0,40),mat:mat(p.mat),label:S1(p.label,40),L:N(p.L,3600),W:N(p.W,240),qty:Math.max(1,Math.min(500,Math.floor(+p.qty)||1))})).filter(p=>p.mat),
  done:v.done&&typeof v.done==='object'?Object.fromEntries(Object.keys(v.done).slice(0,3000).map(k=>[String(k).slice(0,80),1])):{},
  cut:v.cut&&typeof v.cut==='object'?Object.fromEntries(Object.keys(v.cut).slice(0,3000).map(k=>[String(k).slice(0,80),1])):{}}}
// every material: the lab's stock types, plus any custom ones named on the stock list
function coMats(){const out=[];for(const k in STOCK){const s=STOCK[k];if(s.tub)continue;out.push({key:k,name:s.name,kind:s.ply?'sheet':'lin',fixedW:s.ply?0:s.w})}
 const seen=new Set(out.map(m=>m.key));show.co.stock.concat(show.co.parts).forEach(x=>{if(!seen.has(x.mat)&&x.mat.startsWith('c:')){seen.add(x.mat);const st=show.co.stock.find(s=>s.mat===x.mat);out.push({key:x.mat,name:x.mat.slice(2),kind:st?st.kind:(x.W?'sheet':'lin'),fixedW:0})}});return out}
const coMat=k=>coMats().find(m=>m.key===k)||{key:k,name:String(k).replace(/^c:/,''),kind:'lin'};
function coDefaults(m){if(m.kind==='sheet')return [{id:'d1',mat:m.key,kind:'sheet',L:96,W:48,qty:'',price:'',off:0,def:1}];if(m.kind==='roll')return [];return [96,120,144,192].map(L=>({id:'d'+L,mat:m.key,kind:'lin',L,W:0,qty:'',price:'',off:0,def:1}))}
// every part to cut, one entry per piece
function coItems(){const out=[],cut=show.co.cut,letters=new Map();let n=0;const letter=k=>{if(!letters.has(k)){let i=n++,s='';do{s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26)-1}while(i>=0);letters.set(k,s)}return letters.get(k)};
 if(show.co.build)cutRows().forEach(r=>{const s=STOCK[r.k];if(s.tub)return;const lt=letter('b'+r.k+r.L+r.w+r.cuts);r.ids.forEach(id=>{const key='b:'+id;if(cut[key])return;out.push({key,label:lt,mat:r.k,L:r.L,W:s.ply?r.w:0,src:sizeText(r)+(r.cuts?' · '+r.cuts:'')})})});
 show.co.parts.forEach(p=>{if(!p.L)return;const lt=p.label||letter('m'+p.id);for(let i=0;i<p.qty;i++){const key='m:'+p.id+':'+i;if(cut[key])continue;out.push({key,label:lt,mat:p.mat,L:p.L,W:p.W,src:'extra part'})}});
 return out}
// ---- one dimension: boards and other lengths ----
function pack1D(items,stock,kerf){
 const unl=stock.filter(s=>!s.off&&s.qty==='').map(s=>s.L).sort((a,b)=>a-b),finite0=stock.filter(s=>s.off||s.qty!=='').flatMap(s=>Array.from({length:s.off?Math.max(1,+s.qty||1):+s.qty},()=>s));
 const price=L=>{const s=stock.find(x=>!x.off&&x.L===L&&x.price!=='');return s?+s.price:null};
 const its=items.slice().sort((a,b)=>b.L-a.L),plans=[];
 const strategies=[null].concat(unl);
 for(const pick of strategies){const finite=finite0.slice(),bins=[],over=[];
  for(const it of its){let best=null,bestLeft=Infinity;
   for(const b of bins){const need=it.L+(b.cuts.length?kerf:0),left=b.L-b.used-need;if(left>=-1e-6&&left<bestLeft){best=b;bestLeft=left}}
   if(best){best.cuts.push({it,x:best.used+(best.cuts.length?kerf:0)});best.used+=(best.cuts.length>1?kerf:0)+it.L;continue}
   // a new board: smallest piece on hand that fits (offcuts first), else buy one
   let fi=-1;finite.forEach((s,i)=>{if(s.L>=it.L-1e-6&&(fi<0||(s.off&&!finite[fi].off)||(s.off===finite[fi].off&&s.L<finite[fi].L)))fi=i});
   let L,src;if(fi>=0){src=finite.splice(fi,1)[0];L=src.L}else{const fit=unl.filter(l=>l>=it.L-1e-6);if(!fit.length){over.push(it);continue}L=pick&&pick>=it.L-1e-6?pick:fit[0];src=null}
   bins.push({L,src,buy:!src,cuts:[{it,x:0}],used:it.L})}
  // bought boards shrink to the shortest stock length that still holds their cuts
  bins.forEach(b=>{if(b.buy){const l=unl.find(v=>v>=b.used-1e-6);if(l&&l<b.L)b.L=l}});
  const cost=bins.filter(b=>b.buy).reduce((t,b)=>{const p=price(b.L);return t+(p==null?b.L/12:p)},0);
  plans.push({bins,over,cost})}
 plans.sort((a,b)=>a.over.length-b.over.length||a.cost-b.cost||a.bins.length-b.bins.length);return plans[0]||{bins:[],over:items,cost:0}}
// ---- two dimensions: sheets and rolls, cut in strips ----
// SL runs along the strip (crosscut direction), SW across it (strips stack along SW).
function fillSheet(SL,SW,items,kerf,grain){
 const placed=[],strips=[],orients=it=>{const o=[[it.L,it.W]];if(!grain&&it.L!==it.W)o.push([it.W,it.L]);return o};
 let y=0;
 while(items.length){
  // start a strip with the widest remaining part that fits
  let sel=null;for(let i=0;i<items.length&&!sel;i++){const os=orients(items[i]).filter(([l,h])=>l<=SL+1e-6&&h<=SW-y+1e-6).sort((a,b)=>a[1]-b[1]);if(os.length)sel={i,o:os[0]}}
  if(!sel)break;
  const H=sel.o[1],strip={y,h:H,cols:[]};let x=0;
  const takeCol=(i,o)=>{const it=items.splice(i,1)[0],col={x,l:o[0],parts:[{it,x,y,l:o[0],h:o[1]}]};let used=o[1];
   // stack more parts in this column if the strip is taller than the part
   for(let k=0;k<items.length;k++){const rem=H-used-kerf;if(rem<1)break;const os=orients(items[k]).filter(([l,h])=>l<=o[0]+1e-6&&h<=rem+1e-6).sort((a,b)=>b[0]*b[1]-a[0]*a[1]);if(!os.length)continue;const q=items.splice(k,1)[0];k--;col.parts.push({it:q,x,y:y+used+kerf,l:os[0][0],h:os[0][1]});used+=kerf+os[0][1]}
   col.parts.forEach(p=>placed.push(p));strip.cols.push(col);x+=o[0]+kerf};
  takeCol(sel.i,sel.o);
  for(let i=0;i<items.length;i++){const os=orients(items[i]).filter(([l,h])=>l<=SL-x+1e-6&&h<=H+1e-6).sort((a,b)=>b[1]-a[1]||b[0]-a[0]);if(os.length){takeCol(i,os[0]);i=-1}}
  strip.end=Math.min(SL,x);strips.push(strip);y+=H+kerf}
 return {placed,strips,usedW:Math.min(SW,y-kerf>0?y-kerf:0)}}
function pack2D(items,stock,kerf,grain,kind){
 const unl=stock.filter(s=>!s.off&&s.qty===''),finite0=stock.filter(s=>s.off||s.qty!=='').flatMap(s=>Array.from({length:s.off?Math.max(1,+s.qty||1):+s.qty},()=>s));
 const its0=items.slice().sort((a,b)=>Math.min(b.L,b.W)-Math.min(a.L,a.W)||Math.max(b.L,b.W)-Math.max(a.L,a.W)),plans=[];
 for(const pick of (unl.length?unl:[null])){const its=its0.slice(),finite=finite0.slice(),sheets=[];let guard=0;
  while(its.length&&guard++<400){
   // try pieces on hand first (offcuts before full sheets), then buy
   const cands=finite.map((s,i)=>({s,i})).sort((a,b)=>(b.s.off-a.s.off)||(a.s.L*a.s.W-b.s.L*b.s.W));let done=false;
   for(const c of cands){const dims=kind==='roll'?[c.s.W,c.s.L]:[c.s.L,c.s.W],r=fillSheet(dims[0],dims[1],its.slice(),kerf,grain);if(r.placed.length){const keys=new Set(r.placed.map(p=>p.it.key));for(let k=its.length-1;k>=0;k--)if(keys.has(its[k].key))its.splice(k,1);finite.splice(c.i,1);sheets.push(Object.assign(r,{src:c.s,buy:false,SL:dims[0],SW:dims[1]}));done=true;break}}
   if(done)continue;if(!pick)break;
   const dims=kind==='roll'?[pick.W,pick.L]:[pick.L,pick.W],r=fillSheet(dims[0],dims[1],its.slice(),kerf,grain);if(!r.placed.length)break;
   const keys=new Set(r.placed.map(p=>p.it.key));for(let k=its.length-1;k>=0;k--)if(keys.has(its[k].key))its.splice(k,1);sheets.push(Object.assign(r,{src:pick,buy:true,SL:dims[0],SW:dims[1]}))}
  const cost=sheets.filter(s=>s.buy).reduce((t,s)=>t+(s.src.price!==''?+s.src.price*(kind==='roll'?s.usedW/s.SW:1):s.SL*(kind==='roll'?s.usedW:s.SW)/4608),0);
  plans.push({sheets,over:its,cost})}
 plans.sort((a,b)=>a.over.length-b.over.length||a.cost-b.cost||a.sheets.length-b.sheets.length);return plans[0]||{sheets:[],over:items,cost:0}}
// leftover pieces worth keeping
function offcutsOf(sh,keep){const out=[];sh.strips.forEach(s=>{const l=sh.SL-s.end;if(l>=keep&&s.h>=Math.min(keep,3.5))out.push({L:r4(l),W:r4(s.h)})});const w=sh.SW-sh.usedW-(sh.strips.length?show.co.kerf:0);if(w>=Math.min(keep,3.5)&&sh.SL>=keep)out.push({L:r4(sh.SL),W:r4(w)});return out}
// the whole plan, per material
function coPlan(){const items=coItems(),by=new Map();items.forEach(it=>{if(!by.has(it.mat))by.set(it.mat,[]);by.get(it.mat).push(it)});
 const out=[];for(const [mat,its] of by){const m=coMat(mat);let st=show.co.stock.filter(s=>s.mat===mat);const def=!st.some(s=>!s.off);if(def)st=st.concat(coDefaults(m));
  if(m.kind==='lin'){const p=pack1D(its,st,show.co.kerf);out.push({m,kind:'lin',def,stock:st,plan:p,items:its})}
  else{const p=pack2D(its,st,show.co.kerf,!!show.co.grain[mat],m.kind);out.push({m,kind:m.kind,def,stock:st,plan:p,items:its})}}
 return out}
function coStats(g){const k=show.co.kerf;
 if(g.kind==='lin'){const B=g.plan.bins,len=B.reduce((t,b)=>t+b.L,0),used=g.items.reduce((t,i)=>t+i.L,0)-g.plan.over.reduce((t,i)=>t+i.L,0);
  const buy=new Map();B.filter(b=>b.buy).forEach(b=>buy.set(b.L,(buy.get(b.L)||0)+1));
  const cost=[...buy].reduce((t,[L,n])=>{const s=g.stock.find(x=>!x.off&&x.L===L&&x.price!=='');return s==null?t:t+n*s.price},0),priced=[...buy].every(([L])=>g.stock.some(x=>!x.off&&x.L===L&&x.price!==''));
  return {buy:[...buy].sort((a,b)=>a[0]-b[0]).map(([L,n])=>`${n} × ${ftLabel(L)}`),onHand:B.filter(b=>!b.buy).length,yield:len?used/len:0,waste:len-used,cost:priced&&buy.size?cost:null,count:B.length}}
 const S=g.plan.sheets,area=S.reduce((t,s)=>t+s.SL*(g.kind==='roll'?s.usedW:s.SW),0),used=S.reduce((t,s)=>t+s.placed.reduce((a,p)=>a+p.l*p.h,0),0);
 const buy=new Map();S.filter(s=>s.buy).forEach(s=>{const key=g.kind==='roll'?'roll':fmtIn(s.src.W)+' × '+fmtIn(s.src.L);buy.set(key,(buy.get(key)||0)+(g.kind==='roll'?s.usedW:1))});
 const priced=S.filter(s=>s.buy).every(s=>s.src.price!=='');const cost=priced?S.filter(s=>s.buy).reduce((t,s)=>t+(+s.src.price)*(g.kind==='roll'?s.usedW/s.SW:1),0):null;
 return {buy:[...buy].map(([k,n])=>g.kind==='roll'?`${fmtFt(n)} off the roll (${fmtIn(S[0].SL)} wide)`:`${n} sheet${n===1?'':'s'}, ${k}`),onHand:S.filter(s=>!s.buy).length,yield:area?used/area:0,waste:(area-used)/144,cost:S.some(s=>s.buy)?cost:null,count:S.length}}
const pct=v=>Math.round(v*100)+'%';
// ---- drawing ----
function diag1D(b,bi,g){const W=760,sc=W/b.L,h=44,done=show.co.done;
 let s=`<svg viewBox="-2 -2 ${W+4} ${h+30}" class="codiag" role="img" aria-label="Board ${bi+1}, ${fmtIn(b.L)}"><rect x="0" y="0" width="${W}" height="${h}" fill="#f2e6cf" stroke="#6b5537"/>`;
 b.cuts.forEach(c=>{const x=c.x*sc,w=c.it.L*sc,d=done[c.it.key];s+=`<g class="copart${d?' done':''}" data-cod="${esc(c.it.key)}" tabindex="0" role="button" aria-pressed="${!!d}" aria-label="${esc(c.it.label+' '+fmtIn(c.it.L))}${d?', cut':''}"><rect x="${x}" y="0" width="${w}" height="${h}" fill="${d?'#bfe3c8':'#e8c98f'}" stroke="#6b5537"/>${w>34?`<text x="${x+w/2}" y="${h/2-3}" text-anchor="middle" font-weight="700">${d?'✓ ':''}${esc(c.it.label)}</text><text x="${x+w/2}" y="${h/2+12}" text-anchor="middle" font-size="11">${fmtIn(c.it.L)}</text>`:''}</g>`});
 const end=b.used*sc;if(b.L-b.used>0.2)s+=`<rect x="${end}" y="0" width="${W-end}" height="${h}" fill="url(#hatch)" stroke="none"/><text x="${W}" y="${h+18}" text-anchor="end" font-size="11" fill="#555">${fmtIn(b.L-b.used)} left</text>`;
 return s+'</svg>'}
function diag2D(sh,si,g){const W=760,sc=W/sh.SL,H=Math.max(60,(g.kind==='roll'?Math.max(sh.usedW,12):sh.SW)*sc),done=show.co.done;
 let s=`<svg viewBox="-2 -2 ${W+4} ${H+4}" class="codiag" role="img" aria-label="${g.kind==='roll'?'Roll layout':'Sheet '+(si+1)}"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#hatch)" stroke="#6b5537"/>`;
 sh.placed.forEach(p=>{const d=done[p.it.key],x=p.x*sc,y=p.y*sc,w=p.l*sc,h=p.h*sc,rot=p.l!==p.it.L;
  s+=`<g class="copart${d?' done':''}" data-cod="${esc(p.it.key)}" tabindex="0" role="button" aria-pressed="${!!d}" aria-label="${esc(p.it.label+' '+fmtIn(p.it.W)+' by '+fmtIn(p.it.L))}${d?', cut':''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${d?'#bfe3c8':'#efe0b8'}" stroke="#6b5537"/>${w>30&&h>18?`<text x="${x+w/2}" y="${y+h/2+(h>34?-2:4)}" text-anchor="middle" font-weight="700">${d?'✓ ':''}${esc(p.it.label)}</text>${h>34?`<text x="${x+w/2}" y="${y+h/2+12}" text-anchor="middle" font-size="11">${fmtIn(p.l)} × ${fmtIn(p.h)}${rot?' ↻':''}</text>`:''}`:''}</g>`});
 return s+'</svg>'}
function steps2D(sh,g){let n=0;return sh.strips.map((st,i)=>{const cols=st.cols.map(c=>{const main=c.parts[0],more=c.parts.slice(1);return `${fmtIn(c.l)} → <b>${esc(main.it.label)}</b>${more.length?` (then rip it into ${c.parts.map(p=>`<b>${esc(p.it.label)}</b> ${fmtIn(p.h)}`).join(' + ')})`:''}`}).join('; ');
 return `<li>${g.kind==='roll'?'Cut across the roll':'Rip a strip'} <b>${fmtIn(st.h)}</b> ${g.kind==='roll'?'long':'wide'}, then crosscut: ${cols}</li>`}).join('')}
const HATCH='<svg width="0" height="0" style="position:absolute"><defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#f4f4f4"/><line x1="0" y1="0" x2="0" y2="8" stroke="#c9c9c9" stroke-width="3"/></pattern></defs></svg>';
// ---- the page ----
function renderOpt(){const co=show.co,P=coPlan(),M=coMats(),cutN=Object.keys(co.cut).length;
 const matOpt=v=>M.map(m=>`<option value="${esc(m.key)}"${m.key===v?' selected':''}>${esc(m.name)}</option>`).join('');
 const stockRows=co.stock.map(s=>{const m=coMat(s.mat);return `<tr data-cs="${s.id}"><td>${s.mat.startsWith('c:')?`<input data-csf="cname" id="cs-${s.id}-cname" value="${esc(s.mat.slice(2))}" maxlength="40" aria-label="Material name">`:`<select data-csf="mat" id="cs-${s.id}-mat" aria-label="Material">${matOpt(s.mat)}</select>`}</td><td>${m.key.startsWith('c:')?`<select data-csf="kind" id="cs-${s.id}-kind" aria-label="Kind">${CO_KINDS.map(([k,l])=>`<option value="${k}"${s.kind===k?' selected':''}>${l}</option>`).join('')}</select>`:esc(CO_KINDS.find(k=>k[0]===m.kind)[1])}</td>
  <td><input data-csf="L" id="cs-${s.id}-L" value="${esc(fmtIn(s.L))}" aria-label="Length"></td><td>${m.kind==='lin'?'':`<input data-csf="W" id="cs-${s.id}-W" value="${s.W?esc(fmtIn(s.W)):''}" aria-label="Width">`}</td>
  <td><input data-csf="qty" id="cs-${s.id}-qty" value="${s.qty}" placeholder="any" inputmode="numeric" aria-label="How many on hand"></td><td class="dol">$<input data-csf="price" id="cs-${s.id}-price" value="${s.price}" inputmode="decimal" aria-label="Price each"></td>
  <td><label class="cochk"><input type="checkbox" data-csf="off" id="cs-${s.id}-off"${s.off?' checked':''}>Offcut</label></td><td class="rowact"><button data-csdel="${s.id}" aria-label="Remove">×</button></td></tr>`}).join('');
 const partRows=co.parts.map(p=>{const m=coMat(p.mat);return `<tr data-cp="${p.id}"><td><input data-cpf="label" id="cp-${p.id}-label" value="${esc(p.label)}" placeholder="auto" maxlength="40" aria-label="Label"></td><td><select data-cpf="mat" id="cp-${p.id}-mat" aria-label="Material">${matOpt(p.mat)}</select></td><td><input data-cpf="L" id="cp-${p.id}-L" value="${p.L?esc(fmtIn(p.L)):''}" aria-label="Length"></td><td>${m.kind==='lin'?'':`<input data-cpf="W" id="cp-${p.id}-W" value="${p.W?esc(fmtIn(p.W)):''}" aria-label="Width">`}</td><td><input data-cpf="qty" id="cp-${p.id}-qty" value="${p.qty}" inputmode="numeric" aria-label="Quantity"></td><td class="rowact"><button data-cpdel="${p.id}" aria-label="Remove">×</button></td></tr>`}).join('');
 const results=P.map((g,gi)=>{const st=coStats(g),items=g.kind==='lin'?g.plan.bins:g.plan.sheets,doneN=g.items.filter(i=>co.done[i.key]).length;
  return `<div class="cores"><div class="corh"><h3 style="margin:0">${esc(g.m.name)}</h3>${g.kind!=='lin'?`<label class="cochk"><input type="checkbox" data-cograin="${esc(g.m.key)}"${co.grain[g.m.key]?' checked':''}>Keep the grain direction (no turning parts)</label>`:''}</div>
  <div class="costats"><div><b>${st.buy.length?st.buy.map(esc).join('<br>'):'Nothing'}</b><span>to buy</span></div>${st.onHand?`<div><b>${st.onHand}</b><span>from stock on hand</span></div>`:''}<div><b>${pct(st.yield)}</b><span>used</span></div><div><b>${g.kind==='lin'?fmtFt(st.waste):Math.round(st.waste*10)/10+' sq ft'}</b><span>waste</span></div>${st.cost!=null?`<div><b>${money(st.cost)}</b><span>cost</span></div>`:''}<div><b>${doneN} / ${g.items.length}</b><span>cut</span></div></div>
  ${g.def?`<p class="note">Using standard ${g.kind==='sheet'?'4 × 8 sheets':g.kind==='roll'?'rolls':'8, 10, 12 and 16 ft boards'}. Add stock above to use your own sizes, prices and offcuts.</p>`:''}
  ${g.kind==='roll'&&!g.stock.some(s=>!s.off)?'<p class="err">Add a roll to the stock list (its width and length) to lay out these parts.</p>':''}
  ${g.plan.over.length?`<p class="err">${g.plan.over.length} part${g.plan.over.length===1?' is':'s are'} bigger than any stock: ${g.plan.over.map(i=>esc(i.label+' '+(i.W?fmtIn(i.W)+' × ':'')+fmtIn(i.L))).join(', ')}. ${co.grain[g.m.key]?' Grain direction is kept, so parts can’t be turned.':''} Add a bigger size, or split the part.</p>`:''}
  ${items.map((b,bi)=>{const keys=(g.kind==='lin'?b.cuts.map(c=>c.it.key):b.placed.map(p=>p.it.key)),all=keys.every(k=>co.done[k]),src=b.buy?'Buy':b.src.off?'Offcut on hand':'On hand';
   return `<div class="coboard"><div class="cobh"><b>${g.kind==='lin'?'Board':g.kind==='roll'?'Roll':'Sheet'} ${bi+1}</b><span class="note">${g.kind==='lin'?ftLabel(b.L):g.kind==='roll'?fmtIn(b.SL)+' wide · use '+fmtFt(b.usedW):fmtIn(b.SW)+' × '+fmtIn(b.SL)} · ${src}</span>${all?`<button class="btn sm pri" data-cofin="${gi}|${bi}">Finished: put offcuts in stock</button>`:`<button class="btn sm" data-coall="${gi}|${bi}">Mark all cut</button>`}</div>
   ${g.kind==='lin'?diag1D(b,bi,g):diag2D(b,bi,g)}
   ${g.kind!=='lin'?`<details class="costeps"><summary>Cutting order</summary><ol>${steps2D(b,g)}</ol></details>`:''}</div>`}).join('')}</div>`}).join('');
 view.innerHTML=HATCH+H2('Cut optimizer','Plans every cut on the fewest boards and sheets, with the cutting order. Parts come from the build above and any extra parts you add. Tap a part on a diagram when it’s cut. When a board or sheet is finished, its usable offcuts go into your stock for the next plan.')+
 `<div class="tool"><label class="cochk"><input type="checkbox" id="coBuild"${co.build?' checked':''}>Include the pieces in the 3D build</label>
  <label style="display:flex;gap:6px;align-items:center;margin:0">Saw kerf<select id="coKerf">${[[0,'none'],[0.0625,'1/16″'],[0.09375,'3/32″ (thin kerf)'],[0.125,'1/8″ (standard)'],[0.1875,'3/16″'],[0.25,'1/4″']].map(([v,l])=>`<option value="${v}"${co.kerf===v?' selected':''}>${l}</option>`).join('')}</select></label>
  <label style="display:flex;gap:6px;align-items:center;margin:0">Keep offcuts at least<select id="coKeep">${[6,12,18,24].map(v=>`<option value="${v}"${co.keep===v?' selected':''}>${v}″</option>`).join('')}</select></label>
  <button class="btn" data-x="cutsheets">Print cut sheets</button><button class="btn" id="coCsv">Download plan (.csv)</button></div>
 ${cutN?`<p class="note">${cutN} part${cutN===1?' is':'s are'} already cut and left out of the plan. <button class="btn sm" id="coReset">Plan them again</button></p>`:''}
 <details class="panel" data-coopen="stock" ${coOpen.stock??co.stock.length?'open':''}><summary><b>Stock</b> <span class="note">what you have and what you can buy · leave “On hand” blank to buy as many as needed</span></summary>
 ${co.stock.length?`<div class="sheetbox"><table class="sheet costock"><thead><tr><th>Material</th><th>Kind</th><th>Length</th><th>Width</th><th>On hand</th><th>Price each</th><th></th><th></th></tr></thead><tbody>${stockRows}</tbody></table></div>`:'<p class="note">No stock yet, so plans use standard 8–16 ft boards and 4 × 8 sheets.</p>'}
 <p class="tool" style="margin:8px 0 0"><button class="btn sm" data-csadd="lin">Add a board length</button><button class="btn sm" data-csadd="sheet">Add a sheet size</button><button class="btn sm" data-csadd="off">Add an offcut on hand</button><button class="btn sm" data-csadd="roll">Add a roll (muslin, fabric)</button><button class="btn sm" data-csadd="other">Add another material</button></p></details>
 <details class="panel" data-coopen="parts" ${coOpen.parts??co.parts.length?'open':''}><summary><b>Extra parts</b> <span class="note">anything not in the 3D build, like flat frames or muslin covers</span></summary>
 ${co.parts.length?`<div class="sheetbox"><table class="sheet coparts"><thead><tr><th>Label</th><th>Material</th><th>Length</th><th>Width</th><th>Qty</th><th></th></tr></thead><tbody>${partRows}</tbody></table></div>`:''}
 <p class="tool" style="margin:8px 0 0"><button class="btn sm" id="cpAdd">Add a part</button></p>
 <label style="display:block;margin-top:8px">Paste parts from a spreadsheet: one per line, as <i>label, material, length, width, quantity</i>.<textarea id="cpPaste" rows="3" style="width:100%" placeholder="Toggle, 1x3, 45, , 6&#10;Flat skin, 1/4&quot; lauan, 96, 48, 2"></textarea></label><p style="margin:4px 0 0"><button class="btn sm" id="cpPasteGo">Add pasted parts</button></p></details>
 ${P.length?results:'<p class="empty">Nothing to cut yet. Build something above, or add extra parts.</p>'}`}
// ---- printing and spreadsheet ----
function coPrint(){const P=coPlan();return P.map((g,gi)=>{const st=coStats(g),items=g.kind==='lin'?g.plan.bins:g.plan.sheets;
 return (gi?'':`<style>.codiag{width:100%;height:auto;max-height:5.5in;font:10px Helvetica,Arial,sans-serif}.cobp{break-inside:avoid;margin-bottom:10px}.cobp h2{font-size:11pt;margin:10px 0 2px}.m ol,ol.m{padding-left:18px}</style>${HATCH}`)+`<div class="${gi?'pb':''}">${headP('Cut sheets: '+esc(g.m.name))}<p class="m">Buy: ${esc(st.buy.join(', ')||'nothing')} · ${pct(st.yield)} used${st.cost!=null?' · '+money(st.cost):''} · kerf ${fmtIn(show.co.kerf)}</p>`+
  items.map((b,bi)=>`<div class="cobp"><h2>${g.kind==='lin'?'Board':g.kind==='roll'?'Roll':'Sheet'} ${bi+1} · ${g.kind==='lin'?ftLabel(b.L):g.kind==='roll'?fmtIn(b.SL)+' wide, use '+fmtFt(b.usedW):fmtIn(b.SW)+' × '+fmtIn(b.SL)}${b.buy?'':' (on hand)'}</h2>${g.kind==='lin'?diag1D(b,bi,g):diag2D(b,bi,g)}
   ${g.kind==='lin'?`<p class="m">${b.cuts.map(c=>`☐ ${esc(c.it.label)} ${fmtIn(c.it.L)}`).join(' &nbsp; ')}</p>`:`<ol class="m">${steps2D(b,g)}</ol>`}</div>`).join('')+'</div>'}).join('')||'<p>Nothing to cut.</p>'}
function coCSV(){const q=csvQ,rows=[['Material','Stock','Stock size','Part','Part size','From']];coPlan().forEach(g=>{(g.kind==='lin'?g.plan.bins:g.plan.sheets).forEach((b,bi)=>{const nm=(g.kind==='lin'?'Board ':'Sheet ')+(bi+1),sz=g.kind==='lin'?ftLabel(b.L):fmtIn(b.SW)+' x '+fmtIn(b.SL);(g.kind==='lin'?b.cuts.map(c=>c.it):b.placed.map(p=>p.it)).forEach(it=>rows.push([g.m.name,nm,sz,it.label,(it.W?fmtIn(it.W)+' x ':'')+fmtIn(it.L),it.src]))})});return rows.map(r=>r.map(q).join(',')).join('\r\n')}
const money=v=>'$'+(+v).toFixed(2);
// ---- events ----
const coOpen={};document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.coopen)coOpen[d.dataset.coopen]=d.open},true);
function coRender(){keepFocus(renderOpt)}
function coCommit(fn){commit(fn,true);if(tab==='opt')coRender()}
function coFinish(gi,bi){const g=coPlan()[gi];if(!g)return;const b=(g.kind==='lin'?g.plan.bins:g.plan.sheets)[bi];if(!b)return;
 const keys=g.kind==='lin'?b.cuts.map(c=>c.it.key):b.placed.map(p=>p.it.key),keep=show.co.keep,offs=[];
 if(g.kind==='lin'){const left=b.L-b.used-show.co.kerf;if(left>=keep)offs.push({L:r4(left),W:0})}else if(g.kind==='sheet')offs.push(...offcutsOf(b,keep));
 coCommit(()=>{const co=show.co;keys.forEach(k=>{co.cut[k]=1;delete co.done[k]});
  // the board or sheet used up comes off the stock on hand
  if(!b.buy&&b.src&&b.src.id){const s=co.stock.find(x=>x.id===b.src.id);if(s){if(s.off&&(+s.qty||1)<=1)co.stock=co.stock.filter(x=>x!==s);else if(s.qty!=='')s.qty=Math.max(0,(+s.qty||1)-1)}}
  // a roll gets shorter
  if(g.kind==='roll'&&b.src&&b.src.id){const s=co.stock.find(x=>x.id===b.src.id);if(s)s.L=r4(Math.max(0,s.L-b.usedW-co.kerf))}
  offs.forEach(o=>co.stock.push({id:rid(),mat:g.m.key,kind:g.kind,L:o.W&&o.W>o.L?o.W:o.L,W:o.W&&o.W>o.L?o.L:o.W,qty:1,price:'',off:1}))});
 status(offs.length?`Marked cut. ${offs.length} offcut${offs.length===1?'':'s'} added to stock: ${offs.map(o=>(o.W?fmtIn(Math.min(o.L,o.W))+' × ':'')+fmtIn(Math.max(o.L,o.W))).join(', ')}`:'Marked cut. No offcut was big enough to keep.')}
function coPaste(text){const M=coMats(),find=s=>{s=String(s||'').trim().toLowerCase().replace(/[″"]/g,'"');if(!s)return null;return M.find(m=>m.key.toLowerCase()===s||m.name.toLowerCase().replace(/[″"]/g,'"')===s)||M.find(m=>m.name.toLowerCase().replace(/[″"]/g,'"').includes(s)||s.includes(m.name.toLowerCase().replace(/[″"]/g,'"')))};
 const out=[],bad=[];String(text||'').split(/\r?\n/).forEach(line=>{if(!line.trim())return;const c=line.split(line.includes('\t')?'\t':',').map(x=>x.trim());if(/^label$/i.test(c[0]))return;
  const m=find(c[1]),L=parseLen(c[2]),W=c[3]?parseLen(c[3]):0;if(!m||!(L>0)){bad.push(line.trim().slice(0,40));return}
  out.push({id:rid(),mat:m.key,label:S1(c[0],40),L:r4(L),W:m.kind==='lin'?0:(W>0?r4(W):0),qty:Math.max(1,Math.min(500,Math.floor(+c[4])||1))})});return {out,bad}}
document.addEventListener('click',e=>{if(tab!=='opt')return;const g=e.target.closest('[data-cod]');
 if(g){if(readOnly())return;const k=g.dataset.cod;coCommit(()=>{if(show.co.done[k])delete show.co.done[k];else show.co.done[k]=1});return}
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.csadd){const v=t.dataset.csadd; coCommit(()=>show.co.stock.push(v==='other'?{id:rid(),mat:'c:New material',kind:'sheet',L:96,W:48,qty:'',price:'',off:0}:v==='roll'?{id:rid(),mat:'c:Muslin',kind:'roll',L:1800,W:120,qty:1,price:'',off:0}:v==='sheet'?{id:rid(),mat:'ply34',kind:'sheet',L:96,W:48,qty:'',price:'',off:0}:v==='off'?{id:rid(),mat:'2x4',kind:'lin',L:36,W:0,qty:1,price:'',off:1}:{id:rid(),mat:'2x4',kind:'lin',L:96,W:0,qty:'',price:'',off:0}));return}
 if(t.dataset.csdel){coCommit(()=>{show.co.stock=show.co.stock.filter(s=>s.id!==t.dataset.csdel)});return}
 if(t.dataset.cpdel){coCommit(()=>{show.co.parts=show.co.parts.filter(s=>s.id!==t.dataset.cpdel)});return}
 if(t.id==='cpAdd'){coCommit(()=>show.co.parts.push({id:rid(),mat:'2x4',label:'',L:48,W:0,qty:1}));return}
 if(t.id==='cpPasteGo'){const r=coPaste($('#cpPaste').value);if(!r.out.length){status(r.bad.length?'Couldn’t read those lines. Use: label, material, length, width, quantity':'Paste some parts first');return}coCommit(()=>show.co.parts.push(...r.out));status(`Added ${r.out.length} part${r.out.length===1?'':'s'}${r.bad.length?`. Skipped ${r.bad.length} line${r.bad.length===1?'':'s'} I couldn’t read: ${r.bad.join('; ')}`:''}`);return}
 if(t.dataset.coall){const [gi,bi]=t.dataset.coall.split('|').map(Number),g=coPlan()[gi],b=g&&(g.kind==='lin'?g.plan.bins:g.plan.sheets)[bi];if(!b)return;coCommit(()=>(g.kind==='lin'?b.cuts.map(c=>c.it.key):b.placed.map(p=>p.it.key)).forEach(k=>show.co.done[k]=1));return}
 if(t.dataset.cofin){const [gi,bi]=t.dataset.cofin.split('|').map(Number);coFinish(gi,bi);return}
 if(t.id==='coReset'){coCommit(()=>{show.co.cut={}});return}
 if(t.id==='coCsv'){dlSave(fname(' cut plan.csv'),coCSV());return}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-cod]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('change',e=>{if(tab!=='opt')return;const t=e.target;
 if(t.id==='coBuild'){coCommit(()=>{show.co.build=t.checked?1:0});return}
 if(t.id==='coKerf'){coCommit(()=>{show.co.kerf=+t.value});return}
 if(t.id==='coKeep'){coCommit(()=>{show.co.keep=+t.value});return}
 if(t.dataset.cograin){const k=t.dataset.cograin;coCommit(()=>{if(t.checked)show.co.grain[k]=1;else delete show.co.grain[k]});return}
 const fix=(row,f,v,obj)=>{if(f==='mat'){const m=coMat(v);obj.mat=v;if(obj.kind!==undefined)obj.kind=m.kind;if(m.kind==='lin')obj.W=0;else if(!obj.W)obj.W=m.kind==='roll'?120:48;return}
  if(f==='cname'){const nm=S1(v,40).trim();if(!nm)return;const old=obj.mat,nw='c:'+nm;show.co.stock.forEach(x=>{if(x.mat===old)x.mat=nw});show.co.parts.forEach(x=>{if(x.mat===old)x.mat=nw});if(show.co.grain[old]){show.co.grain[nw]=1;delete show.co.grain[old]}return}
  if(f==='kind'){obj.kind=v;if(v==='lin')obj.W=0;else if(!obj.W)obj.W=48;return}
  if(f==='off'){obj.off=t.checked?1:0;if(obj.off&&obj.qty==='')obj.qty=1;return}
  if(f==='label'){obj.label=S1(v,40);return}
  if(f==='qty'){obj.qty=v.trim()===''&&obj.kind!==undefined?'':Math.max(obj.kind!==undefined?0:1,Math.min(obj.kind!==undefined?999:500,Math.floor(+v)||0));return}
  if(f==='price'){const n=+String(v).replace(/[$,]/g,'');obj.price=v.trim()===''||!isFinite(n)?'':Math.round(Math.max(0,n)*100)/100;return}
  const n=parseLen(v);if(isFinite(n)&&n>0)obj[f]=r4(n);else status('Type a length like 96, 8′ or 47 1/2')};
 const sr=t.closest('[data-cs]');if(sr&&t.dataset.csf){const id=sr.dataset.cs;coCommit(()=>{const s=show.co.stock.find(x=>x.id===id);if(s)fix(sr,t.dataset.csf,t.value,s)});return}
 const pr=t.closest('[data-cp]');if(pr&&t.dataset.cpf){const id=pr.dataset.cp;coCommit(()=>{const p=show.co.parts.find(x=>x.id===id);if(p)fix(pr,t.dataset.cpf,t.value,p)});return}});
function coState(){return show.co}
