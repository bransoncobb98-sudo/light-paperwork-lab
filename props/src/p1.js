const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const num=v=>v===''||v==null||isNaN(+v)?Infinity:+v;
const low=s=>String(s||'').trim().toLowerCase();
const money=v=>'$'+(Math.round((+v||0)*100)/100).toFixed(2);
const S1=(v,n)=>String(v??'').slice(0,n||120);
const arr=(a,f,n)=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object').slice(0,n||500).map(f);
const IMG=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)?v:'';
// ---------- props data ----------
const SRCS=['Stock','Borrow','Buy','Build','Rent','Actor’s own','Costume shop'];
const STATS=['Needed','Rehearsal sub','Sourced','Ready'];
const RISKS=['','Weapon','Fire or flame','Food or drink','Breakable','Liquid','Heavy','Sharp edge'];
const PRES=['SL table','SR table','Preset onstage','Dressing room','Booth / other'];
const ACTS=[['','—'],['here','Already onstage'],['set:SL','Crew sets from SL'],['set:SR','Crew sets from SR'],['on:SL','On from SL'],['on:SR','On from SR'],['off:SL','Off to SL'],['off:SR','Off to SR'],['onoff:SL:SL','On SL → off SL'],['onoff:SL:SR','On SL → off SR'],['onoff:SR:SL','On SR → off SL'],['onoff:SR:SR','On SR → off SR'],['strike:SL','Crew strikes to SL'],['strike:SR','Crew strikes to SR']];
const ACTN=Object.fromEntries(ACTS);
const TABS=[['list','Props list'],['track','Tracking & running'],['tables','Prop tables'],['budget','Shopping & budget'],['build','Build log'],['stock','Props storage'],['binder','Festival binder'],['check','Check'],['show','Show & settings'],['learn','Tutorial']];
const FONTS={default:{n:'Default',f:''}};const fontOf=()=>FONTS.default;const fontHead=()=>'';
function blankProp(o){return Object.assign({id:rid(),name:'',desc:'',qty:'1',who:'',pre:'SL table',src:'Buy',status:'Needed',cost:'',risk:'',safety:'',consum:0,notes:'',photo:''},o)}
function normalize(s){
 s.app='props';s.rows=arr(s.rows,p=>{const o=blankProp({id:String(p.id||rid())});['name','desc','qty','who','pre','src','status','cost','risk','safety','notes'].forEach(k=>{if(p[k]!=null)o[k]=S1(p[k],k==='desc'||k==='safety'||k==='notes'?600:120)});o.consum=p.consum?1:0;o.photo=IMG(p.photo);if(!STATS.includes(o.status))o.status='Needed';return o},600);
 s.scenes=arr(s.scenes,c=>({id:String(c.id||rid()),name:S1(c.name,20),title:S1(c.title,80)}),150);
 const pid=new Set(s.rows.map(p=>p.id)),sid=new Set(s.scenes.map(c=>c.id)),okA=new Set(ACTS.map(a=>a[0]));
 const mv={};if(s.mv&&typeof s.mv==='object')for(const k in s.mv){if(!pid.has(k))continue;const o={};for(const j in s.mv[k])if(sid.has(j)&&okA.has(s.mv[k][j])&&s.mv[k][j])o[j]=s.mv[k][j];if(Object.keys(o).length)mv[k]=o}s.mv=mv;
 s.tables=arr(s.tables,t=>({id:String(t.id||rid()),name:S1(t.name,40)||'Prop table',side:['SL','SR','US','Other'].includes(t.side)?t.side:'SL',w:Math.min(30,Math.max(1,+t.w||6)),d:Math.min(12,Math.max(1,+t.d||2.5))}),12);
 const tid=new Set(s.tables.map(t=>t.id)),sp={};if(s.spots&&typeof s.spots==='object')for(const k in s.spots){const v=s.spots[k];if(pid.has(k)&&v&&tid.has(v.t))sp[k]={t:v.t,x:+v.x||0,y:+v.y||0,w:Math.min(10,Math.max(.25,+v.w||1)),h:Math.min(10,Math.max(.25,+v.h||1))}}s.spots=sp;
 s.exp=arr(s.exp,e=>({id:String(e.id||rid()),prop:S1(e.prop,40),item:S1(e.item,120),store:S1(e.store,80),date:S1(e.date,20),amt:S1(e.amt,12),receipt:IMG(e.receipt)}),400);
 const bd={};if(s.build&&typeof s.build==='object')for(const k in s.build){if(!pid.has(k))continue;const b=s.build[k]||{};bd[k]={mat:arr(b.mat,m=>({id:String(m.id||rid()),item:S1(m.item,120),qty:S1(m.qty,20),cost:S1(m.cost,12),src:S1(m.src,80)}),80),steps:S1(b.steps,8000),photos:arr(b.photos,p=>({id:String(p.id||rid()),img:IMG(p.img),cap:S1(p.cap,200)}),24).filter(p=>p.img)}}s.build=bd;
 const pk=s.packet&&typeof s.packet==='object'?s.packet:{};s.packet={fprop:pid.has(pk.fprop)?pk.fprop:'',synopsis:S1(pk.synopsis,6000),intent:S1(pk.intent,6000),purpose:S1(pk.purpose,4000),research:S1(pk.research,8000),rimgs:arr(pk.rimgs,p=>({id:String(p.id||rid()),img:IMG(p.img),cap:S1(p.cap,200)}),8).filter(p=>p.img)};
 s.budget=S1(s.budget,12);['name','designer','asst','sm','director','venue','dates','org','rev','troupe'].forEach(k=>s[k]=S1(s[k],200));
 s.updated=+s.updated||Date.now();if(!s.id)s.id=rid();return s}
function blankShow(name){const s=normalize({id:rid(),name:name||'Untitled show',updated:Date.now()});s.tables=[{id:rid(),name:'SR prop table',side:'SR',w:6,d:2.5},{id:rid(),name:'SL prop table',side:'SL',w:6,d:2.5}];return s}
function sample(){const s=blankShow('Sample Show: Our Town');Object.assign(s,{sample:true,designer:'Sample props designer',sm:'Sample stage manager',venue:'School auditorium (sample)',dates:'Spring production',budget:'250'});
 const sc=['I-1 Morning','I-2 Evening','II-1 Wedding day','II-2 The soda fountain','II-3 The wedding','III-1 The cemetery'].map(t=>({id:rid(),name:t.split(' ')[0],title:t.slice(t.indexOf(' ')+1)}));s.scenes=sc;
 const P=(name,who,pre,src,status,cost,o)=>blankProp(Object.assign({name,who,pre,src,status,cost:String(cost||'')},o||{}));
 s.rows=[P('Newspapers (bundle)','Joe Crowell','SR table','Stock','Ready',0,{qty:'6',consum:1,desc:'1901 newspapers, folded and tied'}),P('Milk bottles in carrier','Howie Newsome','SR table','Borrow','Sourced',0,{qty:'4',risk:'Breakable',safety:'Plastic replicas, not glass',notes:'Borrowed from the community theatre'}),P('Bowl of snap beans','Mrs. Gibbs','SL table','Buy','Ready',6,{risk:'Food or drink',safety:'Fresh beans each night; check for allergies'}),
 P('Doctor’s bag','Dr. Gibbs','SL table','Build','Rehearsal sub',38,{desc:'Worn black leather bag, 1900s style'}),P('Baseball and glove','George Gibbs','SR table','Stock','Ready',0),P('School books with strap','Emily Webb','SL table','Stock','Ready',0,{qty:'1'}),P('Ice-cream soda glasses','Mr. Morgan','Preset onstage','Buy','Needed',14,{qty:'2',risk:'Breakable',safety:'Acrylic glasses'}),P('Wedding bouquet','Emily Webb','SL table','Build','Needed',22),P('Umbrellas','Mourners','SR table','Stock','Sourced',0,{qty:'8'})];
 const R=s.rows,m=(i,o)=>{s.mv[R[i].id]=Object.fromEntries(Object.entries(o).map(([k,v])=>[sc[k].id,v]))};
 m(0,{0:'onoff:SR:SR'});m(1,{0:'onoff:SR:SR',1:'here'});m(2,{0:'on:SL',1:'off:SL'});m(3,{0:'onoff:SL:SL'});m(4,{0:'onoff:SR:SR',2:'on:SL'});m(5,{1:'onoff:SL:SL'});m(6,{3:'here'});m(7,{4:'onoff:SL:SL'});m(8,{5:'onoff:SR:SR'});
 const [tr,tl]=s.tables;s.spots[R[0].id]={t:tr.id,x:.25,y:.25,w:1.5,h:1};s.spots[R[1].id]={t:tr.id,x:2,y:.25,w:1.25,h:1};s.spots[R[4].id]={t:tr.id,x:3.5,y:.25,w:1,h:1};s.spots[R[8].id]={t:tr.id,x:.25,y:1.4,w:3,h:.9};
 s.spots[R[2].id]={t:tl.id,x:.25,y:.25,w:1.25,h:1.25};s.spots[R[3].id]={t:tl.id,x:1.75,y:.25,w:1.5,h:1};s.spots[R[5].id]={t:tl.id,x:3.5,y:.25,w:1.25,h:.75};
 s.exp=[{id:rid(),prop:R[3].id,item:'Thrift-store bag',store:'Goodwill',date:'2027-01-12',amt:'12.00',receipt:''},{id:rid(),prop:R[3].id,item:'Leather dye, black',store:'Hobby Lobby',date:'2027-01-14',amt:'9.99',receipt:''},{id:rid(),prop:R[3].id,item:'Brass clasp and rivets',store:'Hobby Lobby',date:'2027-01-14',amt:'15.49',receipt:''},{id:rid(),prop:R[2].id,item:'Green beans and bowl',store:'Kroger',date:'2027-01-20',amt:'6.00',receipt:''}];
 s.build[R[3].id]={mat:[{id:rid(),item:'Used medium leather bag',qty:'1',cost:'12.00',src:'Goodwill'},{id:rid(),item:'Black leather dye',qty:'1 bottle',cost:'9.99',src:'Hobby Lobby'},{id:rid(),item:'Brass clasp and rivets',qty:'1 set',cost:'15.49',src:'Hobby Lobby'}],steps:'1. Researched 1900s country doctor bags (Gladstone style).\n2. Removed the modern zipper and logo.\n3. Dyed the bag black in two coats and distressed the corners with sandpaper.\n4. Riveted on a brass clasp.',photos:[]};
 s.packet={fprop:R[3].id,synopsis:'Our Town follows two families in Grover’s Corners, New Hampshire, from 1901 to 1913: daily life, love and marriage, and death.',intent:'Everything should look handled and ordinary. Dr. Gibbs’s bag has been carried on house calls for twenty years.',purpose:'Dr. Gibbs carries the bag on his entrance in Act I after delivering twins, and sets it down at the kitchen table.',research:'',rimgs:[]};return s}
// ---------- helpers ----------
const lab=r=>r.name||'(unnamed prop)';
function byPos(){return [...show.rows].sort((a,b)=>nat(a.name,b.name))}
const sideOfPre=p=>p.pre==='SL table'?'SL':p.pre==='SR table'?'SR':p.pre==='Preset onstage'?'Onstage':'Other';
const where=l=>l==='SL'?'offstage left':l==='SR'?'offstage right':l==='Onstage'?'onstage':'off in '+'the dressing room or booth';
function track(p){const out=[],sc=show.scenes,m=show.mv[p.id]||{};let loc=sideOfPre(p),locAt='the top of the show';
 sc.forEach(s=>{const a=m[s.id];if(!a)return;const [k,x,y]=a.split(':'),need=(want)=>{if(loc!==want&&loc!=='Other')out.push({lvl:'error',sc:s,msg:`${lab(p)} is ${where(loc)} after ${locAt}, but in ${s.name} it ${k==='set'?'gets set':'comes on'} from ${want}. Move it to ${want} during the scene change, or set it on the ${want} table.`})};
  if(k==='here'){if(loc!=='Onstage')out.push({lvl:'error',sc:s,msg:`${lab(p)} needs to be onstage already in ${s.name}, but it’s ${where(loc)}.`})}
  else if(k==='set'||k==='on'){need(x);loc='Onstage'}
  else if(k==='onoff'){need(x);loc=y}
  else if(k==='off'||k==='strike'){if(loc!=='Onstage')out.push({lvl:'warn',sc:s,msg:`${lab(p)} goes off to ${x} in ${s.name}, but it isn’t onstage then.`});loc=x}
  locAt=s.name});return {issues:out,end:loc}}
const spent=()=>show.exp.reduce((t,e)=>t+(+e.amt||0),0);
const fpropCost=()=>show.packet.fprop?show.exp.filter(e=>e.prop===show.packet.fprop).reduce((t,e)=>t+(+e.amt||0),0):0;
function check(){const out=[],add=(lvl,msg,ids,go)=>out.push({lvl,msg,ids:ids||[],go});const names={};
 show.rows.forEach(p=>{if(!p.name){add('warn','A prop has no name.',[p.id],'list');return}(names[low(p.name)]=names[low(p.name)]||[]).push(p);
  if(show.scenes.length&&!Object.keys(show.mv[p.id]||{}).length)add('warn',`${lab(p)} isn’t used in any scene on the tracking page.`,[p.id],'track');
  track(p).issues.forEach(i=>add(i.lvl,i.msg,[p.id],'track'));
  if(p.risk&&!p.safety)add('warn',`${lab(p)} is marked “${p.risk}” but has no safety plan.`,[p.id],'list');
  if((p.pre==='SL table'||p.pre==='SR table')&&show.tables.some(t=>t.side===p.pre.slice(0,2))&&!show.spots[p.id])add('warn',`${lab(p)} presets on the ${p.pre} but has no spot drawn on the table.`,[p.id],'tables');
  const sp=show.spots[p.id],t=sp&&show.tables.find(x=>x.id===sp.t);if(t&&(p.pre==='SL table'||p.pre==='SR table')&&t.side!==p.pre.slice(0,2))add('error',`${lab(p)} presets on the ${p.pre} but its spot is on the ${t.name}.`,[p.id],'tables')});
 Object.values(names).forEach(g=>{if(g.length>1)add('warn',`“${g[0].name}” is listed ${g.length} times. Use Qty for several of the same prop.`,g.map(p=>p.id),'list')});
 const b=+show.budget;if(b>0&&spent()>b)add('error',`Spending is ${money(spent())}, over the ${money(b)} budget.`,[],'budget');
 if(show.packet.fprop&&fpropCost()>100)add('error',`The festival prop’s materials cost ${money(fpropCost())}. Thespian prop construction rules cap materials at $100.`,[],'budget');
 show.exp.forEach(e=>{if(!(+e.amt>0))add('warn',`Expense “${e.item||'unnamed'}” has no amount.`,[e.id],'budget')});
 return out.sort((a,b)=>(a.lvl==='error'?0:1)-(b.lvl==='error'?0:1))}
function figs(){const is=check(),er=is.filter(i=>i.lvl==='error').length,n=show.rows.length,rd=show.rows.filter(p=>p.status==='Ready').length,b=+show.budget;
 $('#figs').innerHTML=`<div class="fg"><b>${n}</b><span>props</span></div><div class="fg"><b>${n?Math.round(rd/n*100)+'%':'—'}</b><span>ready</span></div><div class="fg"><b>${show.scenes.length}</b><span>scenes tracked</span></div><div class="fg"><b>${money(spent())}</b><span>${b>0?'of '+money(b)+' budget':'spent'}</span></div><button class="fg" data-go="check"><b>${er} / ${is.length-er}</b><span>errors / warnings</span></button>`;return is}
let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}
function header(){revUI();collabUI();viewUI();tutPill();
 $('#showName').textContent=show.name||'Untitled show';$('#meta').textContent=[show.designer&&'Props: '+show.designer,show.venue,show.dates].filter(Boolean).join('  ·  ');
 $('#samp').hidden=!show.sample;$('#undo').disabled=!hist.length;const is=figs();
 $('#tabs').innerHTML='<div class="tablist" role="tablist" aria-label="Pages">'+TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${l}${k==='check'&&is.length?`<span class="badge">${is.length}</span>`:''}</button>`).join('')+'</div>'+`<button class="navmode" id="navMode">${navSide?'Show pages across the top':'Show pages as a side menu'}</button>`;$('#shell').classList.toggle('side',navSide);
 $('#lists').innerHTML=`<datalist id="dl-who">${[...new Set(show.rows.map(p=>p.who).filter(Boolean))].sort(nat).map(v=>`<option value="${esc(v)}">`).join('')}</datalist><datalist id="dl-store">${[...new Set(show.exp.map(e=>e.store).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`}
// ---------- prop tables drawing (top band) ----------
const TS=60;// px per foot
let pdrag=null,pJust=false;
const plot=$('#plot'),svg=$('#psvg'),view=$('#view');
function tablesLayout(){let x=20;const out=[];[...show.tables].sort((a,b)=>({SR:0,US:1,Other:2,SL:3}[a.side]-{SR:0,US:1,Other:2,SL:3}[b.side])).forEach(t=>{out.push({t,x,y:46});x+=t.w*TS+60});return {items:out,W:Math.max(700,x),H:Math.max(...show.tables.map(t=>t.d*TS),150)+170}}
function tablesMarkup(pr,only){const L=tablesLayout(),items=only?L.items.filter(i=>i.t.id===only):L.items;let x0=only?items[0].x-20:0;const W=only?items[0].t.w*TS+40:L.W,H=L.H;
 let s=`<rect x="${x0}" y="0" width="${W}" height="${H}" fill="#fff"/>`;
 items.forEach(({t,x,y})=>{const w=t.w*TS,h=t.d*TS;s+=`<text x="${x}" y="${y-14}" class="tl">${esc(t.name)} <tspan class="tm">${t.w}′ × ${t.d}′ · ${t.side==='SL'?'stage left':t.side==='SR'?'stage right':t.side==='US'?'upstage':''}</tspan></text><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f1f3fb" stroke="#2236a8" stroke-width="3" rx="4"/>`;
  if(!pr){for(let i=1;i<t.w*4;i++)s+=`<line x1="${x+i*TS/4}" y1="${y}" x2="${x+i*TS/4}" y2="${y+h}" stroke="#dfe3f1" stroke-width="${i%4?1:1.6}"/>`;for(let j=1;j<t.d*4;j++)s+=`<line x1="${x}" y1="${y+j*TS/4}" x2="${x+w}" y2="${y+j*TS/4}" stroke="#dfe3f1" stroke-width="${j%4?1:1.6}"/>`}
  show.rows.forEach(p=>{const sp=show.spots[p.id];if(!sp||sp.t!==t.id)return;const on=!pr&&sel===p.id;s+=`<g data-pid="${p.id}" class="tsp${on?' on':''}"><rect x="${x+sp.x*TS}" y="${y+sp.y*TS}" width="${sp.w*TS}" height="${sp.h*TS}" fill="${on?'#fff0f6':'#fff'}" stroke="${on?'var(--acc)':'#111733'}" stroke-width="${on?3:2}" stroke-dasharray="${pr?'none':'7 4'}"/><foreignObject x="${x+sp.x*TS+3}" y="${y+sp.y*TS+3}" width="${Math.max(10,sp.w*TS-6)}" height="${Math.max(10,sp.h*TS-6)}"><div xmlns="http://www.w3.org/1999/xhtml" class="tsl">${esc(lab(p))}${+p.qty>1?` ×${esc(p.qty)}`:''}<small>${esc(p.who)}</small></div></foreignObject></g>`})});
 if(!pr){const loose=show.rows.filter(p=>(p.pre==='SL table'||p.pre==='SR table')&&!show.spots[p.id]);s+=`<text x="20" y="${H-96}" class="tm">${loose.length?'Not on a table yet: drag onto a table':'Every table prop has a spot'}</text>`;loose.forEach((p,i)=>{const cx=20+i*130,cy=H-84;s+=`<g data-pid="${p.id}" class="tsp loose"><rect x="${cx}" y="${cy}" width="120" height="64" rx="6" fill="#fff" stroke="${p.pre==='SL table'?'#2236a8':'#c8005a'}" stroke-width="2"/><foreignObject x="${cx+4}" y="${cy+4}" width="112" height="56"><div xmlns="http://www.w3.org/1999/xhtml" class="tsl">${esc(lab(p))}<small>${esc(p.pre)}</small></div></foreignObject></g>`})}
 if(!show.tables.length)s+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" class="tm">Add prop tables under Prop tables</text>`;
 return [s,`${x0} 0 ${W} ${H}`,W,H]}
function drawPlot(){const [m,vb,W,H]=tablesMarkup(false);svg.setAttribute('viewBox',vb);svg.innerHTML=m;plot.style.aspectRatio=`${W} / ${H}`}
const toT=e=>{const m=svg.getScreenCTM();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {x:p.x,y:p.y}};
function tableAt(pt){return tablesLayout().items.find(({t,x,y})=>pt.x>=x&&pt.x<=x+t.w*TS&&pt.y>=y&&pt.y<=y+t.d*TS)}
svg.addEventListener('pointerdown',e=>{if(e.button>0)return;const g=e.target.closest('[data-pid]');if(!g)return;const p=show.rows.find(x=>x.id===g.dataset.pid);if(!p)return;const pt=toT(e);const sp=show.spots[p.id];
 pdrag={p,sx:pt.x,sy:pt.y,sp:sp?Object.assign({},sp):null,moved:false,ghost:null};try{svg.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
svg.addEventListener('pointermove',e=>{if(!pdrag)return;const d=pdrag,pt=toT(e);if(!d.moved){if(Math.hypot(pt.x-d.sx,pt.y-d.sy)<5)return;d.moved=true}e.preventDefault();
 let gh=svg.querySelector('#ghost');if(!gh){svg.insertAdjacentHTML('beforeend','<rect id="ghost" fill="#c25b1233" stroke="var(--acc)" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/>');gh=svg.querySelector('#ghost')}
 const w=(d.sp?d.sp.w:1.25)*TS,h=(d.sp?d.sp.h:1)*TS,dx=d.sp?pt.x-d.sx:0,dy=d.sp?pt.y-d.sy:0,L=d.sp&&tablesLayout().items.find(i=>i.t.id===d.sp.t),bx=d.sp?L.x+d.sp.x*TS+dx:pt.x-w/2,by=d.sp?L.y+d.sp.y*TS+dy:pt.y-h/2;
 gh.setAttribute('x',bx);gh.setAttribute('y',by);gh.setAttribute('width',w);gh.setAttribute('height',h);d.box={x:bx,y:by,w,h}});
function pEnd(e){const d=pdrag;pdrag=null;if(!d)return;const gh=svg.querySelector('#ghost');if(gh)gh.remove();
 if(!d.moved){sel=d.p.id;pJust=true;setTimeout(()=>{pJust=false},300);drawPlot();if(tab==='tables'||tab==='list')renderTab();return}
 const c={x:d.box.x+d.box.w/2,y:d.box.y+d.box.h/2},hit=tableAt(c);
 if(!hit){if(d.sp){commit(()=>{delete show.spots[d.p.id]},true);status(lab(d.p)+' taken off the table')}else drawPlot();return}
 const q=v=>Math.round(v*4)/4,x=Math.max(0,Math.min(hit.t.w-d.box.w/TS,q((d.box.x-hit.x)/TS))),y=Math.max(0,Math.min(hit.t.d-d.box.h/TS,q((d.box.y-hit.y)/TS)));
 commit(()=>{show.spots[d.p.id]={t:hit.t.id,x,y,w:d.box.w/TS,h:d.box.h/TS};if((hit.t.side==='SL'||hit.t.side==='SR')&&d.p.pre!==hit.t.side+' table'&&(d.p.pre==='SL table'||d.p.pre==='SR table'))d.p.pre=hit.t.side+' table'},true);sel=d.p.id;if(tab==='tables'||tab==='list')renderTab();status(`${lab(d.p)} placed on the ${hit.t.name}`)}
svg.addEventListener('pointerup',pEnd);svg.addEventListener('pointercancel',pEnd);
