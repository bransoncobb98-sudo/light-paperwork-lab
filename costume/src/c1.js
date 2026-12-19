const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const num=v=>v===''||v==null||isNaN(+v)?Infinity:+v;
const low=s=>String(s||'').trim().toLowerCase();
const money=v=>'$'+(Math.round((+v||0)*100)/100).toFixed(2);
const S1=(v,n)=>String(v??'').slice(0,n||200);
const arr=(a,f,n)=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object').slice(0,n||800).map(f);
const IMG=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)?v:'';
const HEX=v=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():'';
const isoD=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const today=()=>isoD(new Date());
const fmtDay=d=>{if(!d)return '';const x=new Date(d+'T12:00');return isNaN(x)?d:x.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'})};
const fmtTime=t=>{if(!t)return '';const [h,m]=t.split(':').map(Number);if(isNaN(h))return t;return ((h%12)||12)+':'+String(m||0).padStart(2,'0')+(h<12?' am':' pm')};
// ---------- costume data ----------
const SRCS=['Pull from stock','Buy','Build','Rent','Borrow','Actor’s own'];
const STATS=['Needed','Sourced','In fittings','Altering','Ready'];
const KINDS=['Garment','Outerwear','Shoes','Hat / headwear','Wig / hair','Accessory','Jewelry','Undergarment','Makeup','Other'];
const WHERE=['','Stage left','Stage right','Quick-change booth','Dressing room','Crossover','Onstage'];
const MEAS=[['height','Height'],['chest','Chest / bust'],['under','Under bust'],['waist','Waist'],['hips','Hips'],['neck','Neck'],['shoulder','Shoulder width'],['sleeve','Sleeve (center back to wrist)'],['nape','Nape to waist'],['inseam','Inseam'],['outseam','Outseam'],['girth','Girth'],['head','Head'],['shoe','Shoe size'],['shirt','Shirt size'],['pants','Pants size'],['dress','Dress / suit size'],['notes','Allergies, needs, notes']];
const G={
 fit:{t:'Fittings',f:[['char','Character','11em','char'],['date','Date','9em','date'],['time','Time','7em','time'],['kind','Fitting','9em','fkind'],['notes','Notes','18em'],['done','Done','4em','check']]},
 alt:{t:'Alterations',f:[['char','Character','11em','char'],['what','What to change','20em'],['who','Who','9em'],['due','Due','9em','date'],['done','Done','4em','check']]},
 run:{t:'Wardrobe run sheet',f:[['scene','Scene','7em'],['task','Task','22em'],['who','Who','10em'],['where','Where','9em'],['notes','Notes','14em']]},
 wash:{t:'Laundry & maintenance',f:[['item','Item','14em'],['when','When','10em'],['how','How','16em'],['who','Who','10em']]}};
const FKINDS=['Measurements','First fitting','Second fitting','Final fitting','Wig / hair','Shoes'];
const PACK=[['circ','Given circumstances in the script that affect the costumes, and how each garment works in the play'],['func','Functionality: quick changes, movement, dance, fights, period undergarments'],['genre','Genre, locale and setting'],['needs','Artistic and practical needs'],['insp','Sources of inspiration for the design and the color palette']];
const PRES=[['slate','Slate: your name, troupe number, the title, and the authors (or composer and lyricist)'],['concept','The unifying production concept, and how your costumes support it'],['others','How the costumes work with the other design elements (scenery, lighting, sound, props)'],['walk','A walk through your renderings, research and costume plot'],['budget','Budget: how you would justify the spending']];
const TABS=[['chars','Characters & looks'],['plot','Costume plot'],['pieces','Piece list'],['meas','Measurements'],['fit','Fittings'],['qc','Quick changes'],['run','Running & wardrobe'],['budget','Shopping & budget'],['binder','Thespy packet'],['check','Check'],['show','Show & settings'],['learn','Tutorial']];
const FONTS={default:{n:'Default',f:''}};const fontOf=()=>FONTS.default;const fontHead=()=>'';
function normG(k,a){const F=G[k].f;return arr(a,x=>{const o={id:String(x.id||rid())};F.forEach(([f,,,t])=>{o[f]=t==='check'?(x[f]?1:0):S1(x[f],['notes','what','task','how'].includes(f)?600:120)});return o},600)}
function blankPiece(o){return Object.assign({id:rid(),item:'',kind:'Garment',src:'Pull from stock',status:'Needed',size:'',cost:'',notes:''},o)}
function normalize(s){
 s.app='costume';s.rows=arr(s.rows,c=>({id:String(c.id||rid()),name:S1(c.name,80),actor:S1(c.actor,80),notes:S1(c.notes,600)}),200);
 s.scenes=arr(s.scenes,c=>({id:String(c.id||rid()),act:S1(c.act,20),name:S1(c.name,80),where:S1(c.where,200),inter:c.inter?1:0}),200);
 const cid=new Set(s.rows.map(c=>c.id)),sid=new Set(s.scenes.map(c=>c.id));
 s.looks=arr(s.looks,l=>({id:String(l.id||rid()),char:cid.has(l.char)?l.char:'',n:S1(l.n,8),name:S1(l.name,80),desc:S1(l.desc,1200),colors:(Array.isArray(l.colors)?l.colors:[]).map(HEX).filter(Boolean).slice(0,4),img:IMG(l.img),medium:S1(l.medium,80),swatch:arr(l.swatch,p=>({id:String(p.id||rid()),img:IMG(p.img),cap:S1(p.cap,80)}),6).filter(p=>p.img),pieces:arr(l.pieces,p=>{const o=blankPiece({id:String(p.id||rid())});['item','size','cost','notes'].forEach(k=>{if(p[k]!=null)o[k]=S1(p[k],k==='notes'?400:120)});if(KINDS.includes(p.kind))o.kind=p.kind;if(SRCS.includes(p.src))o.src=p.src;if(STATS.includes(p.status))o.status=p.status;return o},60)}),400).filter(l=>l.char);
 const lid=new Set(s.looks.map(l=>l.id)),plot={};if(s.plot&&typeof s.plot==='object')for(const k in s.plot){if(!cid.has(k))continue;const o={};for(const j in s.plot[k]){const v=s.plot[k][j];if(sid.has(j)&&(v==='?'||lid.has(v)&&s.looks.find(l=>l.id===v).char===k))o[j]=v}if(Object.keys(o).length)plot[k]=o}s.plot=plot;
 const qc={};if(s.qc&&typeof s.qc==='object')for(const k in s.qc){const [c,sc]=k.split('|');if(!cid.has(c)||!sid.has(sc))continue;const q=s.qc[k]||{};qc[k]={secs:S1(q.secs,8),where:WHERE.includes(q.where)?q.where:'',who:S1(q.who,80),steps:S1(q.steps,1200)}}s.qc=qc;
 const ms={};if(s.meas&&typeof s.meas==='object')for(const k in s.meas){if(!cid.has(k))continue;const o={};MEAS.forEach(([f])=>{const v=S1(s.meas[k][f],f==='notes'?400:20);if(v)o[f]=v});const d=S1(s.meas[k].date,10);if(d)o.date=d;if(Object.keys(o).length)ms[k]=o}s.meas=ms;
 Object.keys(G).forEach(k=>{s[k]=normG(k,s[k])});['fit','alt'].forEach(k=>{s[k].forEach(x=>{if(!cid.has(x.char))x.char=''})});s.fit.forEach(x=>{if(!FKINDS.includes(x.kind))x.kind='First fitting'});
 s.exp=arr(s.exp,e=>({id:String(e.id||rid()),char:cid.has(e.char)?e.char:'',item:S1(e.item,120),store:S1(e.store,80),date:S1(e.date,10),amt:S1(e.amt,12),receipt:IMG(e.receipt)}),400);
 const pk=s.packet&&typeof s.packet==='object'?s.packet:{};s.packet={looks:(Array.isArray(pk.looks)?pk.looks:[]).filter(x=>lid.has(x)).slice(0,5),statement:S1(pk.statement,6000),budget:S1(pk.budget,3000),rimgs:arr(pk.rimgs,p=>({id:String(p.id||rid()),img:IMG(p.img),cap:S1(p.cap,200)}),8).filter(p=>p.img),sketch:arr(pk.sketch,p=>({id:String(p.id||rid()),img:IMG(p.img),cap:S1(p.cap,200)}),8).filter(p=>p.img)};PACK.concat(PRES).forEach(([k])=>{s.packet[k]=S1(pk[k],4000)});
 s.budget=S1(s.budget,12);['name','authors','designer','asst','director','sm','venue','dates','org','rev','troupe'].forEach(k=>s[k]=S1(s[k],200));
 s.updated=+s.updated||Date.now();if(!s.id)s.id=rid();return s}
function blankShow(name){return normalize({id:rid(),name:name||'Untitled show',updated:Date.now()})}
function sample(){const s=blankShow('Sample Show: Harbor Lights');Object.assign(s,{sample:true,authors:'Sample playwright',designer:'Sample costume designer',director:'Sample director',sm:'Sample stage manager',venue:'School auditorium (sample)',dates:'March 5–8',budget:'400'});
 const C=(name,actor,notes)=>({id:rid(),name,actor,notes:notes||''});
 s.rows=[C('Narrator','Avery Jones','Watches the whole play; one look, ages with the town'),C('Nora Vale','Blake Rivera'),C('Theo Marsh','Casey Nguyen'),C('Mrs. Marsh','Dana Lee'),C('Captain Vale','Eli Brooks'),C('Aunt Ruth','Frankie Diaz'),C('Ferry passenger','Eli Brooks','Doubled with Captain Vale')];
 const sc=[['1','Act 1 · Morning','Two kitchens and the dock, 1920'],['1','Act 1 · Evening','The lighthouse gallery at dusk'],['2','Act 2 · The storm','Kitchens, a year later'],['2','Act 2 · The bait shop','Ruth’s shop on the pier'],['3','Act 3 · The point','The empty lighthouse, 1930']].map((a,i)=>({id:rid(),act:a[0],name:a[1],where:a[2],inter:i===2||i===4?1:0}));s.scenes=sc;
 const [nar,nora,theo,mrs,cap,ruth,pas]=s.rows,L=(c,n,name,colors,desc,pieces)=>{const l={id:rid(),char:c.id,n,name,desc,colors,img:'',medium:'',swatch:[],pieces:pieces.map(p=>blankPiece(Object.assign({item:p[0],kind:p[1],src:p[2],status:p[3]},p[4]||{})))};s.looks.push(l);return l};
 const l={nar:L(nar,'1','Narrator','#4b4a46,#c9b48a'.split(','),'Worn tweed vest, rolled sleeves. The only look that never changes.',[['Tweed vest','Garment','Pull from stock','Ready'],['Collarless shirt','Garment','Pull from stock','Ready'],['Flat cap','Hat / headwear','Buy','Sourced',{cost:'18'}]]),
  nora1:L(nora,'1','Morning chores','#5d7fa3,#e8e1d0'.split(','),'Faded blue work dress, apron, hair tied back.',[['Blue cotton work dress','Garment','Build','Altering',{cost:'35'}],['Canvas apron','Garment','Pull from stock','Ready'],['Lace-up boots','Shoes','Actor’s own','Ready']]),
  nora2:L(nora,'2','Storm','#2f4e6b,#8a8f94'.split(','),'Oilskin coat over the work dress, soaked.',[['Oilskin coat','Outerwear','Rent','Needed',{cost:'45'}],['Knit cap','Hat / headwear','Buy','Needed',{cost:'12'}]]),
  nora3:L(nora,'3','Ten years on','#7d8c6a,#d9cbb0'.split(','),'Sage dress, cardigan, hair up.',[['Sage day dress','Garment','Buy','Needed',{cost:'40'}],['Cardigan','Garment','Pull from stock','Sourced']]),
  theo1:L(theo,'1','Dockhand','#8a5a3b,#cfc6b4'.split(','),'Rolled trousers, suspenders, flat cap.',[['Wool trousers','Garment','Pull from stock','Ready'],['Suspenders','Accessory','Buy','Ready',{cost:'14'}]]),
  theo2:L(theo,'2','Sunday best','#2b2d42,#e9e4d8'.split(','),'Borrowed suit, too big in the shoulders on purpose.',[['Dark suit','Garment','Borrow','Sourced'],['Tie','Accessory','Pull from stock','Ready']]),
  mrs1:L(mrs,'1','Kitchen','#a3485a,#efe6d8'.split(','),'Rose house dress and apron.',[['Rose house dress','Garment','Pull from stock','In fittings'],['Apron','Garment','Pull from stock','Ready']]),
  cap1:L(cap,'1','Keeper','#1f3a5f,#b08d57'.split(','),'Navy pea coat, brass buttons.',[['Pea coat','Outerwear','Rent','Sourced',{cost:'40'}],['Captain’s cap','Hat / headwear','Buy','Needed',{cost:'22'}]]),
  ruth1:L(ruth,'1','Shopkeeper','#6b4f7a,#e2c98f'.split(','),'Plum skirt, gold shawl, too many rings.',[['Plum skirt','Garment','Pull from stock','Ready'],['Gold shawl','Accessory','Buy','Sourced',{cost:'16'}]]),
  pas1:L(pas,'1','Traveler','#6e6259,#d8cfc2'.split(','),'Long duster coat and hat.',[['Duster coat','Outerwear','Pull from stock','Ready'],['Fedora','Hat / headwear','Pull from stock','Ready']])};
 const P=(c,arr_)=>{s.plot[c.id]={};arr_.forEach((v,i)=>{if(v)s.plot[c.id][sc[i].id]=v==='?'?'?':v.id})};
 P(nar,[l.nar,l.nar,l.nar,l.nar,l.nar]);P(nora,[l.nora1,l.nora1,l.nora2,'?',l.nora3]);P(theo,[l.theo1,l.theo1,l.theo2,l.theo2,null]);P(mrs,[l.mrs1,null,l.mrs1,null,l.mrs1]);P(cap,[l.cap1,null,l.cap1,null,null]);P(pas,[null,l.pas1,null,null,null]);P(ruth,[null,null,null,l.ruth1,l.ruth1]);
 s.qc[pas.id+'|'+sc[1].id]={secs:'40',where:'Stage left',who:'',steps:'Pea coat and cap off. Duster coat and fedora on, preset on the SL hook.'};
 const d=k=>{const x=new Date();x.setDate(x.getDate()+k);return isoD(x)};
 const M=(c,o)=>{s.meas[c.id]=Object.assign({date:d(-6)},o)};M(nora,{height:'5′5″',chest:'34',waist:'27',hips:'37',shoe:'7.5 W',dress:'6'});M(theo,{height:'5′10″',chest:'38',waist:'31',inseam:'31',neck:'15',sleeve:'33',shoe:'10 M'});M(mrs,{height:'5′4″',chest:'36',waist:'30',hips:'39',shoe:'8 W'});M(cap,{height:'6′0″',chest:'42',waist:'36',neck:'16',sleeve:'34',head:'23',shoe:'11 M'});
 s.fit=[{id:rid(),char:nora.id,date:d(2),time:'15:30',kind:'First fitting',notes:'Work dress and apron',done:0},{id:rid(),char:mrs.id,date:d(-2),time:'16:00',kind:'First fitting',notes:'Rose dress: take in the waist',done:1},{id:rid(),char:ruth.id,date:d(3),time:'16:00',kind:'Measurements',notes:'',done:0}];
 s.alt=[{id:rid(),char:mrs.id,what:'Rose dress: take in the waist 1 inch',who:'Costume crew',due:d(4),done:0}];
 s.run=[{id:rid(),scene:'Act 1 · Evening',task:'Eli: Captain Vale to Ferry passenger (40 seconds)',who:'',where:'Stage left',notes:'Preset the duster and fedora on the SL hook before places'},{id:rid(),scene:'Intermission',task:'Theo: hang the suit coat and tie on the SR hook',who:'Dresser 1',where:'Stage right',notes:''}];
 s.wash=[{id:rid(),item:'Work dress, apron, shirts',when:'After every performance',how:'Wash cold, hang dry',who:'Wardrobe crew'},{id:rid(),item:'Oilskin coat (rental)',when:'After each show',how:'Wipe down, hang to dry. Do not wash',who:'Wardrobe crew'}];
 s.exp=[{id:rid(),char:theo.id,item:'Suspenders',store:'Thrift store',date:d(-4),amt:'14',receipt:''},{id:rid(),char:nora.id,item:'Blue cotton, 4 yards',store:'Fabric store',date:d(-3),amt:'35',receipt:''}];
 s.packet.statement='A town that waits for the sea. The palette starts in faded blues and work browns, goes dark and wet in the storm, and ends in soft greens, the color of things growing back.';
 return s}
// ---------- helpers ----------
const lab=c=>c.name||'(unnamed character)';
const charOf=id=>show.rows.find(c=>c.id===id);
const looksOf=cid=>show.looks.filter(l=>l.char===cid).sort((a,b)=>nat(a.n,b.n));
const lookOf=id=>show.looks.find(l=>l.id===id);
const lookLab=l=>l?`#${l.n||'?'}${l.name?' '+l.name:''}`:'';
function byPos(){return [...show.rows]}
const sceneName=id=>(show.scenes.find(s=>s.id===id)||{}).name||'';
const actorKey=c=>low(c.actor)||'#'+c.id;
function actors(){const m=new Map();show.rows.forEach(c=>{const k=actorKey(c);if(!m.has(k))m.set(k,{key:k,name:c.actor||'',chars:[]});m.get(k).chars.push(c)});return [...m.values()]}
const allPieces=()=>show.looks.flatMap(l=>l.pieces.map(p=>({p,l,c:charOf(l.char)})));
const scenesWorn=l=>show.scenes.filter(s=>(show.plot[l.char]||{})[s.id]===l.id);
const lookColors=l=>l&&l.colors.length?l.colors:['#9aa3c7'];
const stripes=cs=>cs.length===1?cs[0]:`linear-gradient(90deg,${cs.map((c,i)=>`${c} ${i/cs.length*100}% ${(i+1)/cs.length*100}%`).join(',')})`;
// every costume change, worked out per actor so doubled roles count too
function changes(){const out=[],sc=show.scenes;
 actors().forEach(a=>{let prev=null;sc.forEach((s,i)=>{if(s.inter&&prev)prev.brk=true;const on=a.chars.map(c=>({c,v:(show.plot[c.id]||{})[s.id]})).filter(x=>x.v);if(!on.length){if(prev)prev.gap=true;return}const cur=on[0];
  if(prev&&(prev.c.id!==cur.c.id||prev.v!==cur.v)&&prev.v!=='?'&&cur.v!=='?'){const quick=!prev.gap&&!prev.brk;out.push({a,from:prev,to:cur,s,i,quick,key:cur.c.id+'|'+s.id,q:show.qc[cur.c.id+'|'+s.id]||{secs:'',where:'',who:'',steps:''}})}
  prev={c:cur.c,v:cur.v,i}})});return out}
function check(){const out=[],add=(lvl,msg,ids,go)=>out.push({lvl,msg,ids:ids||[],go});
 actors().forEach(a=>{if(a.chars.length<2||!a.name)return;show.scenes.forEach(s=>{const on=a.chars.filter(c=>(show.plot[c.id]||{})[s.id]);if(on.length>1)add('error',`${a.name} plays ${on.map(lab).join(' and ')}, and both are in “${s.name}”.`,[s.id],'plot')})});
 show.rows.forEach(c=>{const p=show.plot[c.id]||{};show.scenes.forEach(s=>{if(p[s.id]==='?')add('warn',`${lab(c)} is in “${s.name}” but no look is chosen.`,[c.id],'plot')});if(!looksOf(c.id).length)add('warn',`${lab(c)} has no looks yet.`,[c.id],'chars');if(!c.actor)add('warn',`${lab(c)} has no actor listed.`,[c.id],'chars')});
 show.looks.forEach(l=>{const c=charOf(l.char);if(!l.pieces.length)add('warn',`${lab(c)} ${lookLab(l)} has no pieces listed.`,[c.id],'chars');if(!scenesWorn(l).length&&show.scenes.length)add('warn',`${lab(c)} ${lookLab(l)} isn’t worn in any scene on the costume plot.`,[c.id],'plot')});
 changes().filter(x=>x.quick).forEach(x=>{const who=x.a.name||lab(x.to.c);if(!x.q.who)add('warn',`Quick change for ${who} into “${x.s.name}” has no dresser assigned.`,[x.key],'qc');if(x.q.secs&&+x.q.secs<30)add('warn',`${who} has ${x.q.secs} seconds to change into “${x.s.name}”. Rehearse it early and rig the costume for speed.`,[x.key],'qc')});
 show.fit.forEach(f=>{if(!f.done&&f.date&&f.date<today())add('warn',`${lab(charOf(f.char)||{})} ${f.kind.toLowerCase()} on ${fmtDay(f.date)} isn’t marked done.`,[f.id],'fit');if(f.kind!=='Measurements'&&f.char&&!show.meas[f.char])add('warn',`${lab(charOf(f.char))} has a fitting but no measurements yet.`,[f.char],'meas')});
 show.alt.forEach(x=>{if(!x.done&&x.due&&x.due<today())add('warn',`Alteration overdue: “${x.what||'untitled'}” (due ${fmtDay(x.due)}).`,[x.id],'fit')});
 const b=+show.budget,sp=spent();if(b>0&&sp>b)add('error',`You’re ${money(sp-b)} over budget.`,[],'budget');else if(b>0&&sp+estLeft()>b)add('warn',`What’s spent plus the estimated cost of pieces still needed (${money(sp+estLeft())}) is more than the budget.`,[],'budget');
 if(show.packet.looks.some(id=>!(lookOf(id)||{}).img))add('warn','A look chosen for your Thespy renderings has no rendering uploaded.',[],'binder');
 return out.sort((a,b)=>(a.lvl==='error'?0:1)-(b.lvl==='error'?0:1))}
const spent=()=>show.exp.reduce((t,e)=>t+(+e.amt||0),0);
const needed=()=>allPieces().filter(x=>x.p.status==='Needed');
const estLeft=()=>needed().filter(x=>['Buy','Build','Rent'].includes(x.p.src)).reduce((t,x)=>t+(+x.p.cost||0),0);
function figs(){const is=check(),er=is.filter(i=>i.lvl==='error').length,qn=changes().filter(x=>x.quick).length,ap=allPieces(),rd=ap.filter(x=>x.p.status==='Ready').length;
 $('#figs').innerHTML=`<div class="fg"><b>${show.rows.length}</b><span>characters</span></div><div class="fg"><b>${show.looks.length}</b><span>looks</span></div><div class="fg"><b>${rd} / ${ap.length}</b><span>pieces ready</span></div><button class="fg" data-go="qc"><b>${qn}</b><span>quick change${qn===1?'':'s'}</span></button><div class="fg"><b>${money(spent())}</b><span>spent${+show.budget?' of '+money(show.budget):''}</span></div><button class="fg" data-go="check"><b>${er} / ${is.length-er}</b><span>errors / warnings</span></button>`;return is}
let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}
function header(){revUI();collabUI();viewUI();tutPill();
 $('#showName').textContent=show.name||'Untitled show';$('#meta').textContent=[show.designer&&'Costume design: '+show.designer,show.venue,show.dates].filter(Boolean).join('  ·  ');
 $('#samp').hidden=!show.sample;$('#undo').disabled=!hist.length;const is=figs();
 $('#tabs').innerHTML='<div class="tablist" role="tablist" aria-label="Pages">'+TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${l}${k==='check'&&is.length?`<span class="badge">${is.length}</span>`:''}</button>`).join('')+'</div>'+`<button class="navmode" id="navMode">${navSide?'Show pages across the top':'Show pages as a side menu'}</button>`;$('#shell').classList.toggle('side',navSide);
 $('#lists').innerHTML=`<datalist id="dl-who">${[...new Set(show.rows.map(c=>c.actor).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="dl-store">${[...new Set(show.exp.map(e=>e.store).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`}
// ---------- top band: the color story ----------
const view=$('#view');
function drawPlot(){const b=$('#story');if(!b)return;const sc=show.scenes,cs=show.rows;
 if(!sc.length||!cs.length){b.innerHTML=`<div class="callcard empty"><b>Nothing to show yet.</b> Add characters and looks on <button class="tutlink" data-t="chars">Characters &amp; looks</button> and scenes on <button class="tutlink" data-t="plot">Costume plot</button>, and the color story builds itself here.</div>`;return}
 const qk=new Set(changes().filter(x=>x.quick).map(x=>x.key));
 b.innerHTML=`<div class="story" style="grid-template-columns:minmax(8em,12em) repeat(${sc.length},minmax(52px,1fr))"><div></div>${sc.map(s=>`<div class="sth${s.inter?' inter':''}" title="${esc(s.where)}">${esc(s.name)}</div>`).join('')}${cs.map(c=>`<div class="stc" title="${esc(c.actor)}">${esc(lab(c))}<small>${esc(c.actor)}</small></div>${sc.map(s=>{const v=(show.plot[c.id]||{})[s.id],l=v&&v!=='?'?lookOf(v):null,q=qk.has(c.id+'|'+s.id);return `<button class="stx${v==='?'?' tbd':''}${!v?' off':''}" ${l?`style="background:${stripes(lookColors(l))}"`:''} data-cell="${c.id}|${s.id}" title="${esc(lab(c)+' · '+s.name+(l?' · '+lookLab(l):v==='?'?' · look not chosen':' · not in this scene'))}${q?' · quick change':''}">${l?`<span>${esc('#'+l.n)}</span>`:v==='?'?'?':''}${q?'<i class="qk" aria-label="quick change">⚡</i>':''}</button>`}).join('')}`).join('')}</div>`}
