const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const low=s=>String(s||'').trim().toLowerCase();
const S1=(v,n)=>String(v??'').slice(0,n||120);
// ---------- stock, geometry and sizes (from Kasey Willeby's Lumber Drafting Bench) ----------
const STOCK={
 '2x4':{name:'2×4',t:1.5,w:3.5,color:0xdcb87c},
 '2x6':{name:'2×6',t:1.5,w:5.5,color:0xd4ab6a},
 '4x4':{name:'4×4',t:3.5,w:3.5,color:0xc99e62},
 'ply34':{name:'3/4" plywood',t:0.75,w:48,color:0xe6d3a3,ply:true},
 'ply12':{name:'1/2" plywood',t:0.5,w:48,color:0xecdcb4,ply:true},
 'lauan':{name:'1/4" lauan',t:0.25,w:48,color:0xc98f63,ply:true},
 'mas18':{name:'1/8" Masonite',t:0.125,w:48,color:0x7a5a40,ply:true},
 // tote: overall 30 1/2 x 20 1/2 x 14 1/4; body sits 1 1/4 in from the rim on every side, rim is 1 in deep
 'tub':{name:'Storage tub',tub:true,L:30.5,w:20.5,h:14.25,lip:1.25,lipH:1,color:0x5f83ad}
};
const TUB_DIMS='30 1/2" × 20 1/2" × 14 1/4"';
function kindOf(k){const s=STOCK[k];return s.tub?'tub':s.ply?'ply':'lum'}
// orientation: how (thickness, width, length) map onto x, y(up), z
const PERMS=[(t,w,L)=>[L,t,w],(t,w,L)=>[L,w,t],(t,w,L)=>[w,t,L],(t,w,L)=>[t,w,L],(t,w,L)=>[t,L,w],(t,w,L)=>[w,L,t]];
const ROT_NAMES=['Flat, along X','On edge, along X','Flat, along Y','On edge, along Y','Upright','Upright, turned'];
const PRESETS={lumber:[['8 ft',96],['10 ft',120],['12 ft',144],['Stud 92 5/8"',92.625],['4 ft',48],['2 ft',24]],ply:[['4×8 sheet',96,48],['4×4 half',48,48],['2×4 quarter',48,24],['2×8 rip',96,24]]};
function dimsOf(p){const s=STOCK[p.k];if(s.tub)return p.o%2?[s.w,s.h,s.L]:[s.L,s.h,s.w];return PERMS[p.o](s.t,s.ply?p.w:s.w,p.L)}
function widthOf(p){const s=STOCK[p.k];return s.ply?p.w:s.w}
function notchesFit(p){return (p.n||[]).every(x=>x.a+x.l<=p.L+1e-6&&x.e+x.w<=widthOf(p)+1e-6)}
function cloneNotches(n){return n?n.map(x=>({a:x.a,e:x.e,l:x.l,w:x.w})):undefined}
function cloneLines(d){return d?d.map(l=>l.map(q=>q.slice())):undefined}
function cloneCuts(c){return c?c.map(x=>x?{t:x.t,a:x.a,f:x.f?1:0}:null):undefined}
// what is left of the board face after the cutouts, as rectangles [a0,a1,b0,b1]
function remains(p){
 const W=widthOf(p),uniq=v=>[...new Set(v)].sort((x,y)=>x-y);
 const A=uniq([0,p.L].concat(...p.n.map(x=>[x.a,x.a+x.l])).filter(v=>v>=0&&v<=p.L));
 const B=uniq([0,W].concat(...p.n.map(x=>[x.e,x.e+x.w])).filter(v=>v>=0&&v<=W));
 const out=[];
 for(let j=0;j<B.length-1;j++){let run=null;
  for(let i=0;i<A.length-1;i++){const a=(A[i]+A[i+1])/2,b=(B[j]+B[j+1])/2;
   if(p.n.some(x=>a>x.a&&a<x.a+x.l&&b>x.e&&b<x.e+x.w)){run=null;continue}
   if(run)run[1]=A[i+1];else out.push(run=[A[i],A[i+1],B[j],B[j+1]])}}
 return out}
function onePiece(r){
 if(!r.length)return false;const seen=new Set([0]),todo=[0];
 while(todo.length){const x=r[todo.pop()];
  r.forEach((y,i)=>{const da=Math.min(x[1],y[1])-Math.max(x[0],y[0]),db=Math.min(x[3],y[3])-Math.max(x[2],y[2]);
   if(!seen.has(i)&&da>=-1e-6&&db>=-1e-6&&(da>1e-6||db>1e-6)){seen.add(i);todo.push(i)}})}
 return seen.size===r.length}
function partsOf(p){
 if(p.n&&p.n.length&&!STOCK[p.k].tub){const t=STOCK[p.k].t,P=PERMS[p.o],at=v=>v.map((x,i)=>x+p.p[i]);
  return remains(p).map(r=>({min:at(P(0,r[2],r[0])),max:at(P(t,r[3],r[1]))}))}
 const d=dimsOf(p),m=p.p,s=STOCK[p.k];
 if(!s.tub)return [{min:m,max:[m[0]+d[0],m[1]+d[1],m[2]+d[2]]}];
 const top=m[1]+d[1],ly=top-s.lipH,i=s.lip;
 return [{min:[m[0]+i,m[1],m[2]+i],max:[m[0]+d[0]-i,ly,m[2]+d[2]-i]},{min:[m[0],ly,m[2]],max:[m[0]+d[0],top,m[2]+d[2]]}]}
// End cuts: p.c = [start, far]; each null (square) or {t:'m'|'b', a:degrees off square, f:0|1 which edge keeps the long point}.
function cutDepth(p,x){if(!x)return 0;const s=STOCK[p.k];return Math.tan(x.a*Math.PI/180)*(x.t==='m'?(s.ply?p.w:s.w):s.t)}
function cutsValid(p){return cutDepth(p,p.c[0])+cutDepth(p,p.c[1])<=p.L-0.25}
function cutsOf(p){if(!p.c||STOCK[p.k].tub||!(p.c[0]||p.c[1])||!cutsValid(p))return null;return p.c}
function boxOf(p){const d=dimsOf(p);return {min:p.p,max:[p.p[0]+d[0],p.p[1]+d[1],p.p[2]+d[2]]}}
function r4(v){return Math.round(v*10000)/10000}
// ---------- sizes as text ----------
function gcd(a,b){return b?gcd(b,a%b):a}
function fmtIn(v){let n=Math.round(v*16),neg=n<0;n=Math.abs(n);const whole=Math.floor(n/16),f=n%16;let s=''+whole;
 if(f){const g=gcd(f,16);s=(whole?whole+' ':'')+(f/g)+'/'+(16/g)}return (neg?'-':'')+s+'"'}
function fmtFt(v){const n=Math.round(v*16)/16;if(Math.abs(n)<12)return fmtIn(n);const ft=Math.floor(n/12),inch=n-ft*12;return ft+"' "+fmtIn(inch)}
function parseLen(str){
 let s=String(str).trim().toLowerCase().replace(/"|inches|inch|in\b/g,'').replace(/-/g,' ').trim();if(!s)return NaN;
 let ft=0;const m=s.match(/^(\d*\.?\d+)\s*(?:'|ft|feet|foot)\s*(.*)$/);if(m){ft=parseFloat(m[1]);s=m[2].trim()}
 let inch=0;
 if(s){const m2=s.match(/^(\d*\.?\d+)?\s*(?:(\d+)\s*\/\s*(\d+))?$/);if(!m2||(m2[1]===undefined&&m2[2]===undefined))return NaN;
  if(m2[1]!==undefined)inch+=parseFloat(m2[1]);if(m2[2]!==undefined){if(+m2[3]===0)return NaN;inch+=(+m2[2])/(+m2[3])}}
 return ft*12+inch}
function linesText(p){return (p.d||[]).filter(l=>l.length>1).map(l=>'drawn cut from '+fmtIn(l[0][0])+' along, '+fmtIn(l[0][1])+' from edge: '+l.slice(1).map((q,i)=>fmtIn(Math.hypot(q[0]-l[i][0],q[1]-l[i][1]))).join(' + ')).join('; ')}
function baseCutText(p){const c=cutsOf(p);
 if(!c)return (p.n||[]).map(x=>'cutout '+fmtIn(x.l)+' × '+fmtIn(x.w)+' at '+fmtIn(x.a)+' from start, '+fmtIn(x.e)+' from edge').join('; ');
 const one=x=>x?(x.t==='m'?'miter ':'bevel ')+(+x.a)+'°':'square';let t=one(c[0])+' / '+one(c[1]);
 if(c[0]&&c[1]&&c[0].t===c[1].t)t+=c[0].f===c[1].f?', long points on the same edge':', long points on opposite edges';return t}
function cutText(p){return [baseCutText(p),linesText(p)].filter(Boolean).join('; ')}
function sizeText(p){const s=STOCK[p.k];return s.tub?TUB_DIMS:s.ply?fmtIn(p.w)+' × '+fmtIn(p.L):fmtIn(p.L)}
function pieceLabel(p){const s=STOCK[p.k];if(s.tub)return s.name+'  '+TUB_DIMS;const ct=cutText(p);return s.name+'  '+sizeText(p)+(ct?'  '+ct:'')}
const lab=r=>r&&STOCK[r.k]?pieceLabel(r):'(piece)';
// ---------- cleaning pieces that come from a file, the server or a paste ----------
function cleanPiece(p){
 if(!p||!STOCK[p.k]||!Array.isArray(p.p)||p.p.length!==3)return null;
 const L=+p.L,w=+p.w||48,o=+p.o,pos=p.p.map(Number);
 if(!(L>0&&L<=240)||!(w>0&&w<=60)||!(o>=0&&o<=5)||pos.some(v=>!isFinite(v)))return null;
 const q={id:String(p.id||rid()).slice(0,40),k:p.k,L,w,o:Math.floor(o),p:pos};
 if(Array.isArray(p.c)&&p.c.length===2){const c=p.c.map(x=>(x&&(x.t==='m'||x.t==='b')&&+x.a>0&&+x.a<=75)?{t:x.t,a:+x.a,f:x.f?1:0}:null);if(c[0]||c[1])q.c=c}
 if(Array.isArray(p.n)&&!q.c){const n=p.n.slice(0,12).map(x=>x&&{a:+x.a,e:+x.e,l:+x.l,w:+x.w}).filter(x=>x&&x.a>=0&&x.e>=0&&x.l>0&&x.w>0);if(n.length&&notchesFit(Object.assign({},q,{n})))q.n=n}
 if(Array.isArray(p.d)&&!STOCK[p.k].tub){const W=widthOf(q),d=p.d.slice(0,20).filter(Array.isArray).map(l=>l.slice(0,40).filter(v=>Array.isArray(v)&&+v[0]>=0&&+v[0]<=L&&+v[1]>=0&&+v[1]<=W).map(v=>[+v[0],+v[1]])).filter(l=>l.length);if(d.length)q.d=d}
 if(p.g!=null&&p.g!=='')q.g=String(p.g).slice(0,40);
 return q}
const cleanPieces=a=>(Array.isArray(a)?a:[]).slice(0,1500).map(cleanPiece).filter(Boolean);
// ---------- show data ----------
const TABS=[['cut','Cut list'],['buy','Purchase list'],['opt','Cut optimizer'],['draw','Build drawings'],['parts','Saved parts'],['check','Check'],['show','Show & settings'],['learn','Tutorial']];
const BUYLENS=[96,120,144,192];
function normalize(s){
 s.app='scenic';const ids=new Set();s.rows=cleanPieces(s.rows).filter(p=>{if(ids.has(p.id))p.id=rid();ids.add(p.id);return true});
 s.buyLen=BUYLENS.includes(+s.buyLen)?+s.buyLen:96;s.grid=[0.25,0.5,1,1.5,3.5,12,16].includes(+s.grid)?+s.grid:0.5;
 s.co=coNorm(s.co);s.notes=S1(s.notes,4000);['name','designer','builder','td','director','venue','dates','org','rev','item'].forEach(k=>s[k]=S1(s[k],200));
 s.updated=+s.updated||Date.now();if(!s.id)s.id=rid();return s}
function blankShow(name){return normalize({id:rid(),name:name||'Untitled build',updated:Date.now()})}
function sample(){const s=blankShow('Sample Show: Our Town');Object.assign(s,{sample:true,item:'4′ × 8′ platform, 24″ high',designer:'Sample scenic designer',td:'Sample technical director',venue:'School auditorium (sample)',dates:'Spring production'});
 const P=(k,L,o,x,y,z,w)=>({id:rid(),k,L,o,w:w||48,p:[x,y,z]});
 s.rows=[
  P('2x4',96,1,0,19.75,0),P('2x4',96,1,0,19.75,46.5),
  P('2x4',45,3,0,19.75,1.5),P('2x4',45,3,47.25,19.75,1.5),P('2x4',45,3,94.5,19.75,1.5),
  P('4x4',23.25,4,1.5,0,1.5),P('4x4',23.25,4,91,0,1.5),P('4x4',23.25,4,1.5,0,43),P('4x4',23.25,4,91,0,43),
  P('ply34',96,0,0,23.25,0,48),
  // the deliberate mistake: this brace is 1/2" short, so it touches neither leg
  P('2x4',85,1,5.5,6,1.5)];
 return s}
// ---------- checks ----------
const touch=(a,b,E)=>a.max[0]>=b.min[0]-E&&a.min[0]<=b.max[0]+E&&a.max[1]>=b.min[1]-E&&a.min[1]<=b.max[1]+E&&a.max[2]>=b.min[2]-E&&a.min[2]<=b.max[2]+E;
function check(){const out=[],add=(lvl,msg,ids,go)=>out.push({lvl,msg,ids:ids||[],go}),R=show.rows;
 if(!R.length)add('warn','Nothing is built yet. Pick a stock and click the grid in the drawing above.',[],'cut');
 const boxes=R.map(p=>partsOf(p));
 R.forEach((p,i)=>{const mine=boxes[i];if(mine.some(b=>b.min[1]<=1e-3))return;
  if(!R.some((q,j)=>j!==i&&boxes[j].some(b=>mine.some(a=>touch(a,b,0.02)))))add('error',`${lab(p)} doesn’t touch the floor or any other piece, so it would fall. Move it until it meets the pieces it fastens to.`,[p.id],'cut')});
 R.forEach(p=>{const s=STOCK[p.k];if(s.tub)return;
  if(!s.ply&&p.L>192)add('warn',`${lab(p)} is longer than 16 ft, which most lumber yards don’t stock. Split it and add a joint.`,[p.id],'buy');
  if(s.ply&&(Math.min(p.w,p.L)>48||Math.max(p.w,p.L)>96))add('warn',`${lab(p)} is bigger than a 4 × 8 sheet. Split it into panels.`,[p.id],'buy');
  if(p.d&&p.d.length)add('warn',`${lab(p)} has cut lines drawn that haven’t been cut. Select it, choose Cut, then Done.`,[p.id],'cut')});
 return out.sort((a,b)=>(a.lvl==='error'?0:1)-(b.lvl==='error'?0:1))}
function byPos(){return [...show.rows].sort((a,b)=>nat(STOCK[a.k].name,STOCK[b.k].name)||b.L-a.L)}
