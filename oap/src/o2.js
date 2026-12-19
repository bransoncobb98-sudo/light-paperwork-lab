// ---------- stage hooks: undo, saving and read-only views ----------
function benchCan(){if(viewLink){status('This is a view-only link, so changes can’t be saved. Choose Make my own copy to edit.');return false}
 if(typeof turnBlocked==='function'&&turnBlocked()){const L=show._share.lock;status(L?`It’s ${L.name}’s turn to edit. You can watch their changes as they make them.`:'Choose Take a turn at the top to edit this show.');return false}
 if(rev){status('This is a turned-in copy, so it can’t be changed. Use Back to return to your own work.');return false}return true}
function benchBefore(){hist.push(JSON.stringify(show));if(hist.length>80)hist.shift()}
let benchT=null;
function benchAfter(){dirty=true;if(show.sample)show.sample=false;save();header();clearTimeout(benchT);benchT=setTimeout(()=>{if(['set','check'].includes(tab))keepFocus(renderTab);if(STAGE.ok)STAGE.sync()},120)}
function benchSelected(id){sel=id;if(rev&&id){rev.noteRow=id;if(tab==='class')renderTab()}}
function copyText(btn,text){const l=btn.textContent;const done=ok=>{btn.textContent=ok?'Copied':'Copy failed';setTimeout(()=>{btn.textContent=l},1500)};try{navigator.clipboard.writeText(text).then(()=>done(true),()=>done(false))}catch(e){done(false)}}
// m:ss or plain seconds
function parseSec(v){v=String(v||'').trim();if(!v)return 0;const m=v.match(/^(\d+):(\d{1,2})$/);if(m)return +m[1]*60+ +m[2];const n=parseFloat(v);return isFinite(n)?Math.round(n):NaN}
// ---------- header ----------
function lastRun(k){const r=show.runs.filter(x=>x.kind===k);return r.length?r[r.length-1]:null}
function figs(){const is=check(),used=show.rows.filter(p=>UNIT[p.k].qty).length,tall=show.rows.filter(p=>!UNIT[p.k].actor).reduce((m,p)=>Math.max(m,boxOf(p).max[1]),0),sh=shiftTotals('set').longest,lr=lastRun('show');
 $('#figs').innerHTML=`<div class="fg"><b>${used} / ${SET_TOTAL}</b><span>unit set pieces</span></div><div class="fg"><b class="${tall>LIMITS.stack?'err':''}">${tall?fmtFt(tall):'—'}</b><span>tallest stack</span></div><div class="fg"><b class="${sh>LIMITS.setup?'err':''}">${sh?mmss(sh):'—'}</b><span>set up plan (7:00)</span></div><div class="fg"><b class="${lr&&(lr.sec>LIMITS.max||lr.sec<LIMITS.min)?'err':''}">${lr?mmss(lr.sec):'—'}</b><span>last run (18–40)</span></div><div class="fg"><b class="${cueCount()>LIMITS.cues?'err':''}">${cueCount()} / 50</b><span>light cues</span></div><div class="fg"><b class="${is.some(i=>i.lvl==='error')?'err':''}">${is.length}</b><span>to check</span></div>`;return is}
let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}
function header(){revUI();collabUI();viewUI();tutPill();
 $('#showName').textContent=show.name||'Untitled play';$('#meta').textContent=[show.playwright&&'by '+show.playwright,show.school,show.conference&&show.conference+' One-Act Play',show.director&&'Director: '+show.director].filter(Boolean).join('  ·  ');
 $('#samp').hidden=!show.sample;$('#undo').disabled=!hist.length;const is=figs();
 $('#tabs').innerHTML='<div class="tablist" role="tablist" aria-label="Pages">'+TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${l}${k==='check'&&is.length?`<span class="badge">${is.length}</span>`:''}</button>`).join('')+'</div>'+`<button class="navmode" id="navMode">${navSide?'Show pages across the top':'Show pages down the side'}</button>`;
 document.body.classList.toggle('navside',navSide)}
function readOnly(){return !!(viewLink||rev||(typeof turnBlocked==='function'&&turnBlocked()))}
function drawPlot(){if(!STAGE.ok)return;STAGE.setRO(readOnly());STAGE.sync()}
// ---------- pages ----------
const H2=(t,l)=>`<h2 class="v">${t}</h2><p class="lead">${l}</p>`;
function tbl(heads,rows){return `<div class="scroll"><table><thead><tr>${heads.map(h=>`<th class="${h[1]||''}">${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`}
const td=(v,c)=>`<td class="${c||''}">${esc(v)}</td>`;
const view=$('#view');
const RO=()=>readOnly()?' disabled':'';
// an editable cell: data-ed="collection|id|field"
const edIn=(c,x,f,v,o)=>`<input data-ed="${c}|${x.id}|${f}" id="ed-${c}-${x.id}-${f}" value="${esc(v)}"${o&&o.ph?` placeholder="${esc(o.ph)}"`:''}${o&&o.w?` style="width:${o.w}"`:''} aria-label="${esc(o&&o.label||f)}"${RO()}>`;
const edSel=(c,x,f,v,opts,label)=>`<select data-ed="${c}|${x.id}|${f}" id="ed-${c}-${x.id}-${f}" aria-label="${esc(label||f)}"${RO()}>${opts.map(o=>{const [k,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(l)}</option>`}).join('')}</select>`;
const edChk=(c,x,f,v,label)=>`<input type="checkbox" class="cb" data-ed="${c}|${x.id}|${f}" id="ed-${c}-${x.id}-${f}"${v?' checked':''} aria-label="${esc(label||f)}"${RO()}>`;
const delB=(c,x)=>readOnly()?'':`<button class="x" data-del="${c}|${x.id}" aria-label="Remove">×</button>`;
const addB=(c,l)=>readOnly()?'':`<button class="btn sm" data-add="${c}">${l}</button>`;
function renderPlay(){const F=(k,l,ph)=>`<label>${l}<input data-s="${k}" id="s-${k}" value="${esc(show[k])}"${ph?` placeholder="${esc(ph)}"`:''}${RO()}></label>`;
 const today=new Date().toISOString().slice(0,10),first=LEVELS.map(([k])=>show.dates[k]).filter(Boolean).sort()[0];let entry='';
 if(first){const d=new Date(first+'T12:00:00');d.setDate(d.getDate()-10);entry=d.toISOString().slice(0,10)}
 const lv=LEVELS.filter(([k])=>show.dates[k]),lvUse=lv.length?lv:LEVELS.slice(0,1);
 const dl=DEADLINES.map(([k,l])=>({k:'dl:'+k,l,d:show.dl[k],edit:k})).concat(entry?[{k:'entry',l:'Contestant entry (cast, crew, alternates, up to 4 directors)',d:entry}]:[]).concat(lv.map(([k,l])=>({k:'lvl:'+k,l:l+' contest',d:show.dates[k],contest:1}))).sort((a,b)=>a.d<b.d?-1:1);
 view.innerHTML=H2('Play &amp; paperwork','The play, your contest dates, UIL’s deadlines and the paperwork every level needs. Dates are the 2026–27 ones; check UIL’s calendar each year.')+
 `<div class="panel"><div class="fgrid">${F('name','Play title')}${F('playwright','Playwright')}${F('publisher','Publisher')}${F('school','School')}${F('conference','Conference','e.g. 5A')}${F('director','Director(s)')}${F('venue','Rehearsal space')}</div></div>
 <h3>Contest dates</h3><div class="panel"><div class="fgrid">${LEVELS.map(([k,l])=>`<label>${l}<input type="date" data-date="${k}" id="dt-${k}" value="${esc(show.dates[k])}"${RO()}></label>`).join('')}</div></div>
 <h3>Coming up</h3>${tbl([['Date'],['What'],['Done','n']],dl.map(x=>{const past=x.d<today,done=x.contest?past:!!show.paper[x.k];return `<tr class="${done?'done':past?'late':''}"><td style="white-space:nowrap">${x.edit?`<input type="date" data-dl="${x.edit}" id="dl-${x.edit}" value="${esc(x.d)}" aria-label="Date"${RO()}>`:esc(nameOfDate(x.d))}</td><td>${esc(x.l)}${!done&&past&&!x.contest?' <span class="err">· past due</span>':''}</td><td class="n">${x.contest?'':`<input type="checkbox" class="cb" data-paper="${x.k}" id="pp-${x.k.replace(':','-')}"${show.paper[x.k]?' checked':''} aria-label="Done"${RO()}>`}</td></tr>`}))}
 ${first?'':'<p class="note">Add your contest dates to see when the contestant entry is due (10 days before your first contest).</p>'}
 <h3>Paperwork</h3><p class="note">Things marked for each level have to be done again for every contest you advance to.</p>
 ${tbl([['Item'],...lvUse.map(([k,l])=>[esc(l.replace(' or district','')),'n'])],PAPER.map(([k,l,each])=>`<tr><td>${esc(l)}</td>${lvUse.map(([lk],i)=>`<td class="n">${each||i===0?`<input type="checkbox" class="cb" data-paper="${each?k+':'+lk:k}" id="pp-${k}-${lk}"${show.paper[each?k+':'+lk:k]?' checked':''} aria-label="${esc(l)}"${RO()}>`:''}</td>`).join('')}</tr>`))}
 <p class="tool"><button class="btn" data-x="paper">Print the contest checklist</button></p>
 <label style="display:block;margin-top:10px">Notes<textarea data-s="notes" id="s-notes" rows="4" style="width:100%"${RO()}>${esc(show.notes)}</textarea></label>`}
// a ground plan drawn from the pieces themselves (works without 3D)
function planSVG(o){o=o||{};const st=show.stage,m=36,x0=-st.w/2-m,z0=-st.d-m,W=st.w+2*m,H=st.d+st.apron+2*m+24,R=show.rows,errs=new Set(check().filter(i=>i.lvl==='error').flatMap(i=>i.ids));
 let g='';for(let x=-st.w/2;x<=st.w/2+0.1;x+=24)g+=`<line x1="${x}" y1="${-st.d}" x2="${x}" y2="${st.apron}" stroke="#e5e2da" stroke-width="1"/>`;for(let z=-st.d;z<=st.apron+0.1;z+=24)g+=`<line x1="${-st.w/2}" y1="${z}" x2="${st.w/2}" y2="${z}" stroke="#e5e2da" stroke-width="1"/>`;
 const sorted=R.map((p,i)=>({p,b:boxOf(p),i})).sort((a,b)=>a.b.max[1]-b.b.max[1]);
 const shapes=sorted.map(({p,b})=>{const u=UNIT[p.k],bad=errs.has(p.id),sk=bad?'#c8005a':'#3a3f48',fill=u.actor?'#dfe5f8':u.prop?'#ecdcc8':b.min[1]>0?'#c9ccd1':'#dfe1e4';
  if(u.actor)return `<g class="pl" data-find="${p.id}"><circle cx="${(b.min[0]+b.max[0])/2}" cy="${(b.min[2]+b.max[2])/2}" r="10" fill="${fill}" stroke="${sk}" stroke-width="2"/><text x="${(b.min[0]+b.max[0])/2}" y="${(b.min[2]+b.max[2])/2+22}" text-anchor="middle" font-size="12">${esc(p.label||'Actor')}</text></g>`;
  const rects=partsOf(p).map(a=>`<rect x="${a.min[0]}" y="${a.min[2]}" width="${a.max[0]-a.min[0]}" height="${a.max[2]-a.min[2]}" fill="${fill}" stroke="${sk}" stroke-width="${bad?3:1.5}"/>`).join('');
  let arrow='';if(u.shape==='ramp'||u.shape==='steps'){const c=[(b.min[0]+b.max[0])/2,(b.min[2]+b.max[2])/2];const [X,,Z]=localDims(p);let v=u.shape==='ramp'?[1,0]:[0,-1];for(let i=0;i<(p.r&3);i++)v=[v[1],-v[0]];const L=Math.min(X,Z)*0.3;arrow=`<line x1="${c[0]-v[0]*L}" y1="${c[1]-v[1]*L}" x2="${c[0]+v[0]*L}" y2="${c[1]+v[1]*L}" stroke="#3a3f48" stroke-width="2" marker-end="url(#up)"/>`}
  const w=b.max[0]-b.min[0],d=b.max[2]-b.min[2],fs=Math.max(8,Math.min(13,w/5,d/1.6));const txt=w>=20&&d>=10?`<text x="${(b.min[0]+b.max[0])/2}" y="${(b.min[2]+b.max[2])/2+fs/3}" text-anchor="middle" font-size="${fs}">${esc(p.label||u.short)}${b.max[1]?' · '+esc(fmtFt(b.max[1]).replace(/ 0"$/,'')):''}</text>`:'';
  return `<g class="pl" data-find="${p.id}">${rects}${arrow}${txt}</g>`}).join('');
 return `<svg class="plan" viewBox="${x0} ${z0} ${W} ${H}" role="img" aria-label="Ground plan, audience at the bottom" style="font-family:Helvetica,Arial,sans-serif"><defs><marker id="up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#3a3f48"/></marker></defs>
 <rect x="${-st.w/2}" y="${-st.d}" width="${st.w}" height="${st.d}" fill="#faf8f3" stroke="#8a8578" stroke-width="2"/>${st.apron?`<rect x="${-st.w/2}" y="0" width="${st.w}" height="${st.apron}" fill="#f3efe6" stroke="#8a8578" stroke-width="1.5"/>`:''}${g}
 <line x1="${-st.w/2-20}" y1="0" x2="${st.w/2+20}" y2="0" stroke="#c8005a" stroke-width="2.5" stroke-dasharray="14 8"/><text x="${st.w/2-24}" y="-6" font-size="12" fill="#c8005a" text-anchor="end">Curtain line</text>
 <rect x="${-st.w/2-14}" y="-14" width="14" height="14" fill="#2a2f3a"/><rect x="${st.w/2}" y="-14" width="14" height="14" fill="#2a2f3a"/>
 ${shapes}<text x="0" y="${st.apron+28}" text-anchor="middle" font-size="16" font-weight="700">AUDIENCE</text><text x="${-st.w/2}" y="${st.apron+28}" font-size="12">Stage right</text><text x="${st.w/2}" y="${st.apron+28}" font-size="12" text-anchor="end">Stage left</text></svg>`}
function invRows(){return unitKeys().filter(k=>UNIT[k].qty||show.rows.some(p=>p.k===k)).map(k=>{const u=UNIT[k],n=show.rows.filter(p=>p.k===k).length,sz=sizeOf(k);return {k,u,n,size:u.resize?'your size':u.actor?'marker':`${fmtFt(sz.w)} × ${fmtFt(sz.d)} × ${fmtFt(sz.h)}`}})}
function renderSet(){const inv=invRows(),is=check().filter(i=>i.go==='set'&&i.ids.length);
 view.innerHTML=H2('Unit set plan','The ground plan of what you placed above, with the audience at the bottom and heights on each piece. Click a piece to find it in 3D.')+
 `<div class="tool"><button class="btn pri" data-x="plan">Print the ground plan</button></div><div class="planbox">${planSVG()}</div>
 ${is.length?`<ul class="issues">${is.map(i=>`<li class="${i.lvl}"><span class="lvl">${i.lvl==='error'?'Error':'Warning'}</span><p>${esc(i.msg)}</p><button class="btn sm" data-find="${i.ids[0]}">Show me</button></li>`).join('')}</ul>`:''}
 <h3>Unit set inventory</h3>${tbl([['Piece'],['Size (w × d × h)'],['Used','n'],['In the set','n']],inv.map(r=>`<tr${r.n>(r.u.qty||Infinity)?' class="late"':''}><td><b>${esc(r.u.name)}</b></td>${td(r.size)}${td(r.n,'n')}${td(r.u.qty||(r.u.cat&&CATS[r.u.cat].lim?'up to '+CATS[r.u.cat].lim+(r.u.custom?' (shared)':''):'any'),'n')}</tr>`))}
 <p class="note">Sizes come from UIL’s Approved Unit Set construction drawings. If your set was built differently, fix them under Show &amp; settings. Up to 40 lb of stage weight may go inside each upright pylon and on each stage jack.</p>
 ${customHTML()}
 <h3>What else the handbook allows</h3><div class="scroll"><table><tbody>${Object.entries(CATS).map(([k,c])=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.note)}</td></tr>`).join('')}<tr><td><b>Architectural trim and masking</b></td><td>Lightweight, fitted to one unit set piece, attached with store-bought fasteners, covering no more than 50% of it and reaching no more than 6″ past its edge. Trim can’t support the unit set.</td></tr><tr><td><b>Fabric and drops</b></td><td>Unframed fabric without limit, on battens or tubes up to 12′, not on the floor where actors walk. No adhesives on the unit set, including spike tape.</td></tr></tbody></table></div>`}
// ---------- custom pieces: draw a shape or upload a picture ----------
let cEd=null,cArm=null;
const CSHAPES={Rectangle:[[0,0],[1,0],[1,1],[0,1]],Arch:[[0,0],[.2,0],[.2,.62],[.27,.75],[.38,.82],[.5,.84],[.62,.82],[.73,.75],[.8,.62],[.8,0],[1,0],[1,1],[0,1]],Tree:[[.45,0],[.55,0],[.55,.25],[.9,.25],[.65,.5],[.8,.5],[.58,.78],[.68,.78],[.5,1],[.32,.78],[.42,.78],[.2,.5],[.35,.5],[.1,.25],[.45,.25]],
 Fence:[[0,0],[1,0],[1,.85],[.92,1],[.84,.85],[.84,.7],[.58,.7],[.58,.85],[.5,1],[.42,.85],[.42,.7],[.16,.7],[.16,.85],[.08,1],[0,.85]],Column:[[.1,0],[.9,0],[.9,.08],[.78,.1],[.78,.9],[.9,.92],[.9,1],[.1,1],[.1,.92],[.22,.9],[.22,.1],[.1,.08]],Rock:[[0,0],[1,0],[.95,.35],[.8,.7],[.55,.85],[.3,.78],[.1,.5]],Sign:[[.45,0],[.55,0],[.55,.55],[1,.55],[1,1],[0,1],[0,.55],[.45,.55]]};
function cBlank(){return {id:rid().replace(/[^\w-]/g,'').slice(0,12),name:'',cat:'prop',w:48,h:48,d:6,color:'#8a8d91',pts:CSHAPES.Rectangle.map(p=>p.slice()),img:'',mode:'draw',isNew:1}}
function customOpen(def){cEd=def?Object.assign({},def,{pts:(def.pts||[]).map(p=>p.slice()),img:def.img||'',mode:def.img?'img':'draw'}):cBlank();if(tab!=='set'){tab='set';header()}renderTab();setTimeout(()=>{const e=$('#cedBox');if(e)e.scrollIntoView({block:'start',behavior:'smooth'});const n=$('#cedName');if(n)n.focus()},60)}
function cSvg(){const c=cEd,M=Math.max(c.w,c.h),sw=Math.max(60,c.w/M*300),sh=Math.max(60,c.h/M*300);let g='';
 for(let x=0;x<=c.w+0.01;x+=12)g+=`<line x1="${x/c.w*sw}" y1="0" x2="${x/c.w*sw}" y2="${sh}" stroke="#e1e4ec"/>`;for(let y=0;y<=c.h+0.01;y+=12)g+=`<line x1="0" y1="${sh-y/c.h*sh}" x2="${sw}" y2="${sh-y/c.h*sh}" stroke="#e1e4ec"/>`;
 const P=c.pts.map(([x,y])=>`${x*sw},${(1-y)*sh}`).join(' ');
 return `<svg id="cedSvg" viewBox="-6 -6 ${sw+12} ${sh+12}" width="${sw+12}" height="${sh+12}" style="max-width:100%;cursor:crosshair;background:#fff;border:1px solid var(--rule);border-radius:6px;touch-action:none" role="img" aria-label="Drawing area, front view"><rect x="0" y="0" width="${sw}" height="${sh}" fill="none" stroke="#b8bdd0"/>${g}
  ${c.pts.length>=3?`<polygon points="${P}" fill="${c.color}" fill-opacity=".75" stroke="#2a2f3a" stroke-width="1.5"/>`:c.pts.length?`<polyline points="${P}" fill="none" stroke="#2a2f3a" stroke-width="1.5"/>`:''}${c.pts.map(([x,y])=>`<circle cx="${x*sw}" cy="${(1-y)*sh}" r="3.5" fill="#2236a8"/>`).join('')}</svg>`}
function customHTML(){const L=show.custom,ro=readOnly(),used=id=>show.rows.filter(p=>p.k==='c_'+id).length;
 let h=`<h3 id="customSec">Your own pieces<span>${L.length}</span></h3><p class="note">Draw a shape or upload a picture of anything the unit set doesn’t have: furniture, a tree, a fence, a sign, a painted cutout. Choose what it counts as, and the Check page holds it to that allowance.</p>`;
 if(L.length)h+=`<div class="list">${L.map(c=>`<div class="item"><span>${c.img?`<img src="${esc(c.img)}" alt="" style="height:34px;width:34px;object-fit:contain;vertical-align:middle;margin-right:8px;background:#f3f3f3;border-radius:4px">`:`<svg viewBox="0 0 1 1" width="34" height="34" style="vertical-align:middle;margin-right:8px"><polygon points="${c.pts.map(([x,y])=>x+','+(1-y)).join(' ')}" fill="${c.color}"/></svg>`}<b>${esc(c.name)}</b> <small class="note">${esc(CATS[c.cat].name)} · ${esc(fmtIn(c.w))} × ${esc(fmtIn(c.d))} × ${esc(fmtIn(c.h))} high${used(c.id)?` · ${used(c.id)} placed`:''}</small></span><span>${ro?'':`<button class="btn sm pri" data-cplace="${c.id}">Place it</button><button class="btn sm" data-cedit="${c.id}">Edit</button><button class="btn sm" data-cdel="${c.id}">${cArm===c.id?(used(c.id)?`Click again: removes ${used(c.id)} placed`:'Click again to delete'):'Delete'}</button>`}</span></div>`).join('')}</div>`;
 if(ro)return h;
 if(!cEd)return h+`<p class="tool"><button class="btn" id="cedNew">Draw or upload a piece</button></p>`;
 const c=cEd,C=CATS[c.cat],F=(id,l,v)=>`<label>${l}<input id="${id}" value="${esc(v)}"></label>`;
 return h+`<div class="panel" id="cedBox"><h3 style="margin:0 0 8px">${c.isNew?'New piece':'Edit '+esc(c.name)}</h3>
 <div class="fgrid">${F('cedName','Name',c.name)}<label>Counts as<select id="cedCat">${CUSTOM_CATS.map(k=>`<option value="${k}"${c.cat===k?' selected':''}>${esc(CATS[k].name)}</option>`).join('')}</select></label>${F('cedW','Width',fmtFt(c.w))}${F('cedH','Height',fmtFt(c.h))}${F('cedD','Depth (thickness)',fmtFt(c.d))}<label>Color<input type="color" id="cedColor" value="${c.color}"></label></div>
 <p class="note" style="margin:6px 0">${esc(C.note)}</p>
 <div class="seg" role="group" aria-label="How to make the shape"><button data-cmode="draw" aria-pressed="${c.mode==='draw'}">Draw the shape</button><button data-cmode="img" aria-pressed="${c.mode==='img'}">Upload a picture</button></div>
 ${c.mode==='draw'?`<p class="note" style="margin:8px 0 4px">This is the front view. Click to add corners in order; the shape closes itself. Corners snap to 3″. Start from a shape and change it, or clear it and draw your own.</p>
  <p class="tool" style="margin:4px 0">${Object.keys(CSHAPES).map(k=>`<button class="btn sm" data-cshape="${k}">${k}</button>`).join('')}<button class="btn sm" id="cedUndo">Undo corner</button><button class="btn sm" id="cedClear">Clear</button></p><div id="cedDraw">${cSvg()}</div>`
 :`<p class="note" style="margin:8px 0 4px">A photo or drawing of the front of the piece. PNG pictures with a transparent background look best; anything around the piece shows as part of it otherwise. The picture stands upright at the width and height above.</p>
  <p><input type="file" id="cedFile" accept="image/png,image/jpeg,image/webp"></p>${c.img?`<img src="${esc(c.img)}" alt="Uploaded picture" style="max-height:220px;max-width:100%;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px;border:1px solid var(--rule);border-radius:6px">`:''}`}
 <p class="tool" style="margin-top:10px"><button class="btn pri" id="cedSave">Save piece</button><button class="btn" id="cedCancel">Cancel</button></p></div>`}
function cReadForm(){if(!cEd)return;const g=id=>$('#'+id);if(g('cedName'))cEd.name=S1(g('cedName').value.trim(),40);if(g('cedCat'))cEd.cat=g('cedCat').value;if(g('cedColor'))cEd.color=g('cedColor').value;
 for(const [id,k,max] of [['cedW','w',480],['cedH','h',240],['cedD','d',240]]){const e=g(id);if(!e)continue;const n=parseLen(e.value);if(n>=1&&n<=max)cEd[k]=r4(n)}}
function cRedraw(){const d=$('#cedDraw');if(d)d.innerHTML=cSvg()}
function cImage(file){if(!file)return;if(!/^image\/(png|jpeg|webp)$/.test(file.type)){status('Choose a PNG, JPG or WebP picture');return}const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{
  let max=512,url='';const alpha=file.type!=='image/jpeg';for(let i=0;i<4;i++){const k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
   url=alpha?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',0.85);if(url.length>150000&&alpha)url=cv.toDataURL('image/webp',0.85);if(url.length<=150000&&/^data:image\/(png|jpeg|webp)/.test(url))break;max=Math.round(max*0.7)}
  if(url.length>150000){status('That picture is too detailed to save. Try a smaller one.');return}
  cReadForm();cEd.img=url;cEd.h=r4(Math.min(240,Math.max(1,cEd.w*im.height/im.width)));renderTab();status('Picture added. The height was set to keep its shape; change it if you like.')};im.onerror=()=>status('That picture couldn’t be opened');im.src=String(rd.result)};rd.readAsDataURL(file)}
function cSave(){cReadForm();const c=cEd;if(!c.name){status('Give the piece a name');$('#cedName').focus();return}
 if(c.mode==='img'&&!c.img){status('Upload a picture first, or switch to Draw the shape');return}if(c.mode==='draw'&&c.pts.length<3){status('Draw at least 3 corners');return}
 const def={id:c.id,name:c.name,cat:c.cat,w:c.w,h:c.h,d:c.d,color:c.color};if(c.mode==='img')def.img=c.img;else def.pts=c.pts;
 if(def.img&&show.custom.filter(x=>x.img&&x.id!==def.id).reduce((t,x)=>t+x.img.length,0)+def.img.length>1200000){status('This play already has as many pictures as it can save. Draw this one instead, or delete a picture piece.');return}
 commit(()=>{const i=show.custom.findIndex(x=>x.id===def.id);if(i>=0)show.custom[i]=def;else show.custom.push(def);show.custom=cleanCustom(show.custom);regCustom(show)},true);
 cEd=null;if(STAGE.ok)STAGE.refresh();renderTab();status(`Saved “${def.name}”. Choose Place it to put it on the stage.`)}
function renderPeople(){const P=show.people,grp=[['cast','Cast','Role'],['crew','Crew','Tech assignment'],['alt','Alternates','Covers'],['dir','Directors','Title']];
 view.innerHTML=H2('Cast &amp; crew','Who’s on the contestant entry: up to 20 cast and tech/crew, up to 4 alternates, and up to 4 directors. Tech/crew can’t appear on stage.')+
 `<div class="panel" id="impBox">${impHTML()}</div>`+grp.map(([k,l,col])=>{const R=P.filter(x=>x.kind===k);return `<h3>${l}<span>${R.length}</span></h3>${R.length?tbl([['Name'],[col],['Group'],['','n']],R.map(x=>`<tr><td>${edIn('people',x,'name',x.name,{label:'Name'})}</td><td>${edIn('people',x,k==='cast'?'role':'job',k==='cast'?x.role:x.job,{label:col})}</td><td>${edSel('people',x,'kind',x.kind,[['cast','Cast'],['crew','Crew'],['alt','Alternate'],['dir','Director']],'Group')}</td><td class="n">${delB('people',x)}</td></tr>`)):''}<p class="tool" style="margin:6px 0 0">${addB('people:'+k,'Add '+(k==='alt'?'an alternate':k==='dir'?'a director':'to '+l.toLowerCase()))}</p>`}).join('')+
 (readOnly()?'':`<details style="margin-top:14px"><summary>Paste a list</summary><p class="note">One person per line: <i>name, role or job, group</i>. Group is cast, crew, alternate or director (cast if left out).</p><textarea id="pplPaste" rows="4" style="width:100%"></textarea><p><button class="btn" id="pplPasteGo">Add them</button></p></details>`)+
 `<p class="tool"><button class="btn" data-x="paper">Print the contest checklist and entry list</button></p>`}
let imp=null;
function impHTML(){if(readOnly())return '<p class="note" style="margin:0">Read-only.</p>';
 if(!API||inClaude)return '<p class="note" style="margin:0">Sign in on the labs’ website to import a cast and crew from SM Lab.</p>';
 if(!acct.user)return `<p style="margin:0"><b>Import the cast and crew from SM Lab.</b> Sign in to choose one of your SM Lab shows, or one shared through a production. <button class="btn sm" data-signin="1">Sign in</button></p>`;
 if(!imp)return `<p class="tool" style="margin:0"><b>Import the cast and crew from SM Lab</b><button class="btn sm pri" id="impStart">Choose an SM Lab show</button></p>`;
 if(imp.loading)return '<p class="note" style="margin:0">Loading your shows…</p>';
 return `<p style="margin:0 0 8px"><b>Choose an SM Lab show</b> <span class="note">yours, or shared with you through a production</span></p>${imp.shows.length?`<div class="list">${imp.shows.map(s=>`<div class="item"><span>${esc(s.name||'Untitled')}${s._prod?` <small class="note">from ${esc(s._prod.owner)} · ${esc(s._prod.production)}</small>`:''} · ${(s.rows||[]).filter(c=>!c.crew).length} cast, ${(s.rows||[]).filter(c=>c.crew).length} crew</span><button class="btn sm pri" data-impgo="${esc(s.id)}">Import</button></div>`).join('')}</div>`:'<p class="empty">No SM Lab shows yet.</p>'}<p style="margin:8px 0 0"><button class="btn sm" id="impCancel">Cancel</button></p>`}
async function startImport(){imp={loading:true,shows:[]};const b=$('#impBox');if(b)b.innerHTML=impHTML();try{const [A,B]=await Promise.all([api('GET','/shows?app=sm'),api('GET','/productions/library?app=sm').catch(()=>({shows:[]}))]);imp.shows=A.shows.concat(B.shows.filter(x=>!A.shows.some(y=>y.id===x.id)));imp.loading=false}catch(e){imp=null;status(e.message)}const b2=$('#impBox');if(b2)b2.innerHTML=impHTML()}
function importSM(s){let na=0,nu=0;commit(()=>{(s.rows||[]).filter(c=>c.name).forEach(c=>{const kind=c.crew?'crew':'cast',nm=S1(c.name,80);let m=show.people.find(y=>low(y.name)===low(nm));
  if(!m){show.people.push({id:rid(),name:nm,kind,role:kind==='cast'?S1(c.role,80):'',job:kind==='crew'?S1(c.role,80):''});na++}else{const f=kind==='cast'?'role':'job';if(c.role&&m[f]!==S1(c.role,80)){m[f]=S1(c.role,80);nu++}}})},true);
 imp=null;renderTab();status(`From “${s.name||'the SM Lab show'}”: ${na} added${nu?`, ${nu} updated`:''}.`)}
function shiftRows(kind){const R=show.shift.filter(x=>x.kind===kind),names=show.people.map(x=>x.name);
 return R.length?tbl([['#','n'],['Job'],['Who'],['Time (m:ss)','n'],['','n']],R.map((x,i)=>`<tr><td class="n">${i+1}</td><td>${edIn('shift',x,'what',x.what,{label:'Job'})}</td><td>${edSel('shift',x,'who',x.who,[['','(choose)']].concat(names.map(n=>[n,n])).concat(x.who&&!names.includes(x.who)?[[x.who,x.who]]:[]),'Who')}</td><td class="n">${edIn('shift',x,'sec',mmss(x.sec),{w:'5.5em',label:'Time'})}</td><td class="n">${delB('shift',x)}</td></tr>`)):'<p class="empty">No jobs yet.</p>'}
function shiftBars(kind){const t=shiftTotals(kind);if(!t.rows.length)return '';return `<div class="bars">${t.rows.map(([w,s])=>`<div class="bar${s>LIMITS.setup?' over':''}"><span>${esc(w)}</span><i style="width:${Math.min(100,s/LIMITS.setup*100)}%"></i><b>${mmss(s)}</b></div>`).join('')}</div><p class="note">Crew work at the same time, so the ${kind==='set'?'set up':'strike'} takes about as long as the busiest person: <b>${mmss(t.longest)}</b> of 7:00.${kind==='set'?' Leave room for the 60 seconds between declaring the set ready and starting the play.':''}</p>`}
function renderShift(){view.innerHTML=H2('Set &amp; strike','Plan who moves what. UIL gives 7 minutes to set up and 7 to strike. Practice both with the timer.')+
 SHIFT_KINDS.map(([k,l])=>`<h3>${l}</h3>${shiftRows(k)}<p class="tool" style="margin:6px 0">${addB('shift:'+k,'Add a job')}<button class="btn sm" data-timer="${k}">Time a practice ${k==='set'?'set up':'strike'}</button></p>${shiftBars(k)}`).join('')+
 `<p class="tool"><button class="btn" data-x="shift">Print the set &amp; strike plan</button></p>`}
// ---------- timers ----------
const TM_KIND={set:['Set up',LIMITS.setup],strike:['Strike',LIMITS.strike],show:['Performance',LIMITS.max]};
let tm={kind:'show',start:0,acc:0,run:false,iv:null};
function tmNow(){return tm.acc+(tm.run?(Date.now()-tm.start)/1000:0)}
// when UIL’s timekeeper warns the company
function tmWarns(k){if(k==='show')return [[15*60,'15 minutes have passed'],[35*60,'35 minutes have passed'],[36*60,'4 minutes left'],[37*60,'3 minutes left'],[38*60,'2 minutes left'],[39*60,'1 minute left'],[39*60+30,'30 seconds left'],[39*60+45,'15 seconds left']];
 return [[120,'5 minutes left'],[180,'4 minutes left'],[240,'3 minutes left'],[300,'2 minutes left'],[360,'1 minute left'],[390,'30 seconds left'],[405,'15 seconds left']]}
function tmPaint(){const d=$('#tmDisp');if(!d)return;const t=tmNow(),[l,max]=TM_KIND[tm.kind],w=tmWarns(tm.kind),past=w.filter(x=>t>=x[0]),next=w.find(x=>t<x[0]);
 d.textContent=mmss(t);d.className='tmdisp'+(t>max?' over':tm.kind==='show'&&t<LIMITS.min&&!tm.run&&t>0?' under':'');
 $('#tmSub').textContent=t>max?`Over by ${mmss(t-max)}`:tm.kind==='show'?(t<LIMITS.min?`${mmss(LIMITS.min-t)} until the 18-minute minimum · ${mmss(max-t)} left`:`${mmss(max-t)} left`):`${mmss(max-t)} left of 7:00`;
 $('#tmWarn').textContent=past.length?'Timekeeper: '+past[past.length-1][1]:next?'Next warning at '+mmss(next[0])+': '+next[1]:'';
 $('#tmStart').textContent=tm.run?'Stop':t?'Keep going':'Start';$('#tmSave').disabled=tm.run||!t;$('#tmReset').disabled=tm.run||!t}
function tmToggle(){if(tm.run){tm.acc=tmNow();tm.run=false;clearInterval(tm.iv)}else{tm.start=Date.now();tm.run=true;tm.iv=setInterval(()=>{if(!$('#tmDisp')){return}tmPaint()},250)}tmPaint()}
function renderTime(){const R=show.runs.slice().reverse();
 view.innerHTML=H2('Timers','Time a practice set up, strike or full run with the same limits and warnings UIL’s timekeepers use. Save each time to see your progress.')+
 `<div class="panel tmpanel"><div class="seg" role="group" aria-label="What to time">${Object.entries(TM_KIND).map(([k,[l]])=>`<button data-tmk="${k}" aria-pressed="${tm.kind===k}"${tm.run?' disabled':''}>${l}</button>`).join('')}</div>
 <div id="tmDisp" class="tmdisp" aria-live="off">0:00</div><p id="tmSub" class="note" style="text-align:center;margin:0"></p><p id="tmWarn" class="tmwarn" aria-live="polite"></p>
 <p class="tool" style="justify-content:center"><button class="btn pri" id="tmStart">Start</button><button class="btn" id="tmSave"${RO()}>Save this time</button><button class="btn" id="tmReset">Reset</button></p>
 <p class="note" style="text-align:center">${tm.kind==='show'?'A play must run at least 18 and at most 40 minutes.':'Set up and strike each get 7 minutes. After the set up, the play has to start within 60 seconds.'}</p></div>
 <h3>Saved times<span>${R.length}</span></h3>${R.length?tbl([['When'],['What'],['Time','n'],['Note'],['','n']],R.map(x=>{const lim=x.kind==='show'?(x.sec>LIMITS.max||x.sec<LIMITS.min):x.sec>LIMITS.setup;return `<tr${lim?' class="late"':''}>${td(new Date(x.t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}${td(TM_KIND[x.kind][0])}<td class="n"><b>${mmss(x.sec)}</b>${lim?' <span class="err">over</span>':''}</td><td>${edIn('runs',x,'note',x.note,{label:'Note',ph:'e.g. First run with lights'})}</td><td class="n">${delB('runs',x)}</td></tr>`})):'<p class="empty">No saved times yet.</p>'}`;tmPaint()}
function renderTech(){const L=show.lights,n=lightCount(),q=cueCount(),live=show.sound.filter(x=>x.live).reduce((t,x)=>t+x.len,0);
 view.innerHTML=H2('Lights &amp; sound','The contest site provides a standard lighting plot and playback. You may add up to 6 instruments and projectors, and call up to 50 light cues.')+
 `<div class="panel"><div class="fgrid"><label>Areas in the site’s standard plot<select id="areas"${RO()}>${[6,9,15].map(v=>`<option value="${v}"${show.areas===v?' selected':''}>${v} areas</option>`).join('')}</select></label></div>
 <label style="display:block;margin-top:8px">Notes on the site plot (the host shares it at least 10 days before your site rehearsal)<textarea data-s="plotNote" id="s-plotNote" rows="2" style="width:100%"${RO()}>${esc(show.plotNote)}</textarea></label></div>
 <h3>Added instruments and projectors<span class="${n>LIMITS.lights?'err':''}">${n} / 6</span></h3>
 ${L.length?tbl([['Type'],['Purpose'],['How many','n'],['Where'],['Stand height','n'],['Moving head?'],['','n']],L.map(x=>`<tr><td>${edSel('lights',x,'type',x.type,LIGHT_TYPES,'Type')}</td><td>${edIn('lights',x,'use',x.use,{label:'Purpose'})}</td><td class="n">${edIn('lights',x,'n',x.n,{w:'3.5em',label:'How many'})}</td><td>${edSel('lights',x,'pos',x.pos,[['up','Upstage'],['down','Downstage']],'Where')}</td><td class="n">${edIn('lights',x,'ht',x.ht?fmtIn(x.ht):'',{w:'5em',label:'Stand height',ph:'e.g. 6\''})}</td><td>${edChk('lights',x,'moving',x.moving,'Moving or automated')}</td><td class="n">${delB('lights',x)}</td></tr>`)):'<p class="empty">None added. The standard plot may be all you need.</p>'}
 <p class="tool" style="margin:6px 0">${addB('lights','Add an instrument or projector')}</p><p class="note">Stands can be up to 8′ upstage and 4′ downstage. Daisy-chained fixtures each count. Practicals (lamps and flashlights used as props) don’t count. No moving heads.</p>
 <h3>Light cues<span class="${q>LIMITS.cues?'err':''}">${q} / 50</span></h3>
 ${show.cues.length?tbl([['Cue'],['Page'],['What happens'],['Blackout?'],['','n']],show.cues.map(x=>`<tr><td>${edIn('cues',x,'q',x.q,{w:'4em',label:'Cue'})}</td><td>${edIn('cues',x,'page',x.page,{w:'4em',label:'Page'})}</td><td>${edIn('cues',x,'what',x.what,{label:'What happens'})}</td><td>${edChk('cues',x,'bo',x.bo,'Blackout')}</td><td class="n">${delB('cues',x)}</td></tr>`)):'<p class="empty">No cues yet.</p>'}
 <p class="tool" style="margin:6px 0">${addB('cues','Add a cue')}</p><p class="note">Blackouts don’t count toward the 50. Cues are built at the site rehearsal; they can’t be loaded from a flash drive.</p>
 <h3>Sound cues<span class="${live>LIMITS.music?'err':''}">live music ${mmss(live)} / 19:00</span></h3>
 ${show.sound.length?tbl([['Cue'],['What'],['File'],['Live music?'],['Length','n'],['Saved on the device?'],['','n']],show.sound.map(x=>`<tr><td>${edIn('sound',x,'q',x.q,{w:'4em',label:'Cue'})}</td><td>${edIn('sound',x,'what',x.what,{label:'What'})}</td><td>${edIn('sound',x,'file',x.file,{label:'File'})}</td><td>${edChk('sound',x,'live',x.live,'Live music')}</td><td class="n">${edIn('sound',x,'len',mmss(x.len),{w:'5em',label:'Length'})}</td><td>${edChk('sound',x,'local',x.local,'Saved on the playback device')}</td><td class="n">${delB('sound',x)}</td></tr>`)):'<p class="empty">No sound cues yet.</p>'}
 <p class="tool" style="margin:6px 0">${addB('sound','Add a sound cue')}</p><p class="note">Every file has to be on the playback device: no Wi-Fi or streaming. Live music can total at most 19 minutes. Sound effects have no time limit.</p>
 <p class="tool"><button class="btn" data-x="tech">Print cue sheets</button></p>`}
function renderHours(){const H=show.hours.slice().sort((a,b)=>a.date<b.date?1:-1),wk=new Map();show.hours.forEach(h=>{const w=weekOf(h.date);if(!wk.has(w))wk.set(w,{after:0,day:0,site:0});wk.get(w)[h.kind]+=h.min});
 const K={after:'After school',day:'During the school day',site:'Site or tech rehearsal'};
 view.innerHTML=H2('Rehearsal hours','UIL limits rehearsal to 60 minutes during the school day and 8 hours per school week after school. Log each rehearsal to stay under.')+
 (readOnly()?'':`<div class="panel"><div class="fgrid"><label>Date<input type="date" id="hrDate" value="${new Date().toISOString().slice(0,10)}"></label><label>When<select id="hrKind">${Object.entries(K).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label><label>Minutes<input id="hrMin" inputmode="numeric" placeholder="e.g. 90 or 1:30"></label><label>Note<input id="hrNote" maxlength="120" placeholder="Optional"></label></div><p class="tool" style="margin:8px 0 0"><button class="btn pri" id="hrAdd">Log it</button></p></div>`)+
 (wk.size?`<h3>By week</h3>${tbl([['Week of'],['After school','n'],['','n'],['School day','n'],['Site','n']],[...wk].sort((a,b)=>a[0]<b[0]?1:-1).map(([w,v])=>`<tr${v.after>LIMITS.week?' class="late"':''}>${td(nameOfDate(w))}<td class="n"><b>${Math.round(v.after/6)/10} h</b></td><td style="width:40%"><div class="bar${v.after>LIMITS.week?' over':''}"><i style="width:${Math.min(100,v.after/LIMITS.week*100)}%"></i><b>${Math.round(v.after/6)/10} / 8 h</b></div></td>${td(v.day+' min','n')}${td(v.site+' min','n')}</tr>`))}`:'')+
 `<h3>Log<span>${H.length}</span></h3>${H.length?tbl([['Date'],['When'],['Minutes','n'],['Note'],['','n']],H.map(x=>`<tr>${td(nameOfDate(x.date))}${td(K[x.kind])}<td class="n">${edIn('hours',x,'min',x.min,{w:'4.5em',label:'Minutes'})}</td><td>${edIn('hours',x,'note',x.note,{label:'Note'})}</td><td class="n">${delB('hours',x)}</td></tr>`)):'<p class="empty">Nothing logged yet.</p>'}
 <p class="tool"><button class="btn" data-x="hours">Print the rehearsal log</button></p>`}
function renderCheck(){const is=check();view.innerHTML=H2('Check','UIL rules this production would break as planned. Errors can make a company ineligible to advance; warnings are worth a look. Always check the current UIL handbook too.')+(is.length?`<ul class="issues">${is.map(i=>`<li class="${i.lvl}"><span class="lvl">${i.lvl==='error'?'Error':'Warning'}</span><p>${esc(i.msg)}</p>${i.ids[0]?`<button class="btn sm" data-find="${i.ids[0]}">Show me</button>`:i.go?`<button class="btn sm" data-t="${i.go}">Go</button>`:''}</li>`).join('')}</ul>`:'<p class="ok">Nothing to fix. The set, timing, lights, sound and hours are all inside UIL’s limits.</p>')}
function renderShow(){const list=mine().sort((a,b)=>(b.updated||0)-(a.updated||0)),wh=mode()==='account'?`Saved to your account (${esc(acct.user.email)}).`:API?'Saved on this device only. Sign in to keep them in your account.':'Saved on this device.',st=show.stage;
 view.innerHTML=`<h2 class="v">Show &amp; settings</h2><p class="lead">Your stage, the unit set’s sizes, and your saved plays.</p>
 <div class="panel"><div class="fgrid"><label>Play title<input data-s="name" id="s-name" value="${esc(show.name)}"${RO()}></label></div></div>
 <h3>Your stage</h3><div class="panel"><div class="fgrid"><label>Stage width<input data-stage="w" id="st-w" value="${esc(fmtFt(st.w))}"${RO()}></label><label>Depth behind the curtain line<input data-stage="d" id="st-d" value="${esc(fmtFt(st.d))}"${RO()}></label><label>Apron in front of it<input data-stage="apron" id="st-apron" value="${esc(fmtFt(st.apron))}"${RO()}></label></div><p class="note" style="margin:6px 0 0">Use the contest site’s stage if you know it; the facility form usually has it.</p></div>
 <h3>Unit set sizes</h3><p class="note">Sizes come from UIL’s Approved Unit Set construction drawings. If your set was built differently, correct it here; the plan and every check use these sizes.</p>
 ${tbl([['Piece'],['Width','n'],['Depth','n'],['Height','n'],['','n']],UNIT_KEYS.filter(k=>!UNIT[k].resize&&!UNIT[k].actor).map(k=>{const z=sizeOf(k),c=show.sizes[k]&&Object.keys(show.sizes[k]).length;return `<tr><td><b>${esc(UNIT[k].name)}</b>${c?' <span class="chip">changed</span>':''}</td>${['w','d','h'].map(a=>`<td class="n"><input data-size="${k}|${a}" id="sz-${k}-${a}" value="${esc(fmtFt(z[a]))}" style="width:6em" aria-label="${esc(UNIT[k].name)} ${a}"${RO()}></td>`).join('')}<td class="n">${c&&!readOnly()?`<button class="btn sm" data-sizereset="${k}">Reset</button>`:''}</td></tr>`}))}
 ${typeof linkPanel==='function'?linkPanel():''}${collabPanel()}<h3>Your plays<span>${list.length} saved · ${wh}</span></h3>
 <div class="list">${list.map(x=>`<div class="item"><span class="${x.id===show.id?'cur':''}">${esc(x.name||'Untitled play')}${x._share?` <span class="chip approved">${x._share.role==='owner'?'shared':'shared with you'}</span>`:''}${x.id===show.id?' (open)':''}</span><span>${x.id===show.id?'':`<button class="btn sm" data-open="${x.id}">Open</button>`}</span></div>`).join('')||'<p class="empty">No saved plays yet.</p>'}</div>
 <p class="tool" style="margin-top:12px"><button class="btn pri" id="newShow">New blank play</button><button class="btn" id="dupShow">Duplicate this play</button><button class="btn" id="sampShow">Load the sample play</button><button class="btn dng" id="delShow">${show._share&&show._share.role==='editor'?'Leave this shared play':delArm===show.id?'Click again to delete':'Delete this play'}</button></p>
 <p class="note">OAP Lab isn’t made or endorsed by UIL. The rules it checks come from UIL’s One-Act Play handbook for 2026–27; always go by the current handbook and your contest manager.</p>`}
function renderTab(){if(tab==='class')return renderClass();if(tab==='learn')return renderTut();
 const m={play:renderPlay,set:renderSet,people:renderPeople,shift:renderShift,time:renderTime,tech:renderTech,hours:renderHours,check:renderCheck,show:renderShow};(m[tab]||renderPlay)()}
function renderAll(){acctUI();header();drawPlot();renderTab()}
function refresh(keep){header();drawPlot();if(!keep)renderTab()}
function keepFocus(fn){const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart;fn();if(id){const e=document.getElementById(id);if(e){e.focus();try{if(ss!=null)e.setSelectionRange(ss,ss)}catch(x){}}}}
function openShow(s){leaveView();rev=null;pendingIn=null;collabArm=null;show=s;hist=[];sel=null;delArm=null;imp=null;renderAll();window.scrollTo(0,0);if(isShared(s))setTimeout(syncNow,50)}
function jump(id){sel=id;if(STAGE.ok)STAGE.select(id);$('#benchBand').scrollIntoView({block:'start',behavior:'smooth'})}
// ---------- printing ----------
const PCSS=`body{margin:0;font:10pt/1.35 Helvetica,Arial,sans-serif;color:#111}h1{font-size:17pt;margin:0}h2{font-size:13pt;color:#2236a8;border-bottom:2px solid #2236a8;padding-bottom:3px;margin:16px 0 6px}.m{color:#4b547a;margin:2px 0 10px}table{border-collapse:collapse;width:100%;font-size:10pt}th{text-align:left;border-bottom:1.5px solid #2236a8;padding:4px 5px}td{border-bottom:1px solid #ccd;padding:4px 5px;vertical-align:top}.n{text-align:right;white-space:nowrap}.pb{break-before:page}.views{display:grid;grid-template-columns:1fr 1fr;gap:10px}.views figure{margin:0;border:1px solid #ccd;padding:4px;text-align:center}.views img{width:100%;height:auto;max-height:2.6in;object-fit:contain}.views figcaption{font-weight:700;font-size:9pt}.box{border:1.5px solid #2236a8;padding:6px 9px;margin:8px 0}.ck{width:.35in}svg.plan{width:100%;height:auto;max-height:6.4in;display:block}.err{color:#b3003c;font-weight:700}`;
const metaP=()=>[show.playwright&&'by '+show.playwright,show.school,show.conference&&show.conference+' One-Act Play',show.director&&'Director: '+show.director].filter(Boolean).join(' · ');
const page=(title,orient,body)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(show.name)} ${title}</title><style>@page{size:letter ${orient};margin:.4in}${PCSS}</style></head><body>${body}</body></html>`;
const headP=t=>`<h1>${esc(show.name||'Untitled play')} · ${t}</h1><p class="m">${esc([metaP(),'printed '+new Date().toLocaleDateString()].filter(Boolean).join(' · '))}</p>`;
const issuesP=go=>{const is=check().filter(i=>!go||i.go===go);return is.length?`<h2>To fix before contest</h2><ul>${is.map(i=>`<li${i.lvl==='error'?' class="err"':''}>${esc(i.msg)}</li>`).join('')}</ul>`:''};
const peopleP=()=>[['cast','Cast','Role'],['crew','Crew','Tech assignment'],['alt','Alternates',''],['dir','Directors','']].map(([k,l,c])=>{const R=show.people.filter(x=>x.kind===k);return R.length?`<h2>${l}</h2><table><thead><tr><th>Name</th>${c?`<th>${c}</th>`:''}</tr></thead><tbody>${R.map(x=>`<tr><td>${esc(x.name)}</td>${c?`<td>${esc(k==='cast'?x.role:x.job)}</td>`:''}</tr>`).join('')}</tbody></table>`:''}).join('');
function printHTML(x){
 if(x==='plan'){const im=v=>STAGE.ok&&show.rows.length?STAGE.snapshot(v,1200,700):'';const a=im('iso'),f=im('front');
  return page('ground plan','landscape',headP('Unit set ground plan')+planSVG()+`<div class="pb">${headP('Unit set views &amp; inventory')}${a?`<div class="views"><figure><img src="${esc(a)}" alt=""><figcaption>Overview</figcaption></figure><figure><img src="${esc(f)}" alt=""><figcaption>From the audience</figcaption></figure></div>`:''}<h2>Inventory</h2><table><thead><tr><th>Piece</th><th>Size (w × d × h)</th><th class="n">Used</th><th class="n">In the set</th></tr></thead><tbody>${invRows().map(r=>`<tr><td>${esc(r.u.name)}</td><td>${esc(r.size)}</td><td class="n">${r.n}</td><td class="n">${r.u.qty||(r.u.cat&&CATS[r.u.cat].lim?'up to '+CATS[r.u.cat].lim+(r.u.custom?' (shared)':''):'any')}</td></tr>`).join('')}</tbody></table>${issuesP('set')}</div>`)}
 if(x==='shift')return page('set and strike','portrait',headP('Set &amp; strike plan')+SHIFT_KINDS.map(([k,l])=>{const R=show.shift.filter(y=>y.kind===k),t=shiftTotals(k);if(!R.length)return '';
  return `<h2>${l} · about ${mmss(t.longest)} of 7:00</h2><table><thead><tr><th class="ck">✓</th><th>Job</th><th>Who</th><th class="n">Time</th></tr></thead><tbody>${R.map(y=>`<tr><td>☐</td><td>${esc(y.what)}</td><td>${esc(y.who||'—')}</td><td class="n">${mmss(y.sec)}</td></tr>`).join('')}</tbody></table>
  <h2>${l}: by person</h2>${t.rows.map(([w,s])=>`<p><b>${esc(w)}</b> · ${mmss(s)}: ${R.filter(y=>(y.who||'(nobody yet)')===w).map(y=>esc(y.what)).join('; ')}</p>`).join('')}`}).join('')+issuesP('shift'));
 if(x==='tech')return page('cue sheets','portrait',headP('Lights &amp; sound')+`<p class="m">Site plot: ${show.areas} areas${show.plotNote?' · '+esc(show.plotNote):''}</p>`+
  (show.lights.length?`<h2>Added instruments and projectors (${lightCount()} / 6)</h2><table><thead><tr><th>Type</th><th>Purpose</th><th class="n">How many</th><th>Where</th><th class="n">Stand</th></tr></thead><tbody>${show.lights.map(l=>`<tr><td>${esc(l.type)}</td><td>${esc(l.use)}</td><td class="n">${l.n}</td><td>${l.pos==='down'?'Downstage':'Upstage'}</td><td class="n">${l.ht?fmtIn(l.ht):''}</td></tr>`).join('')}</tbody></table>`:'')+
  `<h2>Light cues (${cueCount()} / 50, not counting blackouts)</h2><table><thead><tr><th>Cue</th><th>Page</th><th>What happens</th><th></th></tr></thead><tbody>${show.cues.map(c=>`<tr><td><b>${esc(c.q)}</b></td><td>${esc(c.page)}</td><td>${esc(c.what)}</td><td>${c.bo?'Blackout':''}</td></tr>`).join('')}</tbody></table>`+
  `<h2>Sound cues</h2><table><thead><tr><th>Cue</th><th>What</th><th>File</th><th class="n">Length</th><th></th></tr></thead><tbody>${show.sound.map(c=>`<tr><td><b>${esc(c.q)}</b></td><td>${esc(c.what)}</td><td>${esc(c.file)}</td><td class="n">${mmss(c.len)}</td><td>${c.live?'Live music':c.local?'On the device':'<span class="err">Not saved yet</span>'}</td></tr>`).join('')}</tbody></table>`+issuesP('tech'));
 if(x==='paper'){const lv=LEVELS.filter(([k])=>show.dates[k]);return page('contest checklist','portrait',headP('Contest checklist')+
  `<h2>Contests</h2><table><tbody>${LEVELS.map(([k,l])=>`<tr><td>${esc(l)}</td><td>${show.dates[k]?esc(nameOfDate(show.dates[k])):'—'}</td></tr>`).join('')}</tbody></table>`+
  `<h2>Deadlines</h2><table><tbody>${DEADLINES.map(([k,l])=>`<tr><td class="ck">${show.paper['dl:'+k]?'☑':'☐'}</td><td>${esc(nameOfDate(show.dl[k]))}</td><td>${esc(l)}</td></tr>`).join('')}</tbody></table>`+
  `<h2>Paperwork</h2><table><thead><tr><th>Item</th>${(lv.length?lv:LEVELS.slice(0,1)).map(([,l])=>`<th class="n">${esc(l.replace(' or district',''))}</th>`).join('')}</tr></thead><tbody>${PAPER.map(([k,l,each])=>`<tr><td>${esc(l)}</td>${(lv.length?lv:LEVELS.slice(0,1)).map(([lk],i)=>`<td class="n">${each||i===0?(show.paper[each?k+':'+lk:k]?'☑':'☐'):''}</td>`).join('')}</tr>`).join('')}</tbody></table>`+
  `<div class="pb">${headP('Contestant entry list')}${peopleP()||'<p>No cast or crew yet.</p>'}</div>`+issuesP('play'))}
 if(x==='hours'){const H=show.hours.slice().sort((a,b)=>a.date<b.date?-1:1);return page('rehearsal log','portrait',headP('Rehearsal log')+`<table><thead><tr><th>Date</th><th>When</th><th class="n">Minutes</th><th>Note</th></tr></thead><tbody>${H.map(h=>`<tr><td>${esc(nameOfDate(h.date))}</td><td>${{after:'After school',day:'School day',site:'Site or tech'}[h.kind]}</td><td class="n">${h.min}</td><td>${esc(h.note)}</td></tr>`).join('')}</tbody></table>`+
  (show.runs.length?`<h2>Timed runs</h2><table><thead><tr><th>When</th><th>What</th><th class="n">Time</th><th>Note</th></tr></thead><tbody>${show.runs.map(r=>`<tr><td>${esc(new Date(r.t).toLocaleDateString())}</td><td>${TM_KIND[r.kind][0]}</td><td class="n">${mmss(r.sec)}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table>`:'')+issuesP('hours'))}
 return ''}
const PN={plan:'Ground plan',shift:'Set and strike plan',tech:'Cue sheets',paper:'Contest checklist',hours:'Rehearsal log'};
const fname=ext=>(String(show.name||'play').replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'play')+' OAP'+ext;
function blobOf(filename,data){return new Blob([data],{type:/\.html$/.test(filename)?'text/html':/\.json$/.test(filename)?'application/json':'text/csv'})}
async function dlSave(filename,data){if(dl){try{await dl.save({filename,data});status('Downloaded '+filename)}catch(e){status('Download cancelled')}return}const u=URL.createObjectURL(blobOf(filename,data)),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);status('Downloaded '+filename)}
function openPrint(html,label,file){if(!inClaude){const w=window.open(URL.createObjectURL(blobOf('p.html',html.replace('</body>','<script>addEventListener("load",()=>setTimeout(()=>print(),500))<\/script></body>'))),'_blank');if(w){status(label+' opened in a new tab to print');return}}return dlSave(fname(' '+file+'.html'),html)}
const csvQ=v=>/[",\n]/.test(String(v??''))?'"'+String(v).replace(/"/g,'""')+'"':String(v??'');
function doX(x){
 if(PN[x])return openPrint(printHTML(x),PN[x],PN[x].toLowerCase());
 if(x==='json'){const s=clone(show);delete s.owner;delete s._rev;delete s._share;return dlSave(fname('.json'),JSON.stringify(Object.assign(s,{format:'oap-lab'}),null,1))}
 if(x==='open'){$('#fileIn').value='';$('#fileIn').click()}}
function readFile(file){if(!file)return;const rd=new FileReader();rd.onload=()=>{try{const s=JSON.parse(String(rd.result||''));if(!s||!Array.isArray(s.rows)||s.app!=='oap'&&s.format!=='oap-lab')throw 0;
  const ns=normalize(Object.assign(clone(s),{id:rid(),owner:acct.user?acct.user.id:undefined,sample:false,updated:Date.now()}));lib[ns.id]=ns;openShow(ns);save();status('Opened '+file.name)}catch(e){status('That file isn’t an OAP Lab play')}};rd.readAsText(file)}
function diffShows(a,b){b=normalize(clone(b));const out=[],S=o=>JSON.stringify(o),ma=new Map((a.rows||[]).map(x=>[x.id,x])),mb=new Map((b.rows||[]).map(x=>[x.id,x]));
 (b.rows||[]).forEach(x=>{const o=ma.get(x.id);if(!o)out.push('Added '+lab(x));else if(S(o)!==S(x))out.push('Moved or changed '+lab(x))});(a.rows||[]).forEach(x=>{if(!mb.has(x.id))out.push('Removed '+lab(x))});
 [['custom','custom pieces'],['people','cast and crew'],['shift','set and strike plan'],['cues','light cues'],['sound','sound cues'],['lights','added instruments'],['hours','rehearsal log'],['runs','saved times'],['paper','paperwork'],['dates','contest dates']].forEach(([k,l])=>{if(S(a[k])!==S(b[k]))out.push('Changed the '+l)});
 ['name','playwright','publisher','school','conference','director','notes'].forEach(k=>{if((a[k]||'')!==(b[k]||''))out.push('Changed '+k)});return out}
// ---------- editing lists ----------
const COLL={people:'people',shift:'shift',lights:'lights',cues:'cues',sound:'sound',hours:'hours',runs:'runs'};
function edSet(x,f,v,c){
 if(f==='sec'||f==='len'){const n=parseSec(v);if(!isFinite(n)||n<0){status('Type a time like 1:30');return false}x[f]=Math.min(f==='sec'?900:3600,n);return true}
 if(f==='ht'){if(!String(v).trim()){x.ht=0;return true}const n=parseLen(v);if(!isFinite(n)||n<0){status('Type a height like 6′ or 72');return false}x.ht=Math.min(240,r4(n));return true}
 if(f==='n'){x.n=Math.max(1,Math.min(12,Math.floor(+v)||1));return true}
 if(f==='min'){const n=String(v).includes(':')?parseSec(v):Math.round(+v);if(!isFinite(n)||n<0){status('Type minutes like 90');return false}x.min=Math.min(720,n);return true}
 if(['bo','live','local','moving'].includes(f)){x[f]=v?1:0;return true}
 const lim={what:160,use:120,file:160,note:120,name:80,role:80,job:80,q:12,page:12}[f]||80;x[f]=S1(v,lim);return true}
function addTo(spec){const [c,k]=spec.split(':'),x={id:rid()};
 if(c==='people')Object.assign(x,{name:'',role:'',job:'',kind:k||'cast'});
 if(c==='shift')Object.assign(x,{kind:k||'set',what:'',who:'',sec:30,after:''});
 if(c==='lights')Object.assign(x,{type:LIGHT_TYPES[0],use:'',pos:'up',ht:0,moving:0,n:1});
 if(c==='cues'){const last=show.cues[show.cues.length-1],nq=last&&isFinite(+last.q)?String(+last.q+1):String(show.cues.length+1);Object.assign(x,{q:nq,page:last?last.page:'',what:'',bo:0})}
 if(c==='sound'){const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';Object.assign(x,{q:L[show.sound.length%26]+(show.sound.length>=26?Math.floor(show.sound.length/26):''),what:'',file:'',live:0,len:0,local:0})}
 // a new row needs something in it to survive cleaning; it's filled in right away
 if(c==='people')x.name='New '+(k==='crew'?'crew member':k==='alt'?'alternate':k==='dir'?'director':'cast member');
 if(c==='shift')x.what='New job';
 commit(()=>show[c].push(x));setTimeout(()=>{const e=document.getElementById(`ed-${c}-${x.id}-${c==='people'?'name':c==='shift'?'what':c==='lights'?'use':c==='cues'?'what':'what'}`);if(e){e.focus();e.select&&e.select()}},30)}
// ---------- events ----------
document.addEventListener('click',async e=>{
 const f=e.target.closest('[data-find]');if(f&&!e.target.closest('button:not([data-find])')){jump(f.dataset.find);return}
 const sv=e.target.closest('#cedSvg');if(sv&&cEd){const r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal,x=(e.clientX-r.left)/r.width*vb.width+vb.x,y=(e.clientY-r.top)/r.height*vb.height+vb.y,M=Math.max(cEd.w,cEd.h),sw=Math.max(60,cEd.w/M*300),sh=Math.max(60,cEd.h/M*300);
  const sn=(v,L)=>Math.max(0,Math.min(1,Math.round(v*L/3)*3/L));cReadForm();cEd.pts.push([sn(x/sw,cEd.w),sn(1-y/sh,cEd.h)].map(v=>Math.round(v*1000)/1000));cRedraw();return}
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
 if(t.id==='cedNew'){customOpen();return}
 if(t.id==='cedCancel'){cEd=null;renderTab();return}
 if(t.id==='cedSave'){cSave();return}
 if(t.dataset.cmode){cReadForm();cEd.mode=t.dataset.cmode;renderTab();return}
 if(t.dataset.cshape){cReadForm();cEd.pts=CSHAPES[t.dataset.cshape].map(p=>p.slice());if(!cEd.name)cEd.name=t.dataset.cshape;cRedraw();return}
 if(t.id==='cedUndo'){cEd.pts.pop();cRedraw();return}
 if(t.id==='cedClear'){cEd.pts=[];cRedraw();return}
 if(t.dataset.cedit){const d=show.custom.find(x=>x.id===t.dataset.cedit);if(d)customOpen(d);return}
 if(t.dataset.cplace){const k='c_'+t.dataset.cplace;if(STAGE.ok){STAGE.choose(k);$('#benchBand').scrollIntoView({block:'start',behavior:'smooth'});status('Click the stage to place it')}return}
 if(t.dataset.cdel){const id=t.dataset.cdel;if(cArm!==id){cArm=id;renderTab();return}cArm=null;commit(()=>{show.custom=show.custom.filter(x=>x.id!==id);show.rows=show.rows.filter(p=>p.k!=='c_'+id)});return}
 if(t.dataset.add){if(!readOnly())addTo(t.dataset.add);return}
 if(t.dataset.del){const [c,id]=t.dataset.del.split('|');if(COLL[c]&&!readOnly())commit(()=>{show[c]=show[c].filter(x=>x.id!==id)});return}
 if(t.dataset.sizereset){const k=t.dataset.sizereset;commit(()=>{delete show.sizes[k]});return}
 if(t.id==='impStart'){startImport();return}if(t.id==='impCancel'){imp=null;renderTab();return}
 if(t.dataset.impgo){const s=imp&&imp.shows.find(x=>x.id===t.dataset.impgo);if(s)importSM(s);return}
 if(t.id==='pplPasteGo'){const lines=$('#pplPaste').value.split(/\r?\n/).map(l=>l.split(l.includes('\t')?'\t':',').map(x=>x.trim())).filter(c=>c[0]);if(!lines.length){status('Paste a list first');return}
  const kindOf=v=>{v=low(v);return /^crew|tech/.test(v)?'crew':/^alt/.test(v)?'alt':/^dir/.test(v)?'dir':'cast'};
  commit(()=>lines.forEach(c=>{const kind=kindOf(c[2]);show.people.push({id:rid(),name:S1(c[0],80),kind,role:kind==='cast'?S1(c[1],80):'',job:kind!=='cast'?S1(c[1],80):''})}));status(`Added ${lines.length} ${lines.length===1?'person':'people'}`);return}
 if(t.dataset.timer){tm={kind:t.dataset.timer,start:0,acc:0,run:false,iv:null};tab='time';header();renderTab();$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.tmk){if(tm.run)return;clearInterval(tm.iv);tm={kind:t.dataset.tmk,start:0,acc:0,run:false,iv:null};renderTime();return}
 if(t.id==='tmStart'){tmToggle();return}
 if(t.id==='tmReset'){tm.acc=0;tm.run=false;clearInterval(tm.iv);tmPaint();return}
 if(t.id==='tmSave'){const s=Math.round(tmNow());if(!s)return;commit(()=>show.runs.push({id:rid(),kind:tm.kind,sec:s,t:Date.now(),note:''}),true);tm.acc=0;renderTime();status(`Saved ${TM_KIND[tm.kind][0].toLowerCase()} time ${mmss(s)}`);return}
 if(t.id==='hrAdd'){const d=$('#hrDate').value,k=$('#hrKind').value,mv=$('#hrMin').value,mn=mv.includes(':')?parseSec(mv):Math.round(+mv);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){status('Pick a date');return}if(!(mn>0)){status('Type how many minutes, like 90');$('#hrMin').focus();return}
  commit(()=>show.hours.push({id:rid(),date:d,kind:k,min:Math.min(720,mn),note:S1($('#hrNote').value.trim(),120)}));status('Logged '+mn+' minutes');return}
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.ed){const [c,id,f]=t.dataset.ed.split('|'),v=t.type==='checkbox'?t.checked:t.value;if(!COLL[c])return;let ok=true;
  commit(()=>{const x=show[c].find(y=>y.id===id);if(x)ok=edSet(x,f,v,c)},f!=='kind');if(!ok)keepFocus(renderTab);else if(f!=='kind'&&f!=='name')keepFocus(renderTab);return}
 if(t.dataset.paper){const k=t.dataset.paper,v=t.checked;commit(()=>{if(v)show.paper[k]=1;else delete show.paper[k]},true);return}
 if(t.dataset.date){const k=t.dataset.date,v=t.value;commit(()=>{show.dates[k]=v},false);return}
 if(t.dataset.dl){const k=t.dataset.dl,v=t.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;commit(()=>{show.dl[k]=v});return}
 if(t.dataset.stage){const k=t.dataset.stage,n=parseLen(t.value),lim={w:[240,960],d:[144,720],apron:[0,240]}[k];if(!(n>=lim[0]&&n<=lim[1])){status(`Type a size between ${fmtFt(lim[0])} and ${fmtFt(lim[1])}`);t.value=fmtFt(show.stage[k]);return}commit(()=>{show.stage[k]=r4(n)},true);t.value=fmtFt(show.stage[k]);return}
 if(t.dataset.size){const [k,a]=t.dataset.size.split('|'),n=parseLen(t.value);if(!(n>=1&&n<=240)){status('Type a size like 4′ or 48');t.value=fmtFt(sizeOf(k)[a]);return}commit(()=>{const o=show.sizes[k]=show.sizes[k]||{};if(Math.abs(n-UNIT[k][a])<0.01)delete o[a];else o[a]=r4(n);if(!Object.keys(o).length)delete show.sizes[k]},false);return}
 if(t.id==='areas'){const v=+t.value;commit(()=>{show.areas=v},true);return}
 if(t.dataset.s){const k=t.dataset.s,v=k==='notes'||k==='plotNote'?t.value.slice(0,4000):t.value.trim();commit(()=>{show[k]=v},true);return}
 if(t.id==='fileIn'){readFile(t.files[0]);return}
 if(t.id==='cedFile'){cImage(t.files[0]);return}
 if(['cedW','cedH','cedD','cedColor','cedName','cedCat'].includes(t.id)&&cEd){cReadForm();if(t.id==='cedCat'){renderTab();return}if(cEd.mode==='draw')cRedraw();return}
@@CMODE@@
});
@@INPUT@@
document.addEventListener('keydown',e=>{const t=e.target,typing=/INPUT|SELECT|TEXTAREA/.test(t.tagName);
 if(e.key==='Enter'&&t.id==='em'){$('#emSend').click();return}
 if(e.key==='Enter'&&t.id==='emCode'){$('#emVerify').click();return}
 if(e.key==='Enter'&&t.id==='verLabel'){$('#verSave').click();return}
 if(e.key==='Enter'&&t.id==='hrMin'){$('#hrAdd').click();return}
 if(e.key===' '&&tab==='time'&&!typing&&!e.target.closest('button')){e.preventDefault();tmToggle();return}
 if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!e.shiftKey&&!typing){e.preventDefault();undo()}
 if(e.key==='Escape'){$('#menu').open=false;$('#acctMenu').open=false}
 if(e.key==='Enter'&&t.id==='joinCode')$('#joinBtn').click();
 if(e.key==='Enter'&&t.id==='joinShowCode')$('#joinShow').click();
 if(e.key==='Enter'&&t.id==='newCls')$('#newClsBtn').click();
 if(e.key==='Enter'&&t.id==='rvText')$('#rvAdd').click();
});
// ---------- tutorial ----------
const TUT=[
 {id:'start',t:'Start here',i:'A quick tour, and a play to practice on.',s:[
  {id:'pick',t:'Pick a play to practice on',d:'Start a fresh play, or explore the sample: an Our Town set with two rule breaks for the Check page to find.',btn:'<button class="btn sm pri" id="tutNew">Start a practice play</button><button class="btn sm" id="tutSample">Open the sample play</button>',done:()=>!show.sample},
  {id:'save',t:'Save your work',d:'Sign in so your plays save to your account. It’s the same account as all the other labs.',go:[null,'#signinBtn'],done:()=>mode()!=='local'}]},
 {id:'set',t:'Plan the unit set',i:'Place the 28 gray pieces the way they’ll stand at contest.',s:[
  {id:'place',t:'Place pieces',d:'Pick a piece beside the stage, press <b>R</b> to turn it, and click the floor. Click on top of a platform to stack. The counts show what’s left in the set.',go:[null,'#benchBand'],done:()=>show.rows.length>=4},
  {id:'actor',t:'Add actors',d:'Actor markers check the height rules: no actors on anything over 6′, and none under a piece over 4′ with someone on it.',go:[null,'#benchBand'],done:()=>show.rows.some(p=>p.k==='actor')},
  {id:'plan',t:'Print the ground plan',d:'A top view with heights on every piece, the curtain line, and an inventory.',go:['set','[data-x=plan]']}]},
 {id:'run',t:'Run it in 7 minutes',i:'Set up and strike in 7 minutes each, and the play in 18 to 40.',s:[
  {id:'people',t:'List the cast and crew',d:'Import them from SM Lab, paste a list, or type them in. Give every crew member a tech assignment.',go:['people'],done:()=>show.people.length>0},
  {id:'shift',t:'Plan the set up and strike',d:'Give every job to someone. The busiest person’s total is about how long it takes.',go:['shift'],done:()=>show.shift.length>0},
  {id:'timer',t:'Time a practice run',d:'The timer gives the same warnings UIL’s timekeepers do. Save each time to track progress.',go:['time','#tmStart'],done:()=>show.runs.length>0}]},
 {id:'finish',t:'Get ready for contest',i:'Paperwork, tech and the rules.',s:[
  {id:'paper',t:'Add contest dates and tick off paperwork',d:'The checklist shows what each level needs and when the entry is due.',go:['play','#dt-zone'],done:()=>Object.values(show.dates).some(Boolean)},
  {id:'tech',t:'List added lights and cues',d:'Up to 6 added instruments or projectors, and 50 light cues.',go:['tech']},
  {id:'chk',t:'Fix every error on the Check page',d:'Errors are rules that could keep the company from advancing.',go:['check'],done:()=>!check().some(i=>i.lvl==='error')},
  {id:'turnin',t:'Join your class and turn it in',d:'Open the menu under your name and choose <b>My classes &amp; grading</b>. Join with your teacher’s class code, then turn in your plan.',go:['acct','#acctName']}]}];
const GLOSS=[['Unit set','The 28 medium-gray pieces every UIL company uses: platforms, cubes, ramps, steps, pylons and folding flats.'],['Pylon','A tall 1′ × 1′ column from the unit set, in 4′, 6′ and 8′ heights.'],['Curtain line','Where the main curtain falls. In front of it, the set can be at most 6′ high.'],['Set up and strike','Putting the set on stage before the play and taking it off after. UIL gives 7 minutes for each.'],['Integrity script','Your script with the text you use highlighted and every cut struck through, shown at the site rehearsal.'],['Site rehearsal','Your 40 or more minutes on the contest stage to set lights, sound and spacing.'],['Contest manager','The person who runs the contest and approves anything unusual at the site rehearsal.'],['Critic judge','The adjudicator who ranks the plays and gives the critique.'],['Alternate','A student entered to step in if someone can’t perform.'],['Spike marks','Tape on the floor that shows where each piece goes. At UIL, nothing that peels paint goes on the unit set itself.'],['Ground plan','A view of the set from above, drawn to scale, with the audience at the bottom.']];
const PRINT_DOCS=[['plan','Ground plan',1],['shift','Set and strike plan',1],['tech','Cue sheets',0],['paper','Contest checklist',0],['hours','Rehearsal log',0]].map(([k,l,d])=>[k,l,()=>printHTML(k),d]);
function oapState(){return show}
function oapProbe(x,y){return STAGE._probe(x,y)}
