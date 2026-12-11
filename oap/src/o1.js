const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const low=s=>String(s||'').trim().toLowerCase();
const S1=(v,n)=>String(v??'').slice(0,n||120);
const r4=v=>Math.round(v*10000)/10000;
// ---------- sizes as text ----------
function gcd(a,b){return b?gcd(b,a%b):a}
function fmtIn(v){let n=Math.round(v*16),neg=n<0;n=Math.abs(n);const whole=Math.floor(n/16),f=n%16;let s=''+whole;
 if(f){const g=gcd(f,16);s=(whole?whole+' ':'')+(f/g)+'/'+(16/g)}return (neg?'-':'')+s+'"'}
function fmtFt(v){const n=Math.round(v*16)/16;if(Math.abs(n)<12)return fmtIn(n);const ft=Math.floor(n/12),inch=n-ft*12;return ft+"'"+(inch?' '+fmtIn(inch):'')}
function parseLen(str){
 let s=String(str).trim().toLowerCase().replace(/"|”|″|inches|inch|in\b/g,'').replace(/’|′/g,"'").replace(/-/g,' ').trim();if(!s)return NaN;
 let ft=0;const m=s.match(/^(\d*\.?\d+)\s*(?:'|ft|feet|foot)\s*(.*)$/);if(m){ft=parseFloat(m[1]);s=m[2].trim()}
 let inch=0;if(s){const m2=s.match(/^(\d*\.?\d+)?\s*(?:(\d+)\s*\/\s*(\d+))?$/);if(!m2||(m2[1]===undefined&&m2[2]===undefined))return NaN;
  if(m2[1]!==undefined)inch+=parseFloat(m2[1]);if(m2[2]!==undefined){if(+m2[3]===0)return NaN;inch+=(+m2[2])/(+m2[3])}}
 return ft*12+inch}
// ---------- the UIL unit set ----------
// Sizes are in inches: w (across), h (tall), d (deep), as the piece sits on the floor before turning.
// qty: how many come in one Basic UIL Unit Set (28 pieces). 0 means no limit; lim is a separate limit.
// Teachers can correct any size under Show & settings, because UIL's drawing is the final word.
const UNIT={
 plat48:{name:'4′ × 8′ platform',short:'4×8',qty:2,shape:'box',w:96,h:12,d:48,tip:1,support:1},
 plat44:{name:'4′ × 4′ platform',short:'4×4',qty:2,shape:'box',w:48,h:12,d:48,tip:1,support:1},
 cube:{name:'1′ cube',short:'1′ cube',qty:4,shape:'box',w:12,h:12,d:12,tip:0,support:1,cube:1},
 ramp:{name:'4′ × 4′ ramp',short:'Ramp',qty:2,shape:'ramp',w:48,h:12,d:48},
 step4:{name:'4′ step unit',short:'4′ steps',qty:2,shape:'steps',w:48,h:12,d:24,n:2,support:1},
 step2:{name:'2′ step unit',short:'2′ steps',qty:2,shape:'steps',w:24,h:12,d:24,n:2,support:1},
 py8:{name:'8′ pylon',short:'8′ pylon',qty:2,shape:'box',w:12,h:96,d:12,tip:1,support:1,pylon:1},
 py6:{name:'6′ pylon',short:'6′ pylon',qty:2,shape:'box',w:12,h:72,d:12,tip:1,support:1,pylon:1},
 py4:{name:'4′ pylon',short:'4′ pylon',qty:2,shape:'box',w:12,h:48,d:12,tip:1,support:1,pylon:1},
 bifold:{name:'Two-fold flat (2′ + 2′, 8′ high)',short:'Two-fold',qty:4,shape:'flat',w:48,h:96,d:0.75,pan:[24,24]},
 trifold:{name:'Three-fold flat (1′6″ + 3′ + 1′6″, 8′ high)',short:'Three-fold',qty:4,shape:'flat',w:72,h:96,d:0.75,pan:[18,36,18]},
 door:{name:'Standard door unit',short:'Door',qty:0,shape:'door',w:43.5,h:96,d:24,extra:1,jamb:6.25,open:[32.5,0,81.75]},
 window:{name:'Standard window unit',short:'Window',qty:0,shape:'door',w:36,h:96,d:24,extra:1,jamb:4,open:[27,26.5,85.25]},
 french:{name:'French window/door unit',short:'French door',qty:0,shape:'door',w:59.5,h:96,d:24,extra:1,jamb:6.25,open:[48.5,0,86.5]},
 special:{name:'Special door, arch or window (foam or fabric)',short:'Special door',qty:0,shape:'door',w:48,h:96,d:6,extra:1,jamb:6,open:[36,0,84],hang:1,cat:'special'},
 box:{name:'Furniture box',short:'Box',qty:0,shape:'box',w:36,h:18,d:24,extra:1,prop:1,resize:1,support:1,cat:'prop'},
 treeL:{name:'Tree or large plant',short:'Tree',qty:0,shape:'tree',w:36,h:84,d:36,extra:1,resize:1,cat:'treeL'},
 treeS:{name:'Small plant',short:'Plant',qty:0,shape:'tree',w:18,h:30,d:18,extra:1,resize:1,cat:'treeS'},
 scenery:{name:'Self-supported scenery (fence, railing, groundrow)',short:'Fence',qty:0,shape:'fence',w:96,h:36,d:8,extra:1,resize:1,cat:'scenery'},
 capital:{name:'Capital (on top of a pylon)',short:'Capital',qty:0,shape:'box',w:18,h:8,d:18,extra:1,resize:1,cat:'capital'},
 ladder:{name:'A-frame ladder',short:'Ladder',qty:0,shape:'ladder',w:20,h:72,d:30,extra:1,resize:1,cat:'ladder',stand:1},
 actor:{name:'Actor',short:'Actor',qty:0,shape:'actor',w:18,h:66,d:12,actor:1}};
const UNIT_KEYS=Object.keys(UNIT),SET_KEYS=UNIT_KEYS.filter(k=>UNIT[k].qty);
// what each scenic allowance permits (OAP Handbook, Scenic Elements and Properties). max is [width, height, depth] in inches;
// a footprint can be turned, so width and depth are checked either way round.
const CATS={
 prop:{name:'Furniture or property',note:'No limit. Small boxes standing in for furniture can be up to 3′ × 3′.'},
 treeL:{name:'Tree or large plant',lim:6,max:[48,96,48],note:'6 allowed, each up to 4′ wide × 4′ deep × 8′ high, stand and container included.'},
 treeS:{name:'Small plant',lim:6,max:[24,36,24],note:'6 allowed, each up to 2′ wide × 2′ deep × 3′ high.'},
 scenery:{name:'Self-supported scenery',max:[96,48,8],note:'Fencing, railing, groundrows: 12′ in all, measured along the base; each section up to 4′ high × 8′ long, base up to 8″ wide.'},
 special:{name:'Special door, arch or window',lim:2,max:[48,96,6],note:'2 allowed, each up to 4′ wide × 8′ tall × 6″ thick, lightweight foam or fabric, hung between unit set pieces.'},
 capital:{name:'Capital on a pylon',lim:6,note:'6 allowed, on top of pylons only, reaching no more than 1′ past the pylon’s top edge.'},
 ladder:{name:'A-frame ladder',note:'Commercial A-frame ladders up to 6′, any number. No one on the top rung; they can’t support or attach to the unit set.'},
 approval:{name:'Needs League approval',note:'Anything else needs special approval; request it by the December 5 deadline.'}};
// custom pieces a student drew or uploaded become pieces of their own ('c_' + id)
const CUSTOM_CATS=['prop','treeL','treeS','scenery','special','capital','approval'];
function regCustom(s){(s&&s.custom||[]).forEach(c=>{UNIT['c_'+c.id]={name:c.name||'Custom piece',short:(c.name||'Custom').slice(0,14),qty:0,shape:'custom',w:c.w,h:c.h,d:c.d,extra:1,custom:c.id,cat:c.cat,support:c.cat==='prop'?1:0,prop:c.cat==='prop'?1:0}})}
const customOf=k=>UNIT[k]&&UNIT[k].custom&&show&&show.custom?show.custom.find(c=>c.id===UNIT[k].custom):null;
function unitKeys(){return UNIT_KEYS.concat((show&&show.custom||[]).map(c=>'c_'+c.id).filter(k=>UNIT[k]))}
const catOf=p=>UNIT[p.k]&&UNIT[p.k].cat;
function cleanCustom(a){let imgs=0;return (Array.isArray(a)?a:[]).slice(0,30).map(c=>{if(!c||typeof c!=='object')return null;const N=(v,d,max)=>{v=+v;return v>=1&&v<=max?r4(v):d};
 const o={id:String(c.id||rid()).replace(/[^\w-]/g,'').slice(0,24)||rid(),name:S1(c.name,40)||'Custom piece',cat:CUSTOM_CATS.includes(c.cat)?c.cat:'prop',w:N(c.w,36,480),h:N(c.h,36,240),d:N(c.d,6,240),color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#8a8d91'};
 if(Array.isArray(c.pts)){const pts=c.pts.slice(0,80).map(q=>Array.isArray(q)&&q.length===2?[Math.max(0,Math.min(1,+q[0]||0)),Math.max(0,Math.min(1,+q[1]||0))].map(v=>Math.round(v*1000)/1000):null).filter(Boolean);if(pts.length>=3)o.pts=pts}
 if(typeof c.img==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(c.img)&&c.img.length<=150000&&imgs+c.img.length<=1200000){o.img=c.img;imgs+=c.img.length}
 if(!o.pts&&!o.img)o.pts=[[0,0],[1,0],[1,1],[0,1]];return o}).filter(Boolean)}
const SET_TOTAL=SET_KEYS.reduce((t,k)=>t+UNIT[k].qty,0);
const FOLDS={bifold:[['flat','Open flat'],['L','Folded to an L']],trifold:[['flat','Open flat'],['U','Wings folded back (U)'],['Z','Folded to a Z']]};
// each panel’s width, scaled if a teacher changed the flat’s total width
const panelsOf=k=>{const u=UNIT[k],w=sizeOf(k).w;return u.pan.map(x=>x*w/u.w)};
// a piece's size, with any corrections from Show & settings
function sizeOf(k){const u=UNIT[k],o=(show&&show.sizes&&show.sizes[k])||{};return {w:o.w||u.w,h:o.h||u.h,d:o.d||u.d}}
// ---------- geometry: every piece as axis-aligned boxes ----------
// local frame: x across (w), y up (h), z deep (d), min corner at 0. p.o tips a box-shaped piece
// (0 standing normally, 1 on its long edge, 2 on its end); p.r turns it in 90° steps.
function localDims(p){const u=UNIT[p.k];let {w,h,d}=u.resize?{w:p.s[0],h:p.s[1],d:p.s[2]}:sizeOf(p.k);
 if(u.shape==='flat'){const P=panelsOf(p.k),f=p.f||'flat';if(f==='L')return [P[0],h,P[1]];if(f==='U')return [P[1],h,Math.max(P[0],P[2])];if(f==='Z')return [P[1],h,P[0]+P[2]-d];return [w,h,d]}
 if(u.tip&&p.o===1)return [w,d,h];if(u.tip&&p.o===2)return [h,w,d];return [w,h,d]}
function localParts(p){const u=UNIT[p.k],[X,Y,Z]=localDims(p),B=(x0,y0,z0,x1,y1,z1,top)=>({min:[x0,y0,z0],max:[x1,y1,z1],top:!!top});
 if(u.shape==='box')return [B(0,0,0,X,Y,Z,u.support)];
 if(u.shape==='ramp'){const n=4,out=[];for(let i=0;i<n;i++)out.push(B(i*X/n,0,0,(i+1)*X/n,Y*(i+1)/n,Z));return out}
 if(u.shape==='steps'){const n=UNIT[p.k].n||3,run=Z/n,rise=Y/n,out=[];for(let i=0;i<n;i++)out.push(B(0,0,i*run,X,rise*(n-i),(i+1)*run,1));return out}
 if(u.shape==='flat'){const t=sizeOf(p.k).d,f=p.f||'flat';
  const P=panelsOf(p.k);
  if(f==='L')return [B(0,0,0,P[0],Y,t),B(0,0,t,t,Y,P[1])];
  if(f==='U')return [B(0,0,0,P[1],Y,t),B(0,0,t,t,Y,P[0]),B(P[1]-t,0,t,P[1],Y,P[2])];
  if(f==='Z')return [B(0,0,0,t,Y,P[0]),B(0,0,P[0]-t,P[1],Y,P[0]),B(P[1]-t,0,P[0],P[1],Y,P[0]+P[2]-t)];
  return u.pan.map((_,i)=>{const x0=P.slice(0,i).reduce((a,b)=>a+b,0);return B(x0,0,0,x0+P[i],Y,t)})}
 // door and window units: the face frame around the opening, plus the two 2′ stage jacks behind it
 if(u.shape==='door'){const J=u.jamb,sc=X/u.w,ow=u.open[0]*sc,ox=(X-ow)/2,y0=u.open[1],y1=Math.min(Y,u.open[2]);
  return [B(0,0,0,ox,Y,J),B(X-ox,0,0,X,Y,J),B(ox,y1,0,X-ox,Y,J)].concat(y0>0?[B(ox,0,0,X-ox,y0,J)]:[]).concat(!u.hang&&Z>J+1?[B(2,0,J,3,72,Z),B(X-3,0,J,X-2,72,Z)]:[])}
 return [B(0,0,0,X,Y,Z,u.stand||u.support)]}
// turn a local point around the piece's center the way three.js turns the mesh (rotation.y = r·90°)
function turnXZ(x,z,X,Z,r){for(let i=0;i<(r&3);i++){const nx=z,nz=X-x;x=nx;z=nz;const t=X;X=Z;Z=t}return [x,z,X,Z]}
function partsOf(p){const [X,Y,Z]=localDims(p);return localParts(p).map(b=>{
 const a=turnXZ(b.min[0],b.min[2],X,Z,p.r),c=turnXZ(b.max[0],b.max[2],X,Z,p.r);
 return {min:[p.p[0]+Math.min(a[0],c[0]),p.p[1]+b.min[1],p.p[2]+Math.min(a[1],c[1])],max:[p.p[0]+Math.max(a[0],c[0]),p.p[1]+b.max[1],p.p[2]+Math.max(a[1],c[1])],top:b.top}})}
function boxOf(p){const ps=partsOf(p),mn=[0,1,2].map(i=>Math.min(...ps.map(b=>b.min[i]))),mx=[0,1,2].map(i=>Math.max(...ps.map(b=>b.max[i])));return {min:mn,max:mx}}
const ovl=(a,b,E)=>a.min[0]<b.max[0]-E&&b.min[0]<a.max[0]-E&&a.min[1]<b.max[1]-E&&b.min[1]<a.max[1]-E&&a.min[2]<b.max[2]-E&&b.min[2]<a.max[2]-E;
const ovlXZ=(a,b,E)=>a.min[0]<b.max[0]-E&&b.min[0]<a.max[0]-E&&a.min[2]<b.max[2]-E&&b.min[2]<a.max[2]-E;
function pieceName(p){const u=UNIT[p.k];if(!u)return '(piece)';
 let s=u.name;if(u.resize)s+=` ${fmtIn(p.s[0])} × ${fmtIn(p.s[2])} × ${fmtIn(p.s[1])} high`;if(p.label)s=p.label+' ('+s+')';
 if(u.tip&&p.o===1)s+=', on its long edge';if(u.tip&&p.o===2)s+=u.pylon?', lying down':', on its end';if(u.shape==='flat'&&p.f&&p.f!=='flat')s+=', '+FOLDS[p.k].find(f=>f[0]===p.f)[1].toLowerCase();return s}
const lab=p=>p&&UNIT[p.k]?pieceName(p):'(piece)';
// ---------- cleaning pieces from a file, the server or a paste ----------
function cleanPiece(p){if(!p||!UNIT[p.k]||!Array.isArray(p.p)||p.p.length!==3)return null;const pos=p.p.map(Number);if(pos.some(v=>!isFinite(v)||Math.abs(v)>2400))return null;
 const u=UNIT[p.k],q={id:String(p.id||rid()).slice(0,40),k:p.k,p:pos.map(r4),r:Math.max(0,Math.min(3,Math.floor(+p.r)||0)),o:u.tip?Math.max(0,Math.min(2,Math.floor(+p.o)||0)):0};
 if(u.shape==='flat')q.f=FOLDS[p.k].some(f=>f[0]===p.f)?p.f:'flat';
 if(u.resize){const s=Array.isArray(p.s)?p.s.map(Number):[u.w,u.h,u.d];q.s=s.map((v,i)=>isFinite(v)&&v>=1&&v<=240?r4(v):[u.w,u.h,u.d][i])}
 if(p.label)q.label=S1(p.label,40);return q}
const cleanPieces=a=>(Array.isArray(a)?a:[]).slice(0,300).map(cleanPiece).filter(Boolean);
// ---------- the rest of the production ----------
const LEVELS=[['zone','Zone or district'],['bidist','Bi-district'],['area','Area'],['region','Region'],['state','State']];
// Contest deadlines that repeat every year. Dates are the 2026–27 ones; check UIL's calendar and change them if they move.
const DEADLINES=[
 ['enroll','School enrollment and info update in the Online Entry System','2026-10-01'],
 ['submit','Play submission (plays not on the approved list) and scenic or property requests','2026-12-05'],
 ['title','Title registration','2027-02-10']];
// Paperwork for the contest. Everything with "each" has to be done again for every level.
const PAPER=[
 ['license','Performance license from the publisher, and the school’s proof of royalty payment',0],
 ['approval','League approval if the play isn’t on the approved list, and approval letters for any scenic additions or special props',0],
 ['integrity','Integrity script: used text highlighted yellow, cuts struck through, approved adaptations marked',0],
 ['community','Community Standards and Copyright Compliance Form, signed by an administrator after seeing the production as it will be performed',1],
 ['entry','Contestant entry (cast, crew, alternates, up to 4 directors) at least 10 days before the first contest',0],
 ['eligible','Every student is academically eligible on contest day',1],
 ['weapons','Weapons, stunts and stage combat disclosed at the site rehearsal',1],
 ['music','Music and sound licensed (or royalty-free) and every file saved on the playback device',0],
 ['photo','Photo releases for students and coaches',0],
 ['subs','Substitute Eligibility Forms ready if anyone has to be replaced',1]];
const LIGHT_TYPES=['Ellipsoidal (leko)','Fresnel','PAR','LED wash','LED strip or cyc light','Projector','Practical (not counted)','Other'];
const LIMITS={setup:420,strike:420,gap:60,min:18*60,max:40*60,stack:144,front:72,actor:72,under:48,lights:6,cues:50,music:19*60,school:60,week:480};
const SHIFT_KINDS=[['set','Set up'],['strike','Strike']];
function cleanPeople(a){return (Array.isArray(a)?a:[]).slice(0,80).map(x=>x&&({id:String(x.id||rid()).slice(0,40),name:S1(x.name,80),role:S1(x.role,80),kind:['cast','crew','alt','dir'].includes(x.kind)?x.kind:'cast',job:S1(x.job,80)})).filter(x=>x&&x.name)}
function normalize(s){
 s.app='oap';s.custom=cleanCustom(s.custom);regCustom(s);const ids=new Set();s.rows=cleanPieces(s.rows).filter(p=>{if(ids.has(p.id))p.id=rid();ids.add(p.id);return true});
 ['name','playwright','publisher','school','conference','director','venue','notes','plotNote'].forEach(k=>s[k]=S1(s[k],k==='notes'||k==='plotNote'?4000:200));
 s.stage=s.stage&&typeof s.stage==='object'?s.stage:{};const st=s.stage;st.w=+st.w>=240&&+st.w<=960?+st.w:480;st.d=+st.d>=144&&+st.d<=720?+st.d:336;st.apron=+st.apron>=0&&+st.apron<=240?+st.apron:72;
 s.sizes=s.sizes&&typeof s.sizes==='object'?s.sizes:{};for(const k in s.sizes){if(!UNIT[k]||UNIT[k].resize){delete s.sizes[k];continue}const o=s.sizes[k],c={};['w','h','d'].forEach(a=>{const v=+o[a];if(v>=1&&v<=240)c[a]=r4(v)});s.sizes[k]=c}
 s.dates=s.dates&&typeof s.dates==='object'?s.dates:{};LEVELS.forEach(([k])=>{s.dates[k]=/^\d{4}-\d{2}-\d{2}$/.test(s.dates[k])?s.dates[k]:''});
 s.dl=s.dl&&typeof s.dl==='object'?s.dl:{};DEADLINES.forEach(([k,,d])=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s.dl[k]))s.dl[k]=d});
 s.paper=s.paper&&typeof s.paper==='object'?s.paper:{};const pk=new Set(PAPER.flatMap(([k,,e])=>e?LEVELS.map(([l])=>k+':'+l):[k]).concat(DEADLINES.map(([k])=>'dl:'+k)));for(const k in s.paper)if(!pk.has(k)||!s.paper[k])delete s.paper[k];
 s.people=cleanPeople(s.people);
 s.shift=(Array.isArray(s.shift)?s.shift:[]).slice(0,200).map(x=>x&&({id:String(x.id||rid()).slice(0,40),kind:x.kind==='strike'?'strike':'set',what:S1(x.what,160),who:S1(x.who,40),sec:Math.max(0,Math.min(900,Math.round(+x.sec)||0)),after:S1(x.after,40)})).filter(x=>x&&x.what);
 s.lights=(Array.isArray(s.lights)?s.lights:[]).slice(0,30).map(x=>x&&({id:String(x.id||rid()).slice(0,40),type:LIGHT_TYPES.includes(x.type)?x.type:LIGHT_TYPES[0],use:S1(x.use,120),pos:x.pos==='down'?'down':'up',ht:Math.max(0,Math.min(240,+x.ht||0)),moving:x.moving?1:0,n:Math.max(1,Math.min(12,Math.floor(+x.n)||1))})).filter(Boolean);
 s.cues=(Array.isArray(s.cues)?s.cues:[]).slice(0,200).map(x=>x&&({id:String(x.id||rid()).slice(0,40),q:S1(x.q,12),page:S1(x.page,12),what:S1(x.what,160),bo:x.bo?1:0})).filter(Boolean);
 s.sound=(Array.isArray(s.sound)?s.sound:[]).slice(0,120).map(x=>x&&({id:String(x.id||rid()).slice(0,40),q:S1(x.q,12),what:S1(x.what,160),file:S1(x.file,160),live:x.live?1:0,len:Math.max(0,Math.min(3600,Math.round(+x.len)||0)),local:x.local?1:0})).filter(Boolean);
 s.areas=[6,9,15].includes(+s.areas)?+s.areas:9;
 s.hours=(Array.isArray(s.hours)?s.hours:[]).slice(0,400).map(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&({id:String(x.id||rid()).slice(0,40),date:x.date,kind:['day','after','site'].includes(x.kind)?x.kind:'after',min:Math.max(0,Math.min(720,Math.round(+x.min)||0)),note:S1(x.note,120)})).filter(Boolean);
 s.runs=(Array.isArray(s.runs)?s.runs:[]).slice(-200).map(x=>x&&({id:String(x.id||rid()).slice(0,40),kind:['set','strike','show'].includes(x.kind)?x.kind:'show',sec:Math.max(0,Math.min(7200,Math.round(+x.sec)||0)),t:+x.t||0,note:S1(x.note,120)})).filter(x=>x&&x.sec>0);
 s.updated=+s.updated||Date.now();if(!s.id)s.id=rid();return s}
function blankShow(name){return normalize({id:rid(),name:name||'Untitled play',updated:Date.now()})}
function sample(){const s=blankShow('Sample Show: Our Town');
 Object.assign(s,{sample:true,playwright:'Thornton Wilder',publisher:'(sample) Concord Theatricals',school:'Sample High School',conference:'5A',director:'Sample director',venue:'Sample HS auditorium'});
 s.dates={zone:'2027-03-23',bidist:'2027-04-01',area:'',region:'2027-04-17',state:''};
 const P=(k,x,y,z,o)=>Object.assign({id:rid(),k,p:[x,y,z],r:0,o:0},o||{});
 s.rows=[P('plat48',-96,0,-216),P('plat48',0,0,-216),P('step4',-48,0,-168),P('plat44',96,0,-216),
  P('py8',-168,0,-240),P('bifold',-240,0,-120,{f:'L'}),P('trifold',-48,0,-264),
  P('cube',-24,0,-36),P('cube',12,0,-36),P('box',-120,0,-60,{s:[36,18,24],label:'Bench'}),
  P('actor',100,12,-210,{label:'Emily'}),P('actor',-60,12,-200,{label:'George'}),
  // the deliberate mistakes: a pylon stacked on a cube, and an 8′ pylon in front of the curtain line
  P('py6',12,12,-36),P('py8',150,0,12)];
 s.people=[['Emily Webb','Emily','cast'],['George Gibbs','George','cast'],['Stage Manager','Stage Manager','cast'],['Mrs. Webb','Mrs. Webb','cast'],['Ava Lee','','crew','Light board'],['Ben Ortiz','','crew','Sound board'],['Cara Diaz','','crew','Set crew, stage right'],['Dev Patel','','crew','Set crew, stage left'],['Eli Moss','','alt','Alternate'],['Sample director','','dir','Director']]
  .map(([name,role,kind,job])=>({id:rid(),name,role,kind,job:job||''}));
 s.shift=[['set','Two 4×8 platforms to spike marks','Cara Diaz',60],['set','4′ steps against platforms','Cara Diaz',30],['set','Pylons up left and up right','Dev Patel',45],['set','Trifold upstage center','Dev Patel',40],['set','Bench and cubes','Ava Lee',35],['set','Check sight lines and spikes','Ben Ortiz',30],
  ['strike','Bench and cubes off','Ava Lee',30],['strike','Flats folded and off','Dev Patel',60],['strike','Platforms and steps off','Cara Diaz',90]].map(([kind,what,who,sec])=>({id:rid(),kind,what,who,sec,after:''}));
 s.lights=[{id:rid(),type:'Ellipsoidal (leko)',use:'Moonlight special on the ladder scene',pos:'up',ht:96,moving:0,n:1},{id:rid(),type:'LED wash',use:'Sunrise on the cyc',pos:'up',ht:72,moving:0,n:2}];
 s.cues=[['1','1','Preshow',0],['2','1','Stage Manager enters',0],['3','4','Morning',0],['4','12','Blackout',1],['5','13','Afternoon',0]].map(([q,page,what,bo])=>({id:rid(),q,page,what,bo}));
 s.sound=[{id:rid(),q:'A',what:'Train whistle',file:'train.wav',live:0,len:8,local:1},{id:rid(),q:'B',what:'Choir rehearsal (live, offstage)',file:'',live:1,len:150,local:1}];
 const d0=new Date(2027,2,1);s.hours=[0,1,2,3,4].map(i=>{const d=new Date(d0);d.setDate(d.getDate()+i);return {id:rid(),date:d.toISOString().slice(0,10),kind:'after',min:i===4?120:90,note:''}});
 s.paper={'dl:enroll':1,'dl:submit':1,license:1,approval:1};
 s.runs=[{id:rid(),kind:'set',sec:392,t:Date.now()-864e5,note:''},{id:rid(),kind:'show',sec:2268,t:Date.now()-864e5,note:'First full run'}];
 return s}
// ---------- checks: the UIL rules a director would rather catch at school ----------
const nameOfDate=d=>{if(!d)return '';const x=new Date(d+'T12:00:00');return x.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function shiftTotals(kind){const by=new Map();show.shift.filter(x=>x.kind===kind).forEach(x=>{const w=x.who||'(nobody yet)';by.set(w,(by.get(w)||0)+x.sec)});const rows=[...by].sort((a,b)=>b[1]-a[1]);return {rows,longest:rows.length?rows[0][1]:0,sum:rows.reduce((t,r)=>t+r[1],0)}}
function lightCount(){return show.lights.filter(l=>l.type!=='Practical (not counted)').reduce((t,l)=>t+l.n,0)}
function cueCount(){return show.cues.filter(c=>!c.bo).length}
function weekOf(d){const x=new Date(d+'T12:00:00'),day=(x.getDay()+6)%7;x.setDate(x.getDate()-day);return x.toISOString().slice(0,10)}
function check(){const out=[],add=(lvl,msg,ids,go)=>out.push({lvl,msg,ids:ids||[],go}),R=show.rows,parts=R.map(partsOf),box=R.map(boxOf);
 // the unit set
 SET_KEYS.forEach(k=>{const n=R.filter(p=>p.k===k).length;if(n>UNIT[k].qty)add('error',`${n} ${UNIT[k].name}s are used, but the unit set has only ${UNIT[k].qty}. Each company gets one Basic UIL Unit Set.`,R.filter(p=>p.k===k).slice(UNIT[k].qty).map(p=>p.id),'set')});
 for(const c in CATS){const C=CATS[c],ps=R.filter(p=>catOf(p)===c);if(!ps.length)continue;
  if(C.lim&&ps.length>C.lim)add('error',`${ps.length} pieces count as “${C.name}”. ${C.note}`,ps.slice(C.lim).map(p=>p.id),'set');
  if(C.max)ps.forEach(p=>{const [w,h,d]=localDims(p),a=Math.max(w,d),b=Math.min(w,d),A=Math.max(C.max[0],C.max[2]),B=Math.min(C.max[0],C.max[2]);if(h>C.max[1]+0.01||a>A+0.01||b>B+0.01)add('error',`${UNIT[p.k].resize?lab(p):lab(p)+' ('+fmtIn(w)+' × '+fmtIn(d)+' × '+fmtIn(h)+' high)'} is too big for “${C.name}”. ${C.note}`,[p.id],'set')});
  if(c==='scenery'){const tot=ps.reduce((t,p)=>{const [w,,d]=localDims(p);return t+Math.max(w,d)},0);if(tot>144.01)add('error',`Self-supported scenery adds up to ${fmtFt(tot)} along the base. ${C.note}`,ps.map(p=>p.id),'set')}
  if(c==='approval')add('warn',`${ps.length===1?lab(ps[0])+' needs':ps.length+' custom pieces need'} special League approval. ${C.note}${show.paper.approval?' (You’ve ticked approval letters on the Play & paperwork page.)':''}`,ps.map(p=>p.id),'set');
  if(c==='capital')ps.forEach(p=>{const b=boxOf(p),py=R.find(q=>UNIT[q.k].pylon&&q.o===0&&Math.abs(boxOf(q).max[1]-p.p[1])<0.05&&ovlXZ(boxOf(q),b,0.01));
   if(!py)add('error',`${lab(p)} isn’t on top of an upright pylon. Capitals go on top of pylons only.`,[p.id],'set');
   else{const q=boxOf(py);if(b.min[0]<q.min[0]-12.01||b.max[0]>q.max[0]+12.01||b.min[2]<q.min[2]-12.01||b.max[2]>q.max[2]+12.01)add('error',`${lab(p)} reaches more than 1′ past the pylon’s top edge.`,[p.id],'set')}});
  if(c==='ladder')ps.forEach(p=>{if(localDims(p)[1]>72.01)add('error',`${lab(p)} is taller than 6′. Ladders used in the play can be at most 6′ (one 8′ ladder is allowed for set up and strike only).`,[p.id],'set')})}
 R.forEach((p,i)=>{const u=UNIT[p.k],b=box[i];
  if(b.max[1]>LIMITS.stack+0.01&&!u.actor)add('error',`${lab(p)} reaches ${fmtFt(b.max[1])}. Stacked unit set pieces can’t go higher than 12′.`,[p.id],'set');
  if(u.pylon&&p.o===0&&p.p[1]>0.01){const under=R.filter((q,j)=>j!==i&&UNIT[q.k].cube&&parts[j].some(a=>Math.abs(a.max[1]-p.p[1])<0.05&&parts[i].some(c=>ovlXZ(a,c,0.01))));if(under.length)add('error',`${lab(p)} stands on a cube. Cubes can’t support stacked pylons.`,[p.id].concat(under.map(q=>q.id)),'set')}
  if(p.k==='plat48'&&p.o===2)add('error','A 4′ × 8′ platform can’t stand on its 4′ end.',[p.id],'set');
  if(p.p[1]>0.01){const sup=R.some((q,j)=>j!==i&&parts[j].some(a=>Math.abs(a.max[1]-p.p[1])<0.05&&(a.top||UNIT[q.k].support)&&parts[i].some(c=>c.min[1]<=p.p[1]+0.05&&ovlXZ(a,c,0.01))));if(!sup)add('error',`${lab(p)} is in the air. Unit set pieces can only rest on other unit set pieces.`,[p.id],'set');
   else if(u.qty){const onlyProps=!R.some((q,j)=>j!==i&&UNIT[q.k].qty&&parts[j].some(a=>Math.abs(a.max[1]-p.p[1])<0.05&&parts[i].some(c=>c.min[1]<=p.p[1]+0.05&&ovlXZ(a,c,0.01))));if(onlyProps)add('error',`${lab(p)} rests on something that isn’t unit set (furniture, a ladder or scenery). Unit set elements can only be supported or elevated by other unit set elements.`,[p.id],'set')}}
  if(b.max[2]>0.01&&!u.actor&&b.max[1]>LIMITS.front+0.01)add('error',`${lab(p)} is in front of the curtain line and stands ${fmtFt(b.max[1])} high. Downstage of the curtain line, the set can be at most 6′ high unless the contest manager approves it at the site rehearsal (never at State).`,[p.id],'set');
  if(u.prop&&!u.custom&&(p.s[0]>36.01||p.s[2]>36.01))add('error',`${lab(p)} is bigger than 3′ × 3′. Boxes standing in for furniture can be at most 3′ × 3′.`,[p.id],'set');
  if(u.actor){if(p.p[1]>LIMITS.actor+0.01)add('error',`${lab(p)} stands ${fmtFt(p.p[1])} up. Actors can’t be on unit set pieces higher than 6′.`,[p.id],'set');
   // standing on furniture, a ladder or other scenery: the four-foot rule, and never the top rung
   if(p.p[1]>0.01){const on=R.filter((q,j)=>j!==i&&!UNIT[q.k].qty&&!UNIT[q.k].actor&&Math.abs(box[j].max[1]-p.p[1])<0.05&&ovlXZ(box[i],box[j],0.01));
    on.forEach(q=>{if(UNIT[q.k].cat==='ladder')add('error',`${lab(p)} is standing on top of ${lab(q)}. Performers can’t stand or sit on a ladder’s top rung.`,[p.id,q.id],'set');
     else if(p.p[1]>LIMITS.under+0.01)add('error',`${lab(p)} stands ${fmtFt(p.p[1])} up on ${lab(q)}. Performers can’t be on properties or scenery higher than 4′.`,[p.id,q.id],'set')})}
   // an actor underneath a piece more than 4′ up that another actor is standing on
   R.forEach((q,j)=>{if(j===i||UNIT[q.k].actor)return;const top=box[j].max[1];if(top<=LIMITS.under+0.01||box[j].min[1]<p.p[1]+12)return;if(!ovlXZ(box[i],box[j],0.01))return;
    const onTop=R.filter((a,m)=>UNIT[a.k].actor&&m!==i&&Math.abs(a.p[1]-top)<0.05&&ovlXZ(box[m],box[j],0.01));if(onTop.length)add('error',`${lab(p)} is underneath ${lab(q)}, which is over 4′ high with ${lab(onTop[0])} on it. Actors can’t be under elements over 4′ when others are on them.`,[p.id,q.id],'set')})}});
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++)if(parts[i].some(a=>parts[j].some(b=>ovl(a,b,0.05)))){add('error',`${lab(R[i])} and ${lab(R[j])} are in the same space.`,[R[i].id,R[j].id],'set');break}
 const st=show.stage;R.forEach((p,i)=>{const b=box[i];if(b.min[0]<-st.w/2-0.01||b.max[0]>st.w/2+0.01||b.min[2]<-st.d-0.01||b.max[2]>st.apron+0.01)add('warn',`${lab(p)} is off the stage you set up under Show & settings.`,[p.id],'set')});
 if(!R.length)add('warn','The unit set isn’t placed yet. Pick a piece in the panel beside the stage and click the floor.',[],'set');
 // set, strike and time
 for(const [k,l] of SHIFT_KINDS){const t=shiftTotals(k);if(t.longest>LIMITS.setup)add('error',`${l} is planned at ${mmss(t.longest)} for ${t.rows[0][0]}, over the 7:00 limit. Give some of their jobs to someone else.`,[],'shift');
  if(t.rows.some(r=>r[0]==='(nobody yet)'))add('warn',`Some ${l.toLowerCase()} jobs don’t have anyone assigned.`,[],'shift')}
 const nCC=show.people.filter(x=>x.kind==='cast'||x.kind==='crew').length,nAlt=show.people.filter(x=>x.kind==='alt').length;
 if(nCC>20)add('error',`${nCC} cast and crew are listed. A company can have at most 20 cast and tech/crew, plus up to 4 alternates (24 students in all).`,[],'people');
 if(nAlt>4)add('error',`${nAlt} alternates are listed. A company can have at most 4.`,[],'people');
 const crew=show.people.filter(x=>x.kind==='crew');crew.filter(c=>!c.job.trim()).forEach(c=>add('warn',`${c.name} is on the crew without a job yet. Tech/crew can’t appear on stage, so give them a backstage or booth job.`,[],'people'));
 const known=new Set(show.people.map(x=>x.name));show.shift.forEach(x=>{if(x.who&&!known.has(x.who))add('warn',`“${x.who}” has a set or strike job but isn’t on the cast or crew list.`,[],'shift')});
 if(show.people.filter(x=>x.kind==='dir').length>4)add('error','More than 4 directors are listed. The entry allows up to 4.',[],'people');
 const shows=show.runs.filter(r=>r.kind==='show');if(shows.length){const last=shows[shows.length-1];if(last.sec>LIMITS.max)add('error',`The last timed run was ${mmss(last.sec)}, over the 40-minute limit. Overtime makes the company ineligible to advance.`,[],'time');else if(last.sec<LIMITS.min)add('error',`The last timed run was ${mmss(last.sec)}. Plays must run at least 18 minutes.`,[],'time');else if(last.sec>LIMITS.max-120)add('warn',`The last timed run was ${mmss(last.sec)}, within 2 minutes of the 40-minute limit. Contest nerves and laughs can add time.`,[],'time')}
 ['set','strike'].forEach(k=>{const r=show.runs.filter(x=>x.kind===k);if(r.length&&r[r.length-1].sec>LIMITS.setup)add('error',`The last timed ${k==='set'?'set up':'strike'} was ${mmss(r[r.length-1].sec)}, over 7:00.`,[],'time')});
 // lights and sound
 const n=lightCount();if(n>LIMITS.lights)add('error',`${n} added instruments and projectors are listed. Companies may add at most 6 (each daisy-chained fixture counts).`,[],'tech');
 show.lights.forEach(l=>{if(l.moving)add('error',`${l.type}${l.use?' ('+l.use+')':''} is a moving or automated fixture, which isn’t allowed.`,[],'tech');
  const max=l.pos==='down'?48:96;if(l.ht>max)add('error',`${l.type}${l.use?' ('+l.use+')':''} is on a ${fmtIn(l.ht)} stand ${l.pos==='down'?'downstage':'upstage'}. The limit is ${max/12}′ ${l.pos==='down'?'downstage':'upstage'}.`,[],'tech')});
 const q=cueCount();if(q>LIMITS.cues)add('error',`${q} light cues (not counting blackouts). The limit is 50.`,[],'tech');
 const live=show.sound.filter(x=>x.live).reduce((t,x)=>t+x.len,0);if(live>LIMITS.music)add('error',`Live music adds up to ${mmss(live)}. It can be at most 19 minutes.`,[],'tech');
 show.sound.filter(x=>!x.live&&!x.local).forEach(x=>add('warn',`Sound cue ${x.q||''} ${x.what} isn’t marked as saved on the playback device. No Wi-Fi or streaming at contest.`,[],'tech'));
 // rehearsal hours
 const wk=new Map();show.hours.forEach(h=>{if(h.kind==='after'){const w=weekOf(h.date);wk.set(w,(wk.get(w)||0)+h.min)}});
 [...wk].forEach(([w,m])=>{if(m>LIMITS.week)add('error',`The week of ${nameOfDate(w)} has ${Math.round(m/6)/10} hours of after-school rehearsal. The limit is 8 hours per school week.`,[],'hours')});
 show.hours.filter(h=>h.kind==='site'&&new Date(h.date+'T12:00:00').getDay()===0).forEach(h=>add('error',`A site or tech rehearsal is logged on Sunday, ${nameOfDate(h.date)}. Official UIL site rehearsals can’t be held on Sunday.`,[],'hours'));
 const byDay=new Map();show.hours.forEach(h=>{if(h.kind==='day')byDay.set(h.date,(byDay.get(h.date)||0)+h.min)});[...byDay].forEach(([d,m])=>{if(m>LIMITS.school)add('error',`${nameOfDate(d)} has ${m} minutes of rehearsal during the school day. The limit is 60.`,[],'hours')});
 // paperwork and dates
 const today=new Date().toISOString().slice(0,10),first=LEVELS.map(([k])=>show.dates[k]).filter(Boolean).sort()[0];
 if(first){const due=new Date(first+'T12:00:00');due.setDate(due.getDate()-10);const d=due.toISOString().slice(0,10);if(!show.paper.entry&&d<=today)add('error',`The contestant entry was due ${nameOfDate(d)}, 10 days before your first contest.`,[],'play');else if(!show.paper.entry)add('warn',`Submit the contestant entry by ${nameOfDate(d)} (10 days before your first contest).`,[],'play')}
 DEADLINES.forEach(([k,l])=>{const d=show.dl[k];if(d&&d<today&&!show.paper['dl:'+k]&&k!=='none')add('warn',`${l}: the deadline (${nameOfDate(d)}) has passed. Tick it on the Play & paperwork page if it’s done.`,[],'play')});
 return out.sort((a,b)=>(a.lvl==='error'?0:1)-(b.lvl==='error'?0:1))}
const TABS=[['play','Play & paperwork'],['set','Unit set plan'],['people','Cast & crew'],['shift','Set & strike'],['time','Timers'],['tech','Lights & sound'],['hours','Rehearsal hours'],['check','Check'],['show','Show & settings'],['learn','Tutorial']];
function byPos(){return [...show.rows].sort((a,b)=>nat(UNIT[a.k].name,UNIT[b.k].name)||a.p[0]-b.p[0])}
