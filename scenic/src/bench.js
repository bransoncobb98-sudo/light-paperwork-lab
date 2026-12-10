// ---------- the 3D build bench (adapted from Kasey Willeby's Lumber Drafting Bench) ----------
// Pieces live in show.rows. The bench edits them in place, and every change goes through
// benchCan() / benchBefore() / benchAfter() so undo, saving, sharing and read-only views work like the other labs.
const BENCH=(function(){
'use strict';
const $=id=>document.getElementById('b-'+id);
const api0={sync(){},resize(){},setRO(){},select(){},snapshot(){return ''},insert(){},open(){},selected(){return []},ok:false};
if(!window.THREE){const e=$('loadErr');if(e)e.hidden=false;return api0}
let pieces=[],spec={k:'2x4',L:96,w:48,o:0},mode='place',selIds=new Set(),selAnchor=null,extras=null,anchorG=null,ro=false,curShow=null;
let dId=null,dAt=null,dFresh=false,carrying=null;
const grid=()=>show&&show.grid||0.5;
function rotName(){return STOCK[spec.k].tub?(spec.o%2?'Long side along Y':'Long side along X'):ROT_NAMES[spec.o]}
// solid shape of a piece with angled ends, relative to its min corner; shared by drawing and collision
const shapeCache=new Map();
const AX=[[1,0,0],[0,1,0],[0,0,1]];
const QUADS=[[0,2,3,1],[4,6,7,5],[0,4,5,1],[2,6,7,3],[0,4,6,2],[1,5,7,3]];
function vsub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function vcross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function vnorm(a){const l=Math.hypot(a[0],a[1],a[2]);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:null}
function shapeOf(p){
 const key=[p.k,p.L,p.w,p.o,JSON.stringify(p.c)].join('|');if(shapeCache.has(key))return shapeCache.get(key);
 const s=STOCK[p.k],t=s.t,w=s.ply?p.w:s.w,L=p.L,P=PERMS[p.o],verts=[];
 for(let e=0;e<2;e++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){const x=p.c[e];let d=0;
  if(x){const tn=Math.tan(x.a*Math.PI/180);d=x.t==='m'?tn*w*(x.f?b:1-b):tn*t*(x.f?a:1-a)}
  verts.push(P(a*t,b*w,e?L-d:d))}
 const pos=[],normals=[],edges=[],seen=new Set();
 for(const q of QUADS){const v=q.map(i=>verts[i]);
  for(const tri of [[0,1,2],[0,2,3]])for(const i of tri)pos.push(v[i][0],v[i][1],v[i][2]);
  const n=vnorm(vcross(vsub(v[1],v[0]),vsub(v[2],v[0])));if(n)normals.push(n);
  for(let i=0;i<4;i++){let d=vnorm(vsub(v[(i+1)%4],v[i]));if(!d)continue;
   const lead=Math.abs(d[0])>1e-6?d[0]:Math.abs(d[1])>1e-6?d[1]:d[2];if(lead<0)d=[-d[0],-d[1],-d[2]];
   const k=d.map(c=>c.toFixed(4)).join(',');if(!seen.has(k)){seen.add(k);edges.push(d)}}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));geo.computeVertexNormals();
 const out={verts,normals,edges,geo,lines:new THREE.EdgesGeometry(geo)};shapeCache.set(key,out);return out}
function hullOf(p,part){
 if(cutsOf(p)){const s=shapeOf(p);return {verts:s.verts.map(v=>[v[0]+p.p[0],v[1]+p.p[1],v[2]+p.p[2]]),normals:s.normals,edges:s.edges}}
 const verts=[];for(const x of [part.min[0],part.max[0]])for(const y of [part.min[1],part.max[1]])for(const z of [part.min[2],part.max[2]])verts.push([x,y,z]);
 return {verts,normals:AX,edges:AX}}
// separating-axis test for two convex solids; touching does not count as overlap
function solidsOverlap(A,B){const E=1e-3,axes=A.normals.concat(B.normals);
 for(const ea of A.edges)for(const eb of B.edges){const c=vnorm(vcross(ea,eb));if(c)axes.push(c)}
 for(const ax of axes){let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
  for(const v of A.verts){const d=v[0]*ax[0]+v[1]*ax[1]+v[2]*ax[2];if(d<a0)a0=d;if(d>a1)a1=d}
  for(const v of B.verts){const d=v[0]*ax[0]+v[1]*ax[1]+v[2]*ax[2];if(d<b0)b0=d;if(d>b1)b1=d}
  if(a1<=b0+E||b1<=a0+E)return false}
 return true}
// ---------- undo and saving go through the lab ----------
function pushUndo(){if(ro||!benchCan())return false;benchBefore();return true}
function changed(){show.rows=pieces;lock=null;nudge=null;clearMeasure();rebuild();renderSel();renderFoot();benchAfter()}

/* ---------- three ---------- */
const host=$('bench');let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch(e){const er=$('loadErr');if(er){er.hidden=false;er.textContent='This browser can’t show 3D drawings (WebGL is off). The cut list, purchase list and printouts still work.'}return api0}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));host.appendChild(renderer.domElement);
const cv=renderer.domElement;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,1,8000);
scene.add(new THREE.HemisphereLight(0xffffff,0x8a8f99,0.85));
const sun=new THREE.DirectionalLight(0xffffff,0.55);sun.position.set(120,260,180);scene.add(sun);
const sun2=new THREE.DirectionalLight(0xffffff,0.2);sun2.position.set(-200,120,-90);scene.add(sun2);
const unitBox=new THREE.BoxGeometry(1,1,1),unitEdges=new THREE.EdgesGeometry(unitBox);
const edgeMat=new THREE.LineBasicMaterial({color:0x5a4526});
const pieceGroup=new THREE.Group();scene.add(pieceGroup);
let gridGroup=new THREE.Group();scene.add(gridGroup);
let meshes=[];
const ghostMat=new THREE.MeshBasicMaterial({color:0x2236a8,transparent:true,opacity:0.45,depthWrite:false,side:THREE.DoubleSide});
const ghostCuts=[],ghostEdgeMat=new THREE.LineBasicMaterial({color:0x2236a8});
const ghost=new THREE.Group(),ghostBoxes=[];
for(let i=0;i<2;i++){const m=new THREE.Mesh(unitBox,ghostMat);m.add(new THREE.LineSegments(unitEdges,ghostEdgeMat));ghost.add(m);ghostBoxes.push(m)}
ghost.visible=false;scene.add(ghost);
let ghostState=null;const accent=new THREE.Color(0x2236a8),bad=new THREE.Color(0xc8005a);let dirty=true;
renderer.setClearColor(new THREE.Color('#eef1f7'));
{const minor=new THREE.Color('#cfd5e6'),major=new THREE.Color('#9aa3c2');
 const g1=new THREE.GridHelper(960,80,minor,minor),g2=new THREE.GridHelper(960,20,major,major);g2.position.y=0.01;g1.position.y=-0.02;gridGroup.add(g1,g2)}
const cam={t:new THREE.Vector3(24,17,12),r:150,th:0.9,ph:1.05};
function applyCam(){cam.ph=Math.min(Math.PI-0.03,Math.max(0.02,cam.ph));cam.r=Math.min(4000,Math.max(8,cam.r));
 const sp=Math.sin(cam.ph);camera.position.set(cam.t.x+cam.r*sp*Math.cos(cam.th),cam.t.y+cam.r*Math.cos(cam.ph),cam.t.z+cam.r*sp*Math.sin(cam.th));
 camera.lookAt(cam.t);camera.updateMatrixWorld();dirty=true}
function resize(){const w=host.clientWidth||1,h=host.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true}
new ResizeObserver(resize).observe(host);
const hue=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return ((Math.abs(h)%5)-2)*0.012};
function rebuild(){
 meshes.forEach(m=>m.material.dispose());while(pieceGroup.children.length)pieceGroup.remove(pieceGroup.children[0]);meshes=[];
 for(const p of pieces){
  const col=new THREE.Color(STOCK[p.k].color);col.offsetHSL(0,0,hue(p.id));
  const mat=new THREE.MeshLambertMaterial({color:col});
  if(selIds.has(p.id)){mat.emissive=accent.clone();mat.emissiveIntensity=0.45}
  if(cutsOf(p)){const cs=shapeOf(p),m=new THREE.Mesh(cs.geo,mat);mat.side=THREE.DoubleSide;
   m.position.set(p.p[0],p.p[1],p.p[2]);m.userData.id=p.id;m.userData.part=0;m.add(new THREE.LineSegments(cs.lines,edgeMat));pieceGroup.add(m);meshes.push(m);continue}
  partsOf(p).forEach((b,i)=>{const m=new THREE.Mesh(unitBox,mat);
   m.scale.set(b.max[0]-b.min[0],b.max[1]-b.min[1],b.max[2]-b.min[2]);m.position.set((b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,(b.min[2]+b.max[2])/2);
   m.userData.id=p.id;m.userData.part=i;m.add(new THREE.LineSegments(unitEdges,edgeMat));pieceGroup.add(m);meshes.push(m)})}
 for(const p of pieces){if(!p.d||STOCK[p.k].tub)continue;const t=STOCK[p.k].t,P=PERMS[p.o];
  for(const l of p.d)for(const f of [-0.03,t+0.03]){
   const g=new THREE.BufferGeometry().setFromPoints(l.map(q=>{const v=P(f,q[1],q[0]);return new THREE.Vector3(v[0]+p.p[0],v[1]+p.p[1],v[2]+p.p[2])}));
   pieceGroup.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:accent})))}}
 dirty=true}

/* ---------- picking and snapping ---------- */
const ray=new THREE.Raycaster(),ground=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function castFrom(e){const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera)}
function pick(e,withGround){castFrom(e);const hits=ray.intersectObjects(meshes,false);
 if(hits.length){const h=hits[0],n=h.face.normal,rd=ray.ray.direction,fl=(n.x*rd.x+n.y*rd.y+n.z*rd.z)>0?-1:1,arr=[n.x*fl,n.y*fl,n.z*fl];
  let a=0;for(let i=1;i<3;i++)if(Math.abs(arr[i])>Math.abs(arr[a]))a=i;
  const sgn=arr[a]>0?1:-1,p=pieces.find(q=>q.id===h.object.userData.id),b=partsOf(p)[h.object.userData.part||0];
  return {id:p.id,axis:a,sign:sgn,face:sgn>0?b.max[a]:b.min[a],pt:[h.point.x,h.point.y,h.point.z],dist:h.distance,box:b,tubBody:!!STOCK[p.k].tub&&!h.object.userData.part}}
 if(withGround){const v=new THREE.Vector3();if(ray.ray.intersectPlane(ground,v)&&v.length()<2000)return {id:null,axis:1,sign:1,face:0,pt:[v.x,0,v.z]}}
 return null}
function overlaps(trial,skip){const E=1e-3,A=partsOf(trial),cutA=!!cutsOf(trial);
 for(const q of pieces){if(skip instanceof Set?skip.has(q.id):q.id===skip)continue;
  for(const b of partsOf(q))for(const a of A)
   if(a.max[0]>b.min[0]+E&&a.min[0]<b.max[0]-E&&a.max[1]>b.min[1]+E&&a.min[1]<b.max[1]-E&&a.max[2]>b.min[2]+E&&a.min[2]<b.max[2]-E){
    if(!cutA&&!cutsOf(q))return true;if(solidsOverlap(hullOf(trial,a),hullOf(q,b)))return true}}
 return false}
function ghostFrom(hit){
 const sz=dimsOf(spec),a=hit.axis,min=[0,0,0],raw=[0,0,0],G=grid();
 const out=(m,blocked)=>({min:m,sz,blocked,axis:a,sign:hit.sign});
 min[a]=hit.sign>0?hit.face:hit.face-sz[a];
 for(let b=0;b<3;b++)raw[b]=b===a?min[a]:hit.pt[b]-sz[b]/2;
 const tol=Math.min(0.75,G*0.6),st=STOCK[spec.k];
 for(let b=0;b<3;b++){if(b===a)continue;const edges=[raw[b],raw[b]+sz[b]];
  if(st.tub){if(b===1)edges.push(raw[b]+sz[b]-st.lipH);else edges.push(raw[b]+st.lip,raw[b]+sz[b]-st.lip)}
  let best=null;
  for(const q of pieces)for(const bq of partsOf(q)){let near=true;
   for(let c=0;c<3;c++)if(raw[c]-2>bq.max[c]||raw[c]+sz[c]+2<bq.min[c]){near=false;break}if(!near)continue;
   for(const cand of [bq.min[b],bq.max[b]])for(const edge of edges){const d=cand-edge;if(Math.abs(d)<=tol&&(best===null||Math.abs(d)<Math.abs(best)))best=d}}
  min[b]=r4(best!==null?raw[b]+best:Math.round(raw[b]/G)*G)}
 if(!st.tub&&hit.tubBody&&a!==1){const y=r4(hit.box.max[1]-sz[1]);if(y>=0)min[1]=y}
 if(min[1]<0)min[1]=0;
 const trial=m=>Object.assign({},spec,{p:m});
 if(st.tub&&hit.id!==null&&a===1&&hit.sign>0){const hang=[min[0],r4(hit.face-(st.h-st.lipH)),min[2]];
  if(hang[1]>=0){if(!overlaps(trial(hang),null))return out(hang,false);const c=[];
   for(const b of [0,2])for(const v of [hit.box.max[b]-st.lip,hit.box.min[b]-sz[b]+st.lip]){const m=hang.slice();m[b]=r4(v);c.push({m,d:Math.abs(v-hang[b])})}
   c.sort((p,q)=>p.d-q.d);for(const k of c)if(!overlaps(trial(k.m),null))return out(k.m,false)}}
 return out(min.map(r4),overlaps(trial(min),null))}
// The face under the cursor sets the working plane; it stays while the new piece still touches that board.
let lock=null;
function ghostAtCursor(e){const h=pick(e,false);
 if(lock){const o=ray.ray.origin.toArray(),d=ray.ray.direction.toArray(),a=lock.axis;
  const t=Math.abs(d[a])>1e-6?(lock.face-o[a])/d[a]:-1,front=lock.sign*(o[a]-lock.face)>0;
  if(t>0&&front&&!(h&&h.dist<t-0.01)){const g=ghostFrom(Object.assign({},lock,{pt:[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t]}));let gap=0;
   for(let b=0;b<3;b++){if(b===a)continue;gap=Math.max(gap,lock.box.min[b]-(g.min[b]+g.sz[b]),g.min[b]-lock.box.max[b])}
   if(gap<=2)return g}
  lock=null}
 if(h){lock=h;return ghostFrom(h)}
 const v=new THREE.Vector3();if(ray.ray.intersectPlane(ground,v)&&v.length()<2000)return ghostFrom({id:null,axis:1,sign:1,face:0,pt:[v.x,0,v.z]});
 return null}
function showGhost(g){ghostState=g;
 if(!g){ghost.visible=false;$('readout').textContent='';dirty=true;return}
 ghost.visible=true;const parts=[],shapes=[];
 const addSolid=t=>{if(cutsOf(t))shapes.push({cs:shapeOf(t),at:t.p});else partsOf(t).forEach(b=>parts.push(b))};
 addSolid(Object.assign({},spec,{p:g.min}));
 if(extras)for(const x of extras){const m=g.min.map((v,i)=>r4(v+x.off[i])),t=Object.assign({},x,{p:m});addSolid(t);if(!g.blocked&&(m[1]<-1e-6||overlaps(t,null)))g.blocked=true}
 while(ghostBoxes.length<parts.length){const m=new THREE.Mesh(unitBox,ghostMat);m.add(new THREE.LineSegments(unitEdges,ghostEdgeMat));ghost.add(m);ghostBoxes.push(m)}
 ghostBoxes.forEach((m,i)=>{const b=parts[i];m.visible=!!b;if(!b)return;m.scale.set(b.max[0]-b.min[0],b.max[1]-b.min[1],b.max[2]-b.min[2]);m.position.set((b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,(b.min[2]+b.max[2])/2)});
 while(ghostCuts.length<shapes.length){const m=new THREE.Mesh(unitBox,ghostMat);m.add(new THREE.LineSegments(unitEdges,ghostEdgeMat));ghost.add(m);ghostCuts.push(m)}
 ghostCuts.forEach((m,i)=>{const sh=shapes[i];m.visible=!!sh;if(!sh)return;m.geometry=sh.cs.geo;m.children[0].geometry=sh.cs.lines;m.position.set(sh.at[0],sh.at[1],sh.at[2])});
 const c=g.blocked?bad:accent;ghostMat.color.copy(c);ghostEdgeMat.color.copy(c);
 const r=$('readout');r.classList.toggle('bad',g.blocked);
 r.textContent=g.blocked?(extras?'Linked pieces don’t fit here':'Overlaps another piece'):(extras?(extras.length+1)+' linked pieces':pieceLabel(spec))+'   X '+fmtIn(g.min[0])+'  Y '+fmtIn(g.min[2])+'  up '+fmtIn(g.min[1]);
 dirty=true}
function place(){const g=ghostState;if(!g||g.blocked)return;
 if(!carrying&&!pushUndo())return;
 const gm=new Map(),made=[];
 const add=(sp,min,og)=>{const p={id:rid(),k:sp.k,L:sp.L,w:sp.w,o:sp.o,p:min};
  if(sp.c)p.c=cloneCuts(sp.c);if(sp.n)p.n=cloneNotches(sp.n);if(sp.d)p.d=cloneLines(sp.d);
  if(og){if(!gm.has(og))gm.set(og,'g'+rid());p.g=gm.get(og)}pieces.push(p);made.push(p.id)};
 add(spec,g.min.slice(),extras?anchorG:null);
 if(extras)for(const x of extras)add(x,g.min.map((v,i)=>r4(v+x.off[i])),x.g);
 if(carrying){carrying=null;setMode('select');selIds=new Set(made);selAnchor=made[0]}
 changed();showGhost(null)}

/* ---------- actions ---------- */
function setMode(m){if(ro&&m==='place')m='select';
 if(carrying&&m!=='place')cancelCarry();
 mode=m;extras=null;anchorG=null;if(m!=='select')selIds.clear();
 $('modePlace').setAttribute('aria-pressed',m==='place');$('modeSelect').setAttribute('aria-pressed',m==='select');$('modeMeasure').setAttribute('aria-pressed',m==='measure');
 lock=null;if(m!=='place')showGhost(null);clearMeasure();cv.style.cursor=m==='select'?'default':'crosshair';
 $('hint').innerHTML=m==='measure'?'Click a face on one piece, then a face on another, to measure the gap. The floor counts as a face. <kbd>Esc</kbd> leaves the tool.'
  :m==='place'?'Hover a board to set the plane. Arrow keys nudge, <kbd>1</kbd>/<kbd>0</kbd> move off or back toward the surface, <kbd>Shift</kbd> for 1/16". Click or <kbd>Enter</kbd> places it, <kbd>R</kbd> rotates. Drag to orbit, right-drag or Shift-drag to pan, scroll to zoom.'
  :ro?'Click a piece to see what it is. Drag to orbit, scroll to zoom.':'Click a piece to select it, Shift-click to add more, <kbd>L</kbd> links them. Arrows nudge, <kbd>1</kbd>/<kbd>0</kbd> raise and lower. <kbd>M</kbd> move, <kbd>C</kbd> duplicate, <kbd>Del</kbd> delete.';
 rebuild();renderSel()}
function selPieces(){return pieces.filter(p=>selIds.has(p.id))}
function sel1(){const ps=selPieces();return ps.length===1?ps[0]:null}
function unitOf(p){return p.g?pieces.filter(q=>q.g===p.g):[p]}
function deleteSel(){if(!selIds.size||!pushUndo())return;pieces=pieces.filter(q=>!selIds.has(q.id));selIds.clear();changed()}
function carrySel(remove){const ps=selPieces();if(!ps.length)return;
 const a=ps.find(p=>p.id===selAnchor)||ps[0];
 const ex=ps.filter(p=>p!==a).map(p=>({k:p.k,L:p.L,w:p.w,o:p.o,c:cloneCuts(p.c),n:cloneNotches(p.n),d:cloneLines(p.d),g:p.g,off:[p.p[0]-a.p[0],p.p[1]-a.p[1],p.p[2]-a.p[2]]}));
 if(remove){if(!pushUndo())return;carrying=true;pieces=pieces.filter(q=>!selIds.has(q.id))}
 spec={k:a.k,L:a.L,w:a.w,o:a.o};if(a.c)spec.c=cloneCuts(a.c);if(a.n)spec.n=cloneNotches(a.n);if(a.d)spec.d=cloneLines(a.d);selIds.clear();
 syncSpecUI();setMode('place');extras=ex.length?ex:null;anchorG=a.g||null;if(remove)changed()}
function linkSel(){const ps=selPieces();if(ps.length<2||!pushUndo())return;const g='g'+rid();ps.forEach(p=>{p.g=g});changed();$('readout').textContent='Linked '+ps.length+' pieces. They now select and move as one.'}
function unlinkSel(){const ps=selPieces().filter(p=>p.g);if(!ps.length||!pushUndo())return;ps.forEach(p=>{delete p.g});changed();$('readout').textContent='Unlinked. Click a piece to select it on its own.'}
function cancelCarry(){if(!carrying)return;carrying=null;extras=null;anchorG=null;showGhost(null);undo()}
function rotate(dir){if(extras){$('readout').textContent='Linked pieces keep their layout while they move, so they don’t rotate.';return}
 spec.o=(spec.o+(dir||1)+6)%6;$('rotLabel').textContent=rotName();refreshGhost()}
function clearAll(){if(!pieces.length)return;if(carrying)cancelCarry();if(!pushUndo())return;pieces=[];selIds.clear();changed();$('readout').textContent='Cleared. Undo brings it back.'}
function bounds(){if(!pieces.length)return null;const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];
 for(const p of pieces){const b=boxOf(p);for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],b.min[i]);mx[i]=Math.max(mx[i],b.max[i])}}return {mn,mx}}
function view(name){const b=bounds();
 if(b){cam.t.set((b.mn[0]+b.mx[0])/2,(b.mn[1]+b.mx[1])/2,(b.mn[2]+b.mx[2])/2);cam.r=Math.max(b.mx[0]-b.mn[0],b.mx[1]-b.mn[1],b.mx[2]-b.mn[2])*1.9+50}else{cam.t.set(0,0,0);cam.r=200}
 if(name==='iso'){cam.th=0.9;cam.ph=1.05}if(name==='top'){cam.th=Math.PI/2;cam.ph=0.02}if(name==='front'){cam.th=Math.PI/2;cam.ph=Math.PI/2-0.001}
 if(name==='side'){cam.th=0;cam.ph=Math.PI/2-0.001}if(name==='back'){cam.th=-Math.PI/2;cam.ph=Math.PI/2-0.001}if(name==='left'){cam.th=Math.PI;cam.ph=Math.PI/2-0.001}
 applyCam()}

/* ---------- pointer input ---------- */
const ptrs=new Map();let drag=null,pinch=null,lastHover=null;
function pinchState(){const a=[...ptrs.values()];return {d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2}}
function pan(dx,dy){const k=cam.r*0.0016,right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
 cam.t.addScaledVector(right,-dx*k).addScaledVector(up,dy*k);applyCam()}
let nudge=null;
function refreshGhost(){if(mode!=='place'||!lastHover)return;const g=ghostAtCursor(lastHover);
 if(g&&nudge){g.min=g.min.map((v,i)=>r4(v+nudge.off[i]));if(g.min[1]<0)g.min[1]=0;g.blocked=overlaps(Object.assign({},spec,{p:g.min}),null)}
 showGhost(g)}
function hover(e){if(nudge){if(Math.hypot(e.clientX-nudge.x,e.clientY-nudge.y)<8)return;nudge=null}
 lastHover={clientX:e.clientX,clientY:e.clientY};if(mode==='place')refreshGhost()}
const FINE=0.0625;
function screenStep(key,axes,step){
 const R=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).toArray();let U=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1).toArray();
 const F=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,2).toArray().map(v=>-v);
 const h=Math.abs(R[axes[0]])>=Math.abs(R[axes[1]])?axes[0]:axes[1],v=h===axes[0]?axes[1]:axes[0];if(Math.abs(U[v])<0.05)U=F;
 const off=[0,0,0];if(key==='arrowleft'||key==='arrowright')off[h]=(R[h]>=0?1:-1)*(key==='arrowright'?1:-1)*step;else off[v]=(U[v]>=0?1:-1)*(key==='arrowup'?1:-1)*step;return off}
function arrowKey(key,shift,depth){const step=shift?FINE:grid();
 if(mode==='place'){if(!ghostState)return;if(!nudge)nudge={off:[0,0,0],x:lastHover?lastHover.clientX:NaN,y:lastHover?lastHover.clientY:NaN};
  const a=ghostState.axis;let off;if(depth){off=[0,0,0];off[a]=depth*ghostState.sign*step}else off=screenStep(key,[0,1,2].filter(i=>i!==a),step);
  nudge.off=nudge.off.map((v,i)=>v+off[i]);refreshGhost();return}
 const ps=selPieces();if(!ps.length)return;let off;if(depth)off=[0,depth*step,0];else off=screenStep(key,[0,2],step);
 const moved=ps.map(p=>p.p.map((v,i)=>r4(v+off[i]))),r=$('readout');
 if(moved.some(m=>m[1]<0)){r.textContent='Already on the floor.';return}
 if(ps.some((p,n)=>overlaps(Object.assign({},p,{p:moved[n]}),selIds))){r.classList.add('bad');r.textContent='Blocked by another piece';return}
 if(!pushUndo())return;ps.forEach((p,n)=>{p.p=moved[n]});changed();
 const a=ps.find(p=>p.id===selAnchor)||ps[0];r.classList.remove('bad');
 r.textContent=(ps.length>1?ps.length+' pieces':pieceLabel(a))+'   X '+fmtIn(a.p[0])+'  Y '+fmtIn(a.p[2])+'  up '+fmtIn(a.p[1])}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(err){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===1)drag={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,moved:false,pan:e.button!==0||e.shiftKey,btn:e.button};else if(ptrs.size===2){drag=null;pinch=pinchState()}});
cv.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2&&pinch){const s=pinchState();cam.r*=pinch.d/s.d;pan(s.cx-pinch.cx,s.cy-pinch.cy);pinch=s}
 else if(drag&&ptrs.size===1){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>5)drag.moved=true;
  if(drag.moved){if(drag.pan)pan(dx,dy);else{cam.th+=dx*0.006;cam.ph-=dy*0.006;applyCam()}}drag.x=e.clientX;drag.y=e.clientY}
 else if(!ptrs.size&&e.pointerType==='mouse')hover(e)});
function pointerEnd(e,cancelled){ptrs.delete(e.pointerId);if(!cancelled&&drag&&!drag.moved&&drag.btn===0&&ptrs.size===0)click(e);if(ptrs.size<2)pinch=null;if(ptrs.size===0)drag=null}
cv.addEventListener('pointerup',e=>pointerEnd(e,false));cv.addEventListener('pointercancel',e=>pointerEnd(e,true));
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!ptrs.size){lastHover=null;lock=null;showGhost(null)}});
cv.addEventListener('wheel',e=>{e.preventDefault();cam.r*=Math.exp(e.deltaY*0.0012);applyCam();if(e.clientX)hover(e)},{passive:false});
/* ---------- measuring ---------- */
const measGroup=new THREE.Group();scene.add(measGroup);
const measMat=new THREE.LineBasicMaterial({color:0x2236a8,depthTest:false}),measDotMat=new THREE.MeshBasicMaterial({color:0x2236a8,depthTest:false}),dotGeo=new THREE.SphereGeometry(1,12,8);
let meas={a:null,b:null,mid:null};
function clearMeasure(){meas={a:null,b:null,mid:null};while(measGroup.children.length){const c=measGroup.children[0];measGroup.remove(c);if(c.isLine)c.geometry.dispose()}$('measLabel').hidden=true;dirty=true}
function measDot(pt){const m=new THREE.Mesh(dotGeo,measDotMat);m.position.set(pt[0],pt[1],pt[2]);const r=Math.max(0.35,cam.r*0.006);m.scale.set(r,r,r);m.renderOrder=10;measGroup.add(m)}
function measureClick(e){const h=pick(e,true),r=$('readout');if(!h)return;
 if(!meas.a||meas.b){clearMeasure();meas.a=h;measDot(h.pt);r.classList.remove('bad');r.textContent='First face set. Click the second face.';return}
 meas.b=h;const a=meas.a,p1=a.pt.slice();let p2,text;
 if(a.axis===h.axis){p2=p1.slice();p2[a.axis]=h.face;p1[a.axis]=a.face;const d=Math.abs(h.face-a.face);text=fmtIn(d)+(d>=12?'  ('+fmtFt(d)+')':'');r.classList.remove('bad');r.textContent='Face to face: '+text+(d<1e-4?'   These faces are flush.':'')}
 else{p2=h.pt.slice();const dx=p2[0]-p1[0],dy=p2[1]-p1[1],dz=p2[2]-p1[2],d=Math.hypot(dx,dy,dz);text=fmtIn(d);r.classList.remove('bad');r.textContent='Those faces aren’t parallel, so this is point to point: '+text+'   X '+fmtIn(Math.abs(dx))+'  Y '+fmtIn(Math.abs(dz))+'  up '+fmtIn(Math.abs(dy))}
 measDot(p2);const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(p1[0],p1[1],p1[2]),new THREE.Vector3(p2[0],p2[1],p2[2])]);
 const line=new THREE.Line(g,measMat);line.renderOrder=10;measGroup.add(line);
 meas.mid=new THREE.Vector3((p1[0]+p2[0])/2,(p1[1]+p2[1])/2,(p1[2]+p2[2])/2);$('measLabel').textContent=text;$('measLabel').hidden=false;dirty=true}
function placeMeasLabel(){if(!meas.mid)return;const v=meas.mid.clone().project(camera),el=$('measLabel');if(v.z>1){el.hidden=true;return}
 el.hidden=false;el.style.left=((v.x+1)/2*host.clientWidth)+'px';el.style.top=((1-v.y)/2*host.clientHeight)+'px'}
function click(e){
 if(mode==='measure'){measureClick(e);return}
 if(mode==='place'){if(e.pointerType!=='mouse'){lock=null;nudge=null}if(!nudge)showGhost(ghostAtCursor(e));
  if(ghostState&&!ghostState.blocked){place();if(e.pointerType==='mouse'&&mode==='place')hover(e)}return}
 const h=pick(e,false);
 if(!h){if(!e.shiftKey)selIds.clear()}
 else{const u=unitOf(pieces.find(p=>p.id===h.id)).map(p=>p.id);
  if(e.shiftKey){const all=u.every(i=>selIds.has(i));u.forEach(i=>{all?selIds.delete(i):selIds.add(i)})}else selIds=new Set(u);selAnchor=h.id}
 rebuild();renderSel();benchSelected(sel1()?sel1().id:(h?h.id:null))}
const held=new Set();
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>held.clear());
let lastT=0;
function walk(now){const dt=Math.min(0.05,(now-lastT)/1000||0);lastT=now;if(!held.size)return;
 const f=(held.has('w')?1:0)-(held.has('s')?1:0),r=(held.has('d')?1:0)-(held.has('a')?1:0);if(!f&&!r)return;
 const fx=-Math.cos(cam.th),fz=-Math.sin(cam.th),k=Math.max(30,cam.r*0.9)*dt*(held.has('shift')?0.25:1);
 cam.t.x+=(fx*f-fz*r)*k;cam.t.z+=(fz*f+fx*r)*k;applyCam();refreshGhost()}
// keys only act while the pointer was last over the bench, so typing elsewhere in the lab is safe
let benchFocus=false;
document.addEventListener('pointerdown',e=>{benchFocus=!!(e.target.closest&&e.target.closest('#benchBand'))},true);
window.addEventListener('keydown',e=>{
 if(!benchFocus)return;const tag=(e.target.tagName||'').toLowerCase();if(tag==='input'||tag==='select'||tag==='textarea')return;
 if(!$('draw').hidden)return;
 const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.stopImmediatePropagation();if(carrying)cancelCarry();else undo();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(k==='r'){rotate(e.shiftKey?-1:1)}else if(k==='b'){setMode('place')}else if(k==='v'){setMode('select')}else if(k==='t'){setMode('measure')}
 else if(k==='escape'){if(carrying)cancelCarry();setMode('select');selIds.clear();rebuild();renderSel()}
 else if(k==='delete'||k==='backspace'){e.preventDefault();deleteSel()}else if(k==='c'){if(!ro)carrySel(false)}else if(k==='l'){linkSel()}else if(k==='u'){unlinkSel()}
 else if(k==='w'||k==='a'||k==='s'||k==='d'||k==='shift'){held.add(k)}
 else if(/^(Digit|Numpad)[10]$/.test(e.code)){arrowKey(k,e.shiftKey,e.code.slice(-1)==='1'?1:-1)}
 else if(k.indexOf('arrow')===0){e.preventDefault();arrowKey(k,e.shiftKey)}
 else if((k==='enter'||k===' ')&&tag!=='button'&&mode==='place'&&ghostState){e.preventDefault();place();refreshGhost()}
 else if(k==='m'){if(!ro)carrySel(true)}});

/* ---------- side rail ---------- */
function renderStock(){const el=$('stock');el.innerHTML='';
 for(const k in STOCK){const b=document.createElement('button');b.textContent=STOCK[k].name;b.id='b-stock-'+k;if(STOCK[k].ply||STOCK[k].tub)b.className='wide';
  b.setAttribute('aria-pressed',spec.k===k);
  b.onclick=()=>{if(carrying)cancelCarry();extras=null;anchorG=null;const was=kindOf(spec.k);spec.k=k;if(kindOf(k)!==was){spec.L=96;spec.w=48;spec.o=0}delete spec.n;delete spec.d;syncSpecUI();if(mode!=='place')setMode('place')};
  el.appendChild(b)}}
function syncSpecUI(){renderStock();const ply=!!STOCK[spec.k].ply,tub=!!STOCK[spec.k].tub;
 $('len').value=tub?'30 1/2"':fmtIn(spec.L);$('wid').value=tub?'20 1/2"':fmtIn(spec.w);$('len').disabled=$('wid').disabled=tub;
 $('len').removeAttribute('aria-invalid');$('wid').removeAttribute('aria-invalid');$('widLabel').style.visibility=(ply||tub)?'visible':'hidden';
 $('rotLabel').textContent=rotName();renderCuts();
 const pr=$('presets');pr.innerHTML='';
 if(tub){const n=document.createElement('span');n.className='empty';n.textContent='Fixed size, 14 1/4" tall. Hover the top of a board and the rim locks onto it so the tub hangs beside it.';pr.appendChild(n)}
 else for(const [name,L,w] of (ply?PRESETS.ply:PRESETS.lumber)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{spec.L=L;if(w)spec.w=w;delete spec.n;delete spec.d;syncSpecUI()};pr.appendChild(b)}}
function bindLen(id,max,apply){const el=$(id);
 el.addEventListener('change',()=>{const v=parseLen(el.value);
  if(!isFinite(v)||v<=0||v>max){el.setAttribute('aria-invalid','true');$('readout').textContent='Enter a size like 96, 7\' 6 1/2 or 92 5/8, up to '+fmtFt(max)+'.';return}
  el.removeAttribute('aria-invalid');apply(r4(v))});
 el.addEventListener('keydown',e=>{if(e.key==='Enter')el.blur()})}
bindLen('len',240,v=>{if(spec.c&&!STOCK[spec.k].tub&&!cutsValid(Object.assign({},spec,{L:v}))){$('len').setAttribute('aria-invalid','true');$('readout').textContent='Too short for the end cuts that are set. Make the cuts square or shallower first.';return}
 delete spec.n;delete spec.d;spec.L=v;$('len').value=fmtIn(v);refreshGhost()});
bindLen('wid',60,v=>{delete spec.n;delete spec.d;spec.w=v;$('wid').value=fmtIn(v)});
bindLen('selLen',240,v=>{const p=sel1();if(!p)return;const trial=Object.assign({},p,{L:v}),bad_=m=>{$('selLen').setAttribute('aria-invalid','true');$('readout').textContent=m};
 if((p.d||[]).some(l=>l.some(q=>q[0]>v)))return bad_('A drawn cut line reaches past that length.');
 if(p.n&&(!notchesFit(trial)||!onePiece(remains(trial))))return bad_('Too short for this piece’s cutouts.');
 if(p.c&&!cutsValid(trial))return bad_('Too short for this piece’s end cuts.');
 if(overlaps(trial,p.id))return bad_('That length runs into another piece.');
 if(!pushUndo())return;p.L=v;changed()});
function cutTarget(){const p=sel1();return (mode==='select'&&p)?p:spec}
function renderCuts(){const t=cutTarget(),tub=!!STOCK[t.k].tub;
 $('cutTarget').textContent=tub?'Tubs have no end cuts.':t!==spec?'Editing the selected piece.':(mode==='select'&&selIds.size>1?'Unlink and select one piece to change its cuts. These settings are for the next piece you place.':'Applies to the next piece you place.');
 for(const e of [0,1]){const x=t.c&&t.c[e];$('cutType'+e).value=x?x.t:'';if(x)$('cutAng'+e).value=x.a;$('cutAng'+e).removeAttribute('aria-invalid');
  $('cutType'+e).disabled=tub;$('cutAng'+e).disabled=tub||!x;$('cutFlip'+e).disabled=tub||!x}
 $('cutFrame').disabled=$('cutBrace').disabled=$('cutNone').disabled=tub}
function setCuts(c){const t=cutTarget(),r=$('readout');if(STOCK[t.k].tub)return;const any=c&&(c[0]||c[1]);
 if(any&&!cutsValid(Object.assign({},t,{c}))){r.classList.add('bad');r.textContent='Those cuts would meet in the middle of the board. Use a smaller angle or a longer piece.';renderCuts();return}
 r.classList.remove('bad');
 if(any&&t.n){r.textContent='Remove the cutouts before adding end cuts.';renderCuts();return}
 if(t===spec){if(any)spec.c=c;else delete spec.c;renderCuts();refreshGhost()}
 else{if(!pushUndo()){renderCuts();return}if(any)t.c=c;else delete t.c;changed();r.textContent=pieceLabel(t)}}
function setCut(e,fn){const t=cutTarget(),c=cloneCuts(t.c)||[null,null];c[e]=fn(c[e]);setCuts(c)}
function cutAngle(e){const el=$('cutAng'+e),a=parseFloat(el.value);if(!(a>=1&&a<=75)){el.setAttribute('aria-invalid','true');$('readout').textContent='Enter an angle from 1 to 75 degrees.';return null}return Math.round(a*100)/100}
for(const e of [0,1]){
 $('cutType'+e).onchange=ev=>{const v=ev.target.value;if(!v){setCut(e,()=>null);return}const a=cutAngle(e);if(a===null){renderCuts();return}setCut(e,old=>({t:v,a,f:old?old.f:0}))};
 $('cutAng'+e).addEventListener('change',()=>{const a=cutAngle(e);if(a!==null)setCut(e,old=>old?{t:old.t,a,f:old.f}:null)});
 $('cutAng'+e).addEventListener('keydown',ev=>{if(ev.key==='Enter')ev.target.blur()});
 $('cutFlip'+e).onclick=()=>setCut(e,old=>old?{t:old.t,a:old.a,f:old.f?0:1}:null)}
$('cutFrame').onclick=()=>setCuts([{t:'m',a:45,f:0},{t:'m',a:45,f:0}]);
$('cutBrace').onclick=()=>setCuts([{t:'m',a:45,f:0},{t:'m',a:45,f:1}]);
$('cutNone').onclick=()=>setCuts(null);
function renderSel(){
 if(!$('draw').hidden&&!selIds.has(dId))$('draw').hidden=true;else if(!$('draw').hidden)dRender();
 renderCuts();const ps=selPieces();$('selBox').hidden=!ps.length;if(!ps.length)return;
 const one=ps.length===1?ps[0]:null,linked=ps.length>1&&!!ps[0].g&&ps.every(p=>p.g===ps[0].g);
 $('selLenLabel').style.display=(one&&!STOCK[one.k].tub&&!ro)?'flex':'none';
 $('dOpen').hidden=ro||!one||!!STOCK[one.k].tub;$('notchBox').hidden=ro||!one||!!STOCK[one.k].tub;$('nClear').disabled=!(one&&one.n);
 $('selName').textContent=one?pieceLabel(one):ps.length+' pieces, '+(linked?'linked':'not linked');
 if(one){$('selLen').value=fmtIn(one.L);$('selLen').removeAttribute('aria-invalid')}
 $('selLink').disabled=ps.length<2||linked;$('selUnlink').disabled=!ps.some(p=>p.g);
 $('selEdit').hidden=ro}
function renderFoot(){const b=bounds();$('overall').textContent=b?fmtFt(b.mx[0]-b.mn[0])+' × '+fmtFt(b.mx[2]-b.mn[2])+' × '+fmtFt(b.mx[1]-b.mn[1])+' high':'empty';$('clear').disabled=ro||!pieces.length}
$('modePlace').onclick=()=>setMode('place');$('modeSelect').onclick=()=>setMode('select');$('modeMeasure').onclick=()=>setMode('measure');
$('undo').onclick=()=>{if(carrying)cancelCarry();else undo()};$('clear').onclick=clearAll;$('rotate').onclick=()=>rotate(1);
$('selLink').onclick=linkSel;$('selUnlink').onclick=unlinkSel;$('selDel').onclick=deleteSel;$('selDup').onclick=()=>carrySel(false);$('selMove').onclick=()=>carrySel(true);
document.querySelectorAll('[data-bview]').forEach(b=>b.onclick=()=>view(b.dataset.bview==='fit'?null:b.dataset.bview));
$('nClear').onclick=()=>{const p=sel1();if(!p||!p.n)return;const trial=Object.assign({},p);delete trial.n;
 if(overlaps(trial,p.id)){$('readout').textContent='Another piece sits in a cutout. Move it first.';return}if(!pushUndo())return;delete p.n;changed()};

/* ---------- drawn cut lines ---------- */
const dPiece=()=>pieces.find(p=>p.id===dId);
const PX=12,NS='http://www.w3.org/2000/svg';
function dRender(){const p=dPiece(),svg=$('drawSvg');if(!p||!selIds.has(dId)){$('draw').hidden=true;dId=null;return}
 const W=widthOf(p);svg.setAttribute('width',p.L*PX);svg.setAttribute('height',W*PX);svg.textContent='';
 const add=(tag,a,text)=>{const el=document.createElementNS(NS,tag);for(const k in a)el.setAttribute(k,a[k]);if(text)el.textContent=text;svg.appendChild(el)};
 add('rect',{x:0,y:0,width:p.L*PX,height:W*PX,fill:'none',stroke:'var(--ink)'});
 for(const x of p.n||[])add('rect',{x:x.a*PX,y:x.e*PX,width:x.l*PX,height:x.w*PX,fill:'var(--rule)'});
 const info=[];
 (p.d||[]).forEach((l,i)=>{info.push('Line '+(i+1)+' starts '+fmtIn(l[0][0])+' from the end, '+fmtIn(l[0][1])+' from the edge');
  l.forEach((q,j)=>{if(j){const o=l[j-1],len=fmtIn(Math.hypot(q[0]-o[0],q[1]-o[1]));add('line',{x1:o[0]*PX,y1:o[1]*PX,x2:q[0]*PX,y2:q[1]*PX,stroke:'var(--blue)','stroke-width':2});add('text',{x:(o[0]+q[0])*PX/2+4,y:(o[1]+q[1])*PX/2-4},len);info.push('  cut '+j+': '+len)}
   const on=dAt&&dAt[0]===i&&dAt[1]===j;add('circle',{cx:q[0]*PX,cy:q[1]*PX,r:on?6:4,fill:on?'#c8005a':'var(--blue)','data-i':i,'data-j':j})});
  add('text',{x:l[0][0]*PX,y:-8},fmtIn(l[0][0])+' in, '+fmtIn(l[0][1])+' down')});
 $('dInfo').style.whiteSpace='pre-line';$('dInfo').textContent=info.join('\n')}
function dEdit(fn){const p=dPiece();if(!p||!pushUndo())return;const d=cloneLines(p.d)||[];fn(d,p);const k=d.filter(l=>l.length);if(k.length)p.d=k;else delete p.d;const id=dId;changed();selIds=new Set([id]);rebuild();renderSel();dRender()}
$('dOpen').onclick=()=>{const p=sel1();if(!p)return;dId=p.id;dAt=null;dFresh=true;$('draw').hidden=false;dRender()};
$('drawSvg').onclick=e=>{const c=e.target;
 if(c.hasAttribute('data-i')){dAt=[+c.getAttribute('data-i'),+c.getAttribute('data-j')];dFresh=false;dRender();return}
 const r=$('drawSvg').getBoundingClientRect(),snap=v=>Math.round(v*8)/8;
 dEdit((d,p)=>{const q=[Math.min(p.L,Math.max(0,snap((e.clientX-r.left)/PX))),Math.min(widthOf(p),Math.max(0,snap((e.clientY-r.top)/PX)))];
  const near=(v,max)=>v<0.25?0:v>max-0.25?max:v;q[0]=near(q[0],p.L);q[1]=near(q[1],widthOf(p));
  const last=!dFresh&&d.length?d[d.length-1].slice(-1)[0]:null;if(last)for(const i of [0,1])if(Math.abs(q[i]-last[i])<=0.25)q[i]=last[i];
  if(dFresh||!d.length){d.push([q]);dFresh=false}else d[d.length-1].push(q);dAt=[d.length-1,d[d.length-1].length-1]})};
window.addEventListener('keydown',e=>{if($('draw').hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==='Escape'){$('draw').hidden=true;e.stopImmediatePropagation();return}
 const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!m)return;e.preventDefault();e.stopImmediatePropagation();if(!dAt)return;
 const step=e.shiftKey?0.0625:0.125;dEdit((d,p)=>{const q=d[dAt[0]]&&d[dAt[0]][dAt[1]];if(!q)return;q[0]=Math.min(p.L,Math.max(0,q[0]+m[0]*step));q[1]=Math.min(widthOf(p),Math.max(0,q[1]+m[1]*step))})},true);
$('dNew').onclick=()=>{dFresh=true;dAt=null;dRender()};
$('dDel').onclick=()=>{dAt=null;dFresh=false;dEdit(d=>{if(d.length)d[d.length-1].pop()})};
$('dClear').onclick=()=>{dAt=null;dFresh=true;dEdit(d=>{d.length=0})};
function rectFrom(l,p){const W=widthOf(p),E=1e-6,same=(a,b)=>Math.abs(a-b)<E;
 if(l.length<3||l.slice(1).some((q,i)=>!same(q[0],l[i][0])&&!same(q[1],l[i][1])))return null;
 const xs=l.map(q=>q[0]),ys=l.map(q=>q[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);if(b-a<E||d-c<E)return null;
 const onSide=l.slice(1).every((q,i)=>(same(q[0],l[i][0])&&(same(q[0],a)||same(q[0],b)))||(same(q[1],l[i][1])&&(same(q[1],c)||same(q[1],d))));
 const onEdge=q=>same(q[0],0)||same(q[0],p.L)||same(q[1],0)||same(q[1],W);
 if(!onSide||(l.length<4&&!(onEdge(l[0])&&onEdge(l[l.length-1]))))return null;return {a,e:c,l:b-a,w:d-c}}
function crossAt(l,p){if(l.length!==2||Math.abs(l[0][0]-l[1][0])>1e-6)return null;const x=l[0][0],lo=Math.min(l[0][1],l[1][1]),hi=Math.max(l[0][1],l[1][1]);return x>0&&x<p.L&&lo<1e-6&&hi>widthOf(p)-1e-6?x:null}
function crosscut(p,x){const off=x<p.L/2?x:0,L=off?p.L-x:x;
 const n=(p.n||[]).map(c=>{const a=Math.max(0,c.a-off),b=Math.min(L,c.a+c.l-off);return {a,e:c.e,l:b-a,w:c.w}}).filter(c=>c.l>1e-6);
 const d=(p.d||[]).filter(l=>l.every(q=>q[0]>=off&&q[0]<=off+L&&!(l.length===2&&crossAt(l,p)===x))).map(l=>l.map(q=>[q[0]-off,q[1]]));
 if(n.length&&!onePiece(remains(Object.assign({},p,{L,n}))))return false;
 const shift=PERMS[p.o](0,0,off);p.p=p.p.map((v,i)=>r4(v+shift[i]));p.L=L;if(n.length)p.n=n;else delete p.n;if(d.length)p.d=d;else delete p.d;return true}
$('dDone').onclick=function done(){const p=dPiece();$('draw').hidden=true;if(!p||!p.d)return;
 const across=!cutsOf(p)&&p.d.find(l=>crossAt(l,p)!==null);
 if(across){const x=crossAt(across,p);if(!pushUndo())return;
  if(!crosscut(p,x)){hist.pop()}else{changed();$('readout').textContent='Cut off the shorter end. Board is now '+fmtIn(p.L)+'.';if(p.d){$('draw').hidden=false;done()}return}}
 const n=(p.n||[]).slice(),left=[];
 for(const l of p.d){const r=!cutsOf(p)&&n.length<12&&rectFrom(l,p);if(r&&onePiece(remains(Object.assign({},p,{n:n.concat(r)}))))n.push(r);else left.push(l)}
 const made=n.length-(p.n||[]).length;if(!pushUndo())return;if(made){p.n=n;delete p.c}delete p.d;changed();
 $('readout').textContent=left.length?'Cut '+made+'. '+left.length+' line(s) couldn’t be cut and were removed (angled, unfinished, would split the board, or the piece has angled ends).':'Cut '+made+'.'};

/* ---------- printing pictures of the build ---------- */
function snapshot(name,w,h){const keep={t:cam.t.clone(),r:cam.r,th:cam.th,ph:cam.ph},sel0=selIds;selIds=new Set();rebuild();ghost.visible=false;measGroup.visible=false;
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();view(name);
 const bb=bounds();let cam2=camera;
 if(name==='iso'){cam.r*=0.7;applyCam()}
 if(bb&&name!=='iso'){const X=bb.mx[0]-bb.mn[0],Y=bb.mx[1]-bb.mn[1],Z=bb.mx[2]-bb.mn[2],e={front:[X,Y],back:[X,Y],side:[Z,Y],left:[Z,Y],top:[X,Z]}[name],k=1.1;
  let hw=e[0]/2*k,hh=e[1]/2*k;if(hw/hh>w/h)hh=hw*h/w;else hw=hh*w/h;
  cam2=new THREE.OrthographicCamera(-hw,hw,hh,-hh,1,20000);const c=new THREE.Vector3((bb.mn[0]+bb.mx[0])/2,(bb.mn[1]+bb.mx[1])/2,(bb.mn[2]+bb.mx[2])/2),D=5000;
  const dir={front:[0,0,1],back:[0,0,-1],side:[1,0,0],left:[-1,0,0],top:[0,1,0]}[name];cam2.position.set(c.x+dir[0]*D,c.y+dir[1]*D,c.z+dir[2]*D);if(name==='top')cam2.up.set(0,0,-1);cam2.lookAt(c);cam2.updateMatrixWorld()}
 renderer.setClearColor(0xffffff);gridGroup.visible=name==='iso';renderer.render(scene,cam2);let url='';try{url=renderer.domElement.toDataURL('image/png')}catch(e){}
 renderer.setClearColor(new THREE.Color('#eef1f7'));gridGroup.visible=true;measGroup.visible=true;selIds=sel0;rebuild();
 Object.assign(cam,{r:keep.r,th:keep.th,ph:keep.ph});cam.t.copy(keep.t);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));resize();applyCam();return url}

/* ---------- start ---------- */
syncSpecUI();resize();applyCam();setMode('place');
(function loop(now){requestAnimationFrame(loop);walk(now);if(dirty){dirty=false;renderer.render(scene,camera);placeMeasLabel()}})();
return {ok:true,
 sync(fit){const s=show,fresh=s!==curShow&&(!curShow||s.id!==curShow.id);curShow=s;pieces=s.rows;
  const ids=new Set(pieces.map(p=>p.id));selIds=new Set([...selIds].filter(i=>ids.has(i)));if(carrying&&!fresh){}else carrying=null;
  lock=null;rebuild();renderSel();renderFoot();if(fresh||fit)view('iso');if(mode==='place'&&!ghostState)showGhost(null)},
 resize,
 setRO(v){v=!!v;document.getElementById('benchBand').classList.toggle('ro',v);if(v===ro)return;ro=v;if(ro){if(carrying)carrying=null;setMode('select')}else setMode('place')},
 select(id){selIds=new Set(id?[id]:[]);selAnchor=id;if(mode==='place')setMode('select');else{rebuild();renderSel()}const p=pieces.find(x=>x.id===id);if(p){const b=boxOf(p);cam.t.set((b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,(b.min[2]+b.max[2])/2);applyCam()}},
 selected(){return selPieces()},
 snapshot,
 open(ps,name){if(carrying)cancelCarry();if(!pushUndo())return;const gm=new Map();pieces=cleanPieces(ps).map(p=>{p.id=rid();if(p.g){if(!gm.has(p.g))gm.set(p.g,'g'+rid());p.g=gm.get(p.g)}return p});selIds.clear();changed();view('iso');$('readout').textContent='Opened '+name+'. Undo brings back what was here.'},
 insert(ps,name){ps=cleanPieces(ps);if(!ps.length||ro)return;if(carrying)cancelCarry();const a=ps[0];
  spec={k:a.k,L:a.L,w:a.w,o:a.o};if(a.c)spec.c=cloneCuts(a.c);if(a.n)spec.n=cloneNotches(a.n);if(a.d)spec.d=cloneLines(a.d);selIds.clear();syncSpecUI();setMode('place');
  const ex=ps.slice(1).map(p=>({k:p.k,L:p.L,w:p.w,o:p.o,c:cloneCuts(p.c),n:cloneNotches(p.n),d:cloneLines(p.d),g:'bp',off:[p.p[0]-a.p[0],p.p[1]-a.p[1],p.p[2]-a.p[2]]}));
  extras=ex.length?ex:null;anchorG=ex.length?'bp':null;$('readout').textContent='Placing '+name+'. Click where it goes.';document.getElementById('benchBand').scrollIntoView({block:'start',behavior:'smooth'})}};
})();
