const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const num=v=>v===''||v==null||isNaN(+v)?Infinity:+v;
const low=s=>String(s||'').trim().toLowerCase();
const S1=(v,n)=>String(v??'').slice(0,n||120);
const arr=(a,f,n)=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object').slice(0,n||500).map(f);
const N=(v,max)=>{const x=parseFloat(v);return isFinite(x)&&x>=0?Math.min(max||1e6,Math.round(x*100)/100):''};
const lb=v=>(Math.round((+v||0)*10)/10).toLocaleString()+' lb';
// ---------- fly system data ----------
// Lengths are kept in inches. People type 22'6", 22' 6, 22-6, 270" or a plain number of feet.
function parseLen(v){v=String(v??'').trim().replace(/[′’]/g,"'").replace(/[″”]/g,'"');if(!v)return '';let m;
 if((m=v.match(/^(-?\d+(?:\.\d+)?)\s*(?:'|ft)\s*-?\s*(\d+(?:\.\d+)?)?\s*(?:"|in)?$/i)))return Math.round((+m[1]*12+(+m[2]||0))*100)/100;
 if((m=v.match(/^(-?\d+(?:\.\d+)?)\s*(?:"|in)$/i)))return +m[1];
 if((m=v.match(/^(\d+)\s*-\s*(\d+(?:\.\d+)?)$/)))return +m[1]*12+(+m[2]);
 if((m=v.match(/^-?\d+(?:\.\d+)?$/)))return Math.round(+v*12*100)/100;return NaN}
const ftin=i=>{if(i===''||i==null||!isFinite(i))return '';const s=i<0?'-':'';i=Math.abs(i);let f=Math.floor(i/12),r=Math.round((i-f*12)*4)/4;if(r>=12){f++;r=0}return `${s}${f}′-${r}″`};
const KINDS=[['cw','Counterweight (rope)'],['winch','Electric winch'],['hemp','Hemp (rope and sandbag)'],['dead','Dead hung'],['none','Not in use']];
const KSHORTS=[['cw','Counterweight'],['winch','Electric winch'],['hemp','Hemp'],['dead','Dead hung'],['none','Not in use']];
const KN=Object.fromEntries(KINDS),KSHORT={cw:'Rope',winch:'Winch',hemp:'Hemp',dead:'Dead hung',none:'Not in use'};
const CATS=[['','—'],['electric','Electric'],['border','Border'],['leg','Legs'],['drop','Drop'],['scrim','Scrim'],['cyc','Cyc'],['main','Main curtain'],['traveler','Traveler'],['scenery','Scenery'],['other','Other']];
const CN=Object.fromEntries(CATS);
const GTYPES=['Main curtain','Border','Legs','Traveler','Drop','Scrim','Cyc','Blackout','Scenery','Other'];
const FRS=[['IFR','Inherently flame retardant (IFR)'],['treated','Treated with flame retardant'],['none','Not flame retardant'],['','Not sure']];
const FRSHORT=[['IFR','IFR'],['treated','Treated'],['none','Not FR'],['','Not sure']];
const STS=[['ok','In service'],['watch','Needs attention'],['oos','Out of service']];
const MOVES=[['out','Fly out'],['in','Fly in'],['spike','To a spike mark'],['bump','Bump / adjust']];const MN=Object.fromEntries(MOVES);
const FREQ=[['show','Before each performance',1],['week','Weekly',7],['month','Monthly',31],['season','Start of each season',365],['year','Every year',365]];const FD=Object.fromEntries(FREQ.map(f=>[f[0],f[2]])),FL=Object.fromEntries(FREQ.map(f=>[f[0],f[1]]));
const AREAS=['Rail and rope locks','Loading gallery','Arbors','Battens','Blocks','Wire rope','Hand lines','Winches','Soft goods','Whole system'];
const RES=[['ok','OK'],['fix','Needs attention'],['oos','Out of service']];const RN=Object.fromEntries(RES);
const ROLES=['Head flyman','Rail','Loading gallery','Winch operator','Spotter','Other'];
const TABS=[['sched','Line set schedule'],['load','Loads & weights'],['inv','Weights & soft goods'],['cues','Fly cues'],['plan','Fly schedule'],['maint','Maintenance'],['check','Check'],['show','Theatre & settings'],['learn','Tutorial']];
const FONTS={default:{n:'Default',f:''}};const fontOf=()=>FONTS.default;const fontHead=()=>'';
const today=()=>new Date().toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const dShort=d=>d?new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'';
function blankLS(o){return Object.assign({id:rid(),n:'',dist:'',kind:'cw',purch:'',pipe:'',arbor:'',cap:'',len:'',use:'',cat:'',items:[],bricks:{},tin:'',tout:'',pos0:'in',spike:'',st:'ok',stNote:'',wcap:'',wctl:'',notes:''},o)}
function blankItem(o){return Object.assign({id:rid(),g:'',what:'',qty:1,lb:''},o)}
const DEF_WTS=()=>[{id:rid(),name:'Full brick (steel)',lb:28,have:'',bag:0},{id:rid(),name:'Half brick (steel)',lb:14,have:'',bag:0},{id:rid(),name:'Thin brick (steel)',lb:7,have:'',bag:0},{id:rid(),name:'Sandbag 25 lb',lb:25,have:'',bag:1},{id:rid(),name:'Sandbag 50 lb',lb:50,have:'',bag:1}];
const DEF_TASKS=()=>[
 ['Walk the rail: every rope lock holds, keeper rings on, nothing tied off that shouldn’t be','Rail and rope locks','show'],
 ['Loading gallery is clear: no loose bricks, tools or bags','Loading gallery','show'],
 ['Run each winch: controls respond, no unusual sounds, limits stop it','Winches','show'],
 ['Hand lines: no cuts, fraying, flat spots or glazing','Hand lines','month'],
 ['Arbors: spreader plates in place, locking collars tight, bricks seated, frame not bent or rusted','Arbors','month'],
 ['Trim chains, shackles and turnbuckles: safetied, no wear','Battens','month'],
 ['Battens: no bends, cracks or rust at the pick-up points','Battens','season'],
 ['Wire rope: no broken wires, kinks or rust; cable clips tight and the right way round','Wire rope','season'],
 ['Loft and head blocks: sheave grooves not worn, bearings quiet, lines enter the blocks straight','Blocks','season'],
 ['Winches: lubrication, oil leaks, limit switches and load sensing (follow the maker’s manual)','Winches','season'],
 ['Soft goods: flame-retardant certificates on file, no tears, vacuum or dust them','Soft goods','year'],
 ['Inspection by a qualified rigging inspector (ANSI E1.47)','Whole system','year']].map(([what,area,freq])=>({id:rid(),what,area,freq,notes:''}));
function normalize(s){s.app='fly';
 const sy=s.sys&&typeof s.sys==='object'?s.sys:{};s.sys={purch:sy.purch==='double'?'double':'single',pipe:N(sy.pipe,5000),arbor:N(sy.arbor,20000),cap:N(sy.cap,20000),len:N(sy.len,200),prosW:N(sy.prosW,200),prosH:N(sy.prosH,200),grid:N(sy.grid,300)};
 s.wts=arr(s.wts,w=>({id:String(w.id||rid()),name:S1(w.name,60),lb:N(w.lb,500),have:N(w.have,100000),bag:w.bag?1:0}),30);
 const wid=new Set(s.wts.map(w=>w.id));
 s.goods=arr(s.goods,g=>({id:String(g.id||rid()),name:S1(g.name,100),type:GTYPES.includes(g.type)?g.type:'Other',fabric:S1(g.fabric,80),color:S1(g.color,40),w:N(g.w,200),h:N(g.h,200),full:N(g.full,300),fr:['IFR','treated','none'].includes(g.fr)?g.fr:'',frDate:S1(g.frDate,10),wt:N(g.wt,10000),loc:S1(g.loc,80),cond:S1(g.cond,40),tag:S1(g.tag,40),inv:g.inv&&typeof g.inv==='object'&&/^[\w-]{1,40}$/.test(g.inv.org)&&/^[\w-]{1,40}$/.test(g.inv.id)?{org:g.inv.org,id:g.inv.id}:null,notes:S1(g.notes,600)}),300);
 const gid=new Set(s.goods.map(g=>g.id));
 s.rows=arr(s.rows,r=>{const o=blankLS({id:String(r.id||rid())});['n','use','spike','stNote','wctl','notes'].forEach(k=>{if(r[k]!=null)o[k]=S1(r[k],k==='notes'||k==='stNote'?600:k==='use'?100:40)});
  o.kind=KN[r.kind]?r.kind:'cw';o.purch=r.purch==='single'||r.purch==='double'?r.purch:'';o.cat=CN[r.cat]!=null?r.cat:'';o.st=['ok','watch','oos'].includes(r.st)?r.st:'ok';o.pos0=r.pos0==='out'?'out':'in';
  ['dist','tin','tout'].forEach(k=>{const v=r[k];o[k]=v===''||v==null||!isFinite(+v)?'':Math.max(-600,Math.min(12000,+v))});['pipe','arbor','cap','len','wcap'].forEach(k=>o[k]=N(r[k],20000));
  o.items=arr(r.items,i=>({id:String(i.id||rid()),g:gid.has(i.g)?i.g:'',what:S1(i.what,100),qty:Math.max(0,Math.min(999,Math.round(+i.qty||0)))||1,lb:N(i.lb,10000)}),60);
  const b={};if(r.bricks&&typeof r.bricks==='object')for(const k in r.bricks){const n=Math.round(+r.bricks[k]);if(wid.has(k)&&n>0)b[k]=Math.min(999,n)}o.bricks=b;return o},200);
 const lid=new Set(s.rows.map(r=>r.id));
 s.cues=arr(s.cues,c=>({id:String(c.id||rid()),n:S1(c.n,12),pg:S1(c.pg,12),scn:S1(c.scn,80),ls:lid.has(c.ls)?c.ls:'',mv:MN[c.mv]?c.mv:'out',to:S1(c.to,40),t:S1(c.t,20),op:S1(c.op,60),go:S1(c.go,200),notes:S1(c.notes,400)}),400);
 s.crew=arr(s.crew,c=>({id:String(c.id||rid()),name:S1(c.name,60),role:ROLES.includes(c.role)?c.role:'Rail',notes:S1(c.notes,200)}),40);
 s.calls=arr(s.calls,c=>({id:String(c.id||rid()),date:S1(c.date,10),time:S1(c.time,20),task:S1(c.task,120),ls:S1(c.ls,80),who:S1(c.who,120),notes:S1(c.notes,400)}),200);
 s.tasks=arr(s.tasks,t=>({id:String(t.id||rid()),what:S1(t.what,200),area:AREAS.includes(t.area)?t.area:'Whole system',freq:FD[t.freq]?t.freq:'month',notes:S1(t.notes,300)}),80);
 const tid=new Set(s.tasks.map(t=>t.id));
 s.mlog=arr(s.mlog,l=>({id:String(l.id||rid()),date:S1(l.date,10),task:tid.has(l.task)?l.task:'',what:S1(l.what,200),ls:lid.has(l.ls)?l.ls:'',by:S1(l.by,80),res:RN[l.res]?l.res:'ok',notes:S1(l.notes,600)}),1500);
 ['name','designer','rail','sm','director','venue','dates','org','rev'].forEach(k=>s[k]=S1(s[k],200));
 s.updated=+s.updated||Date.now();if(!s.id)s.id=rid();return s}
function blankShow(name){const s=normalize({id:rid(),name:name||'Untitled show',updated:Date.now()});s.wts=DEF_WTS();s.tasks=DEF_TASKS();return s}
// ---------- the math ----------
const sysOf=(r,k)=>r[k]!==''&&r[k]!=null?+r[k]:show.sys[k]===''?'':+show.sys[k];
const purchOf=r=>r.purch||show.sys.purch;
const mult=r=>purchOf(r)==='double'?2:1;
const goodOf=id=>show.goods.find(g=>g.id===id);
const itemLb=i=>{const g=i.g&&goodOf(i.g),each=i.lb!==''?+i.lb:g&&g.wt!==''?+g.wt:0;return each*(+i.qty||1)};
const itemName=i=>i.what||(i.g&&goodOf(i.g)?goodOf(i.g).name:'')||'(unnamed)';
const loadOf=r=>r.items.reduce((t,i)=>t+itemLb(i),0);
const needOf=r=>loadOf(r)*mult(r);
const wtOf=id=>show.wts.find(w=>w.id===id);
const onArbor=r=>Object.entries(r.bricks).reduce((t,[k,n])=>t+(wtOf(k)?+wtOf(k).lb*n:0),0);
const balOf=r=>onArbor(r)-needOf(r);
const usesWeights=r=>r.kind==='cw'||r.kind==='hemp';
function used(exceptId){const u={};show.rows.forEach(r=>{if(r.id===exceptId||!usesWeights(r))return;for(const k in r.bricks)u[k]=(u[k]||0)+r.bricks[k]});return u}
// Fill an arbor (or a hemp line's sandbags) from the weights you own: biggest first, then the closest small one.
function fillFor(r){const need=needOf(r),u=used(r.id),bag=r.kind==='hemp',ts=show.wts.filter(w=>+w.lb>0&&!!w.bag===bag).sort((a,b)=>b.lb-a.lb);if(!ts.length)return null;
 const av=w=>w.have===''?999:Math.max(0,+w.have-(u[w.id]||0)),out={};let rem=need;
 ts.forEach(w=>{const k=Math.min(av(w),Math.floor((rem+.001)/w.lb));if(k>0){out[w.id]=k;rem-=k*w.lb}});
 if(!bag&&rem>0){const sm=[...ts].reverse().find(w=>av(w)>(out[w.id]||0)&&w.lb<=rem*2+.001);if(sm){out[sm.id]=(out[sm.id]||0)+1;rem-=sm.lb}}
 return {b:out,short:rem>(ts[ts.length-1].lb)?rem:0}}
const brickText=b=>Object.entries(b).filter(([k,n])=>n&&wtOf(k)).map(([k,n])=>`${n} × ${wtOf(k).name}`).join(', ');
function balTxt(r){if(!usesWeights(r)||!r.items.length&&!onArbor(r))return '';const b=balOf(r),w=r.kind==='hemp'?'Sandbag':'Arbor';return Math.abs(b)<.5?'Balanced':b>0?`${w} heavy ${lb(b)}`:`${w} light ${lb(-b)}`}
function balLvl(r){if(!usesWeights(r))return '';const b=balOf(r);if(r.kind==='hemp')return b>0?'warn':b<-40?'warn':'';return Math.abs(b)>40?'error':Math.abs(b)>10?'warn':''}
// where each line set sits after each cue, starting from its preset
function trackState(){const pos={},seq=[];show.rows.forEach(r=>pos[r.id]=r.pos0);
 show.cues.forEach(c=>{const r=show.rows.find(x=>x.id===c.ls);let warn='';if(r){const was=pos[r.id];if(c.mv==='in'&&was==='in')warn=`It’s already in.`;if(c.mv==='out'&&was==='out')warn=`It’s already out.`;pos[r.id]=c.mv==='in'?'in':c.mv==='out'?'out':c.mv==='spike'?'spike'+(c.to?': '+c.to:''):was}seq.push({c,r,warn,pos:Object.assign({},pos)})});return seq}
const lsName=r=>r?('LS '+(r.n||'?')+(r.use?' '+r.use:'')):'(no line set)';
const lsOf=id=>show.rows.find(r=>r.id===id);
function lastDone(t){let d='';show.mlog.forEach(l=>{if(l.task===t.id&&l.date>d)d=l.date});return d}
function dueOf(t){const d=lastDone(t);return d?addDays(d,FD[t.freq]):''}
function taskState(t){const d=lastDone(t),due=dueOf(t),td=today();if(t.freq==='show')return d?'show':'never';if(!d)return 'never';if(due<td)return 'over';if(due<=addDays(td,14))return 'soon';return 'ok'}
const hasWinch=()=>show.rows.some(r=>r.kind==='winch');
function check(){const out=[],add=(lvl,msg,ids,go)=>out.push({lvl,msg,ids:ids||[],go});const nums={},sy=show.sys,u=used(null);
 show.rows.forEach(r=>{const L=lsName(r),load=loadOf(r);if(r.n)(nums[low(r.n)]=nums[low(r.n)]||[]).push(r);else add('warn','A line set has no number.',[r.id],'sched');
  if(r.dist==='')add('warn',`${L} has no distance from the plaster line.`,[r.id],'sched');
  if(r.kind==='none'&&r.items.length)add('error',`${L} is marked not in use, but things are hung on it.`,[r.id],'sched');
  if(r.st==='oos'&&r.items.length)add('error',`${L} is out of service${r.stNote?' ('+r.stNote+')':''}, but things are hung on it.`,[r.id],'sched');
  const cap=sysOf(r,'cap');if(cap!==''&&load>cap)add('error',`${L} carries ${lb(load)}, more than the batten’s ${lb(cap)} rating.`,[r.id],'load');
  r.items.forEach(i=>{if(!(itemLb(i)>0))add('warn',`${itemName(i)} on ${L} has no weight, so the load is a guess.`,[r.id],'load')});
  if(r.kind==='cw'){const bl=balLvl(r),b=balOf(r);
   if(bl==='error')add('error',`${L} is out of balance: the arbor is ${b>0?'heavy':'light'} by ${lb(Math.abs(b))}. Rope locks aren’t meant to hold more than about 40 lb out of balance, so it can run away.`,[r.id],'load');
   else if(bl==='warn')add('warn',`${L} is ${b>0?'heavy':'light'} by ${lb(Math.abs(b))}. Balance it within about 10 lb so it flies smoothly.`,[r.id],'load');
   const pipe=sysOf(r,'pipe'),ac=sysOf(r,'arbor');if(pipe===''&&load>0)add('warn',`${L}: the pipe weight isn’t set under Theatre & settings, so the arbor capacity can’t be checked.`,[r.id],'show');
   if(ac!==''&&pipe!==''){const tot=pipe*mult(r)+onArbor(r);if(tot>ac)add('error',`${L}’s arbor would hold ${lb(tot)} (pipe weight plus ${lb(onArbor(r))}), more than its ${lb(ac)} capacity.`,[r.id],'load')}}
  if(r.kind==='hemp'&&balLvl(r))add('warn',`${L} is a hemp line: the sandbag should be a little lighter than the load. It’s ${balTxt(r).toLowerCase()}.`,[r.id],'load');
  if(r.kind==='winch'){const wc=+r.wcap,pipe=sysOf(r,'pipe');if(!(wc>0))add('warn',`${L} has an electric winch with no capacity set.`,[r.id],'sched');else if(load+(+pipe||0)>wc)add('error',`${L}’s winch is rated for ${lb(wc)} but would lift ${lb(load+(+pipe||0))}.`,[r.id],'load');if(onArbor(r))add('warn',`${L} is a winch, but bricks are listed on it.`,[r.id],'load')}
  if(r.tin!==''&&r.tout!==''&&r.tin>r.tout)add('warn',`${L}’s in trim is higher than its out trim.`,[r.id],'sched');
  if(sy.grid!==''&&r.tout!==''&&r.tout>sy.grid*12)add('error',`${L}’s out trim (${ftin(r.tout)}) is above the grid (${sy.grid}′).`,[r.id],'sched');
  if(sy.prosH!==''&&r.tout!==''&&(r.tin===''||r.tout>r.tin))r.items.forEach(i=>{const g=i.g&&goodOf(i.g);if(g&&g.h!==''&&['Drop','Scrim','Cyc','Main curtain','Legs','Scenery'].includes(g.type)&&r.tout-g.h*12<sy.prosH*12)add('warn',`When ${L} is out, the bottom of ${g.name} is at ${ftin(r.tout-g.h*12)}, below the top of the proscenium (${sy.prosH}′), so the audience may see it.`,[r.id],'sched')})});
 Object.values(nums).forEach(g=>{if(g.length>1)add('warn',`Line set ${g[0].n} is listed ${g.length} times.`,g.map(r=>r.id),'sched')});
 show.wts.forEach(w=>{if(w.have!==''&&(u[w.id]||0)>+w.have)add('error',`The arbors use ${u[w.id]} × ${w.name}, but you have ${w.have}.`,[w.id],'inv')});
 const hung={};show.rows.forEach(r=>r.items.forEach(i=>{if(i.g)(hung[i.g]=hung[i.g]||new Set()).add(r.id)}));
 Object.entries(hung).forEach(([g,set])=>{if(set.size>1)add('warn',`${goodOf(g).name} is hung on ${set.size} line sets at once.`,[...set],'inv')});
 show.goods.forEach(g=>{if(g.fr==='none')add('error',`${g.name||'A soft good'} isn’t flame retardant. Fabric hung over a stage has to be.`,[g.id],'inv');else if(g.fr==='treated'&&!g.frDate)add('warn',`${g.name||'A soft good'} is treated with flame retardant, but there’s no treatment or test date. Treatment wears off with time and cleaning.`,[g.id],'inv');else if(g.fr==='treated'&&g.frDate<addDays(today(),-365))add('warn',`${g.name}’s flame-retardant treatment was ${dShort(g.frDate)}, over a year ago. Test it, and re-treat if it fails.`,[g.id],'inv')});
 const st=trackState(),byCue={};
 st.forEach(({c,r,warn})=>{const C='Fly '+(c.n||'?');if(!r){add('warn',`${C} doesn’t say which line set moves.`,[c.id],'cues');return}
  if(r.kind==='dead')add('error',`${C} moves ${lsName(r)}, but it’s dead hung and can’t fly.`,[c.id],'cues');
  if(r.kind==='none')add('error',`${C} moves ${lsName(r)}, which is marked not in use.`,[c.id],'cues');
  if(r.st==='oos')add('error',`${C} moves ${lsName(r)}, which is out of service.`,[c.id],'cues');
  if(warn)add('warn',`${C} flies ${lsName(r)} ${c.mv}. ${warn}`,[c.id],'cues');
  if(c.op&&r.kind==='cw'){const k=low(c.n)+'|'+low(c.op);(byCue[k]=byCue[k]||[]).push(r)}});
 Object.entries(byCue).forEach(([k,rs])=>{if(rs.length>1){const c=show.cues.find(x=>low(x.n)+'|'+low(x.op)===k);add('warn',`In Fly ${c.n}, ${c.op} runs ${rs.length} rope line sets at once (${rs.map(r=>r.n).join(', ')}). Give each rope its own operator unless the loads are light and the moves short.`,[c.id],'cues')}});
 show.tasks.forEach(t=>{const s=taskState(t);if(t.area==='Winches'&&!hasWinch())return;if(s==='over')add('warn',`Maintenance overdue: ${t.what} (${FL[t.freq].toLowerCase()}, last done ${dShort(lastDone(t))}).`,[t.id],'maint')});
 const insp=show.tasks.find(t=>/qualified/i.test(t.what));if(insp&&(!lastDone(insp)||taskState(insp)==='over'))add('warn','There’s no inspection by a qualified rigging inspector logged in the last year. Most guidance, including ANSI E1.47, calls for one every year.',[insp.id],'maint');
 return out.sort((a,b)=>(a.lvl==='error'?0:1)-(b.lvl==='error'?0:1))}
function figs(){const is=check(),er=is.filter(i=>i.lvl==='error').length,act=show.rows.filter(r=>r.kind!=='none'),hung=show.rows.filter(r=>r.items.length),bal=show.rows.filter(r=>r.kind==='cw'&&r.items.length&&!balLvl(r)).length,cwn=show.rows.filter(r=>r.kind==='cw'&&r.items.length).length;
 $('#figs').innerHTML=`<div class="fg"><b>${act.length}</b><span>line sets</span></div><div class="fg"><b>${hung.length}</b><span>in use for this show</span></div><div class="fg"><b>${cwn?bal+' / '+cwn:'—'}</b><span>arbors balanced</span></div><div class="fg"><b>${new Set(show.cues.map(c=>c.n)).size}</b><span>fly cues</span></div><button class="fg" data-go="check"><b>${er} / ${is.length-er}</b><span>errors / warnings</span></button>`;return is}
let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}
function header(){revUI();collabUI();viewUI();tutPill();
 $('#showName').textContent=show.name||'Untitled show';$('#meta').textContent=[show.venue,show.designer&&'Rigging: '+show.designer,show.dates].filter(Boolean).join('  ·  ');
 $('#samp').hidden=!show.sample;$('#undo').disabled=!hist.length;const is=figs();
 $('#tabs').innerHTML='<div class="tablist" role="tablist" aria-label="Pages">'+TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${l}${k==='check'&&is.length?`<span class="badge">${is.length}</span>`:''}</button>`).join('')+'</div>'+`<button class="navmode" id="navMode">${navSide?'Show pages across the top':'Show pages as a side menu'}</button>`;$('#shell').classList.toggle('side',navSide);
 $('#lists').innerHTML=`<datalist id="dl-op">${[...new Set(show.crew.map(c=>c.name).concat(show.cues.map(c=>c.op)).filter(Boolean))].sort(nat).map(v=>`<option value="${esc(v)}">`).join('')}</datalist><datalist id="dl-scn">${[...new Set(show.cues.map(c=>c.scn).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`}
// ---------- the hanging plot (top band) ----------
const KCOL={cw:'#2236a8',winch:'#b35c00',hemp:'#7a4a1a',dead:'#4b547a',none:'#9aa1bd'};
const plot=$('#plot'),svg=$('#psvg'),view=$('#view');
const byDist=()=>[...show.rows].sort((a,b)=>num(a.dist)-num(b.dist)||nat(a.n,b.n));
function plotMarkup(pr){const rs=byDist(),known=rs.filter(r=>r.dist!==''),maxD=Math.max(48,...known.map(r=>+r.dist)),S=pr?2:1.7,top=34,W=980,L0=140,L1=690,cx=(L0+L1)/2;
 const yOf=d=>top+(maxD-d)*S,H=yOf(0)+70,blen=Math.max(+show.sys.len||0,...rs.map(r=>+r.len||0),1),pw=+show.sys.prosW||0,px=(L1-L0)/Math.max(blen,pw||0,1);
 let s=`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><text x="${cx}" y="18" text-anchor="middle" class="tm">UPSTAGE</text>`;
 const yp=yOf(0);if(pw){const hw=pw*px/2;s+=`<line x1="${L0-20}" y1="${yp}" x2="${cx-hw}" y2="${yp}" stroke="#111733" stroke-width="5"/><line x1="${cx+hw}" y1="${yp}" x2="${L1+20}" y2="${yp}" stroke="#111733" stroke-width="5"/>`}
 s+=`<line x1="${L0-20}" y1="${yp}" x2="${L1+20}" y2="${yp}" stroke="#111733" stroke-width="1" stroke-dasharray="6 4"/><text x="${L1+24}" y="${yp+4}" class="tm">plaster line</text><text x="${cx}" y="${yp+38}" text-anchor="middle" class="tm">HOUSE${pw?` · proscenium ${pw}′ wide`:''}</text>`;
 let lastY=-99,unk=0;
 rs.forEach(r=>{let y;if(r.dist===''){y=yp+52+unk*16;unk++}else y=yOf(+r.dist);const col=r.st==='oos'?'#c8005a':KCOL[r.kind],len=(+r.len||blen)*px,x0=cx-len/2,x1=cx+len/2,on=!pr&&sel===r.id,c=r.cat;
  const ty=Math.abs(y-lastY)<11?y+4:y;lastY=y;
  s+=`<g data-ls="${r.id}" class="lsg${on?' on':''}" tabindex="${pr?-1:0}" role="button" aria-label="${esc(lsName(r))}">`+(pr?'':`<rect x="0" y="${y-6}" width="${W}" height="12" fill="${on?'#fff0f6':'transparent'}"/>`)+
   `<text x="58" y="${ty+4}" text-anchor="end" class="ln" fill="${col}">${esc(r.n||'?')}</text><text x="66" y="${ty+4}" class="lm">${esc(ftin(r.dist))}</text>`;
  if(c==='border')s+=`<rect x="${x0}" y="${y-3}" width="${len}" height="6" fill="#111733" opacity=".8"/>`;
  else if(c==='leg'){const lw=Math.max(18,len*.12);s+=`<rect x="${x0}" y="${y-3}" width="${lw}" height="6" fill="#111733" opacity=".8"/><rect x="${x1-lw}" y="${y-3}" width="${lw}" height="6" fill="#111733" opacity=".8"/>`}
  else if(c==='main'||c==='traveler')s+=`<rect x="${x0}" y="${y-3}" width="${len/2-3}" height="6" fill="${c==='main'?'#8a1538':'#111733'}" opacity=".8"/><rect x="${cx+3}" y="${y-3}" width="${len/2-3}" height="6" fill="${c==='main'?'#8a1538':'#111733'}" opacity=".8"/>`;
  else if(c==='scrim')s+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#6a7090" stroke-width="5" stroke-dasharray="2 3"/>`;
  else if(c==='drop'||c==='cyc')s+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${c==='cyc'?'#5a8fd8':'#7a5a10'}" stroke-width="5" opacity=".75"/>`;
  else if(c==='scenery')s+=`<rect x="${cx-len*.25}" y="${y-4}" width="${len*.5}" height="8" fill="#4f6b2a" opacity=".7"/>`;
  s+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${col}" stroke-width="${on?3:2}"${r.kind==='none'?' stroke-dasharray="4 4"':''}/>`;
  if(c==='electric'){const n=Math.max(1,Math.min(16,r.items.reduce((t,i)=>t+(/fixture|light|instrument|lamp|ellips|fresnel|par|led|strip/i.test(itemName(i))?+i.qty:0),0)||8));for(let k=0;k<n;k++)s+=`<circle cx="${x0+len*(k+.5)/n}" cy="${y+4}" r="3" fill="#fff" stroke="#8c6100" stroke-width="1.5"/>`}
  const tag=r.kind==='winch'?' ⚡ winch':r.kind==='hemp'?' · hemp':r.kind==='dead'?' · dead hung':'',bt=balTxt(r),bl=balLvl(r);
  s+=`<text x="${L1+24}" y="${ty+4}" class="lu">${esc(r.use||(r.kind==='none'?'not in use':'(empty)'))}<tspan class="lm" fill="${r.st==='oos'?'#c8005a':'#4b547a'}">${tag}${r.st==='oos'?' · OUT OF SERVICE':r.st==='watch'?' · needs attention':''}${r.items.length?' · '+lb(loadOf(r)):''}${bt&&bl?' · '+bt:''}</tspan></text></g>`});
 if(!rs.length)s+=`<text x="${cx}" y="${H/2}" text-anchor="middle" class="tm">Add your line sets on the Line set schedule page</text>`;
 return [s,`0 0 ${W} ${H}`,W,H]}
function drawPlot(){const [m,vb,W,H]=plotMarkup(false);svg.setAttribute('viewBox',vb);svg.innerHTML=m;plot.style.aspectRatio=`${W} / ${H}`}
svg.addEventListener('click',e=>{const g=e.target.closest('[data-ls]');if(!g)return;pickLS(g.dataset.ls)});
svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('[data-ls]');if(!g)return;e.preventDefault();pickLS(g.dataset.ls)});
function pickLS(id){sel=id;drawPlot();if(tab!=='sched'&&tab!=='load')tab='load';header();renderTab();const tr=view.querySelector(`tr[data-rid="${id}"]`);if(tr&&tab==='sched'){tr.classList.add('flash');tr.scrollIntoView({block:'center'})}}
