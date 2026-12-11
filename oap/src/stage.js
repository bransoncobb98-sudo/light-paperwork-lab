// ---------- the 3D stage: place the UIL unit set ----------
// Pieces live in show.rows. Every change goes through benchCan() / benchBefore() / benchAfter(),
// so undo, saving, sharing and read-only views work like the other labs.
const STAGE=(function(){
'use strict';
const $=id=>document.getElementById('u-'+id);
const api0={ok:false,sync(){},resize(){},setRO(){},select(){},snapshot(){return ''},selected(){return []}};
if(!window.THREE){const e=$('loadErr');if(e)e.hidden=false;return api0}
let pieces=[],mode='place',spec={k:'plat48',r:0,o:0,f:'flat',s:[36,18,24]},selIds=new Set(),ro=false,curShow=null,carrying=null,ghostOK=false,ghostP=null,dirty=true,errIds=new Set();
const SNAP=6;
const host=$('stage');let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch(e){const er=$('loadErr');if(er){er.hidden=false;er.textContent='This browser can’t show 3D (WebGL is off). The ground plan, checks and every other page still work.'}return api0}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));host.appendChild(renderer.domElement);const cv=renderer.domElement;
renderer.setClearColor(new THREE.Color('#eef1f7'));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,1,20000);
scene.add(new THREE.HemisphereLight(0xffffff,0x8a8f99,0.85));const sun=new THREE.DirectionalLight(0xffffff,0.5);sun.position.set(300,600,500);scene.add(sun);const sun2=new THREE.DirectionalLight(0xffffff,0.2);sun2.position.set(-400,300,-200);scene.add(sun2);
const floorGroup=new THREE.Group(),pieceGroup=new THREE.Group(),ghost=new THREE.Group();scene.add(floorGroup,pieceGroup,ghost);
const cam={t:new THREE.Vector3(0,0,-120),r:900,th:Math.PI/2+0.6,ph:0.95};
function applyCam(){cam.ph=Math.min(Math.PI/2-0.001,Math.max(0.02,cam.ph));cam.r=Math.min(6000,Math.max(60,cam.r));const sp=Math.sin(cam.ph);
 camera.position.set(cam.t.x+cam.r*sp*Math.cos(cam.th),cam.t.y+cam.r*Math.cos(cam.ph),cam.t.z+cam.r*sp*Math.sin(cam.th));camera.lookAt(cam.t);camera.updateMatrixWorld();dirty=true}
function resize(){const w=host.clientWidth||1,h=host.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true}
new ResizeObserver(resize).observe(host);
const COL={unit:0x9a9ea4,prop:0xb08660,actor:0x4f6fd0},LINE=0x3a3f48,SEL=0x2236a8,BAD=0xc8005a;
// ---------- the stage floor ----------
function buildFloor(){while(floorGroup.children.length)floorGroup.remove(floorGroup.children[0]);const st=show.stage,W=st.w,D=st.d,A=st.apron;
 const f=new THREE.Mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshLambertMaterial({color:0xd9d3c7}));f.rotation.x=-Math.PI/2;f.position.set(0,-0.05,-D/2);floorGroup.add(f);
 if(A>0){const a=new THREE.Mesh(new THREE.PlaneGeometry(W,A),new THREE.MeshLambertMaterial({color:0xe7e1d4}));a.rotation.x=-Math.PI/2;a.position.set(0,-0.05,A/2);floorGroup.add(a)}
 const g=[];for(let x=-W/2;x<=W/2+0.1;x+=12)g.push(x,0,-D,x,0,A);for(let z=-D;z<=A+0.1;z+=12)g.push(-W/2,0,z,W/2,0,z);
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(g,3));floorGroup.add(new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0xc4bdae})));
 // curtain line and proscenium
 const cl=new THREE.Mesh(new THREE.BoxGeometry(W,0.4,2),new THREE.MeshBasicMaterial({color:BAD}));cl.position.set(0,0.2,0);floorGroup.add(cl);
 for(const sx of [-1,1]){const pr=new THREE.Mesh(new THREE.BoxGeometry(12,4,12),new THREE.MeshLambertMaterial({color:0x2a2f3a}));pr.position.set(sx*(W/2+6),2,-6);floorGroup.add(pr)}
 dirty=true}
// ---------- meshes ----------
function meshFor(p,color,lineCol,opacity){const u=UNIT[p.k],[X,Y,Z]=localDims(p),inner=new THREE.Group(),outer=new THREE.Group();
 const mat=new THREE.MeshLambertMaterial({color,transparent:opacity<1,opacity}),lm=new THREE.LineBasicMaterial({color:lineCol,transparent:opacity<1,opacity:Math.min(1,opacity+0.2)});
 const add=(geo,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.userData.id=p.id;inner.add(m);const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo),lm);e.position.copy(m.position);inner.add(e);return m};
 if(u.shape==='ramp'){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(X,0);sh.lineTo(X,Y);sh.lineTo(0,0);const geo=new THREE.ExtrudeGeometry(sh,{depth:Z,bevelEnabled:false});add(geo,0,0,0)}
 else if(u.shape==='tree'){const tr=Math.max(1.5,Math.min(X,Z)*0.08),th=Y*0.35;add(new THREE.CylinderGeometry(tr,tr,th,8),X/2,th/2,Z/2);const fol=new THREE.Mesh(new THREE.ConeGeometry(Math.min(X,Z)/2,Y-th*0.6,10),new THREE.MeshLambertMaterial({color:0x5f8f4a,transparent:opacity<1,opacity}));fol.position.set(X/2,th*0.4+(Y-th*0.6)/2,Z/2);fol.userData.id=p.id;inner.add(fol)}
 else if(u.shape==='fence'){const long=X>=Z,L=long?X:Z,n=Math.max(2,Math.round(L/24)+1),t=Math.min(X,Z);for(let i=0;i<n;i++){const c=t/2+(L-t)*i/(n-1);add(new THREE.BoxGeometry(long?t*0.6:t,Y,long?t:t*0.6),long?c:X/2,Y/2,long?Z/2:c)}
  for(const yy of [Y*0.3,Y*0.8])add(new THREE.BoxGeometry(long?L:t*0.5,2,long?t*0.5:L),X/2,yy,Z/2)}
 else if(u.shape==='ladder'){const leg=1.5,steps=Math.max(2,Math.round(Y/12));for(const x of [0,X-leg])for(const back of [0,1]){const g=new THREE.BoxGeometry(leg,Math.hypot(Y,Z/2),leg);const m=add(g,x+leg/2,Y/2,back?Z*0.75:Z*0.25);m.rotation.x=(back?-1:1)*Math.atan2(Z/2,Y)}
  for(let i=1;i<=steps;i++){const y=Y*i/(steps+0.0001)-(i===steps?1:0),z=Z*0.5*(1-y/Y)*0.5;add(new THREE.BoxGeometry(X,1,3.5),X/2,Math.min(y,Y-1),Z/2-z)}}
 else if(u.shape==='custom'){const c=customOf(p.k);
  if(c&&c.img){const tex=texFor(c),m2=new THREE.MeshLambertMaterial({map:tex,transparent:true,alphaTest:0.4,side:THREE.DoubleSide,opacity});const pl=new THREE.Mesh(new THREE.PlaneGeometry(X,Y),m2);pl.position.set(X/2,Y/2,Z/2);pl.userData.id=p.id;inner.add(pl);
   if(opacity<1){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(X,Y,Z)),lm);e.position.set(X/2,Y/2,Z/2);inner.add(e)}}
  else{const pts=(c&&c.pts)||[[0,0],[1,0],[1,1],[0,1]],sh=new THREE.Shape();pts.forEach(([a,b],i)=>i?sh.lineTo(a*X,b*Y):sh.moveTo(a*X,b*Y));sh.closePath();add(new THREE.ExtrudeGeometry(sh,{depth:Z,bevelEnabled:false}),0,0,0)}}
 else if(u.actor){const body=new THREE.CylinderGeometry(X/2-1,X/2-1,Y-12,16);add(body,X/2,(Y-12)/2,Z/2);add(new THREE.SphereGeometry(6,14,10),X/2,Y-6,Z/2)}
 else localParts(p).forEach(b=>{const s=[0,1,2].map(i=>Math.max(0.2,b.max[i]-b.min[i]));add(new THREE.BoxGeometry(s[0],s[1],s[2]),b.min[0]+s[0]/2,b.min[1]+s[1]/2,b.min[2]+s[2]/2)});
 inner.position.set(-X/2,0,-Z/2);outer.add(inner);outer.rotation.y=(p.r||0)*Math.PI/2;const odd=(p.r||0)%2;outer.position.set(p.p[0]+(odd?Z:X)/2,p.p[1],p.p[2]+(odd?X:Z)/2);outer.userData.id=p.id;return outer}
let meshes=[];
// pictures students upload for custom pieces, loaded once each
const texCache=new Map();function texFor(c){const k=c.id+':'+c.img.length;if(!texCache.has(k)){const t=new THREE.TextureLoader().load(c.img,()=>{dirty=true});texCache.set(k,t)}return texCache.get(k)}
function colorOf(p){const u=UNIT[p.k];if(u.actor)return COL.actor;if(u.custom){const c=customOf(p.k);return c?parseInt(c.color.slice(1),16):COL.prop}if(u.shape==='tree')return 0x7a5a3a;if(u.cat==='ladder')return 0xb9bec6;if(u.prop)return COL.prop;if(u.cat==='scenery'||u.cat==='capital')return 0xc2bfb6;return COL.unit}
function rebuild(){while(pieceGroup.children.length)pieceGroup.remove(pieceGroup.children[0]);meshes=[];
 for(const p of pieces){if(carrying&&carrying.has(p.id))continue;const u=UNIT[p.k],g=meshFor(p,colorOf(p),selIds.has(p.id)?SEL:errIds.has(p.id)?BAD:LINE,1);
  if(selIds.has(p.id))g.traverse(o=>{if(o.isMesh){o.material.emissive=new THREE.Color(SEL);o.material.emissiveIntensity=0.35}});pieceGroup.add(g);g.traverse(o=>{if(o.isMesh)meshes.push(o)})}
 dirty=true}
// ---------- placing ----------
const ray=new THREE.Raycaster(),ground=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function castFrom(e){const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera)}
function pick(e){castFrom(e);const h=ray.intersectObjects(meshes,false);if(h.length)return {id:h[0].object.userData.id,pt:h[0].point};const v=new THREE.Vector3();if(ray.ray.intersectPlane(ground,v))return {id:null,pt:v};return null}
const snap=v=>Math.round(v/SNAP)*SNAP;
const others=skip=>pieces.filter(q=>!(skip&&skip.has(q.id)));
// how high a piece sits: on top of whatever unit set (or furniture box) is under its footprint
function restHeight(trial,skip){const mine=partsOf(Object.assign({},trial,{p:[trial.p[0],0,trial.p[2]]})),u=UNIT[trial.k];let y=0;
 for(const q of others(skip)){const qu=UNIT[q.k];if(qu.actor)continue;for(const b of partsOf(q)){if(!(b.top||u.actor&&qu.shape==='ramp'))continue;if(mine.some(c=>ovlXZ(b,c,0.01)))y=Math.max(y,b.max[1])}}return y}
function fits(trial,skip){const A=partsOf(trial);for(const q of others(skip)){if(q.id===trial.id)continue;const B=partsOf(q);if(A.some(a=>B.some(b=>ovl(a,b,0.05))))return false}return true}
function left(k){const u=UNIT[k],live=pieces.filter(p=>!(carrying&&carrying.has(p.id)));if(u.qty)return u.qty-live.filter(p=>p.k===k).length;const C=u.cat&&CATS[u.cat];if(C&&C.lim)return C.lim-live.filter(p=>catOf(p)===u.cat).length;return Infinity}
function trialAt(pt,hitId){const base=carrying?pieces.find(p=>carrying.has(p.id)):null,s=base?Object.assign({},base):{id:'ghost',k:spec.k,r:spec.r,o:UNIT[spec.k].tip?spec.o:0,f:spec.f,s:spec.s.slice(),p:[0,0,0]};
 const [X,,Z]=localDims(s),odd=s.r%2,w=odd?Z:X,d=odd?X:Z;s.p=[snap(pt.x-w/2),0,snap(pt.z-d/2)];
 // pointing at a piece: keep the new one on top of it, lined up with its edges, so stacking is easy
 const hp=hitId&&pieces.find(q=>q.id===hitId);if(hp&&UNIT[hp.k].support&&!UNIT[s.k].actor||hp&&UNIT[s.k].actor){const b=boxOf(hp);if(w<=b.max[0]-b.min[0])s.p[0]=Math.min(Math.max(s.p[0],b.min[0]),b.max[0]-w);if(d<=b.max[2]-b.min[2])s.p[2]=Math.min(Math.max(s.p[2],b.min[2]),b.max[2]-d)}
 s.p[1]=restHeight(s,carrying);return s}
function showGhost(s){while(ghost.children.length)ghost.remove(ghost.children[0]);ghostP=s;if(!s){dirty=true;return}
 ghostOK=fits(s,carrying)&&(carrying||left(s.k)>0);ghost.add(meshFor(s,ghostOK?SEL:BAD,ghostOK?SEL:BAD,0.45));
 const b=boxOf(s);$('readout').textContent=`${pieceName(s)} · ${fmtFt(b.max[1])} high${s.p[1]?' (on top, '+fmtFt(s.p[1])+' up)':''}${ghostOK?'':carrying||left(s.k)>0?' · something is in the way':' · none left in the unit set'}`;$('readout').className=ghostOK?'':'bad';dirty=true}
function changed(){show.rows=pieces;rebuild();renderSel();renderFoot();benchAfter()}
function placeGhost(){if(!ghostP||!ghostOK||ro)return;if(!benchCan())return;benchBefore();
 if(carrying){const id=[...carrying][0],p=pieces.find(x=>x.id===id);p.p=ghostP.p.slice();carrying=null;selIds=new Set([id]);setMode('select')}
 else{const p=cleanPiece(Object.assign({},ghostP,{id:rid()}));pieces.push(p)}
 changed();if(mode==='place')showGhost(null)}
// ---------- selection ----------
function sel1(){return selIds.size===1?pieces.find(p=>selIds.has(p.id)):null}
function deleteSel(){if(!selIds.size||ro||!benchCan())return;benchBefore();pieces=pieces.filter(p=>!selIds.has(p.id));selIds.clear();changed()}
function dupSel(){const p=sel1();if(!p||ro)return;if(left(p.k)<=0){status('The unit set has no more '+UNIT[p.k].name+'s');return}carryNew(Object.assign({},p))}
function carryNew(base){spec={k:base.k,r:base.r,o:base.o,f:base.f||'flat',s:(base.s||spec.s).slice()};syncSpecUI();setMode('place')}
function moveSel(){const p=sel1();if(!p||ro)return;carrying=new Set([p.id]);setMode('place');rebuild();$('readout').textContent='Click where '+lab(p)+' goes. Esc cancels.'}
function turnSel(dr,dO){const p=sel1();if(!p||ro||!benchCan())return;const u=UNIT[p.k];const t=Object.assign({},p,{r:(p.r+(dr||0))%4,o:dO?(u.tip?(p.o+1)%3:0):p.o});
 const b0=boxOf(p);t.p=[p.p[0],p.p[1],p.p[2]];const b1=boxOf(t);t.p[0]+=snap(((b0.min[0]+b0.max[0])-(b1.min[0]+b1.max[0]))/2);t.p[2]+=snap(((b0.min[2]+b0.max[2])-(b1.min[2]+b1.max[2]))/2);
 if(!fits(t,new Set([p.id]))){status('No room to turn it there. Move it first.');return}benchBefore();Object.assign(p,{r:t.r,o:t.o,p:t.p});changed()}
function nudge(dx,dz){const ps=pieces.filter(p=>selIds.has(p.id));if(!ps.length||ro||!benchCan())return;const sk=new Set(ps.map(p=>p.id));
 const moved=ps.map(p=>Object.assign({},p,{p:[p.p[0]+dx,p.p[1],p.p[2]+dz]}));moved.forEach(m=>{m.p[1]=restHeight(m,sk)});
 if(!moved.every(m=>fits(m,sk))){status('Something is in the way');return}benchBefore();ps.forEach((p,i)=>{p.p=moved[i].p});changed()}
function renderSel(){const box=$('selBox'),p=sel1();box.hidden=!selIds.size||!!carrying;if(box.hidden)return;
 if(!p){$('selName').textContent=selIds.size+' pieces selected';$('selEdit').innerHTML='';return}
 const u=UNIT[p.k],b=boxOf(p);$('selName').textContent=pieceName(p)+' · top at '+fmtFt(b.max[1]);
 $('selEdit').innerHTML=(ro?'':`<label>Label<input id="u-selLabel" value="${esc(p.label||'')}" maxlength="40" placeholder="${u.actor?'Character':'Optional, e.g. Kitchen table'}"></label>`+
  (u.shape==='flat'?`<label>Fold<select id="u-selFold">${FOLDS[p.k].map(([k,l])=>`<option value="${k}"${(p.f||'flat')===k?' selected':''}>${l}</option>`).join('')}</select></label>`:'')+
  (u.resize?`<div class="bfields three">${['Width','Height','Depth'].map((l,i)=>`<label>${l}<input id="u-selS${i}" value="${esc(fmtIn(p.s[[0,1,2][i]]))}"></label>`).join('')}</div>`:'')+
  `<div class="bbtns"><button id="u-selTurn" title="Turn (R)">Turn 90°</button>${u.tip?`<button id="u-selTip" title="Tip over (T)">${u.pylon?'Stand / lay down':'Tip over'}</button>`:''}</div><div class="bbtns"><button id="u-selMove" title="Move (M)">Move</button><button id="u-selDup" title="Duplicate (C)">Duplicate</button><button id="u-selDel" title="Delete (Del)">Delete</button></div>`)}
function renderFoot(){const used=pieces.filter(p=>UNIT[p.k].qty).length,b=pieces.length?Math.max(...pieces.filter(p=>!UNIT[p.k].actor).map(p=>boxOf(p).max[1]),0):0;
 $('foot').innerHTML=`<span>Unit set used <b>${used} / ${SET_TOTAL}</b></span><span>Tallest <b class="${b>LIMITS.stack?'err':''}">${b?fmtFt(b):'—'}</b></span>`;renderCat()}
function renderCat(){const B=k=>{const u=UNIT[k],n=left(k),C=u.cat&&CATS[u.cat];return `<button data-uk="${k}" aria-pressed="${spec.k===k&&mode==='place'&&!carrying}"${!ro&&n<=0?' class="out"':''} title="${esc(u.name+(C?' · '+C.note:''))}">${esc(u.short)}<small>${u.qty||(C&&C.lim)?Math.max(0,n)+' left':u.actor?'marker':'any'}</small></button>`};
 const K=unitKeys(),G=[['Unit set',K.filter(k=>UNIT[k].qty)],['Doors &amp; windows',K.filter(k=>UNIT[k].shape==='door')],['Scenery &amp; props',K.filter(k=>!UNIT[k].qty&&UNIT[k].shape!=='door'&&!UNIT[k].custom)],['Your pieces',K.filter(k=>UNIT[k].custom)]];
 $('cat').innerHTML=G.map(([l,ks])=>`<p class="ucath">${l}</p>${ks.map(B).join('')}`).join('')+(ro?'':`<button class="ucnew" id="u-custom">+ Draw or upload a piece</button>`)}
function syncSpecUI(){const u=UNIT[spec.k];$('specName').textContent=u.name+(u.qty?` · ${Math.max(0,left(spec.k))} of ${u.qty} left`:u.lim?` · ${Math.max(0,left(spec.k))} of ${u.lim} left`:'');
 $('specOpts').innerHTML=`<div class="bbtns"><button id="u-rot" title="R">Turn 90° <kbd>R</kbd></button>${u.tip?`<button id="u-tip" title="T">${(u.pylon?['Standing','Lying down','Lying down, turned']:['Standing','On long edge','On end'])[spec.o]} <kbd>T</kbd></button>`:''}</div>`+
  (u.shape==='flat'?`<label>Fold<select id="u-fold">${FOLDS[spec.k].map(([k,l])=>`<option value="${k}"${spec.f===k?' selected':''}>${l}</option>`).join('')}</select></label>`:'')+
  (u.resize?`<div class="bfields three">${['Width','Height','Depth'].map((l,i)=>`<label>${l}<input id="u-specS${i}" value="${esc(fmtIn(spec.s[i]))}"></label>`).join('')}</div>`:'');renderCat()}
function setMode(m){mode=m;$('modePlace').setAttribute('aria-pressed',m==='place');$('modeSelect').setAttribute('aria-pressed',m==='select');if(m==='select'){showGhost(null);$('readout').textContent=''}
 $('hint').textContent=m==='place'?'Click the floor or a platform to place. R turns, T tips. Drag to look around, scroll to zoom.':'Click a piece to select it (Shift adds). Arrows nudge 6″. Del removes. Drag to look around.';renderCat();rebuild();renderSel()}
// ---------- views ----------
function bounds(){const st=show.stage,mn=[-st.w/2,0,-st.d],mx=[st.w/2,96,st.apron];for(const p of pieces){const b=boxOf(p);for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],b.min[i]);mx[i]=Math.max(mx[i],b.max[i])}}return {mn,mx}}
function view(name){const b=bounds();cam.t.set((b.mn[0]+b.mx[0])/2,0,(b.mn[2]+b.mx[2])/2);cam.r=Math.max(b.mx[0]-b.mn[0],b.mx[2]-b.mn[2])*1.25;
 const V={iso:[Math.PI/2+0.6,0.95],front:[Math.PI/2,1.32],top:[Math.PI/2,0.02],left:[Math.PI,1.2],right:[0,1.2]}[name]||[Math.PI/2+0.6,0.95];cam.th=V[0];cam.ph=V[1];applyCam()}
function snapshot(name,w,h){const sel0=selIds;selIds=new Set();rebuild();ghost.visible=false;renderer.setPixelRatio(1);renderer.setSize(w,h,false);
 const b=bounds(),c=new THREE.Vector3((b.mn[0]+b.mx[0])/2,(b.mn[1]+b.mx[1])/2,(b.mn[2]+b.mx[2])/2);let cam2;
 if(name==='iso'){cam2=new THREE.PerspectiveCamera(32,w/h,1,20000);const r=Math.max(b.mx[0]-b.mn[0],b.mx[2]-b.mn[2])*0.92;cam2.position.set(c.x+r*0.45,c.y+r*0.62,c.z+r*0.75);cam2.lookAt(c)}
 else{const X=b.mx[0]-b.mn[0],Y=b.mx[1]-b.mn[1],Z=b.mx[2]-b.mn[2],e={front:[X,Y],top:[X,Z],left:[Z,Y],right:[Z,Y]}[name],k=1.06;let hw=e[0]/2*k,hh=e[1]/2*k;if(hw/hh>w/h)hh=hw*h/w;else hw=hh*w/h;
  cam2=new THREE.OrthographicCamera(-hw,hw,hh,-hh,1,40000);const D=10000,dir={front:[0,0,1],top:[0,1,0],left:[-1,0,0],right:[1,0,0]}[name];cam2.position.set(c.x+dir[0]*D,c.y+dir[1]*D,c.z+dir[2]*D);if(name==='top')cam2.up.set(0,0,-1);cam2.lookAt(c)}
 cam2.updateMatrixWorld();renderer.setClearColor(0xffffff);renderer.render(scene,cam2);let url='';try{url=renderer.domElement.toDataURL('image/png')}catch(e){}
 renderer.setClearColor(new THREE.Color('#eef1f7'));ghost.visible=true;selIds=sel0;rebuild();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));resize();applyCam();return url}
// ---------- pointer input ----------
let drag=null;const ptrs=new Map();let pinch=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){const a=[...ptrs.values()];pinch={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,r:cam.r};drag=null;return}
 drag={x:e.clientX,y:e.clientY,moved:false,pan:e.button===2||e.shiftKey&&mode!=='select',btn:e.button}});
cv.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&ptrs.size===2){const a=[...ptrs.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;cam.r=pinch.r*pinch.d/d;applyCam();return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>5)drag.moved=true;
  if(drag.moved){drag.x=e.clientX;drag.y=e.clientY;if(drag.pan){const k=cam.r/600,f=new THREE.Vector3(Math.cos(cam.th),0,Math.sin(cam.th)),rt=new THREE.Vector3(-f.z,0,f.x);cam.t.addScaledVector(rt,dx*k).addScaledVector(f,-dy*k)}else{cam.th+=dx*0.006;cam.ph-=dy*0.006}applyCam();return}}
 if(mode==='place'&&!ro){const h=pick(e);showGhost(h?trialAt(h.pt,h.id):null)}});
function up(e){ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;const d=drag;drag=null;if(!d||d.moved||d.btn===2)return;
 if(mode==='place'){if(ro)return;const h=pick(e);if(h){showGhost(trialAt(h.pt,h.id));placeGhost()}return}
 const h=pick(e);if(h&&h.id){if(e.shiftKey){selIds.has(h.id)?selIds.delete(h.id):selIds.add(h.id)}else selIds=new Set([h.id]);benchSelected(h.id)}else{selIds.clear();benchSelected(null)}rebuild();renderSel()}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null;pinch=null});
cv.addEventListener('pointerleave',()=>{if(mode==='place')showGhost(null)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();cam.r*=Math.exp(e.deltaY*0.0012);applyCam()},{passive:false});
// ---------- buttons and keys ----------
const band=document.getElementById('benchBand');
band.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.uk){if(ro)return;carrying=null;spec.k=t.dataset.uk;if(UNIT[spec.k].resize)spec.s=[UNIT[spec.k].w,UNIT[spec.k].h,UNIT[spec.k].d];if(!UNIT[spec.k].tip)spec.o=0;if(UNIT[spec.k].shape!=='flat')spec.f='flat';syncSpecUI();setMode('place');return}
 if(t.dataset.uview){view(t.dataset.uview);return}
 const id=t.id.replace(/^u-/,'');
 if(id==='custom'){if(typeof customOpen==='function')customOpen();return}
 if(id==='modePlace'){if(!ro){carrying=null;setMode('place')}return}if(id==='modeSelect'){carrying=null;setMode('select');return}
 if(id==='undo'){undo();return}
 if(id==='clear'){if(!pieces.length||ro||!benchCan())return;if(t.dataset.arm!=='1'){t.dataset.arm='1';t.textContent='Click again to clear';setTimeout(()=>{t.dataset.arm='';t.textContent='Clear all'},2500);return}benchBefore();pieces=[];selIds.clear();changed();t.dataset.arm='';t.textContent='Clear all';return}
 if(id==='rot'){spec.r=(spec.r+1)%4;syncSpecUI();return}
 if(id==='tip'){spec.o=(spec.o+1)%3;syncSpecUI();return}
 if(id==='selTurn')return turnSel(1,0);if(id==='selTip')return turnSel(0,1);if(id==='selDel')return deleteSel();if(id==='selDup')return dupSel();if(id==='selMove')return moveSel()});
band.addEventListener('change',e=>{const t=e.target,id=t.id.replace(/^u-/,'');
 if(id==='fold'){spec.f=t.value;return}
 if(/^specS\d$/.test(id)){const v=parseLen(t.value),i=+id.slice(-1);if(v>=1&&v<=240)spec.s[i]=r4(v);t.value=fmtIn(spec.s[i]);return}
 const p=sel1();if(!p||ro)return;
 if(id==='selLabel'){if(!benchCan())return;benchBefore();p.label=S1(t.value.trim(),40);if(!p.label)delete p.label;changed();return}
 if(id==='selFold'){const tr=Object.assign({},p,{f:t.value});if(!fits(tr,new Set([p.id]))){status('No room to fold it that way here');renderSel();return}if(!benchCan())return;benchBefore();p.f=t.value;changed();return}
 if(/^selS\d$/.test(id)){const v=parseLen(t.value),i=+id.slice(-1);if(!(v>=1&&v<=240)){renderSel();return}const tr=Object.assign({},p,{s:p.s.slice()});tr.s[i]=r4(v);if(!fits(tr,new Set([p.id]))){status('No room for that size here');renderSel();return}if(!benchCan())return;benchBefore();p.s=tr.s;changed();return}});
document.addEventListener('keydown',e=>{const t=e.target;if(/INPUT|SELECT|TEXTAREA/.test(t.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
 const r=band.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 if(e.key==='Escape'){if(carrying){carrying=null;setMode('select');return}if(mode==='place'){setMode('select');return}selIds.clear();rebuild();renderSel();return}
 if(ro)return;
 if(e.key==='r'||e.key==='R'){if(mode==='select'&&sel1())turnSel(1,0);else{spec.r=(spec.r+1)%4;syncSpecUI();if(ghostP)showGhost(Object.assign(ghostP,{r:spec.r}))}e.preventDefault();return}
 if(e.key==='t'||e.key==='T'){if(mode==='select'&&sel1())turnSel(0,1);else if(UNIT[spec.k].tip){$('tip').click()}e.preventDefault();return}
 if(mode!=='select')return;
 if(e.key==='Delete'||e.key==='Backspace'){deleteSel();e.preventDefault();return}
 if(e.key==='m'||e.key==='M'){moveSel();return}if(e.key==='c'||e.key==='C'){dupSel();return}
 const st=e.shiftKey?1:SNAP,d={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];if(d&&selIds.size){nudge(d[0],d[1]);e.preventDefault()}});
// ---------- start ----------
(function loop(){requestAnimationFrame(loop);if(dirty){dirty=false;renderer.render(scene,camera)}})();
resize();applyCam();
return {ok:true,
 sync(fit){const s=show,fresh=!curShow||s.id!==curShow.id;curShow=s;pieces=s.rows;const ids=new Set(pieces.map(p=>p.id));selIds=new Set([...selIds].filter(i=>ids.has(i)));if(fresh)carrying=null;
  errIds=new Set(check().filter(i=>i.lvl==='error').flatMap(i=>i.ids));buildFloor();rebuild();renderSel();renderFoot();syncSpecUI();if(fresh||fit)view('iso')},
 resize,
 setRO(v){v=!!v;band.classList.toggle('ro',v);if(v===ro)return;ro=v;carrying=null;setMode(ro?'select':'place')},
 select(id){selIds=new Set(id?[id]:[]);carrying=null;if(mode==='place')setMode('select');else{rebuild();renderSel()}const p=pieces.find(x=>x.id===id);if(p){const b=boxOf(p);cam.t.set((b.min[0]+b.max[0])/2,b.min[1],(b.min[2]+b.max[2])/2);cam.r=Math.min(cam.r,600);applyCam()}},
 selected(){return pieces.filter(p=>selIds.has(p.id))},
 choose(k){if(ro||!UNIT[k])return;carrying=null;spec.k=k;if(UNIT[k].resize)spec.s=[UNIT[k].w,UNIT[k].h,UNIT[k].d];spec.o=0;spec.f='flat';syncSpecUI();setMode('place')},
 refresh(){texCache.clear();rebuild();renderCat()},
 _probe(x,y){const h=pick({clientX:x,clientY:y});return h&&{id:h.id,pt:[h.pt.x,h.pt.y,h.pt.z],meshes:meshes.length}},
 snapshot};
})();
