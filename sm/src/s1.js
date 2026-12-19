const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const num=v=>v===''||v==null||isNaN(+v)?Infinity:+v;
const low=s=>String(s||'').trim().toLowerCase();
const S1=(v,n)=>String(v??'').slice(0,n||200);
// costume measurements an SM can collect on the conflict or contact form, for the costume team (same as Costume Lab)
const SM_MEAS=[['height','Height'],['chest','Chest / bust'],['under','Under bust'],['waist','Waist'],['hips','Hips'],['neck','Neck'],['shoulder','Shoulder width'],['sleeve','Sleeve (center back to wrist)'],['nape','Nape to waist'],['inseam','Inseam'],['outseam','Outseam'],['girth','Girth'],['head','Head'],['shoe','Shoe size'],['shirt','Shirt size'],['pants','Pants size'],['dress','Dress / suit size'],['notes','Allergies, needs, notes']];
const arr=(a,f,n)=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object').slice(0,n||800).map(f);
const IMG=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)?v:'';
const isoD=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const today=()=>isoD(new Date());
const fmtDay=d=>{if(!d)return '';const x=new Date(d+'T12:00');return isNaN(x)?d:x.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'})};
const fmtTime=t=>{if(!t)return '';const [h,m]=t.split(':').map(Number);if(isNaN(h))return t;return ((h%12)||12)+':'+String(m||0).padStart(2,'0')+(h<12?' am':' pm')};
// ---------- stage management data ----------
// Simple tables: key -> [field, label, width, kind]
const G={
 tasks:{t:'Pre-production checklist',f:[['task','Task','22em'],['who','Who','10em'],['due','Due','9em','date'],['done','Completed?','6em','check']]},
 conf:{t:'Conflicts',f:[['cast','Who','11em','cast'],['date','Date','9em','date'],['start','From','7em','time'],['end','To','7em','time'],['note','Note','16em']]},
 lx:{t:'Light cues',f:[['n','Cue #','4.5em'],['act','Act/Scene','6em'],['line','Cue line','20em'],['time','Time','5em'],['desc','Description','20em']]},
 sq:{t:'Sound cues',f:[['n','Cue #','4.5em'],['act','Act/Scene','6em'],['line','Cue line','20em'],['time','Time','5em'],['desc','Description','20em']]},
 propt:{t:'Prop tracking',f:[['prop','Prop','12em'],['pre','Preset location','10em'],['by','Preset by','9em'],['actor','Actor','10em'],['move','Movement/Strike','16em']]},
 cost:{t:'Costume tracking',f:[['act','Act/Scene','6em'],['actor','Actor','10em'],['costume','Costume','18em'],['pre','Preset','9em'],['move','Movement/Strike','14em']]},
 run:{t:'Run sheet',f:[['scene','Scene / cue','8em'],['task','Task','20em'],['who','Who','10em'],['side','Side','6em'],['notes','Notes','14em']]},
 fly:{t:'Fly tracks / rail sheet',f:[['set','Line set','5em'],['piece','Piece','12em'],['cue','Cue / scene','8em'],['move','Move (in / out / trim)','14em'],['who','Rail op','9em'],['notes','Notes','12em']]},
 fight:{t:'Fight call list',f:[['fight','Fight / stunt','12em'],['actors','Actors','14em'],['scene','Scene','7em'],['notes','Notes','18em']]},
 duties:{t:'Preshow & postshow duties',f:[['when','When','8em','when'],['time','Time','6em'],['task','Task','22em'],['who','Who','10em']]}};
const DEPTS=[['LX','Lights','#2236a8'],['SQ','Sound','#1d7a46'],['FLY','Fly','#8a5200'],['DECK','Deck / shift','#6a3fb8'],['SPOT','Spot','#c8005a'],['VID','Video','#0b6e75'],['FX','Effects','#a0006b'],['Other','Other','#4b547a']];
const DCOL=Object.fromEntries(DEPTS.map(d=>[d[0],d[2]]));
const KINDS=[['warn','Warning'],['sb','Standby'],['go','GO'],['time','Time']];
const RKINDS=['Rehearsal','Read-through','Blocking','Off book','Tech','Cue to cue','Dress','Performance','Build / strike','Other'];
const NOTES=[['acting','Acting notes'],['costume','Costume notes'],['scenic','Scenic notes'],['props','Prop notes'],['sound','Sound notes'],['lighting','Lighting notes'],['foh','Front of house notes'],['misc','Misc. notes']];
const PRES=[['def','Your own definition of what it means to be a stage manager'],['needs','Specific needs of the production and how you adapted to them'],['setup','The process of how you set up your prompt book'],['helped','How your prompt book helped you be successful'],['lead','Specific examples of your leadership within the production (not in charge, but leadership)'],['support','How you supported the production’s needs throughout'],['adapt','How you adapted throughout the process']];
const TABS=[['cal','Calendar & calls'],['pre','Pre-production'],['scenes','Scenes'],['cast','Cast & contacts'],['dist','Distribution list'],['signin','Roll & sign-in'],['book','Prompt book'],['reports','Reports'],['tracking','Tracking & cues'],['perf','Performance'],['binder','Thespy binder'],['check','Check'],['show','Show & settings'],['learn','Tutorial']];
const FONTS={default:{n:'Default',f:''}};const fontOf=()=>FONTS.default;const fontHead=()=>'';
function normG(k,a){const F=G[k].f;return arr(a,x=>{const o={id:String(x.id||rid())};F.forEach(([f,,,t])=>{o[f]=t==='check'?(x[f]?1:0):S1(x[f],f==='line'||f==='desc'||f==='task'||f==='notes'||f==='move'?600:120)});return o},600)}
const BS_DEF={portrait:['Props','Lighting & Sound','Costuming','Scenic'],landscape:['Props','Costumes','Lighting','Scenic','Misc.']};
const BS_COL={blue:['#a4c2f4','Blue'],yellow:['#ffe599','Yellow'],gray:['#d9d9d9','Gray'],green:['#b6d7a8','Green'],none:['#ffffff','None']};
function bsetNorm(b){b=b&&typeof b==='object'?b:{};const orient=b.orient==='landscape'?'landscape':'portrait';
 return {orient,side:b.side==='right'?'right':'left',color:BS_COL[b.color]?b.color:(orient==='landscape'?'yellow':'blue'),gp:b.gp==='blank'?'blank':'plan',
  boxes:Array.isArray(b.boxes)&&b.boxes.length?b.boxes.slice(0,8).map(x=>({id:String(x&&x.id||rid()),label:S1(x&&x.label,40)})):BS_DEF[orient].map(l=>({id:rid(),label:l})),
  duplex:b.duplex===0?0:1,cues:b.cues===0?0:1,fill:b.fill===0?0:1,src:b.src==='typed'?'typed':'pdf',range:['all','marked','from'].includes(b.range)?b.range:'all',from:Math.max(1,+b.from||1),to:Math.max(1,+b.to||1),bsheet:b.bsheet===0?0:1}}
const QTYPES=[['text','Short answer'],['long','Paragraph'],['choice','Pick one'],['multi','Pick any'],['yesno','Yes or no'],['date','Date'],['number','Number']];
const CF_TEMPLATES=[['Blank form',[]],['Everything at once: contacts, conflicts and measurements',[['T-shirt size','choice','Youth M,Youth L,Adult XS,Adult S,Adult M,Adult L,Adult XL,Adult 2XL,Adult 3XL',0],['Allergies or medical needs we should know about','long','',0]],{contacts:1,conflicts:1,meas:1}],['Contacts and conflicts',[],{contacts:1,conflicts:1}],['T-shirt sizes',[['T-shirt size','choice','Youth M,Youth L,Adult XS,Adult S,Adult M,Adult L,Adult XL,Adult 2XL,Adult 3XL',1]]],['Allergies and medical',[['Allergies (food, latex, makeup, other)','long','',0],['Medical conditions or medicine we should know about','long','',0],['Can we share this with the director and the crew who need it?','yesno','',1]]],['Parent or guardian',[['Parent or guardian name','text','',1],['Their phone number','text','',1],['Their email','text','',0],['Who can pick you up after rehearsal?','long','',0]]],['Pronouns and name',[['Name you go by','text','',0],['Pronouns','text','',0],['How do you say your name?','text','',0]]]];
const RUNK=['Shift','Preset','Fly','Props','Costume','Curtain','Lights / sound','Other'];
const RSIDE=['','SL','SR','US','DS','Onstage','Booth','House','Dressing room'];
const durS=v=>{v=String(v||'').trim();if(!v)return 0;const m=v.match(/^(\d+):(\d{1,2})$/);if(m)return +m[1]*60+ +m[2];const n=parseFloat(v);return isNaN(n)?0:n};
const durT=s=>s?Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'):'';
function normalize(s){
 s.app='sm';s.fmeas=s.fmeas&&typeof s.fmeas==='object'?{contacts:s.fmeas.contacts?1:0,conflicts:s.fmeas.conflicts?1:0}:{contacts:0,conflicts:0};s.ccols=arr(s.ccols,c=>({id:String(c.id||rid()).slice(0,24),name:S1(c.name,40)||'New column',priv:c.priv===0?0:1}),12);const ccIds=new Set(s.ccols.map(c=>c.id));
 s.rows=arr(s.rows,c=>({id:String(c.id||rid()),name:S1(c.name,80),role:S1(c.role,80),initials:S1(c.initials,8),email:S1(c.email,120),phone:S1(c.phone,40),ec:S1(c.ec,80),ecp:S1(c.ecp,40),crew:c.crew?1:0,...(c.meas&&typeof c.meas==='object'?{meas:Object.fromEntries(SM_MEAS.map(([k])=>[k,S1(c.meas[k],k==='notes'?400:20)]).filter(([,v])=>v).concat(/^\d{4}-\d\d-\d\d$/.test(c.meas.date)?[['date',c.meas.date]]:[]))}:{}),cx:Object.fromEntries(Object.entries(c.cx&&typeof c.cx==='object'?c.cx:{}).filter(([k,v])=>ccIds.has(k)&&v!=null&&String(v).trim()).map(([k,v])=>[k,S1(v,200)]))}),300);
 s.scenes=arr(s.scenes,c=>({id:String(c.id||rid()),act:S1(c.act,20),name:S1(c.name,80),script:S1(c.script,600),dir:S1(c.dir,600)}),200);
 const cid=new Set(s.rows.map(c=>c.id)),sid=new Set(s.scenes.map(c=>c.id)),ins={};if(s.ins&&typeof s.ins==='object')for(const k in s.ins){if(!cid.has(k))continue;const o={};for(const j in s.ins[k])if(sid.has(j)&&s.ins[k][j])o[j]=1;if(Object.keys(o).length)ins[k]=o}s.ins=ins;
 s.callAll=s.callAll?1:0;s.reh=arr(s.reh,r=>({id:String(r.id||rid()),date:S1(r.date,10),start:S1(r.start,5),end:S1(r.end,5),kind:RKINDS.includes(r.kind)?r.kind:'Rehearsal',where:S1(r.where,80),what:S1(r.what,300),scenes:(Array.isArray(r.scenes)?r.scenes:[]).filter(x=>sid.has(x)),also:(Array.isArray(r.also)?r.also:[]).filter(x=>cid.has(x)),all:r.all?1:0,notes:S1(r.notes,600)}),400);
 const rid2=new Set(s.reh.map(r=>r.id)),att={};if(s.att&&typeof s.att==='object')for(const k in s.att){if(!rid2.has(k))continue;const o={};for(const j in s.att[k])if(cid.has(j))o[j]=S1(s.att[k][j],6);att[k]=o}s.att=att;
 const attn={};if(s.attn&&typeof s.attn==='object')for(const k in s.attn){if(!rid2.has(k))continue;const o={};for(const j in s.attn[k]){if(!cid.has(j))continue;const x=s.attn[k][j]||{},t=/^\d\d:\d\d$/.test(x.t)?x.t:'',n=S1(x.n,200);if(t||n)o[j]={t,n}}if(Object.keys(o).length)attn[k]=o}s.attn=attn;
 Object.keys(G).forEach(k=>{s[k]=normG(k,s[k])});s.conf=s.conf.filter(x=>!x.cast||cid.has(x.cast));
 s.pages=arr(s.pages,p=>({id:String(p.id||rid()),title:S1(p.title,80),lines:arr(p.lines,l=>({id:String(l.id||rid()),t:S1(l.t,600),b:S1(l.b,400),c:arr(l.c,c=>({id:String(c.id||rid()),d:DCOL[c.d]?c.d:'Other',n:S1(c.n,12),k:['warn','sb','go','time'].includes(c.k)?c.k:'go',x:S1(c.x,120)}),20)}),400)}),60);
 s.reports=arr(s.reports,r=>{const n={};NOTES.forEach(([k])=>{n[k]=S1(r.n&&r.n[k],3000)});return {id:String(r.id||rid()),type:r.type==='perf'?'perf':'reh',date:S1(r.date,10),by:S1(r.by,80),abs:S1(r.abs,400),tardy:S1(r.tardy,400),overview:S1(r.overview,3000),est:S1(r.est,10),sched:S1(r.sched,10),actual:S1(r.actual,10),act1:S1(r.act1,10),act2:S1(r.act2,10),n}},300);
 const pd=s.pdf&&typeof s.pdf==='object'?s.pdf:null;s.pdf=pd&&pd.fp?{name:S1(pd.name,120),pages:Math.max(1,Math.min(5000,+pd.pages||1)),fp:S1(pd.fp,120),size:+pd.size||0}:null;
 s.pmarks=arr(s.pmarks,m=>({id:String(m.id||rid()),pg:Math.max(1,Math.round(+m.pg||1)),x:Math.max(0,Math.min(1,+m.x||0)),y:Math.max(0,Math.min(1,+m.y||0)),type:m.type==='note'?'note':'cue',d:DCOL[m.d]?m.d:(m.type==='note'?'':'Other'),n:S1(m.n,12),k:['warn','sb','go','time'].includes(m.k)?m.k:(m.type==='note'?'':'go'),note:S1(m.note,300)}),3000);
 s.bset=bsetNorm(s.bset);const bn={};if(s.bnotes&&typeof s.bnotes==='object')Object.keys(s.bnotes).slice(0,2000).forEach(k=>{const o=s.bnotes[k];if(!/^[pt][\w-]{1,40}$/.test(k)||!o||typeof o!=='object')return;const x={};Object.keys(o).slice(0,12).forEach(f=>{const v=S1(o[f],2000);if(v)x[f]=v});if(Object.keys(x).length)bn[k]=x});s.bnotes=bn;
 s.dist=arr(s.dist,d=>({id:String(d.id||rid()),name:S1(d.name,80),email:S1(d.email,254),role:S1(d.role,80),reh:d.reh?1:0,perf:d.perf?1:0,call:d.call?1:0,cast:S1(d.cast,40)}),120);
 s.sent=arr(s.sent,x=>({id:String(x.id||rid()),kind:['reh','perf','call'].includes(x.kind)?x.kind:'reh',ref:S1(x.ref,40),at:+x.at||0,n:+x.n||0}),200);
 const lg=s.legend&&typeof s.legend==='object'?s.legend:{};s.legend={signin:arr(lg.signin,x=>({id:String(x.id||rid()),k:S1(x.k,6),v:S1(x.v,40)}),12),block:S1(lg.block??'X = cross   ↑ = stand   ↓ = sit   E = enter   Ex = exit   DSL/DSC/DSR/USL/USC/USR = stage areas',1000),call:S1(lg.call??'Warning: “Warning lights 5”   Standby: “Standby lights 5”   GO: “Lights 5 GO”. Lights are blue, sound green, fly brown, deck purple.',1000)};
 if(!s.legend.signin.length)s.legend.signin=[['P','Present'],['L','Late'],['EX','Excused absence'],['A','Absent']].map(([k,v])=>({id:rid(),k,v}));
 const pr=s.pres&&typeof s.pres==='object'?s.pres:{};s.pres=Object.fromEntries(PRES.map(([k])=>[k,S1(pr[k],4000)]));
 s.gp={img:IMG(s.gp&&s.gp.img)};
 ['name','dates','director','td','sm','asm','venue','org','rev','troupe','callboard'].forEach(k=>s[k]=S1(s[k],200));
 s.cforms=arr(s.cforms,f=>({id:String(f.id||rid()),title:S1(f.title,120),intro:S1(f.intro,600),inc:{contacts:f.inc&&f.inc.contacts?1:0,conflicts:f.inc&&f.inc.conflicts?1:0,meas:f.inc&&f.inc.meas?1:0},qs:arr(f.qs,q=>({id:String(q.id||rid()),label:S1(q.label,200),type:QTYPES.some(t=>t[0]===q.type)?q.type:'text',opts:(Array.isArray(q.opts)?q.opts:[]).map(o=>S1(o,80)).filter(Boolean).slice(0,30),req:q.req?1:0}),30)}),10);
 {const fids=new Set(s.cforms.map(f=>f.id)),cans={};if(s.cans&&typeof s.cans==='object')for(const f in s.cans){if(!fids.has(f)||!s.cans[f]||typeof s.cans[f]!=='object')continue;const o={};for(const pid in s.cans[f]){const a=s.cans[f][pid];if(a&&typeof a==='object')o[pid]=JSON.parse(JSON.stringify(a))}cans[f]=o}s.cans=cans}
 {const sid=new Set((s.scenes||[]).map(x=>String(x.id)));
  if(!Array.isArray(s.runs)&&Array.isArray(s.run)&&s.run.length){s.runs=s.run.map(x=>({id:String(x.id||rid()),at:'',when:x.scene,kind:'Other',task:x.task,whoT:x.who,side:['SL','SR','US','DS'].includes(String(x.side||'').toUpperCase())?String(x.side).toUpperCase():'',notes:x.notes}));s.run=[]}
  s.runs=arr(s.runs,x=>({id:String(x.id||rid()),at:['pre','int','post'].includes(x.at)||sid.has(String(x.at))?String(x.at):'',when:S1(x.when,120),kind:RUNK.includes(x.kind)?x.kind:'Shift',task:S1(x.task,600),who:(Array.isArray(x.who)?x.who:[]).map(String).slice(0,12),whoT:S1(x.whoT,120),side:RSIDE.includes(x.side)?x.side:'',dur:S1(x.dur,10),notes:S1(x.notes,600),src:S1(x.src,60)}),600);
  s.rint=sid.has(String(s.rint))||s.rint==='none'?String(s.rint):''}
 s.asms=arr(s.asms,x=>({id:String(x.id||rid()),name:S1(x.name,80),job:S1(x.job,80)}),20);if(!s.asms.length&&s.asm)s.asms=s.asm.split(/\s*[,;&]\s*|\s+and\s+/).filter(Boolean).map(n=>({id:rid(),name:n,job:''}));s.asm=s.asms.map(a=>a.name).filter(Boolean).join(', ');s.updated=+s.updated||Date.now();if(!s.id)s.id=rid();return s}
function blankShow(name){return normalize({id:rid(),name:name||'Untitled show',updated:Date.now()})}
function sample(){const s=blankShow('Sample Show: Harbor Lights');Object.assign(s,{sample:true,dates:'March 5–8',director:'Sample director',td:'Sample technical director',sm:'Sample stage manager',asm:'',asms:[{id:rid(),name:'Sample ASM 1',job:'Stage left'},{id:rid(),name:'Sample ASM 2',job:'Stage right'}],venue:'School auditorium (sample)',callboard:'Callboard by the green room door'});
 const C=(name,role,o)=>Object.assign({id:rid(),name,role,initials:name.split(' ').map(w=>w[0]).join(''),email:'',phone:'',ec:'',ecp:'',crew:0},o||{});
 s.rows=[C('Avery Jones','Stage manager',{crew:1,email:'avery@example.org',phone:'555-0101',ec:'Pat Jones',ecp:'555-0111'}),C('Blake Rivera','Nora Vale',{email:'blake@example.org',phone:'555-0102',ec:'Sam Rivera',ecp:'555-0112'}),C('Casey Nguyen','Theo Marsh',{email:'casey@example.org',phone:'555-0103'}),C('Dana Lee','Mrs. Marsh',{email:'dana@example.org',phone:'555-0104',ec:'Kim Lee',ecp:'555-0114'}),C('Eli Brooks','Captain Vale',{email:'eli@example.org',phone:'555-0105',ec:'Jo Brooks',ecp:'555-0115'}),C('Frankie Diaz','Aunt Ruth',{email:'frankie@example.org',phone:'555-0106',ec:'Lu Diaz',ecp:'555-0116'})];
 const sc=[['1','Act 1 · Morning','A fishing town, 1920: two kitchens and the dock','Two tables, chairs, a rope rail only'],['1','Act 1 · Evening','The lighthouse gallery at dusk','Ladder for the gallery'],['2','Act 2 · The storm','Kitchens, a year later','Same tables; storm sound'],['2','Act 2 · The bait shop','Ruth’s shop on the pier','Plank across two crates'],['3','Act 3 · The point','The empty lighthouse, 1930','Bare stage, one lantern']].map(a=>({id:rid(),act:a[0],name:a[1],script:a[2],dir:a[3]}));s.scenes=sc;
 const on=(ci,is)=>{s.ins[s.rows[ci].id]=Object.fromEntries(is.map(i=>[sc[i].id,1]))};on(1,[0,1,2,3,4]);on(2,[0,1,2,3,4]);on(3,[0,1,2,4]);on(4,[0,2,4]);on(5,[0,1,2]);
 const d=k=>{const x=new Date();x.setDate(x.getDate()+k);return isoD(x)};
 s.reh=[{id:rid(),date:d(1),start:'15:30',end:'18:00',kind:'Blocking',where:'Auditorium',what:'Block Act 1',scenes:[sc[0].id,sc[1].id],also:[],all:0,notes:'Bring pencils'},{id:rid(),date:d(2),start:'15:30',end:'18:00',kind:'Blocking',where:'Auditorium',what:'Block Act 2',scenes:[sc[2].id,sc[3].id],also:[],all:0,notes:''},{id:rid(),date:d(3),start:'15:30',end:'18:30',kind:'Rehearsal',where:'Black box',what:'Work Act 3',scenes:[sc[4].id],also:[],all:0,notes:''}];
 s.conf=[{id:rid(),cast:s.rows[4].id,date:d(1),start:'15:00',end:'17:00',note:'Orthodontist'}];
 s.tasks=[['Read the script twice and make a scene breakdown','SM'],['Meet with the director about expectations','SM'],['Make the contact sheet and cast list','SM'],['Tape out the set in the rehearsal room','SM + ASM'],['Set up the prompt book','SM']].map((a,i)=>({id:rid(),task:a[0],who:a[1],due:d(i-3),done:i<2?1:0}));
 s.pages=[{id:rid(),title:'Act 1 · page 3',lines:['NARRATOR. Morning comes early in a fishing town.','The boats are out before the sun is.','Up on the point, the light has been burning all night.','In an hour the keeper will climb up and put it out.','Down here, the kitchens are waking up.','(Mrs. Marsh enters her kitchen and starts the coffee.)','NARRATOR. And there goes the morning ferry, right on time.'].map(t=>({id:rid(),t,b:'',c:[]}))}];
 const L=s.pages[0].lines;L[0].b='SM X DSC';L[5].b='Mrs. M E SL, X to stove (DSL)';L[3].c=[{id:rid(),d:'LX',n:'3',k:'sb',x:''},{id:rid(),d:'SQ',n:'4',k:'sb',x:''}];L[5].c=[{id:rid(),d:'LX',n:'3',k:'go',x:'Sunrise'}];L[6].c=[{id:rid(),d:'SQ',n:'4',k:'go',x:'Ferry horn'},{id:rid(),d:'LX',n:'4',k:'go',x:'Missing standby on purpose'}];
 s.lx=[{id:rid(),n:'3',act:'A1/S1',line:'(Mrs. Marsh enters her kitchen)',time:'8',desc:'Sunrise wash builds'},{id:rid(),n:'4',act:'A1/S1',line:'“…the morning ferry, right on time”',time:'3',desc:'Dock special up'}];
 s.sq=[{id:rid(),n:'4',act:'A1/S1',line:'“…the morning ferry, right on time”',time:':06',desc:'Ferry horn, far off'}];
 s.reports=[{id:rid(),type:'reh',date:d(-1),by:'Avery Jones, Stage Manager',abs:'',tardy:'Casey Nguyen (10 min)',overview:'Read-through of the full script, then table work on Act 1.',est:'',sched:'',actual:'',act1:'',act2:'',n:{acting:'Director: everyone off book for Act 1 by next Friday.',costume:'',scenic:'Can we get a rehearsal ladder by Thursday?',props:'Rehearsal coffee pot and mugs needed for Mrs. Marsh.',sound:'',lighting:'',foh:'',misc:''}}];
 s.duties=[{id:rid(),when:'Preshow',time:'5:30',task:'Sweep and mop the stage',who:'ASM'},{id:rid(),when:'Preshow',time:'6:15',task:'Check prop tables against the preset sheet',who:'Props crew'},{id:rid(),when:'Postshow',time:'',task:'Turn off the lantern practical and lock the booth',who:'SM'}];
  s.rows.push(C('Gray Okafor','Deck crew, stage left',{crew:1}),C('Harper Quinn','Deck crew, stage right',{crew:1}),C('Indy Shah','Props and fly rail',{crew:1}));
 {const [g,h,i]=s.rows.slice(-3).map(c=>c.id),[s1,s2,s3,s4,s5]=s.scenes.map(x=>x.id),T=(at,kind,task,who,side,o)=>Object.assign({id:rid(),at,when:'',kind,task,who,whoT:'',side,dur:'',notes:'',src:''},o||{});
  s.runs=[T('pre','Preset','Two kitchen tables and four chairs on their spike marks',[g,h],'Onstage'),T('pre','Props','Check the SL and SR prop tables against the preset list',[i],'SL'),T('pre','Curtain','Main curtain in; house to half at places',[h],'SR'),
   T(s2,'Shift','Strike SL table and two chairs',[g],'SL',{when:'Blackout after “Morning”',dur:'0:20'}),T(s2,'Shift','Set the gallery ladder on the US spike',[h],'SR',{when:'Same blackout',dur:'0:25'}),
   T('int','Shift','Strike the ladder; reset both tables for the storm',[g,h],'Onstage',{dur:'2:00'}),T('int','Props','Reset the lantern and wet the rain jacket',[i],'SL'),
   T(s4,'Shift','Set two crates and the plank',[g],'SL',{when:'Lights fade after the storm',dur:'0:30'}),T(s4,'Fly','Fly in the pier sign, line set 7',[i],'SL',{when:'On LX 31 GO',dur:'0:10'}),
   T(s5,'Shift','Strike crates and plank; leave the stage bare',[g,h],'Onstage',{when:'Blackout after the bait shop',dur:'0:45'}),T(s5,'Props','Hand the lit lantern to Blake Rivera (Nora)',[i],'SL',{when:'Before Act 3 begins'}),
   T('post','Props','Collect and lock up all props; check the lantern is off',[i],'SL'),T('post','Curtain','Ghost light on; main curtain out',[h],'SR')];
  s.rint=s2}
 return s}
// ---------- helpers ----------
const castName=id=>{const c=show.rows.find(x=>x.id===id);return c?c.name||c.role||'?':''};
const lab=r=>r.name||r.role||'(unnamed)';
function byPos(){return [...show.rows].sort((a,b)=>nat(a.name,b.name))}
const rehSorted=()=>[...show.reh].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
// everyone is called when the whole show is set to call everyone, or this rehearsal is a full-cast call
const rAll=r=>!!(r.all||show.callAll);
function called(r){if(rAll(r))return show.rows.filter(c=>!c.crew);const set=new Set(r.also);show.rows.forEach(c=>{if(r.scenes.some(s=>(show.ins[c.id]||{})[s]))set.add(c.id)});return show.rows.filter(c=>set.has(c.id))}
const overlap=(a1,a2,b1,b2)=>(a1||'00:00')<(b2||'23:59')&&(b1||'00:00')<(a2||'23:59');
function conflictsFor(r){const cs=called(r).map(c=>c.id);return show.conf.filter(x=>x.cast&&cs.includes(x.cast)&&x.date===r.date&&overlap(r.start,r.end,x.start,x.end))}
const nextReh=()=>rehSorted().find(r=>r.date>=today())||null;
function allCues(){const o=[];show.pages.forEach((p,pi)=>p.lines.forEach((l,li)=>l.c.forEach(c=>o.push({p,pi,l,li,c}))));(show.pmarks||[]).filter(m=>m.type==='cue').sort((a,b)=>a.pg-b.pg||a.y-b.y).forEach(m=>o.push({p:{id:'pdf'+m.pg,title:'PDF page '+m.pg},pi:1000+m.pg,l:{t:''},li:m.y,c:{id:m.id,d:m.d,n:m.n,k:m.k,x:m.note}}));return o}
function check(){const out=[],add=(lvl,msg,ids,go)=>out.push({lvl,msg,ids:ids||[],go});
 show.reh.forEach(r=>{conflictsFor(r).forEach(x=>add('warn',`${castName(x.cast)} has a conflict (${x.note||'no reason given'}) during the ${fmtDay(r.date)} ${r.kind.toLowerCase()}, and is called.`,[r.id],'cal'));if(!r.date)add('warn','A rehearsal has no date.',[r.id],'cal');if(r.date&&!rAll(r)&&!r.scenes.length&&!r.also.length)add('warn',`The ${fmtDay(r.date)} ${r.kind.toLowerCase()} doesn’t call anyone. Pick scenes or people.`,[r.id],'cal')});
 show.scenes.forEach(s=>{if(!show.rows.some(c=>(show.ins[c.id]||{})[s.id]))add('warn',`Nobody is marked as in “${s.name||'a scene'}” on the actor scene breakdown.`,[s.id],'scenes')});
 show.rows.forEach(c=>{if(!c.crew&&(c.email||c.phone)&&!c.ecp)add('warn',`${lab(c)} has no emergency contact phone.`,[c.id],'cast')});
 const go={},sb={};allCues().forEach(({p,c})=>{const k=c.d+' '+c.n;if(c.k==='go'){(go[k]=go[k]||[]).push(p);}if(c.k==='sb')sb[k]=1});
 Object.entries(go).forEach(([k,ps])=>{if(ps.length>1)add('error',`${k} has ${ps.length} GOs in the calling script. Each cue should be called once.`,[],'book');if(!sb[k])add('warn',`${k} has a GO but no standby before it.`,[],'book')});
 [['lx','LX'],['sq','SQ']].forEach(([key,d])=>{const have=new Set(Object.keys(go).filter(k=>k.startsWith(d+' ')).map(k=>k.slice(d.length+1)));show[key].forEach(c=>{if(c.n&&(show.pages.length||show.pmarks.length)&&!have.has(c.n))add('warn',`${d} ${c.n} is on the ${d==='LX'?'light':'sound'} cue sheet but isn’t called in the calling script.`,[c.id],'book')});Object.keys(go).filter(k=>k.startsWith(d+' ')).forEach(k=>{const n=k.slice(d.length+1);if(show[key].length&&!show[key].some(c=>c.n===n))add('warn',`${k} is called in the script but isn’t on the ${d==='LX'?'light':'sound'} cue sheet.`,[],'tracking')})});
 runGroups().forEach(g=>{const R=g.rows;R.forEach(r=>{if(r.task&&!r.who.length&&!r.whoT)add('warn',`Run sheet: nobody is assigned to “${r.task.slice(0,60)}” (${g.label}).`,[r.id],'perf')});
  const sides={};R.forEach(r=>{if(r.side!=='SL'&&r.side!=='SR')return;r.who.forEach(w=>{(sides[w]=sides[w]||new Set()).add(r.side)})});
  Object.entries(sides).forEach(([w,set])=>{if(set.size>1)add('warn',`Run sheet: ${castName(w)} has jobs on both stage left and stage right during ${g.label}. Check they can cross in time.`,[],'perf')});
  const t=R.reduce((n,r)=>n+durS(r.dur),0);if(g.at!=='pre'&&g.at!=='post'&&g.at!=='int'&&t>90)add('warn',`Run sheet: the shift into ${g.label} adds up to ${durT(t)}. Shifts over a minute and a half can stall the show.`,[],'perf')});
 show.tasks.forEach(t=>{if(!t.done&&t.due&&t.due<today())add('warn',`Pre-production task overdue: “${t.task||'untitled'}” (due ${fmtDay(t.due)}).`,[t.id],'pre')});
 return out.sort((a,b)=>(a.lvl==='error'?0:1)-(b.lvl==='error'?0:1))}
function figs(){const is=check(),er=is.filter(i=>i.lvl==='error').length,nr=nextReh();
 $('#figs').innerHTML=`<div class="fg"><b>${show.rows.filter(c=>!c.crew).length}</b><span>in the cast</span></div><div class="fg"><b>${show.scenes.length}</b><span>scenes</span></div><div class="fg"><b>${nr?fmtDay(nr.date):'—'}</b><span>next call</span></div><div class="fg"><b>${show.reports.length}</b><span>reports</span></div><div class="fg"><b>${allCues().filter(x=>x.c.k==='go').length}</b><span>cues called</span></div><button class="fg" data-go="check"><b>${er} / ${is.length-er}</b><span>errors / warnings</span></button>`;return is}
let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}
function header(){revUI();collabUI();viewUI();tutPill();
 $('#showName').textContent=show.name||'Untitled show';$('#meta').textContent=[show.sm&&'Stage manager: '+show.sm,show.venue,show.dates].filter(Boolean).join('  ·  ');
 $('#samp').hidden=!show.sample;$('#undo').disabled=!hist.length;const is=figs();
 $('#tabs').innerHTML='<div class="tablist" role="tablist" aria-label="Pages">'+TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${l}${k==='check'&&is.length?`<span class="badge">${is.length}</span>`:''}</button>`).join('')+'</div>'+`<button class="navmode" id="navMode">${navSide?'Show pages across the top':'Show pages as a side menu'}</button>`;$('#shell').classList.toggle('side',navSide);
 $('#lists').innerHTML=`<datalist id="dl-lx">${show.lx.map(c=>`<option value="${esc(c.n)}">${esc(c.desc)}</option>`).join('')}</datalist><datalist id="dl-sq">${show.sq.map(c=>`<option value="${esc(c.n)}">${esc(c.desc)}</option>`).join('')}</datalist><datalist id="dl-who">${show.rows.map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist>`}
// ---------- top band: the next daily call ----------
const view=$('#view');
function callText(r){const who=called(r);return `DAILY CALL · ${show.name}\n${fmtDay(r.date)}\nTime: ${fmtTime(r.start)}${r.end?' – '+fmtTime(r.end):''}\nWhere: ${r.where||'TBA'}\nWho: ${rAll(r)?'Full cast':who.map(lab).join(', ')||'TBA'}\nWhat: ${[r.kind,r.what].filter(Boolean).join(' · ')}${r.scenes.length?' ('+r.scenes.map(id=>(show.scenes.find(s=>s.id===id)||{}).name).filter(Boolean).join(', ')+')':''}${r.notes?'\nNotes: '+r.notes:''}`}
function drawPlot(){const b=$('#callBoard');if(!b)return;const r=nextReh();
 if(!r){b.innerHTML=`<div class="callcard empty"><b>No upcoming rehearsals.</b> Add the rehearsal calendar on <button class="tutlink" data-t="cal">Calendar &amp; calls</button>, and the next daily call shows here.</div>`;return}
 const who=called(r),cf=conflictsFor(r);
 b.innerHTML=`<div class="callcard"><div class="cch"><span class="ccd">${esc(fmtDay(r.date))}</span><span>${esc(fmtTime(r.start))}${r.end?' – '+esc(fmtTime(r.end)):''}</span><span>${esc(r.where||'Where: TBA')}</span><span class="chip">${esc(r.kind)}</span></div><p class="ccw"><b>What:</b> ${esc(r.what||'')}${r.scenes.length?` <span class="note">(${esc(r.scenes.map(id=>(show.scenes.find(s=>s.id===id)||{}).name).filter(Boolean).join(', '))})</span>`:''}</p><p class="ccw"><b>Called:</b> ${rAll(r)?'Full cast':who.length?who.map(c=>`<span class="pill${cf.some(x=>x.cast===c.id)?' bad':''}" title="${cf.some(x=>x.cast===c.id)?'Has a conflict':''}">${esc(lab(c))}</span>`).join(' '):'<span class="note">nobody yet</span>'}</p>${r.notes?`<p class="ccw"><b>Notes:</b> ${esc(r.notes)}</p>`:''}<p class="tool" style="margin:6px 0 0"><button class="btn sm" data-callprint="${r.id}">Print daily call</button><button class="btn sm" data-rollgo="${r.id}">Take roll</button><button class="btn sm" data-callcopy="${r.id}">Copy for text or email</button>${mailBox('call',r.id,1)}${cf.length?`<span class="err">${cf.length} conflict${cf.length===1?'':'s'}</span>`:''}</p></div>`}

// run sheet sections in show order: preshow, each scene (with intermission after the chosen scene), postshow, then anything not placed
function runGroups(){const sc=show.scenes,out=[],G=(at,label,sub)=>({at,label,sub,rows:show.runs.filter(r=>r.at===at)});
 if(show.runs.some(r=>!r.at))out.push(G('','Not placed yet','pick a section for each of these'));
 out.push(G('pre','Preshow','presets and checks before places'));
 const ia=show.rint==='none'?null:show.rint||(()=>{const a=sc.length&&sc[0].act,i=sc.findIndex(x=>x.act&&x.act!==a);return i>0?sc[i-1].id:null})();
 sc.forEach(x=>{out.push(G(x.id,(x.act&&!/^act/i.test(x.name)?'Act '+x.act+' · ':'')+(x.name||'Scene'),'shift into this scene and moves during it'));if(x.id===ia)out.push(G('int','Intermission','resets during intermission'))});
 if(ia===null||!sc.length)out.push(G('int','Intermission','resets during intermission'));
 out.push(G('post','Postshow','strike, lock up and ghost light'));
 return out}
