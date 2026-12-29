const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API=(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\.)mchstheatre\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
const APP='hub';
// ---------- the labs ----------
const ICON={light:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
 sound:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 props:'<path d="M5 8h11v5a5.5 5.5 0 0 1-11 0V8z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16M4 21h13"/>',
 sm:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
 costume:'<path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .6-2 1.6V10L3.5 16.2c-.9.7-.4 1.8.6 1.8h15.8c1 0 1.5-1.1.6-1.8L12 10"/>',
 scenic:'<path d="M3 9h18M5 9l-2 11M19 9l2 11M9 9l-1.5 11M15 9l1.5 11M6.5 15h11"/>',
 oap:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5"/>',
 fly:'<path d="M3 3h18M8 3v4M16 3v4M3.5 7h17"/><path d="M5 7v11.5c1.17 1.2 2.33 1.2 3.5 0 1.17 1.2 2.33 1.2 3.5 0 1.17 1.2 2.33 1.2 3.5 0 1.17 1.2 2.33 1.2 3.5 0V7M8.5 7v11.5M12 7v11.5M15.5 7v11.5"/>'};
const LABS=[['light','Light Lab','Lighting design','Light plots, channel hookups, cue sheets, focus charts and console export.','lightlab.mchstheatre.com',8080],
 ['sound','Sound Lab','Sound design','Sound cue sheets, speaker plots, mic plots and signal flow.','soundlab.mchstheatre.com',8081],
 ['props','Props Lab','Props design','Props lists, tracking, prop tables, shopping and the build log.','propslab.mchstheatre.com',8082],
 ['sm','SM Lab','Stage management','Rehearsal calendars, daily calls, blocking and calling scripts, reports.','smlab.mchstheatre.com',8083],
 ['costume','Costume Lab','Costume design','Looks and renderings, costume plots, measurements and quick changes.','costumelab.mchstheatre.com',8084],
 ['scenic','Scenic Lab','Scenic construction','Build platforms, flats and set pieces in 3D, then print cut lists, purchase lists and build drawings.','sceniclab.mchstheatre.com',8086],
 ['oap','OAP Lab','UIL One-Act Play','Plan the unit set in 3D, a 7-minute set up and strike, timed runs, cues, rehearsal hours and contest paperwork.','oaplab.mchstheatre.com',8087],
 ['fly','Fly Lab','Fly system','Map the line sets, balance every arbor, track weights and soft goods, write fly cues and log rigging maintenance.','flylab.mchstheatre.com',8088]];
const LAB=Object.fromEntries(LABS.map(l=>[l[0],l]));
const local=/^(127\.0\.0\.1|localhost)$/.test(location.hostname);
const appURL=a=>{const l=LAB[a]||LAB.light;return local?`http://127.0.0.1:${l[5]}/`:`https://${l[4]}/`};
const icon=(a,sz)=>`<svg class="ico" viewBox="0 0 24 24" width="${sz||28}" height="${sz||28}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[a]||''}</svg>`;
const chip=a=>`<span class="labchip l-${a}">${icon(a,15)}${esc((LAB[a]||LAB.light)[1])}</span>`;
const STARTER={light:[['Plot is complete and labeled',25],['Paperwork matches the plot',25],['No errors on the Check page',20],['The design supports the play',30]],
 sound:[['Cue sheet is complete',30],['Speaker and mic plots make sense for the space',25],['Signal flow is complete',15],['The design supports the play',30]],
 props:[['Props list covers the whole script',25],['Tracking and prop tables are complete',25],['Budget and sourcing are realistic',20],['Research and choices support the play',30]],
 sm:[['Calendar, calls and sign-in are kept up',20],['Blocking and calling script are complete',30],['Reports are clear and on time',30],['Prompt book is organized',20]],
 costume:[['Costume plot and quick changes are complete',25],['Renderings and research',30],['Piece list and budget',20],['The design supports the play',25]],
 scenic:[['The build is complete and stands up (no errors on Check)',30],['Framing is sound: toggles, legs and bracing',25],['Cut list and purchase list are accurate',25],['Build drawings are clear for the shop',20]],
 oap:[['The unit set plan follows every UIL rule (no errors on Check)',30],['Set up and strike are planned within 7 minutes each',25],['Ground plan and inventory are accurate and clear',20],['Paperwork, cues and rehearsal hours are complete',25]],
 fly:[['Line set schedule and hanging plot are complete and accurate',25],['Every arbor is balanced and within its ratings (no errors on Check)',30],['Fly cues and rail sheets are clear enough to run the show',25],['Maintenance checks are logged',20]]};
// Thespy®-style rubrics: the criteria and 4-point scale EdTA's Thespy adjudicators use for each design category.
// The criterion names and scale follow EdTA's published rubrics; the descriptions are our own words about what to
// look for in each lab's work, not EdTA's level descriptors. Teachers get a link to the official rubric too.
// Thespy® is a registered trademark of the Educational Theatre Association; the labs aren't affiliated with EdTA.
const TH_URL='https://schooltheatre.org/wp-content/uploads/2025/07/Thespy_Rubrics_';
const TH_LEVELS=[[4,'Superior',18],[3,'Excellent',13],[2,'Good',8],[1,'Fair',5]];
const thDesign=(cat,file,ex)=>({cat,url:TH_URL+file+'.pdf',rows:[
 ['Presentation','Presents the design clearly within the time limit, with an organized display, and answers questions with confidence.'],
 ['Research','Shows script analysis and research (period, place, style, visual sources) and how it shaped the design.'],
 ['Interpretation','A clear design concept that serves the play’s story, mood and themes and fits the production’s vision.'],
 ['Design Justification','Explains the reasons for major choices, tied to the script, research and concept.'],
 ['Execution',ex]]});
const THESPY={
 light:thDesign('Lighting Design','Lighting_Design','The plot, instrument schedule, channel hookup and cue sheet are complete, accurate and easy to read.'),
 sound:thDesign('Sound Design','Sound_Design','The cue sheet, speaker and mic plots, signal flow and sound files are complete, accurate and easy to follow.'),
 scenic:thDesign('Scenic Design','Scenic_Design','Drawings, cut list and build details are complete, accurate, to scale and buildable.'),
 costume:thDesign('Costume Design','Costume_Design','Renderings, the costume plot and the piece list are complete, accurate and clearly presented.'),
 props:{cat:'Props Construction',url:TH_URL+'Props_Construction.pdf',rows:[
  ['Presentation','Presents the prop and its process clearly within the time limit, and answers questions with confidence.'],
  ['Research & Analysis','Shows what the script needs from the prop and the research (period, use, materials) behind it.'],
  ['Artistic Interpretation','The prop’s look and finish fit the production’s concept and the character who uses it.'],
  ['Design Justification','Explains the reasons for choices of design, materials and methods.'],
  ['Execution','The prop is well built, safe and works on stage; the props list and build notes document it.']]},
 sm:{cat:'Stage Management',url:TH_URL+'Stage_Management.pdf',rows:[
  ['Presentation','Walks through the process and the prompt book clearly within the time limit, and answers questions with confidence.'],
  ['Promptbook','The prompt book is organized and complete: script with blocking and cues, contact sheet, calendar and reports.'],
  ['Leadership','Shows how they communicated with and led the cast, crew and production team, and solved problems.'],
  ['Paperwork','Rehearsal and performance reports, run sheet, tracking sheets and scene breakdown are complete and clear.'],
  ['Execution','The calling script is accurate, with standbys and GOs placed clearly so the show could be called from it.']]}};
const thRows=a=>(THESPY[a]||THESPY.light).rows.map(([t,d])=>({t,d,p:4}));
const isThespy=r=>!!(r&&r.length===5&&r.every(c=>+c.p===4)&&Object.values(THESPY).some(x=>x.rows.every(([t],i)=>r[i]&&r[i].t===t)));
const thNote=a=>{const x=THESPY[a]||THESPY.light;return `<p class="note">Uses the criteria and 4-point scale of EdTA’s Thespy® ${esc(x.cat)} rubric, with our own notes on what to look for. <a href="${x.url}" target="_blank" rel="noopener">Open EdTA’s official rubric</a> for its full level descriptions. The labs aren’t affiliated with EdTA.</p>`};
const thBand=(r,t)=>{if(!isThespy(r)||t==null||t==='')return '';const L=TH_LEVELS.find(([,,min])=>+t>=min);return L?`${L[0]} · ${L[1]}`:''};
// paperwork each lab can print (the same keys as PRINT_DOCS in each lab); 1 = ticked to start
const DOCS={light:[['report','Plot, magic sheet and paperwork',1],['cuesheet','Cue sheet',1],['tracksheet','Tracking sheet',0],['focus','Focus charts',1],['section','Section',0],['gel','Gel cut list and templates',0]],
 sound:[['cues','Cue sheet',1],['plot','Speaker plot',1],['mics','Mic plot',1],['io','Input and output list',1],['equip','Equipment list',1],['flow','Signal flow',1],['packet','Design packet',0]],
 props:[['list','Props list',1],['preset','Preset sheet',1],['running','Running sheet',1],['tracking','Tracking grid',1],['tablemap','Prop table maps',1],['shopping','Shopping list',1],['expenses','Expense sheet',1],['binder','Festival binder',0]],
 sm:[['binder','Whole prompt book',1],['meas','Measurements (private)',0],['runsheet','Run sheet',0],['tracks','Crew tracks',0],['calendar','Rehearsal calendar',0],['castlist','Cast list',0],['contacts','Contact sheet',0],['signin','Sign-in sheet',0],['location','Scenic/location breakdown',0],['actorscene','Actor scene breakdown',0],['blocking','Blocking script',0],['calling','Calling script',0],['reports','All reports',0],['g:propt','Prop tracking',0],['g:cost','Costume tracking',0],['g:lx','Light cue sheet',0],['g:sq','Sound cue sheet',0],['g:run','Run sheet',0]],
 costume:[['plot','Costume plot',1],['actorplot','Costume plot by actor',1],['tags','Hanger tags',0],['story','Color story',1],['pieces','Piece list',1],['pull','Pull list',0],['shopping','Shopping list',1],['meas','Measurements (private)',0],['g:fit','Fitting schedule',1],['g:alt','Alterations',0],['qc','Quick-change plot',1],['rack','Rack list',1],['g:run','Wardrobe run sheet',1],['expenses','Expense sheet',1],['renderings','Renderings',1],['packet','Thespy packet',0]],
 scenic:[['cut','Cut list',1],['buy','Purchase list',1],['cutsheets','Cut sheets (optimized)',0],['drawings','Build drawings',0]],
 oap:[['plan','Ground plan',1],['shift','Set and strike plan',1],['tech','Cue sheets',0],['paper','Contest checklist',0],['hours','Rehearsal log',0]],
 fly:[['locklabels','Rope lock labels (Avery 5163)',0],['schedule','Line set schedule',1],['plot','Hanging plot',1],['loading','Loading sheet',1],['cuesheet','Fly cue sheet',1],['rail','Rail sheets',0],['tracking','Fly tracking',0],['calls','Work calls',0],['goods','Soft goods inventory',0],['checklist','Maintenance checklist',0],['mlog','Maintenance log',0]]};
let fm=null,pOpen=false,pBusy='',pSel=new Set(),pDocs=Object.fromEntries(Object.entries(DOCS).map(([k,v])=>[k,new Set(v.filter(d=>d[2]).map(d=>d[0]))]));
// ---------- state ----------
let prod={list:null,det:{},cur:null,arm:null},lti={dest:null,cls:{},admin:null,busy:'',admOpen:false,arm:null},acct={},cfg=null,recent=null,cls=null,detail={},tCur=null,aCur=null,gOpen=null,form=null,recF='all',showAll=false,teachOpen=false;
try{acct=JSON.parse(localStorage.getItem('lpw.acct')||'{}')||{}}catch(e){acct={}}
const ago=t=>{if(!t)return '';const s=(Date.now()-t)/1000;if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' hr ago';const d=Math.floor(s/86400);return d<7?d+' day'+(d>1?'s':'')+' ago':new Date(t).toLocaleDateString([],{month:'short',day:'numeric'})};
const fmtDue=d=>{if(!d)return '';const x=new Date(d+'T12:00');return isNaN(x)?d:x.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'})};
const todayS=()=>{const x=new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function status(t){$('#status').textContent=t}
// Date fields. Browsers fire a change for every part of a date typed in (month, day, each digit of the year), and the
// labs save and redraw on change, which threw the cursor back to the month. So a date is saved once, when you leave the
// field or press Enter. Years need 4 digits, dates can't run more than 10 years ahead (a typo), and SM Lab keeps them
// within the last year.
function dateBounds(){const d=new Date(),iso=x=>new Date(x.getTime()-x.getTimezoneOffset()*6e4).toISOString().slice(0,10),lo=new Date(d),hi=new Date(d);lo.setFullYear(d.getFullYear()-1);hi.setFullYear(d.getFullYear()+10);return {min:typeof APP!=='undefined'&&APP==='sm'?iso(lo):'',max:iso(hi)}}
const isDateIn=t=>t&&t.tagName==='INPUT'&&t.type==='date';
function dateCommit(t){delete t.dataset.pend;const v=t.value,o=t.dataset.orig??t.defaultValue,b=dateBounds();if(v===o)return;
 const bad=!v?'':+v.slice(0,4)<1000?'Type all 4 digits of the year.':b.min&&v<b.min?'Dates can’t be more than a year in the past.':v>b.max?'That date is more than 10 years ahead. Check the year.':'';
 if(bad){t.value=o;status(bad);return}t.dataset.orig=v;const ev=new Event('change',{bubbles:true});ev.dateOK=1;t.dispatchEvent(ev)}
document.addEventListener('focusin',e=>{const t=e.target;if(!isDateIn(t))return;const b=dateBounds();if(b.min)t.min=b.min;t.max=b.max;t.dataset.foc=1;if(!t.dataset.pend)t.dataset.orig=t.value},true);
document.addEventListener('input',e=>{if(isDateIn(e.target))e.stopImmediatePropagation()},true);
document.addEventListener('change',e=>{const t=e.target;if(!isDateIn(t)||e.dateOK)return;e.stopImmediatePropagation();if(t.dataset.foc)t.dataset.pend=1;else dateCommit(t)},true);
document.addEventListener('focusout',e=>{const t=e.target;if(!isDateIn(t))return;delete t.dataset.foc;if(t.dataset.pend)dateCommit(t)},true);
document.addEventListener('keydown',e=>{const t=e.target;if(isDateIn(t)&&e.key==='Enter'&&t.dataset.pend){e.preventDefault();dateCommit(t)}},true);

async function api(m,p,b){const r=await fetch(API+p,{method:m,headers:Object.assign({'Content-Type':'application/json'},acct.token?{Authorization:'Bearer '+acct.token}:{}),body:b?JSON.stringify(b):undefined});let d={};try{d=await r.json()}catch(e){}
 if(r.status===401&&acct.token&&!p.startsWith('/auth')){signedOut('Your sign-in expired. Sign in again.')}
 if(!r.ok){const e=new Error(d.error||('Server error '+r.status));e.status=r.status;e.data=d;throw e}return d}
function signedOut(m){acct={};try{localStorage.removeItem('lpw.acct')}catch(e){}recent=null;cls=null;detail={};tCur=aCur=gOpen=form=null;render();if(m)status(m)}
// ---------- sign in ----------
let gisLoaded=false;
function openSignin(){const d=$('#signin');$('#sinErr').textContent='';$('#codeRow').hidden=true;const g=cfg&&cfg.google_client_id,e=cfg&&cfg.email;$('#gwrap').hidden=!g;$('#ewrap').hidden=!e;$('#orline').hidden=!(g&&e);
 if(!cfg)$('#sinErr').textContent='Can’t reach the server right now. Try again in a minute.';
 if(g&&!gisLoaded){gisLoaded=true;const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{try{google.accounts.id.initialize({client_id:g,callback:x=>finishSignin(api('POST','/auth/google',{credential:x.credential}))});google.accounts.id.renderButton($('#gbtn'),{theme:'outline',size:'large',text:'signin_with',shape:'pill',width:280});$('#gnote').hidden=false}catch(err){$('#gnote').hidden=false}};s.onerror=()=>{$('#gnote').hidden=false;$('#gnote').textContent='Google sign-in didn’t load. Use an email code instead.'};document.head.appendChild(s)}
 try{d.showModal()}catch(err){d.setAttribute('open','')}setTimeout(()=>{if(e&&!g)$('#em').focus()},50)}
async function finishSignin(p){$('#sinErr').textContent='Signing in…';try{const d=await p;acct={token:d.token,user:d.user};try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}$('#signin').close();await loadAll()}catch(e){$('#sinErr').textContent=e.message||'Sign-in failed.'}}
// ---------- data ----------
async function pendingJoin(){let j=null;try{j=JSON.parse(sessionStorage.getItem('lpw.join')||'null')}catch(e){}if(!j)return null;if(!acct.user){status('Sign in to join your class');return null}
 try{sessionStorage.removeItem('lpw.join')}catch(e){}try{const d=await api('POST','/classes/join',{code:j.code});return {msg:'You’re in '+d.name,a:j.a}}catch(e){return {msg:e.status===409||/own class/.test(e.message)?e.message:e.message,a:j.a}}}
async function loadAll(){render();if(!acct.user)return;const pj=await pendingJoin(),pp=await pendingProd();status('Loading…');
 try{const [r,c]=await Promise.all([api('GET','/recent'),api('GET','/classes'),loadProds()]);recent=r.shows;cls=c;
  const ids=[...c.enrolled.filter(x=>!x.archived).map(x=>x.id),...c.teaching.filter(x=>!x.archived).map(x=>x.id)];
  const ds=await Promise.all(ids.map(id=>api('GET','/classes/'+id).then(d=>d.class).catch(()=>null)));ds.forEach(d=>{if(d)detail[d.id]=d});await ltiLoad(c.teaching.filter(x=>!x.archived).map(x=>x.id));
  if(!tCur||!c.teaching.some(x=>x.id===tCur)){const t=c.teaching.find(x=>!x.archived);tCur=t?t.id:null}
  status(pp||(pj?pj.msg:''))}catch(e){status(e.status===401?'':'Couldn’t load your account: '+e.message)}render();if(pj&&pj.a){const el=document.querySelector(`[data-arow="${CSS.escape(pj.a)}"]`);if(el){el.classList.add('flash');el.scrollIntoView({block:'center'})}}}
async function reloadClass(id){try{detail[id]=(await api('GET','/classes/'+id)).class;const c=await api('GET','/classes');cls=c}catch(e){status(e.message)}}
// ---------- render ----------
function render(){acctUI();if(fm){renderForm();return}$('#labsH').hidden=false;$('#labs').hidden=false;$('#codeBox').hidden=false;
 $('#labs').innerHTML=LABS.map(([k,n,d,t])=>`<article class="lab l-${k}"><div class="lh">${icon(k,30)}<div><h3>${n}</h3><p class="lsub">${d}</p></div></div><p>${t}</p><p class="lact"><a class="btn pri" href="${appURL(k)}">Open ${n}</a><a class="btn" href="${appURL(k)}?new=1">New show</a></p></article>`).join('')+`<article class="lab l-inv"><div class="lh"><svg class="ico" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9M7.5 5.2l9 4.6"/></svg><div><h3>Theatre Inventory</h3><p class="lsub">Every department</p></div></div><p>One stock list for costumes, props, furniture, scenic, lighting, sound, rigging, wigs and tools, with QR labels, checkouts, rentals with signed online agreements, borrowing and invoices.</p><p class="lact"><a class="btn pri" href="inventory.html">Open the inventory</a></p></article>`+`<article class="lab l-script"><div class="lh"><svg class="ico" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></svg><div><h3>Script Library</h3><p class="lsub">Scripts and rental books</p></div></div><p>Your program’s scripts with numbered copies, QR labels and checkouts, class sets handed out in one step, and the rental books from licensors: who has each number, erased or not, and when the box ships back.</p><p class="lact"><a class="btn pri" href="${local?'http://127.0.0.1:8089/':'https://scriptlab.mchstheatre.com/'}">Open Script Library</a></p></article>`;
 $('#main').innerHTML=acct.user?ltiTopHTML()+recentHTML()+printPanelHTML()+prodHTML()+studentHTML()+teacherHTML()+adminHTML():`<section class="panel hero"><h2 class="v">Your projects and classes</h2><p>Sign in with the same account you use in the labs to see your recent projects from every lab in one place, and open any of them with one click.</p><p>Teachers can make classes and assignments for any lab and grade everything here.</p><p><button class="btn pri" id="signinBig">Sign in</button></p><p class="note">Signing in is optional. Each lab works on its own, and saves on your device until you sign in.</p></section>`}
function acctUI(){const on=!!API;$('#signinBtn').hidden=!on||!!acct.user;$('#acctMenu').hidden=!acct.user;if(acct.user){$('#acctName').textContent=(acct.user.name||acct.user.email.split('@')[0]).split(' ')[0];$('#acctEmail').textContent=lmsOnly()?'Signed in through your school’s LMS':'Signed in as '+acct.user.email}}
function recentHTML(){if(!recent)return '<section><h2 class="v">Recent projects</h2><p class="note">Loading…</p></section>';
 const apps=[...new Set(recent.map(s=>s.app))],list=recent.filter(s=>recF==='all'||s.app===recF),show=showAll?list:list.slice(0,9);
 return `<section><div class="shead"><h2 class="v">Recent projects</h2>${apps.length>1?`<span class="filt">${[['all','All']].concat(apps.map(a=>[a,LAB[a][1]])).map(([k,l])=>`<button class="btn sm${recF===k?' pri':''}" data-rf="${k}">${l}</button>`).join('')}</span>`:''}</div>
 ${list.length?`<div class="recs">${show.map(s=>`<a class="rec l-${s.app}" href="${appURL(s.app)}?open=${encodeURIComponent(s.id)}">${icon(s.app,22)}<span><b>${esc(s.name||'Untitled show')}</b><small>${esc(LAB[s.app][1])} · edited ${esc(ago(s.updated))}${s.shared?' · '+(s.mine?'shared':'shared with you'):''}</small></span></a>`).join('')}</div>${list.length>9?`<p><button class="btn sm" id="recMore">${showAll?'Show fewer':'Show all '+list.length}</button></p>`:''}`:'<p class="empty">No projects saved to your account yet. Open a lab above and start one.</p>'}</section>`}
function myStatus(a,sub){if(!sub)return a.due&&a.due<todayS()?['late','Not turned in · past due']:['todo','Not turned in'];if(sub.returned)return ['done',sub.grade?'Graded: '+sub.grade:'Returned'];return ['in','Turned in '+ago(sub.submitted)+(sub.versions>1?' (version '+sub.versions+')':'')]}
function studentHTML(){const en=(cls&&cls.enrolled||[]).filter(c=>!c.archived);if(!en.length&&cls&&cls.teaching.length)return '';
 return `<section><div class="shead"><h2 class="v">My classes</h2><span class="joinrow"><input id="joinCode" placeholder="Class code" maxlength="8" aria-label="Class code"><button class="btn" id="joinBtn">Join a class</button></span></div>
 ${en.length?en.map(c=>{const d=detail[c.id];if(!d)return `<div class="panel"><b>${esc(c.name)}</b> <span class="note">loading…</span></div>`;const subs=d.submissions||[],as=d.assignments||[];
  return `<div class="panel"><p class="ctitle"><b>${esc(d.name)}</b> <span class="note">with ${esc(d.teacher)}</span></p>${as.length?`<table class="atable"><tbody>${as.map(a=>{const s=subs.find(x=>x.assignment_id===a.id),[k,l]=myStatus(a,s);return `<tr data-arow="${a.id}"><td>${chip(a.app)}</td><td><b>${esc(a.title)}</b>${a.due?`<small>Due ${esc(fmtDue(a.due))}</small>`:''}${a.instructions?`<details><summary>Instructions</summary><div class="txt">${esc(a.instructions)}</div></details>`:''}${s&&s.returned&&s.feedback?`<details open><summary>Feedback</summary><div class="txt">${esc(s.feedback)}</div></details>`:''}</td><td><span class="st st-${k}">${esc(l)}</span></td><td class="r"><a class="btn sm${s?'':' pri'}" href="${appURL(a.app)}?tab=class">${s?'Open in ':'Work on it in '}${esc(LAB[a.app][1])}</a></td></tr>`}).join('')}</tbody></table>`:'<p class="note">No assignments yet.</p>'}</div>`}).join(''):'<p class="note">Not in any classes. If your teacher gave you a class code, type it above.</p>'}</section>`}
function teacherHTML(){const T=(cls&&cls.teaching)||[];
 if(!T.length&&!teachOpen)return `<p class="note" style="margin-top:26px">Teaching theatre? <button class="tutlink" id="teachOpen">Make a class</button> to give assignments in any lab and grade them here.</p>`;
 if(!T.length)return `<section><h2 class="v">Teaching</h2><div class="panel"><p style="margin:0 0 8px">Make a class, give students its code, then make assignments in any lab and grade them here.</p><span class="joinrow"><input id="newCls" placeholder="Class name, e.g. Theatre 2, 3rd period" maxlength="100" aria-label="Class name"><button class="btn pri" id="newClsBtn">Make a class</button></span></div></section>`;
 const open=T.filter(c=>!c.archived),c=detail[tCur];
 return `<section id="teach"><div class="shead"><h2 class="v">Teaching</h2><span class="filt">${open.map(x=>`<button class="btn sm${x.id===tCur?' pri':''}" data-cls="${x.id}">${esc(x.name)}${x.to_review?` <span class="badge">${x.to_review}</span>`:''}</button>`).join('')}<span class="joinrow"><input id="newCls" placeholder="New class name" maxlength="100" aria-label="New class name"><button class="btn sm" id="newClsBtn">Add class</button></span></span></div>
 ${c?classHTML(c):'<p class="note">Loading…</p>'}</section>`}
const rubMax=r=>(r||[]).reduce((t,c)=>t+(+c.p||0),0);
function classHTML(c){const st=c.students||[],subs=c.submissions||[],as=c.assignments||[];
 return `<div class="panel cbar"><div><p class="ctitle"><b>${esc(c.name)}</b></p><p class="note" style="margin:0">${st.length} student${st.length===1?'':'s'} · Class code <b class="code">${esc(c.code)}</b> <button class="btn sm" data-copy="${esc(c.code)}">Copy</button></p></div><div class="tool" style="margin:0"><button class="btn sm pri" id="asgNew">New assignment</button><button class="btn sm" id="gradesCsv">Download grades (.csv)</button><a class="btn sm" href="${appURL('light')}?tab=class">Roster &amp; class settings</a></div></div>
 ${ltiBar(c)}${gcBar(c)}
 ${form?formHTML(form):''}
 ${as.length?`<table class="atable tt"><thead><tr><th>Lab</th><th>Assignment</th><th class="c">Turned in</th><th class="c">To grade</th><th class="c">Returned</th><th></th></tr></thead><tbody>${as.map(a=>{const ss=subs.filter(s=>s.assignment_id===a.id),tg=ss.filter(s=>!s.returned&&s.submitted>s.reviewed).length,rt=ss.filter(s=>s.returned).length;return `<tr class="${aCur===a.id?'sel':''}"><td>${chip(a.app)}</td><td><b>${esc(a.title)}</b>${a.due?`<small>Due ${esc(fmtDue(a.due))}</small>`:''}</td><td class="c">${ss.length} / ${st.length}</td><td class="c">${tg?`<span class="badge">${tg}</span>`:'0'}</td><td class="c">${rt}</td><td class="r"><button class="btn sm${aCur===a.id?' pri':''}" data-grade="${a.id}">Grade</button><button class="btn sm" data-aedit="${a.id}">Edit</button>${gcBtns(c,a)}${ltiBtns(c,a)}</td></tr>`}).join('')}${subs.some(s=>!s.assignment_id)?`<tr class="${aCur===''?'sel':''}"><td></td><td><b>Other turn-ins</b><small>Turned in without an assignment</small></td><td class="c">${subs.filter(s=>!s.assignment_id).length}</td><td class="c">${subs.filter(s=>!s.assignment_id&&!s.returned&&s.submitted>s.reviewed).length}</td><td class="c">${subs.filter(s=>!s.assignment_id&&s.returned).length}</td><td class="r"><button class="btn sm" data-grade="">Grade</button></td></tr>`:''}</tbody></table>`:'<p class="empty">No assignments yet. Make one, and students see it in the lab it’s for.</p>'}
 ${aCur!=null?gradeHTML(c):''}`}
function formHTML(f){return `<div class="panel aform"><h3 style="margin:0 0 8px">${f.id?'Edit assignment':'New assignment'}</h3><div class="fgrid">
 <label>Lab<select id="afApp"${f.id?' disabled':''}>${LABS.map(l=>`<option value="${l[0]}"${f.app===l[0]?' selected':''}>${l[1]}</option>`).join('')}</select></label>
 <label>Title<input id="afTitle" value="${esc(f.title)}" maxlength="120" placeholder="e.g. Light plot for our spring show"></label>
 <label>Due<input id="afDue" type="date" value="${esc(f.due)}"></label></div>
 <label style="margin-top:8px">Instructions<textarea id="afInst" rows="3" style="width:100%;padding:8px" maxlength="4000">${esc(f.instructions)}</textarea></label>
 <h3>Rubric <span class="note">${rubMax(f.rubric)} points</span></h3>${f.rubric.length?`<table class="atable rub"><thead><tr><th>Criterion</th><th style="width:7em">Points</th><th style="width:3em"></th></tr></thead><tbody>${f.rubric.map((r,i)=>`<tr><td><input data-rt="${i}" value="${esc(r.t)}" maxlength="120" aria-label="Criterion"></td><td><input data-rp="${i}" value="${esc(r.p)}" inputmode="decimal" aria-label="Points"></td><td><button class="btn sm" data-rdel="${i}" aria-label="Remove">×</button></td></tr>`).join('')}</tbody></table>`:''}
 <p class="tool"><button class="btn sm" id="rubAdd">Add a criterion</button><button class="btn sm" id="rubStart">Use a starter rubric for ${esc(LAB[f.app][1])}</button>${THESPY[f.app]?`<button class="btn sm" id="rubTh">Use the Thespy® ${esc(THESPY[f.app].cat)} criteria</button>`:''}</p>${isThespy(f.rubric.map(r=>({t:r.t,p:+r.p})))?thNote(f.app):''}
 <p class="tool" style="margin-bottom:0"><button class="btn pri" id="afSave">${f.id?'Save changes':'Make assignment'}</button><button class="btn" id="afCancel">Cancel</button>${f.id?`<button class="btn dng" id="afDel">${f.arm?'Click again: deletes its turn-ins too':'Delete assignment'}</button>`:''}</p></div>`}
function subStatus(s){if(!s)return ['todo','Not turned in'];if(s.returned)return ['done','Returned'+(s.grade?' · '+s.grade:'')];if(s.submitted>s.reviewed)return ['in','To grade'];return ['done','Graded, not returned'+(s.grade?' · '+s.grade:'')]}
function gradeHTML(c){const a=aCur?c.assignments.find(x=>x.id===aCur):null;if(aCur&&!a)return '';const subs=c.submissions.filter(s=>s.assignment_id===(aCur||'')),st=c.students||[];
 const rows=aCur?st.map(u=>({u,s:subs.find(s=>s.user_id===u.id)})):subs.map(s=>({u:st.find(u=>u.id===s.user_id)||{name:'(left the class)',email:''},s}));
 const tg=subs.filter(s=>!s.returned&&s.grade).length;
 return `<div class="panel" id="gradeBox"><div class="shead" style="margin:0"><h3 style="margin:0">${a?chip(a.app)+' '+esc(a.title):'Other turn-ins'}</h3><span class="tool" style="margin:0">${tg?`<button class="btn sm pri" id="retAll">Return ${tg} graded</button>`:''}<button class="btn sm" id="gClose">Close</button></span></div>${a&&a.instructions?`<details><summary>Instructions</summary><div class="txt">${esc(a.instructions)}</div></details>`:''}
 <table class="atable gt2"><thead><tr><th>Student</th><th>Status</th><th>Check page</th><th>Grade</th><th></th></tr></thead><tbody>${rows.map(({u,s})=>{const [k,l]=subStatus(s),m=s&&s.meta||{};return `<tr class="${s&&gOpen===s.id?'sel':''}"><td><b>${esc(u.name||u.email)}</b>${u.name?`<small>${esc(u.email)}</small>`:''}${s&&s.group&&m.group?`<small>Group: ${esc(m.group.join(', '))}</small>`:''}</td><td><span class="st st-${k}">${esc(l)}</span>${s?`<small>${esc(ago(s.submitted))}${s.versions>1?' · version '+s.versions:''}</small>`:''}</td><td>${s?`${m.errors?`<span class="err">${m.errors} error${m.errors>1?'s':''}</span>`:'0 errors'}, ${m.warnings||0} warning${m.warnings===1?'':'s'}`:''}</td><td>${s?esc(s.grade||''):''}</td><td class="r">${s?`<button class="btn sm${gOpen===s.id?' pri':''}" data-gopen="${s.id}">${gOpen===s.id?'Close':'Grade'}</button><a class="btn sm" href="${appURL(a?a.app:'light')}?review=${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Open design</a>`:''}</td></tr>${s&&gOpen===s.id?`<tr class="gpanel"><td colspan="5">${gradePanel(s,a)}</td></tr>`:''}`}).join('')||'<tr><td colspan="5" class="note">No students yet. Share the class code.</td></tr>'}</tbody></table></div>`}
function gradePanel(s,a){const R=(a&&a.rubric)||[],sc=s.scores||[],th=isThespy(R),tot=sc.some(x=>x&&x.pts!=null)?Math.round(sc.reduce((t,x)=>t+(+(x&&x.pts)||0),0)*10)/10:'';
 return `<div class="gp">${th?`<p class="note" style="margin:0 0 6px">Score each criterion 4 Superior, 3 Excellent, 2 Good or 1 Fair. Totals: 18–20 Superior, 13–17 Excellent, 8–12 Good, 5–7 Fair. <b id="gBand">${esc(thBand(R,tot))}</b></p>`:''}${R.length?`<table class="atable rub"><thead><tr><th>Criterion</th><th style="width:8em">Points</th><th>Comment</th></tr></thead><tbody>${R.map((c,i)=>`<tr><td><b>${esc(c.t)}</b>${c.d?`<small>${esc(c.d)}</small>`:''}</td><td><span class="pts"><input data-sc="${i}" value="${esc((sc[i]||{}).pts??'')}" inputmode="decimal" aria-label="Points for ${esc(c.t)}"> / ${c.p}</span></td><td><input data-scc="${i}" value="${esc((sc[i]||{}).comment||'')}" aria-label="Comment"></td></tr>`).join('')}</tbody></table>`:''}
 <div class="fgrid" style="margin-top:8px"><label>Grade${R.length?' <span class="note">(fills in from the rubric)</span>':''}<input id="gGrade" value="${esc(s.grade||'')}" maxlength="40" placeholder="e.g. A-, 92/100, Complete"></label></div>
 <label style="margin-top:8px">Feedback for the student<textarea id="gFb" rows="3" style="width:100%;padding:8px">${esc(s.feedback||'')}</textarea></label>
 ${(s.notes||[]).length?`<p class="note">${s.notes.length} note${s.notes.length>1?'s':''} left on the design itself stay with this turn-in.</p>`:''}
 <p class="tool" style="margin-bottom:0"><button class="btn" data-gsave="0">Save</button><button class="btn pri" data-gsave="1">${s.returned?'Save (already returned)':'Save and return to student'}</button>${s.returned?'<button class="btn" data-gsave="unret">Take back</button>':''}<button class="btn" data-gnext="1">Next student →</button></p></div>`}
// ---------- actions ----------
function curClass(){return detail[tCur]}
function rubTotal(a){const R=(a&&a.rubric)||[];let any=false,t=0;R.forEach((c,i)=>{const v=$(`[data-sc="${i}"]`);if(v&&v.value.trim()!==''){any=true;t+=+v.value||0}});return any?`${Math.round(t*10)/10}/${rubMax(R)}`:null}
async function saveGrade(s,ret){const c=curClass(),a=c.assignments.find(x=>x.id===s.assignment_id),R=(a&&a.rubric)||[];
 const scores=R.map((x,i)=>{const v=$(`[data-sc="${i}"]`).value.trim();return {c:x.t,pts:v===''?null:+v,comment:$(`[data-scc="${i}"]`).value.trim()}});
 const body={grade:$('#gGrade').value.trim(),feedback:$('#gFb').value,scores:R.length?scores:undefined};if(ret==='1')body.returned=1;if(ret==='unret')body.returned=0;
 try{await api('PUT','/submissions/'+encodeURIComponent(s.id)+'/review',body);Object.assign(s,{grade:body.grade,feedback:body.feedback,reviewed:Date.now()},R.length?{scores}:{},ret==='1'?{returned:true}:ret==='unret'?{returned:false}:{});status(ret==='1'?'Returned to the student':ret==='unret'?'Taken back. The student can’t see it now.':'Saved');return true}catch(e){status(e.message);return false}}
function gradesCSV(c){const q=v=>/[",\n]/.test(v=String(v??''))?'"'+v.replace(/"/g,'""')+'"':v,as=c.assignments;
 const rows=[['Student','Email'].concat(as.map(a=>a.title))].concat((c.students||[]).map(u=>[u.name||'',u.email].concat(as.map(a=>{const s=c.submissions.find(x=>x.assignment_id===a.id&&x.user_id===u.id);return s?(s.grade||'turned in'):''}))));
 const u=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'})),l=document.createElement('a');l.href=u;l.download=(c.name.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'class')+' grades.csv';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function readForm(){if(!form)return;const g=id=>$(id);if(!g('#afTitle'))return;form.app=g('#afApp').value;form.title=g('#afTitle').value;form.due=g('#afDue').value;form.instructions=g('#afInst').value;form.rubric=form.rubric.map((r,i)=>({t:$(`[data-rt="${i}"]`).value,p:$(`[data-rp="${i}"]`).value,d:r.d||''}))}
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='signinBtn'||t.id==='signinBig'){openSignin();return}
 if(t.id==='fcodeGo'){openForm($('#fcode').value);return}
 if(t.id==='fSend'){sendForm(t);return}
 if(t.id==='fAgain'){fm.sent=false;render();return}
 if(t.id==='fHome'){closeForm();return}
 if(t.id==='sinClose'){$('#signin').close();return}
 if(t.id==='emSend'){const em=$('#em').value.trim();$('#sinErr').textContent='Sending…';t.disabled=true;try{const d=await api('POST','/auth/email/start',{email:em,app:APP});$('#codeRow').hidden=false;$('#sinErr').textContent=d.dev_code?'Test mode code: '+d.dev_code:'Check your email for a 6-digit code (look in spam too).';$('#emCode').focus()}catch(err){$('#sinErr').textContent=err.message}setTimeout(()=>{t.disabled=false},2000);return}
 if(t.id==='emVerify'){finishSignin(api('POST','/auth/email/verify',{email:$('#em').value.trim(),code:$('#emCode').value.trim()}));return}
 if(t.id==='signoutBtn'||t.id==='signoutAll'){$('#acctMenu').open=false;try{await api('POST',t.id==='signoutAll'?'/auth/logout-all':'/auth/logout')}catch(x){}signedOut(t.id==='signoutAll'?'Signed out on every device':'Signed out');return}
 if(await gcAct(t))return;
 if(await ltiAct(t))return;
 if(await prodAct(t))return;
 if(t.id==='teachOpen'){teachOpen=true;render();const i=$('#newCls');if(i)i.focus();return}
 if(t.id==='pOpen'){pOpen=true;render();$('#pPanel').scrollIntoView({block:'start',behavior:'smooth'});return}
 if(t.id==='pClose'){pOpen=false;render();return}
 if(t.dataset.pall){const a=t.dataset.pall,ids=recent.filter(s=>s.app===a).map(s=>s.id),all=ids.every(i=>pSel.has(i));ids.forEach(i=>all?pSel.delete(i):pSel.add(i));render();return}
 if(t.id==='pGo'){pBusy='Starting…';render();buildPrintout();return}
 if(t.id==='pvPrint'){window.print();return}
 if(t.id==='pvClose'){$('#printArea').hidden=true;$('#printArea').innerHTML='';document.body.classList.remove('pv');return}
 if(t.id==='recMore'){showAll=!showAll;render();return}
 if(t.dataset.rf){recF=t.dataset.rf;render();return}
 if(t.id==='joinBtn'){const code=$('#joinCode').value.trim();if(!code){$('#joinCode').focus();return}try{const d=await api('POST','/classes/join',{code});await loadAll();status('Joined '+d.name)}catch(err){status(err.message)}return}
 if(t.id==='newClsBtn'){const name=$('#newCls').value.trim();if(!name){$('#newCls').focus();status('Type a name for the class');return}try{const d=await api('POST','/classes',{name});tCur=d.id;aCur=null;form=null;await loadAll();status('Class made. Its code is '+d.code)}catch(err){status(err.message)}return}
 if(t.dataset.cls){tCur=t.dataset.cls;aCur=null;gOpen=null;form=null;render();return}
 if(t.dataset.copy){try{await navigator.clipboard.writeText(t.dataset.copy);status('Copied')}catch(x){status(t.dataset.copy)}return}
 if(t.id==='asgNew'){form={app:'light',title:'',due:'',instructions:'',rubric:[]};render();$('#afTitle').focus();return}
 if(t.dataset.aedit){const a=curClass().assignments.find(x=>x.id===t.dataset.aedit);form={id:a.id,app:a.app,title:a.title,due:a.due||'',instructions:a.instructions||'',rubric:(a.rubric||[]).map(r=>({t:r.t,p:r.p,d:r.d||''}))};render();$('#afTitle').focus();return}
 if(t.id==='afCancel'){form=null;render();return}
 if(t.id==='rubAdd'){readForm();form.rubric.push({t:'',p:'10',d:''});render();const i=$(`[data-rt="${form.rubric.length-1}"]`);if(i)i.focus();return}
 if(t.dataset.rdel){readForm();form.rubric.splice(+t.dataset.rdel,1);render();return}
 if(t.id==='rubTh'){readForm();form.rubric=thRows(form.app).map(r=>({t:r.t,p:String(r.p),d:r.d}));render();return}
 if(t.id==='rubStart'){readForm();form.rubric=(STARTER[form.app]||[]).map(([x,p])=>({t:x,p:String(p),d:''}));render();return}
 if(t.id==='afSave'){readForm();const f=form,c=curClass(),body={title:f.title.trim(),due:f.due,instructions:f.instructions,rubric:f.rubric.filter(r=>r.t.trim()).map(r=>({t:r.t.trim(),p:+r.p||0,d:r.d}))};if(!body.title){status('Give the assignment a title');$('#afTitle').focus();return}t.disabled=true;
  try{if(f.id)await api('PUT',`/classes/${c.id}/assignments/${f.id}`,body);else await api('POST',`/classes/${c.id}/assignments`,Object.assign(body,{app:f.app}));form=null;await reloadClass(c.id);render();status(f.id?'Assignment saved':`Assignment made. Students see it in ${LAB[f.app][1]}.`)}catch(err){status(err.message);t.disabled=false}return}
 if(t.id==='afDel'){if(!form.arm){readForm();form.arm=1;render();return}const c=curClass();try{await api('DELETE',`/classes/${c.id}/assignments/${form.id}`);if(aCur===form.id)aCur=null;form=null;await reloadClass(c.id);render();status('Assignment deleted')}catch(err){status(err.message)}return}
 if(t.dataset.grade!==undefined){aCur=aCur===t.dataset.grade?null:t.dataset.grade;gOpen=null;render();const g=$('#gradeBox');if(g)g.scrollIntoView({block:'start',behavior:'smooth'});return}
 if(t.id==='gClose'){aCur=null;gOpen=null;render();return}
 if(t.dataset.gopen){gOpen=gOpen===t.dataset.gopen?null:t.dataset.gopen;render();return}
 if(t.dataset.gsave||t.dataset.gnext){const c=curClass(),s=c.submissions.find(x=>x.id===gOpen);if(!s)return;if(t.dataset.gsave&&!(await saveGrade(s,t.dataset.gsave)))return;
  if(t.dataset.gnext||t.dataset.gsave==='1'){const list=c.submissions.filter(x=>x.assignment_id===(aCur||'')),order=(c.students||[]).map(u=>list.find(x=>x.user_id===u.id)).filter(Boolean).concat(list.filter(x=>!(c.students||[]).some(u=>u.id===x.user_id))),i=order.findIndex(x=>x.id===s.id),nx=order.slice(i+1).find(x=>!x.returned)||order[i+1];gOpen=nx?nx.id:null}
  render();reloadClass(c.id).then(()=>{if(!$('#gGrade')||document.activeElement===document.body)render()});return}
 if(t.id==='retAll'){const c=curClass(),list=c.submissions.filter(x=>x.assignment_id===(aCur||'')&&!x.returned&&x.grade);t.disabled=true;let n=0;for(const s of list){try{await api('PUT','/submissions/'+encodeURIComponent(s.id)+'/review',{returned:1});s.returned=true;n++}catch(err){status(err.message)}}await reloadClass(c.id);render();status(`Returned ${n} to students`);return}
 if(t.id==='gradesCsv'){gradesCSV(curClass());return}
});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.sc!==undefined){const c=curClass(),s=c&&c.submissions.find(x=>x.id===gOpen),a=s&&c.assignments.find(x=>x.id===s.assignment_id),v=rubTotal(a),g=$('#gGrade');if(v&&g&&(!g.value||/^[\d.]+\/[\d.]+$/.test(g.value)))g.value=v;const bd=$('#gBand');if(bd)bd.textContent=v?thBand(a.rubric,v.split('/')[0]):''}
 if(t.id==='afApp'&&form){readForm();render()}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.psel){t.checked?pSel.add(t.dataset.psel):pSel.delete(t.dataset.psel);render();return}if(t.dataset.pdoc){const [a,k]=t.dataset.pdoc.split('|');t.checked?pDocs[a].add(k):pDocs[a].delete(k);const o=t.closest('details');render();const d=document.querySelector(`[data-pdoc="${a}|${k}"]`);if(d){d.closest('details').open=true;d.focus()}return}if(e.target.id==='afApp'&&form){readForm();render()}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter')return;if(t.id==='em')$('#emSend').click();if(t.id==='emCode')$('#emVerify').click();if(t.id==='joinCode')$('#joinBtn').click();if(t.id==='newCls')$('#newClsBtn').click();if(t.id==='fcode')$('#fcodeGo').click()});
// ---------- boot ----------
render();
(async()=>{if(!API){status('');return}const sp=new URLSearchParams(location.search),pe=sp.get('email'),pc=sp.get('code'),pt=sp.get('t'),fk=sp.get('f');if(pe||pc||pt)history.replaceState(null,'',location.pathname);if(fk)openForm(fk);
 const pc0=sp.get('prod');if(pc0){try{sessionStorage.setItem('lpw.prod',pc0)}catch(e){}history.replaceState(null,'',location.pathname)}
 const jc=sp.get('join'),ja=sp.get('a');if(jc){try{sessionStorage.setItem('lpw.join',JSON.stringify({code:jc,a:ja||''}))}catch(e){}history.replaceState(null,'',location.pathname)}
 try{cfg=await (await fetch(API+'/config')).json()}catch(e){cfg=null}
 if(!acct.token&&!sp.get('sso')&&(()=>{try{return sessionStorage.getItem('lpw.prod')}catch(e){return null}})()){status('Sign in to join the production team');setTimeout(openSignin,300)}
 if(!acct.token&&!sp.get('sso')&&(()=>{try{return sessionStorage.getItem('lpw.join')}catch(e){return null}})()){status('Sign in to join your class');setTimeout(openSignin,300)}
 const so=sp.get('sso');if(so){history.replaceState(null,'',location.pathname);await ltiSso(so)}
 if(acct.token){try{const d=await api('GET','/me');acct.user=d.user;try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}await loadAll();await ltiGo()}catch(e){if(e.status!==401)status('Couldn’t reach your account right now')}}
 if(pe&&(pc||pt)&&!acct.user){openSignin();$('#em').value=pe;$('#codeRow').hidden=false;if(pc)$('#emCode').value=pc;finishSignin(api('POST','/auth/email/verify',pt?{email:pe,token:pt}:{email:pe,code:pc}))}})();

// ---------- print paperwork from many shows at once ----------
function printPanelHTML(){if(!recent||!recent.length)return '';
 if(!pOpen)return `<p class="tool" style="margin-top:10px"><button class="btn" id="pOpen">Print paperwork from several shows…</button></p>`;
 const by={};recent.forEach(s=>{(by[s.app]=by[s.app]||[]).push(s)});const apps=LABS.map(l=>l[0]).filter(a=>by[a]),n=pSel.size;
 return `<section class="panel" id="pPanel"><div class="shead" style="margin:0 0 6px"><h3 style="margin:0">Print paperwork</h3><button class="btn sm" id="pClose">Close</button></div><p class="note" style="margin:0 0 10px">Tick the shows to print, and choose the paperwork for each lab. Everything goes into one printout, and each page keeps its own size and direction.</p>
 <div class="pgrid">${apps.map(a=>{const all=by[a].every(s=>pSel.has(s.id));return `<div class="pcol l-${a}"><p class="pch">${chip(a)}<button class="tutlink" data-pall="${a}">${all?'Clear':'Select all'}</button></p>${by[a].map(s=>`<label class="pck2"><input type="checkbox" data-psel="${esc(s.id)}"${pSel.has(s.id)?' checked':''}> <span>${esc(s.name||'Untitled show')}<small>${esc(ago(s.updated))}</small></span></label>`).join('')}
  ${by[a].some(s=>pSel.has(s.id))?`<details class="pdocs"><summary>Paperwork: ${pDocs[a].size} of ${DOCS[a].length}</summary>${DOCS[a].map(([k,l])=>`<label class="pck2"><input type="checkbox" data-pdoc="${a}|${k}"${pDocs[a].has(k)?' checked':''}> <span>${esc(l)}</span></label>`).join('')}</details>`:''}</div>`}).join('')}</div>
 <p class="tool" style="margin:10px 0 0;align-items:center"><button class="btn pri" id="pGo"${n&&!pBusy?'':' disabled'}>${pBusy?'Building…':`Build the printout (${n} show${n===1?'':'s'})`}</button><span class="note" id="pMsg">${esc(pBusy)}</span></p></section>`}
const frames={};
function labFrame(app){if(frames[app])return frames[app];const origin=new URL(appURL(app)).origin,f=document.createElement('iframe');f.className='pframe';f.title='';f.setAttribute('aria-hidden','true');f.tabIndex=-1;
 frames[app]=new Promise((ok,no)=>{const to=setTimeout(()=>{removeEventListener('message',h);delete frames[app];no(new Error(LAB[app][1]+' didn’t load. Check your connection and try again.'))},30000);function h(e){if(e.origin===origin&&e.data&&e.data.type==='lpw-ready'){clearTimeout(to);removeEventListener('message',h);ok({f,origin})}}addEventListener('message',h)});
 f.src=appURL(app)+'?printer=1';document.body.appendChild(f);return frames[app]}
async function renderIn(app,show,docs){const {f,origin}=await labFrame(app);return new Promise((ok,no)=>{const id=Math.random().toString(36).slice(2),to=setTimeout(()=>{removeEventListener('message',h);no(new Error(LAB[app][1]+' took too long'))},60000);function h(e){if(e.origin===origin&&e.data&&e.data.type==='lpw-printed'&&e.data.id===id){clearTimeout(to);removeEventListener('message',h);ok(e.data)}}addEventListener('message',h);f.contentWindow.postMessage({type:'lpw-print',id,show,docs},origin)})}
function pMsg(t){pBusy=t;const m=$('#pMsg');if(m)m.textContent=t}
async function buildPrintout(){const list=recent.filter(s=>pSel.has(s.id)),got=[],fails=[];let i=0;
 for(const s of list){i++;pMsg(`Getting ${s.name||'a show'} (${i} of ${list.length})…`);
  try{const d=await api('GET','/shows/'+encodeURIComponent(s.id)),r=await renderIn(s.app,d.show,[...pDocs[s.app]]);if(r.err)fails.push(`${s.name}: ${r.err}`);if(r.docs.length)got.push({s,docs:r.docs});else if(!r.err)fails.push(`${s.name}: nothing to print yet`)}catch(e){fails.push(`${s.name||'A show'}: ${e.message}`)}}
 pBusy='';render();if(!got.length){status(fails[0]||'Nothing to print');return}showPrintout(got,fails)}
function scopeCSS(css){return css.replace(/(^|[{},;\s>])html(?=[\s,{.:\[#>]|$)/g,'$1.dochtml').replace(/(^|[{},;\s>])body(?=[\s,{.:\[#>]|$)/g,'$1.docbody')}
function showPrintout(got,fails){const area=$('#printArea'),pages=['@page{margin:.4in}'],named=new Set();let n=0;
 area.innerHTML=`<div class="ptool"><b>${got.reduce((t,g)=>t+g.docs.length,0)} documents from ${got.length} show${got.length===1?'':'s'}</b><span class="note">Each document starts on a new page and keeps its own page direction.${fails.length?' Left out: '+esc(fails.join('; ')):''}</span><span class="tool" style="margin:0"><button class="btn pri" id="pvPrint">Print</button><button class="btn" id="pvClose">Close</button></span></div><div class="pdoc toc"><h1>Paperwork</h1><p>Printed ${esc(new Date().toLocaleDateString())}</p><ol>${got.map(g=>`<li><b>${esc(g.s.name||'Untitled show')}</b> · ${esc(LAB[g.s.app][1])}<br><small>${g.docs.map(d=>esc(d.label)).join(' · ')}</small></li>`).join('')}</ol></div>`;
 got.forEach(g=>g.docs.forEach(doc=>{const d=new DOMParser().parseFromString(doc.html,'text/html');
  d.querySelectorAll('link[rel=stylesheet]').forEach(l=>{const href=l.getAttribute('href');if(href&&!document.head.querySelector(`link[data-pv="${CSS.escape(href)}"]`)){const x=document.createElement('link');x.rel='stylesheet';x.href=href;x.dataset.pv=href;document.head.appendChild(x)}});
  let size='';const css=[...d.querySelectorAll('style')].map(x=>x.textContent).join('\n').replace(/@page\s*([A-Za-z][\w-]*)?\s*\{([^}]*)\}/g,(m,name,body)=>{if(name)named.add(`@page ${name}{${body}}`);else size=body;return ''});
  const pn='pv'+(n++);pages.push(`@page ${pn}{${size||'size:letter;margin:.4in'}}`);
  const host=document.createElement('div');host.className='pdoc';host.style.page=pn;if(/landscape/.test(size))host.classList.add('land');
  const root=host.attachShadow({mode:'open'});root.innerHTML=`<style>${scopeCSS(css)}</style><div class="dochtml"><div class="docbody">${d.body.innerHTML}</div></div>`;area.appendChild(host)}));
 $('#pvPages').textContent=pages.concat([...named]).join('\n');area.hidden=false;document.body.classList.add('pv');area.scrollTop=0;$('#pvPrint').focus()}

// ---------- forms the cast fill in, without an account ----------
const MEAS=[['height','Height'],['chest','Chest / bust'],['under','Under bust'],['waist','Waist'],['hips','Hips'],['neck','Neck'],['shoulder','Shoulder width'],['sleeve','Sleeve (center back to wrist)'],['nape','Nape to waist'],['inseam','Inseam'],['outseam','Outseam'],['girth','Girth'],['head','Head'],['shoe','Shoe size'],['shirt','Shirt size'],['pants','Pants size'],['dress','Dress / suit size'],['notes','Allergies, needs, notes']];
const fmtT=t=>{if(!t)return '';const [h,m]=t.split(':').map(Number);return ((h%12)||12)+':'+String(m||0).padStart(2,'0')+(h<12?' am':' pm')};
async function openForm(key){key=String(key||'').trim();if(!key)return;fm={key,loading:true};render();
 try{const r=await fetch(API+'/f/'+encodeURIComponent(key)),d=await r.json();if(!r.ok)throw new Error(d.error||'That code didn’t work.');fm={key,form:d.form};try{const u=new URL(location.href);u.searchParams.set('f',key);history.replaceState(null,'',u.pathname+u.search)}catch(e){}}
 catch(e){fm=null;render();status(e.message);const i=$('#fcode');if(i){i.value=key;i.focus()}return}render();window.scrollTo(0,0)}
function closeForm(){fm=null;try{history.replaceState(null,'',location.pathname)}catch(e){}render()}
function renderForm(){$('#labsH').hidden=true;$('#labs').hidden=true;$('#codeBox').hidden=true;const M=$('#main');
 if(fm.loading){M.innerHTML='<p class="note" style="margin-top:24px">Opening the form…</p>';return}
 const f=fm.form,who=n=>`${esc(f.show)} · ${esc(LAB[f.app]?LAB[f.app][1]:'')}`;
 if(fm.sent){M.innerHTML=`<section class="panel fform"><p class="note">${who()}</p><h2 class="v">Thank you${fm.sentName?', '+esc(fm.sentName.split(' ')[0]):''}!</h2><p>Your answers were sent. ${f.app==='costume'?'The costume designer':'The stage manager'} will add them to the show.</p><p>Need to change something? Send the form again: your newest answers replace the old ones.</p><p class="tool"><button class="btn pri" id="fAgain">Fill it in again</button><button class="btn" id="fHome">Done</button></p></section>`;return}
 const intro={conflicts:'Tell your stage manager which rehearsals you can’t make, or will be late to or leave early from, and why.',contacts:'Your stage manager uses this to reach you and, in an emergency, someone who can help you.',meas:'Have someone help you measure, in inches, with a soft tape measure. Leave anything you don’t know blank: it can be measured at your fitting.',custom:esc(f.extra.intro||'Answer the questions below. Questions marked * need an answer.')}[f.kind];
 const priv=f.kind==='meas'?'Only the costume designer for this show sees your answers. Nobody else with this link can see them.':f.extra&&(f.extra.meas&&f.kind!=='custom'||f.kind==='custom'&&f.extra.inc&&f.extra.inc.meas)?'Only the stage manager for this show sees your answers, and they share your measurements with the costume team. Nobody else with this link can see them.':'Only the stage manager for this show sees your answers. Nobody else with this link can see them.';
 let fields='';
 const confBox=R=>(R.length?`<h3>Rehearsals</h3><div class="fconf">${R.map(r=>`<div class="fc" data-reh="${esc(r.id)}" data-date="${esc(r.date)}"><div><b>${esc(fmtDue(r.date))}</b><small>${esc(fmtT(r.start))}${r.end?' – '+esc(fmtT(r.end)):''} · ${esc(r.kind)}</small></div><select class="fcm" aria-label="Can you come on ${esc(fmtDue(r.date))}?"><option value="ok">I can come</option><option value="no">I can’t come</option><option value="part">I can come for part of it</option></select><div class="fcx" hidden><label>Can’t be there from<input type="time" class="fcs" value="${esc(r.start)}"></label><label>to<input type="time" class="fce" value="${esc(r.end)}"></label></div><input class="fcn" placeholder="Reason (doctor, work, game…)" maxlength="200" aria-label="Reason" hidden></div>`).join('')}</div>`:'<p class="note">No rehearsals are on the calendar yet.</p>')+`<label style="margin-top:12px">Anything else? Dates not on the calendar, or regular conflicts like work every Tuesday<textarea id="fOther" rows="3" maxlength="1500" style="width:100%;padding:8px"></textarea></label>`;
 if(f.kind==='conflicts')fields=confBox(f.extra.reh||[]);
 const contBox=`<div class="fgrid"><label>Email<input id="fEmail" type="email" autocomplete="email" maxlength="254"></label><label>Phone number<input id="fPhone" type="tel" autocomplete="tel" maxlength="40"></label><label>Emergency contact (name and relationship)<input id="fEc" maxlength="80" placeholder="e.g. Jordan Lee, mom"></label><label>Emergency contact’s phone<input id="fEcp" type="tel" maxlength="40"></label></div>`;
 if(f.kind==='contacts')fields=contBox;
 const measBox=(note)=>`${note||''}<p class="note">All measurements in inches. Sizes can be letters or numbers, like M, 10 W or 32×30. Leave anything you don’t know blank: it can be measured at your fitting.</p><div class="fgrid fmeas">${MEAS.filter(([k])=>k!=='notes').map(([k,l])=>`<label>${esc(l)}<input data-m="${k}" maxlength="20" inputmode="${['shoe','shirt','pants','dress'].includes(k)?'text':'decimal'}"></label>`).join('')}</div><label style="margin-top:10px">Allergies (like latex or wool), needs, or notes<textarea data-m="notes" rows="2" maxlength="400" style="width:100%;padding:8px"></textarea></label>`;
 if(f.kind==='meas')fields=`<p class="note">All measurements in inches. Sizes can be letters or numbers, like M, 10 W or 32×30.</p><div class="fgrid fmeas">${MEAS.filter(([k])=>k!=='notes').map(([k,l])=>`<label>${esc(l)}<input data-m="${k}" maxlength="20" inputmode="${['shoe','shirt','pants','dress'].includes(k)?'text':'decimal'}"></label>`).join('')}</div><label style="margin-top:10px">Allergies (like latex or wool), needs, or notes<textarea data-m="notes" rows="2" maxlength="400" style="width:100%;padding:8px"></textarea></label>`;
 if((f.kind==='contacts'||f.kind==='conflicts')&&f.extra.meas)fields+=`<h3 style="margin-top:18px">Measurements for costumes</h3>`+measBox('<p>Have someone help you measure with a soft tape measure. These go to the people making costumes for this show.</p>');
 if(f.kind==='custom')fields=`${f.extra.inc&&f.extra.inc.contacts?`<h3>Contact information</h3>${contBox}`:''}${(f.extra.qs||[]).length&&f.extra.inc&&(f.extra.inc.contacts||f.extra.inc.conflicts||f.extra.inc.meas)?'<h3 style="margin-top:18px">Questions</h3>':''}<div class="fcust">${(f.extra.qs||[]).map(q=>{const L=`<span>${esc(q.label)}${q.req?' <span class="req" aria-label="required">*</span>':''}</span>`,id='fq-'+esc(q.id);
  if(q.type==='long')return `<label>${L}<textarea data-q="${esc(q.id)}" id="${id}" rows="3" maxlength="2000" style="width:100%;padding:8px"></textarea></label>`;
  if(q.type==='choice')return `<label>${L}<select data-q="${esc(q.id)}" id="${id}"><option value="">Choose…</option>${q.opts.map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>`;
  if(q.type==='yesno')return `<fieldset class="fq"><legend>${L}</legend><label class="fopt"><input type="radio" name="${id}" data-q="${esc(q.id)}" value="Yes">Yes</label><label class="fopt"><input type="radio" name="${id}" data-q="${esc(q.id)}" value="No">No</label></fieldset>`;
  if(q.type==='multi')return `<fieldset class="fq"><legend>${L} <small class="note">pick any</small></legend>${q.opts.map(o=>`<label class="fopt"><input type="checkbox" data-q="${esc(q.id)}" value="${esc(o)}">${esc(o)}</label>`).join('')}</fieldset>`;
  return `<label>${L}<input data-q="${esc(q.id)}" id="${id}" ${q.type==='date'?'type="date"':q.type==='number'?'inputmode="decimal" maxlength="30"':'maxlength="300"'}></label>`}).join('')}</div>${f.extra.inc&&f.extra.inc.conflicts?`<h3 style="margin-top:18px">Rehearsal conflicts</h3>${confBox(f.extra.reh||[])}`:''}${f.extra.inc&&f.extra.inc.meas?`<h3 style="margin-top:18px">Measurements for costumes</h3>${measBox('<p>Have someone help you measure with a soft tape measure. These go to the people making costumes for this show.</p>')}`:''}`;
 M.innerHTML=`<section class="panel fform"><p class="note">${who()}</p><h2 class="v">${esc(f.title)}</h2><p>${intro}</p>${f.open?`
 <label>Who are you?<select id="fWho"><option value="">Choose your name…</option>${f.people.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}${p.role&&f.kind!=='meas'?' · '+esc(p.role):''}</option>`).join('')}<option value="__new">I’m not on the list</option></select></label>
 <div id="fNew" class="fgrid" hidden><label>Your name<input id="fName" maxlength="80" autocomplete="name"></label>${f.kind==='contacts'||f.kind==='custom'&&f.extra.inc&&f.extra.inc.contacts?'<label>Your role (part or crew job)<input id="fRole" maxlength="80"></label>':''}</div>
 <div id="fBody" hidden>${fields}<p class="tool" style="margin-top:14px"><button class="btn pri" id="fSend">Send</button></p></div>`:'<p class="err">This form is closed. Ask whoever sent it to open it again.</p>'}
 <p class="note" style="margin-top:12px">${priv}</p><p><button class="tutlink" id="fHome">Back to the labs</button></p></section>`}
function formData(){const f=fm.form;
 const mOf=()=>{const o={};document.querySelectorAll('[data-m]').forEach(i=>{const v=i.value.trim();if(v)o[i.dataset.m]=v});return o},withM=o=>(f.extra&&f.extra.meas?Object.assign(o,{meas:mOf()}):o);
 const contOf=()=>({email:$('#fEmail').value.trim(),phone:$('#fPhone').value.trim(),ec:$('#fEc').value.trim(),ecp:$('#fEcp').value.trim(),role:($('#fRole')||{value:''}).value.trim()});
 const confOf=()=>{const items=[];document.querySelectorAll('.fc').forEach(el=>{const m=el.querySelector('.fcm').value;if(m==='ok')return;items.push({reh:el.dataset.reh,date:el.dataset.date,all:m==='no'?1:0,start:m==='part'?el.querySelector('.fcs').value:'',end:m==='part'?el.querySelector('.fce').value:'',note:el.querySelector('.fcn').value.trim()})});return {items,other:$('#fOther').value.trim()}};
 if(f.kind==='contacts')return withM(contOf());
 if(f.kind==='custom'){const a={};(f.extra.qs||[]).forEach(q=>{const els=[...document.querySelectorAll('[data-q]')].filter(e=>e.dataset.q===q.id);let v;
   if(q.type==='multi')v=els.filter(e=>e.checked).map(e=>e.value);else if(q.type==='yesno'){const e=els.find(e=>e.checked);v=e?e.value:''}else v=(els[0]&&els[0].value||'').trim();
   if(Array.isArray(v)?v.length:v)a[q.id]=v});const inc=f.extra.inc||{},o={a};if(inc.contacts)Object.assign(o,contOf());if(inc.conflicts)Object.assign(o,confOf());if(inc.meas)o.meas=mOf();return o}
 if(f.kind==='meas'){const o={};document.querySelectorAll('[data-m]').forEach(i=>{const v=i.value.trim();if(v)o[i.dataset.m]=v});return o}
 const items=[];document.querySelectorAll('.fc').forEach(el=>{const m=el.querySelector('.fcm').value;if(m==='ok')return;items.push({reh:el.dataset.reh,date:el.dataset.date,all:m==='no'?1:0,start:m==='part'?el.querySelector('.fcs').value:'',end:m==='part'?el.querySelector('.fce').value:'',note:el.querySelector('.fcn').value.trim()})});return withM({items,other:$('#fOther').value.trim()})}
async function sendForm(t){const who=$('#fWho').value,isNew=who==='__new',name=isNew?$('#fName').value.trim():'';if(!who){status('Choose your name first');$('#fWho').focus();return}if(isNew&&!name){status('Type your name');$('#fName').focus();return}
 const data=formData();if(fm.form.kind==='custom'){const miss=(fm.form.extra.qs||[]).find(q=>q.req&&!(q.id in data.a));if(miss){status('Answer “'+miss.label+'”');const el=[...document.querySelectorAll('[data-q]')].find(e=>e.dataset.q===miss.id);if(el)el.focus();return}}if((fm.form.kind==='contacts'||fm.form.kind==='custom')&&data.email&&!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(data.email)){status('Check your email address');$('#fEmail').focus();return}
 t.disabled=true;t.textContent='Sending…';
 try{const r=await fetch(API+'/f/'+encodeURIComponent(fm.key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({person_id:isNew?'':who,name,data})}),d=await r.json();if(!r.ok)throw new Error(d.error||'That didn’t send. Try again.');
  fm.sent=true;fm.sentName=isNew?name:(fm.form.people.find(p=>p.id===who)||{}).name||'';render();window.scrollTo(0,0)}catch(e){status(e.message);t.disabled=false;t.textContent='Send'}}
document.addEventListener('change',e=>{const t=e.target;if(!fm||!fm.form)return;
 if(t.id==='fWho'){$('#fNew').hidden=t.value!=='__new';$('#fBody').hidden=!t.value;if(t.value==='__new')$('#fName').focus()}
 if(t.classList.contains('fcm')){const el=t.closest('.fc');el.querySelector('.fcx').hidden=t.value!=='part';el.querySelector('.fcn').hidden=t.value==='ok';el.classList.toggle('busy',t.value!=='ok')}});

// ---------- Google Classroom ----------
// Share to Classroom is a plain link (no setup). The connection uses the teacher's own Google sign-in in this
// browser (a short-lived token, never sent to the labs' server) to list their Classroom classes, create a
// Classroom assignment for a lab assignment, and send grades to it. Classroom only lets an app grade
// assignments that app created, which is why assignments are posted from here first.
const low=s=>String(s||'').trim().toLowerCase();
const GC_API='https://classroom.googleapis.com/v1/';
const GC_SCOPES=['https://www.googleapis.com/auth/classroom.courses.readonly','https://www.googleapis.com/auth/classroom.coursework.students','https://www.googleapis.com/auth/classroom.rosters.readonly','https://www.googleapis.com/auth/classroom.profile.emails'].join(' ');
let gc={token:'',exp:0,courses:null,busy:'',pick:false};
const joinLink=(c,a)=>(local?'http://127.0.0.1:8085/':'https://labs.mchstheatre.com/')+'?join='+encodeURIComponent(c.code)+(a?'&a='+encodeURIComponent(a.id):'');
const shareURL=(c,a)=>'https://classroom.google.com/share?url='+encodeURIComponent(joinLink(c,a));
const gcId=c=>String(c.gc_course||'').split('|')[0];
function gcBar(c){const linked=gcId(c),cn=String(c.gc_course||'').split('|').slice(1).join('|')||(linked&&gc.courses?(gc.courses.find(x=>x.id===linked)||{}).name:'');
 return `<div class="panel gcbar"><div class="gch"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" fill="#0f9d58"/><circle cx="12" cy="11" r="2.4" fill="#fff"/><path d="M7.5 17c.8-2 2.5-3 4.5-3s3.7 1 4.5 3" fill="#fff"/></svg><b>Google Classroom</b></div>
 ${!cfg||!cfg.google_client_id?'<span class="note">Google sign-in isn’t set up on the server, so only sharing links works.</span>':
  linked?`<span>Linked to <b>${esc(cn||'a Classroom class')}</b>${gc.token?'':' <span class="note">(connect to post assignments and send grades)</span>'}</span>${gc.token?'':'<button class="btn sm pri" id="gcConn">Connect Google Classroom</button>'}<button class="btn sm" id="gcUnlink">Unlink</button>`:
  gc.token?(gc.courses?`<label class="gcpick">Link this class to<select id="gcCourse"><option value="">Choose your Classroom class…</option>${gc.courses.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}${x.section?' · '+esc(x.section):''}</option>`).join('')}</select></label>`:'<span class="note">Loading your Classroom classes…</span>'):
  `<span class="note">Post lab assignments to Classroom and send grades back to it.</span><button class="btn sm pri" id="gcConn">Connect Google Classroom</button>`}
 <a class="btn sm" href="${shareURL(c)}" target="_blank" rel="noopener" title="Post the class code link in Classroom">Share the class link to Classroom</a>${gc.busy?`<span class="note">${esc(gc.busy)}</span>`:''}</div>`}
function gcBtns(c,a){const w=a.gc_work;if(c.gc_course&&gc.token)return w?`<button class="btn sm" data-gcsend="${a.id}">Send grades to Classroom</button>`:`<button class="btn sm" data-gcpost="${a.id}">Post to Classroom</button>`;
 if(w)return `<span class="pill" title="Posted to Google Classroom">In Classroom</span>`;return `<a class="btn sm" href="${shareURL(c,a)}" target="_blank" rel="noopener" title="Share a link to this assignment in Google Classroom">Share to Classroom</a>`}
function gcMsg(t){gc.busy=t;const b=document.querySelector('.gcbar');if(b)render()}
let gisP=null;
function loadGIS(){if(window.google&&google.accounts&&google.accounts.oauth2)return Promise.resolve();if(!gisP)gisP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>{gisP=null;no(new Error('Google sign-in didn’t load. Check your connection.'))};document.head.appendChild(s)});return gisP}
async function gcConnect(){try{await loadGIS();await new Promise((ok,no)=>{const tc=google.accounts.oauth2.initTokenClient({client_id:cfg.google_client_id,scope:GC_SCOPES,hint:acct.user&&acct.user.email,callback:r=>{if(r.error){no(new Error(r.error==='access_denied'?'Google Classroom access wasn’t allowed.':r.error))}else{gc.token=r.access_token;gc.exp=Date.now()+(+r.expires_in||3000)*1000;ok()}},error_callback:e=>no(new Error(e&&e.type==='popup_closed'?'The Google window was closed.':'Google sign-in didn’t finish.'))});tc.requestAccessToken({prompt:''})});
  if(!google.accounts.oauth2.hasGrantedAllScopes({access_token:gc.token,scope:GC_SCOPES},...GC_SCOPES.split(' '))){gc.token='';throw new Error('Allow every Classroom permission Google asked for, then connect again.')}
  status('Connected to Google Classroom');await gcCourses()}catch(e){status(e.message)}render()}
async function gcFetch(path,opt={}){if(!gc.token||Date.now()>gc.exp-60000){gc.token='';render();throw new Error('Your Google Classroom connection timed out. Connect again.')}
 const r=await fetch(GC_API+path,Object.assign({},opt,{headers:Object.assign({Authorization:'Bearer '+gc.token,'Content-Type':'application/json'},opt.headers||{})}));let d={};try{d=await r.json()}catch(e){}
 if(!r.ok){const m=(d.error&&d.error.message)||('Classroom error '+r.status);const e=new Error(r.status===403?'Google Classroom said no: '+m+' Your school’s Google admin may need to allow this app.':m);e.status=r.status;throw e}return d}
async function gcPaged(path,key){let out=[],tok='';do{const d=await gcFetch(path+(path.includes('?')?'&':'?')+'pageSize=100'+(tok?'&pageToken='+encodeURIComponent(tok):''));out=out.concat(d[key]||[]);tok=d.nextPageToken||''}while(tok&&out.length<2000);return out}
async function gcCourses(){gc.courses=await gcPaged('courses?teacherId=me&courseStates=ACTIVE','courses')}
const gcPoints=s=>{if(!s)return null;if((s.scores||[]).some(x=>x&&x.pts!=null))return Math.round(s.scores.reduce((t,x)=>t+(+(x&&x.pts)||0),0)*100)/100;const g=String(s.grade||'').trim(),m=g.match(/^(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?\s*%?$/);return m?+m[1]:null};
async function gcPost(c,a){const max=rubMax(a.rubric)||100,link=joinLink(c,a),due=a.due&&/^\d{4}-\d\d-\d\d$/.test(a.due)?a.due.split('-').map(Number):null;
 const body={title:a.title,description:`${a.instructions?a.instructions+'\n\n':''}Do this in ${LAB[a.app][1]}: ${link}\nSign in with your school Google account. Your grade comes back here when it’s graded.`,materials:[{link:{url:link,title:a.title+' · '+LAB[a.app][1]}}],workType:'ASSIGNMENT',state:'PUBLISHED',maxPoints:max};
 if(due){body.dueDate={year:due[0],month:due[1],day:due[2]};body.dueTime={hours:23,minutes:59}}
 const w=await gcFetch(`courses/${encodeURIComponent(gcId(c))}/courseWork`,{method:'POST',body:JSON.stringify(body)});
 await api('PUT',`/classes/${c.id}/assignments/${a.id}`,{gc_work:gcId(c)+'/'+w.id});a.gc_work=gcId(c)+'/'+w.id;return w}
async function gcSend(c,a){const [course,work]=String(a.gc_work).split('/');if(!course||!work)throw new Error('This assignment isn’t posted to Classroom yet.');
 gcMsg('Getting the Classroom roster…');const studs=await gcPaged(`courses/${encodeURIComponent(course)}/students`,'students'),email=new Map(studs.map(s=>[s.userId,low((s.profile||{}).emailAddress)]));
 const subs=await gcPaged(`courses/${encodeURIComponent(course)}/courseWork/${encodeURIComponent(work)}/studentSubmissions`,'studentSubmissions');
 const users=new Map((c.students||[]).map(u=>[u.id,low(u.email)])),mine=(c.submissions||[]).filter(s=>s.assignment_id===a.id);let sent=0,skipped=[],ret=0;
 for(const s of mine){const pts=gcPoints(s),em=users.get(s.user_id),gs=subs.find(x=>email.get(x.userId)===em),who=((c.students||[]).find(u=>u.id===s.user_id)||{}).name||em;
  if(pts==null){if(s.grade||s.returned)skipped.push(`${who} (grade “${s.grade}” isn’t a number)`);continue}if(!gs){skipped.push(`${who} (not in the Classroom class)`);continue}
  gcMsg(`Sending grades… ${sent+1}`);await gcFetch(`courses/${encodeURIComponent(course)}/courseWork/${encodeURIComponent(work)}/studentSubmissions/${encodeURIComponent(gs.id)}?updateMask=draftGrade,assignedGrade`,{method:'PATCH',body:JSON.stringify({draftGrade:pts,assignedGrade:pts})});sent++;
  if(s.returned&&gs.state==='TURNED_IN'){try{await gcFetch(`courses/${encodeURIComponent(course)}/courseWork/${encodeURIComponent(work)}/studentSubmissions/${encodeURIComponent(gs.id)}:return`,{method:'POST',body:'{}'});ret++}catch(e){}}}
 return {sent,skipped,ret}}
async function gcAct(t){const d=t.dataset,c=curClass();
 if(t.id==='gcConn'){gcConnect();return true}
 if(t.id==='gcUnlink'){try{await api('PUT','/classes/'+c.id,{gc_course:''});c.gc_course='';status('Unlinked from Google Classroom. Assignments already posted stay there.')}catch(e){status(e.message)}render();return true}
 if(d.gcpost){const a=c.assignments.find(x=>x.id===d.gcpost);t.disabled=true;gcMsg('Posting to Classroom…');try{await gcPost(c,a);gc.busy='';status(`Posted “${a.title}” to Google Classroom`)}catch(e){gc.busy='';status(e.message)}render();return true}
 if(d.gcsend){const a=c.assignments.find(x=>x.id===d.gcsend);t.disabled=true;try{await reloadClass(c.id);const r=await gcSend(curClass(),curClass().assignments.find(x=>x.id===a.id));gc.busy='';status(`Sent ${r.sent} grade${r.sent===1?'':'s'} to Classroom${r.ret?`, ${r.ret} returned`:''}${r.skipped.length?'. Not sent: '+r.skipped.join('; '):''}`)}catch(e){gc.busy='';status(e.message)}render();return true}
 return false}
document.addEventListener('change',async e=>{const t=e.target;if(t.id!=='gcCourse'||!t.value)return;const c=curClass();const co=(gc.courses||[]).find(x=>x.id===t.value)||{},v=t.value+'|'+String(co.name||'').slice(0,80);try{await api('PUT','/classes/'+c.id,{gc_course:v});c.gc_course=v;status('Linked. Use Post to Classroom on each assignment.')}catch(err){status(err.message)}render()});

// ---------- LMS connections (LTI 1.3: Schoology and others) ----------
// A launch from the LMS lands here with ?sso=CODE. The code signs the person in and says where to go:
// open (a student goes straight to the lab), pick (a teacher chooses which lab assignment an LMS link opens),
// or dl (deep linking: a teacher picks lab assignments to add to the LMS course).
// Each LMS's addresses. Moodle and Brightspace live on the school's own site, so they need its web address;
// Blackboard's key address uses the application ID, which is the client ID.
const LMS_PRESETS={
 schoology:{name:'Schoology',f:()=>({iss:'https://schoology.schoology.com',auth_url:'https://lti-service.svc.schoology.com/lti-service/authorize-redirect',token_url:'https://lti-service.svc.schoology.com/lti-service/access-token',jwks_url:'https://lti-service.svc.schoology.com/lti-service/.well-known/jwks'})},
 canvas:{name:'Canvas',f:()=>({iss:'https://canvas.instructure.com',auth_url:'https://sso.canvaslms.com/api/lti/authorize_redirect',token_url:'https://sso.canvaslms.com/login/oauth2/token',jwks_url:'https://sso.canvaslms.com/api/lti/security/jwks'})},
 moodle:{name:'Moodle',site:1,f:w=>({iss:w,auth_url:w+'/mod/lti/auth.php',token_url:w+'/mod/lti/token.php',jwks_url:w+'/mod/lti/certs.php'})},
 brightspace:{name:'Brightspace',site:1,f:w=>({iss:w,auth_url:w+'/d2l/lti/authenticate',token_url:'https://auth.brightspace.com/core/connect/token',jwks_url:w+'/d2l/.well-known/jwks',token_aud:'https://api.brightspace.com/auth/token'})},
 blackboard:{name:'Blackboard',client:1,f:(w,c)=>({iss:'https://blackboard.com',auth_url:'https://developer.blackboard.com/api/v1/gateway/oidcauth',token_url:'https://developer.blackboard.com/api/v1/gateway/oauth2/jwttoken',jwks_url:'https://developer.blackboard.com/api/v1/management/applications/'+encodeURIComponent(c||'APPLICATION_ID')+'/jwks.json'})}};
function lmsOnly(){return !!(acct.user&&/@lms\.invalid$/.test(acct.user.email||''))}
async function ltiSso(code){try{const d=await api('POST','/lti/sso',{code});acct={token:d.token,user:d.user};try{if($('#signin').open)$('#signin').close()}catch(x){}try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}lti.dest=d.dest||{};return true}catch(e){status(e.message);return false}}
async function ltiGo(){const d=lti.dest;if(!d)return;
 if(d.kind==='open'&&d.app&&!d.teacher){lti.dest=null;status('Opening '+LAB[d.app][1]+'…');await goLab(appURL(d.app)+'?tab=class');return}
 if(d.class_id&&cls&&cls.teaching.some(x=>x.id===d.class_id)){tCur=d.class_id;if(d.kind==='open'){aCur=d.assignment_id;lti.dest=null}}
 else if(d.kind==='open')lti.dest=null;
 render();const el=$('#ltiTop')||$('#gradeBox')||$('#teach');if(el)el.scrollIntoView({block:'start'})}
async function goLab(href,blank){let u=href;try{const c=await api('POST','/lti/sso-new'),x=new URL(href);x.searchParams.set('sso',c.code);u=x.toString()}catch(e){}if(blank)window.open(u,'_blank','noopener');else location.href=u}
async function ltiLoad(ids){await Promise.all(ids.map(id=>api('GET','/lti/class/'+id).then(d=>{lti.cls[id]=d}).catch(()=>{})))}
function ltiTopHTML(){const d=lti.dest;if(!d||!['pick','dl'].includes(d.kind))return '';const c=detail[d.class_id];
 if(!d.class_id)return `<section class="panel" id="ltiTop"><p>Your LMS didn’t say which course this is, so there’s no class to choose from. Open it from inside a course.</p><p><button class="btn" id="ltiCancel">OK</button></p></section>`;
 if(!c)return `<section class="panel" id="ltiTop"><p class="note">Loading your class…</p></section>`;const as=c.assignments||[];
 const list=as.length?as.map(a=>`<label class="ltiopt"><input type="${d.kind==='dl'&&d.multi?'checkbox':'radio'}" name="ltiA" value="${a.id}"> ${chip(a.app)} <b>${esc(a.title)}</b>${a.due?` <small>Due ${esc(fmtDue(a.due))}</small>`:''}</label>`).join(''):'<p class="empty">This class has no lab assignments yet. Make one below, then choose it here.</p>';
 return `<section class="panel lti" id="ltiTop"><h2 class="v" style="margin-top:0">${d.kind==='dl'?'Add lab assignments to your course':'Which lab assignment does this link open?'}</h2>
 <p class="note" style="margin-top:0">${d.kind==='dl'?`Choose ${d.multi?'one or more lab assignments':'a lab assignment'} from <b>${esc(c.name)}</b>. Each one becomes an item in your LMS course with its own gradebook column, and students who open it land in the right lab, signed in.`:`This link in your LMS course isn’t tied to a lab assignment yet. Choose one from <b>${esc(c.name)}</b>, and students who open the link go straight to it.`}</p>
 <div class="ltilist">${list}</div><p class="tool"><button class="btn pri" id="${d.kind==='dl'?'ltiDlGo':'ltiPickGo'}"${as.length?'':' disabled'}>${d.kind==='dl'?'Add to course':'Use this assignment'}</button><button class="btn" id="asgNewLti">New assignment</button><button class="btn" id="ltiCancel">Cancel</button>${lti.busy?`<span class="note">${esc(lti.busy)}</span>`:''}</p></section>`}
function ltiBar(c){const L=lti.cls[c.id];if(!L||!L.contexts||!L.contexts.length)return '';const x=L.contexts[0];
 return `<div class="panel gcbar ltibar"><div class="gch"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="3" fill="#2a5ea8"/><path d="M7 8h10M7 12h10M7 16h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg><b>${esc(x.name)}</b></div><span>Linked to <b>${esc(x.title)}</b>. To add a lab assignment there, use <b>Add Materials</b> in the course and choose the Theatre Labs app.</span></div>`}
function ltiBtns(c,a){const L=lti.cls[c.id];if(!L)return '';const k=(L.links||[]).find(x=>x.assignment_id===a.id&&x.graded);return k?`<button class="btn sm" data-ltisend="${a.id}">Send grades to ${esc(k.name)}</button>`:''}
function adminHTML(){if(!acct.user||!acct.user.admin)return '';const A=lti.admin;
 return `<details class="panel ltiadm" id="ltiAdm"${lti.admOpen?' open':''}><summary><b>Site admin: connect an LMS (LTI 1.3)</b></summary>${!A?'<p class="note">Loading…</p>':`
 ${A.tool.key_ready?'':'<p class="err">The server has no LTI signing key yet, so launches won’t work until it’s deployed with one.</p>'}
 <h3 style="margin-top:6px">One-link setup (Moodle, Canvas, Brightspace)</h3>
 <p class="note">Make a setup link and send it to the school’s LMS admin. They paste it into their LMS, and the connection sets itself up. Each link works once and lasts 14 days. In Moodle it goes in <b>Manage tools → Tool URL → Add LTI Advantage</b>; in Canvas, <b>Developer Keys → + LTI Registration</b>.</p>
 <div class="tool"><label style="margin:0;flex:1;min-width:220px">School or district (optional)<input id="regNote" maxlength="80" placeholder="Example: Katy ISD Moodle"></label><button class="btn pri" id="regMake">Make a setup link</button></div>
 ${lti.newReg?`<div class="panel" style="margin:8px 0"><p style="margin:0 0 6px"><b>New setup link</b>. Copy it now: for safety it isn’t shown again.</p><p style="margin:0;word-break:break-all"><code>${esc(lti.newReg)}</code></p><p style="margin:8px 0 0"><button class="btn sm pri" data-copy="${esc(lti.newReg)}">Copy link</button></p></div>`:''}
 ${A.regs&&A.regs.length?`<table class="atable"><tbody>${A.regs.map(r=>{const st=r.used?`Used ${new Date(r.used).toLocaleDateString()}${r.platform?' · connected '+esc(r.platform):''}`:r.expires<Date.now()?'Expired':'Waiting · until '+new Date(r.expires).toLocaleDateString();return `<tr><td><b>${esc(r.note||'Setup link')}</b><small>Made ${new Date(r.created).toLocaleDateString()} · ${st}</small></td><td class="r">${r.used?'':`<button class="btn sm" data-regdel="${r.id}">${lti.arm==='r'+r.id?'Click again to cancel it':'Cancel link'}</button>`}</td></tr>`}).join('')}</tbody></table>`:''}
 <h3>Or connect by hand</h3>
 <p class="note">Paste these into the LMS when you make the app (in Schoology: App Center → Developer Apps → LTI 1.3; in Moodle: Manage tools → configure a tool manually, LTI 1.3, public key type “Keyset URL”).</p>
 <table class="atable"><tbody>${[['OIDC login (initiation) URL',A.tool.login_url],['Redirect URL (launch / target link)',A.tool.redirect_url],['Public keys (JWKS) URL',A.tool.jwks_url],['Domain',A.tool.domain]].map(([k,v])=>`<tr><td>${k}</td><td><code>${esc(v)}</code></td><td class="r"><button class="btn sm" data-copy="${esc(v)}">Copy</button></td></tr>`).join('')}</tbody></table>
 <h3>Connected</h3>${A.platforms.length?`<table class="atable"><tbody>${A.platforms.map(p=>`<tr><td><b>${esc(p.name)}</b><small>${esc(p.iss)} · client ID ${esc(p.client_id)}</small></td><td class="r"><button class="btn sm" data-ltidel="${p.id}">${lti.arm===p.id?'Click again to remove':'Remove'}</button></td></tr>`).join('')}</tbody></table>`:'<p class="note">No LMS connected yet.</p>'}
 <h3>Add an LMS by hand</h3>
 <p class="note" style="margin-bottom:4px">For Moodle and Brightspace, type the school’s LMS web address first. For Blackboard, type the application ID as the client ID first.</p>
 <div class="fgrid ltiform"><label>LMS web address<input id="lpSite" placeholder="https://moodle.yourschool.org"></label></div>
 <p class="tool">${Object.entries(LMS_PRESETS).map(([k,v])=>`<button class="btn sm" data-ltipre="${k}">Fill in ${v.name}</button>`).join('')}</p>
 <div class="fgrid ltiform">${[['lpName','Name','Schoology'],['lpIss','Issuer','https://schoology.schoology.com'],['lpClient','Client ID','from the LMS'],['lpAuth','Authorization URL',''],['lpToken','Access token URL',''],['lpJwks','Platform keys (JWKS) URL',''],['lpAud','Token audience (only if the LMS names one)','']].map(([id,l,ph])=>`<label>${l}<input id="${id}" placeholder="${esc(ph)}"></label>`).join('')}</div>
 <p><button class="btn pri" id="ltiAdd">Connect</button></p>`}</details>`}
async function ltiAdmin(){try{const [a,r]=await Promise.all([api('GET','/lti/platforms'),api('GET','/lti/regs').catch(()=>({regs:[]}))]);a.regs=r.regs;lti.admin=a}catch(e){status(e.message)}render()}
async function ltiAct(t){const d=t.dataset;
 if(t.id==='ltiCancel'){lti.dest=null;render();return true}
 if(t.id==='asgNewLti'){form={app:'light',title:'',due:'',instructions:'',rubric:[]};render();const f=$('#afTitle');if(f){f.scrollIntoView({block:'center'});f.focus()}return true}
 if(t.id==='ltiPickGo'||t.id==='ltiDlGo'){const ids=[...document.querySelectorAll('[name="ltiA"]:checked')].map(x=>x.value);if(!ids.length){status('Choose an assignment first');return true}
  t.disabled=true;lti.busy='Saving…';
  try{if(t.id==='ltiPickGo'){await api('POST','/lti/pick',{link:lti.dest.link,assignment_id:ids[0]});lti.dest=null;lti.busy='';aCur=ids[0];await ltiLoad([tCur]);status('Linked. Students who open it from your LMS go straight to this assignment.')}
   else{const r=await api('POST','/lti/dl/'+encodeURIComponent(lti.dest.dl),{assignment_ids:ids});lti.busy='Sending back to your LMS…';render();const f=document.createElement('form');f.method='POST';f.action=r.return_url;const i=document.createElement('input');i.type='hidden';i.name='JWT';i.value=r.jwt;f.appendChild(i);document.body.appendChild(f);f.submit();return true}}
  catch(e){lti.busy='';status(e.message)}render();return true}
 if(d.ltisend){t.disabled=true;status('Sending grades…');try{const r=await api('POST','/lti/grades',{assignment_id:d.ltisend});status(`Sent ${r.sent} grade${r.sent===1?'':'s'}${r.skipped.length?'. Not sent: '+r.skipped.join('; '):''}`)}catch(e){status(e.message)}t.disabled=false;return true}
 if(d.ltipre){const P=LMS_PRESETS[d.ltipre];let w=$('#lpSite').value.trim().replace(/\/+$/,'');if(w&&!/^https?:\/\//.test(w))w='https://'+w;
  if(P.site&&!/^https?:\/\/[^/]+\.[^/]+/.test(w)){status('Type the school’s '+P.name+' web address first, like https://moodle.yourschool.org');$('#lpSite').focus();return true}
  const c=$('#lpClient').value.trim();if(P.client&&!c){status('Type the Blackboard application ID in Client ID first');$('#lpClient').focus();return true}
  const v=Object.assign({name:P.name,token_aud:''},P.f(w,c));if(P.site)$('#lpSite').value=w;[['lpName','name'],['lpIss','iss'],['lpAuth','auth_url'],['lpToken','token_url'],['lpJwks','jwks_url'],['lpAud','token_aud']].forEach(([id,k])=>{$('#'+id).value=v[k]});if(!c)$('#lpClient').focus();status('Filled in '+P.name+'’s addresses. Add the client ID from the LMS, then Connect.');return true}
 if(t.id==='regMake'){t.disabled=true;try{const r=await api('POST','/lti/regs',{note:$('#regNote').value.trim()});lti.newReg=r.url;await ltiAdmin();status('Setup link made. Copy it and send it to the school’s LMS admin.')}catch(e){status(e.message)}t.disabled=false;return true}
 if(d.regdel){if(lti.arm!=='r'+d.regdel){lti.arm='r'+d.regdel;render();return true}lti.arm=null;try{await api('DELETE','/lti/regs/'+d.regdel);await ltiAdmin()}catch(e){status(e.message)}return true}
 if(t.id==='ltiAdd'){const v=id=>$('#'+id).value.trim();try{await api('POST','/lti/platforms',{name:v('lpName'),iss:v('lpIss').replace(/\/+$/,''),client_id:v('lpClient'),auth_url:v('lpAuth'),token_url:v('lpToken'),jwks_url:v('lpJwks'),token_aud:v('lpAud')});status('Connected. Teachers can now add the labs from the LMS.');await ltiAdmin()}catch(e){status(e.message)}return true}
 if(d.ltidel){if(lti.arm!==d.ltidel){lti.arm=d.ltidel;render();return true}lti.arm=null;try{await api('DELETE','/lti/platforms/'+d.ltidel);await ltiAdmin()}catch(e){status(e.message)}return true}
 return false}
document.addEventListener('toggle',e=>{if(e.target.id==='ltiAdm'){lti.admOpen=e.target.open;if(e.target.open&&!lti.admin)ltiAdmin()}},true);
// Links into a lab carry a one-time sign-in code, so the lab opens signed in as the same person.
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||!acct.token||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let u;try{u=new URL(a.href)}catch(x){return}
 if(!LABS.some(l=>new URL(appURL(l[0])).origin===u.origin))return;e.preventDefault();e.stopImmediatePropagation();goLab(a.href,a.target==='_blank')},true);

// ---------- productions: one code links the whole team; the TD sets department budgets ----------
const PDEPTS=[['scenic','Scenic'],['light','Lighting'],['sound','Sound'],['props','Props'],['costume','Costumes'],['sm','Stage management'],['hair','Hair & makeup'],['other','Other']];
const PDN=Object.fromEntries(PDEPTS);
const APP_DEPT={light:'light',sound:'sound',props:'props',costume:'costume',scenic:'scenic',sm:'sm',oap:'other',fly:'scenic'};
const money=v=>v==null||v===''?'—':'$'+(+v).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const prodLink=code=>(local?'http://127.0.0.1:8085/':'https://labs.mchstheatre.com/')+'?prod='+encodeURIComponent(code);
async function loadProds(){try{prod.list=(await api('GET','/productions')).productions}catch(e){prod.list=[]}if(prod.cur&&!prod.list.some(p=>p.id===prod.cur))prod.cur=null;if(!prod.cur&&prod.list.length===1)prod.cur=prod.list[0].id;if(prod.cur)await loadProd(prod.cur)}
async function loadProd(id){try{prod.det[id]=(await api('GET','/productions/'+id)).production}catch(e){status(e.message)}}
async function pendingProd(){let c=null;try{c=sessionStorage.getItem('lpw.prod')}catch(e){}if(!c||!acct.user)return null;try{sessionStorage.removeItem('lpw.prod')}catch(e){}
 try{const d=await api('POST','/productions/join',{code:c});prod.cur=d.id;return d.already?'You’re already on '+d.name+'’s team':'You joined '+d.name+'. Pick your department below.'}catch(e){return e.message}}
const deptSel=(id,v,attr)=>`<select id="${id}" ${attr||''} aria-label="Department"><option value="">Department…</option>${PDEPTS.map(([k,l])=>`<option value="${k}"${v===k?' selected':''}>${l}</option>`).join('')}</select>`;
function prodHTML(){const L=prod.list;if(!L)return '';
 return `<section id="prods"><div class="shead"><h2 class="v">Productions</h2><span class="joinrow"><input id="prodCode" placeholder="Production code" maxlength="8" aria-label="Production code">${deptSel('prodDept','')}<button class="btn" id="prodJoin">Join a production</button></span></div>
 <p class="note" style="margin-top:0">A production links the whole team for one show. The technical director starts it and shares its code. Everyone joins with their own account, links the shows they make in the labs, and can import from each other’s. The TD sets each department’s budget.</p>
 ${L.length?`<div class="filt prodtabs">${L.map(p=>`<button class="btn sm${p.id===prod.cur?' pri':''}" data-prod="${p.id}">${esc(p.name)}${p.role==='td'?' <small>(TD)</small>':''}</button>`).join('')}</div>`:''}
 ${prod.cur&&prod.det[prod.cur]?prodPanel(prod.det[prod.cur]):prod.cur?'<p class="note">Loading…</p>':''}
 <div class="panel" style="margin-top:8px"><span class="joinrow" style="display:flex;width:100%"><input id="newProd" placeholder="Production name, e.g. Into the Woods, spring 2027" maxlength="120" aria-label="New production name" style="flex:1 1 18em"><button class="btn${L.length?'':' pri'}" id="newProdBtn">Start a production as its TD</button></span></div></section>`}
function prodPanel(d){const td=d.role==='td',B=d.data.budgets||{},spentBy={};d.shows.forEach(s=>{const k=APP_DEPT[s.app];if(s.spent!=null)spentBy[k]=(spentBy[k]||0)+s.spent});
 const tot=PDEPTS.reduce((t,[k])=>t+(+B[k]||0),0),sp=Object.values(spentBy).reduce((a,b)=>a+b,0),T=d.data.total;
 const mine=(recent||[]).filter(s=>s.mine!==false&&!d.shows.some(x=>x.id===s.id));
 return `<div class="panel prod">
 <div class="prodh"><div>${td?`<input id="pName" value="${esc(d.name)}" maxlength="120" aria-label="Production name" class="pname">`:`<h3 style="margin:0">${esc(d.name)}</h3>`}
  <p class="note" style="margin:4px 0 0">${td?'You’re a <b>technical director</b> for this production.':`You’re on the team${d.dept?' for <b>'+esc(PDN[d.dept])+'</b>':''}.`}</p></div>
  <div class="pcode"><small>Team code</small><b class="code">${esc(d.code)}</b><span class="tool" style="margin:0"><button class="btn sm" data-copy="${esc(d.code)}">Copy code</button><button class="btn sm" data-copy="${esc(prodLink(d.code))}">Copy join link</button></span></div></div>
 <h3>Budgets<span>${td?'set by you as TD':'set by the technical director'}</span></h3>
 <div class="scroll"><table class="atable pbud"><thead><tr><th>Department</th><th class="r">Budget</th><th class="r">Spent</th><th class="r">Left</th></tr></thead><tbody>
 ${PDEPTS.map(([k,l])=>{const b=B[k],s=spentBy[k];return `<tr><td><b>${l}</b></td><td class="r">${td?`<span class="dol">$<input data-pb="${k}" id="pb-${k}" value="${b==null?'':b}" inputmode="decimal" aria-label="${l} budget"></span>`:money(b)}</td><td class="r">${s==null?(k==='props'||k==='costume'?'<span class="note">link the show</span>':'<span class="note">—</span>'):money(s)}</td><td class="r ${b!=null&&s!=null&&s>b?'over':''}">${b!=null&&s!=null?money(b-s):''}</td></tr>`}).join('')}
 <tr class="g"><td><b>All departments</b></td><td class="r"><b>${money(tot)}</b></td><td class="r">${sp?money(sp):''}</td><td class="r">${sp?money(tot-sp):''}</td></tr>
 <tr><td>Total production budget</td><td class="r">${td?`<span class="dol">$<input data-pt="1" id="pTotal" value="${T==null?'':T}" inputmode="decimal" aria-label="Total production budget"></span>`:money(T)}</td><td colspan="2" class="note">${T!=null?(tot>T?`<span class="err">Departments add up to ${money(tot-T)} more than the total.</span>`:`${money(T-tot)} not given to a department yet.`):''}</td></tr></tbody></table></div>
 <p class="note">The Props Lab and Costume Lab budgets fill in from here, and their spending shows up in <b>Spent</b> once the designer links their show.</p>
 <h3>Team<span>${d.members.length}</span></h3>
 <table class="atable"><tbody>${d.members.map(x=>`<tr><td><b>${esc(x.name||x.email||'Team member')}</b>${x.name&&x.email?`<small>${esc(x.email)}</small>`:''}</td><td>${td||x.id===d.me?deptSel('pm-'+x.id,x.dept,`data-pmdept="${x.id}"`):esc(PDN[x.dept]||'')}</td><td>${x.role==='td'?'<span class="pill">TD</span>':''}</td><td class="r">${td&&x.id!==d.me?`<button class="btn sm" data-pmrole="${x.id}|${x.role==='td'?'member':'td'}">${x.role==='td'?'Remove TD':'Make a TD'}</button><button class="btn sm dng" data-pmdel="${x.id}">${prod.arm==='m'+x.id?'Sure?':'Remove'}</button>`:''}</td></tr>`).join('')}</tbody></table>
 <h3>Linked shows<span>${d.shows.length}</span></h3>
 ${d.shows.length?`<table class="atable"><tbody>${d.shows.map(s=>`<tr><td>${chip(s.app)}</td><td><b>${esc(s.name||'Untitled')}</b><small>${esc(s.owner)} · edited ${esc(ago(s.updated))}</small></td><td>${s.spent!=null?money(s.spent)+' spent':''}</td><td class="r">${s.mine?`<a class="btn sm" href="${appURL(s.app)}?open=${encodeURIComponent(s.id)}">Open</a>`:''}${td||s.mine||s.added_by===d.me?`<button class="btn sm" data-psun="${s.id}">Unlink</button>`:''}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">No shows linked yet.</p>'}
 ${mine.length?`<p class="joinrow" style="margin-top:8px"><select id="pLinkSel" aria-label="One of your shows">${mine.map(s=>`<option value="${esc(s.id)}">${esc(LAB[s.app]?LAB[s.app][1]:s.app)}: ${esc(s.name||'Untitled')}</option>`).join('')}</select><button class="btn pri" id="pLink">Link my show</button></p>`:'<p class="note">Save a show to your account in any lab, and you can link it here.</p>'}
 <p class="note">Everyone on the team can import from linked shows (like bringing the SM’s cast into Costume Lab), but only the show’s owner can change it.</p>
 <h3>Pulled from the theatre inventory<span>${(d.pulls||[]).reduce((t,x)=>t+x.qty,0)}</span></h3>
 ${(d.pulls||[]).length?`<table class="atable"><tbody>${d.pulls.map(x=>`<tr${x.due&&x.due<todayS()?' class="late"':''}><td><b>${x.qty>1?x.qty+' × ':''}${esc(x.name)}</b><small>${esc(x.tag)} · ${esc(x.inv)}</small></td><td>${esc(PDN[{costume:'costume',wigs:'hair',props:'props',furniture:'props',scenic:'scenic',lighting:'light',sound:'sound'}[x.dept]]||'')}</td><td>${esc(x.by)}${x.due?`<small>due back ${esc(x.due)}</small>`:''}</td></tr>`).join('')}</tbody></table>`:`<p class="note">When someone checks something out of <a href="inventory.html">Theatre Inventory</a> for this production (or pulls it from Props Lab or Costume Lab with their show linked here), it’s listed here.</p>`}
 <p class="tool" style="margin-top:12px">${d.members.some(x=>x.id===d.me&&x.role==='td')&&d.members.filter(x=>x.role==='td').length>=1&&prod.owner===d.me?'':''}<button class="btn sm dng" id="${d.members[0]&&d.members[0].id===d.me&&td?'pDel':'pLeave'}">${prod.arm==='leave'?'Click again to confirm':d.members[0]&&d.members[0].id===d.me&&td?'Delete this production':'Leave this production'}</button></p></div>`}
async function prodAct(t){const d=t.dataset,cur=prod.cur&&prod.det[prod.cur];
 if(d.prod){prod.cur=d.prod;prod.arm=null;render();await loadProd(d.prod);render();return true}
 if(t.id==='newProdBtn'){const name=$('#newProd').value.trim();if(!name){$('#newProd').focus();status('Name the production first');return true}try{const r=await api('POST','/productions',{name});prod.cur=r.id;await loadProds();render();status('Production started. Share its code with your team.')}catch(e){status(e.message)}return true}
 if(t.id==='prodJoin'){const code=$('#prodCode').value.trim();if(!code){$('#prodCode').focus();return true}try{const r=await api('POST','/productions/join',{code,dept:$('#prodDept').value});prod.cur=r.id;await loadProds();render();status(r.already?'You were already on this team':'You joined '+r.name)}catch(e){status(e.message)}return true}
 if(t.id==='pLink'){try{await api('POST',`/productions/${cur.id}/shows`,{show_id:$('#pLinkSel').value});await loadProd(cur.id);render();status('Show linked. The team can import from it now.')}catch(e){status(e.message)}return true}
 if(d.psun){try{await api('DELETE',`/productions/${cur.id}/shows/${encodeURIComponent(d.psun)}`);await loadProd(cur.id);render();status('Unlinked')}catch(e){status(e.message)}return true}
 if(d.pmrole){const [id,role]=d.pmrole.split('|');try{await api('PUT',`/productions/${cur.id}/members/${id}`,{role});await loadProd(cur.id);render()}catch(e){status(e.message)}return true}
 if(d.pmdel){if(prod.arm!=='m'+d.pmdel){prod.arm='m'+d.pmdel;render();return true}prod.arm=null;try{await api('DELETE',`/productions/${cur.id}/members/${d.pmdel}`);await loadProd(cur.id);render()}catch(e){status(e.message)}return true}
 if(t.id==='pLeave'||t.id==='pDel'){if(prod.arm!=='leave'){prod.arm='leave';render();return true}prod.arm=null;try{if(t.id==='pDel')await api('DELETE','/productions/'+cur.id);else await api('DELETE',`/productions/${cur.id}/members/${cur.me}`);delete prod.det[cur.id];prod.cur=null;await loadProds();render();status(t.id==='pDel'?'Production deleted':'You left the production')}catch(e){status(e.message)}return true}
 return false}
async function prodSave(){const cur=prod.det[prod.cur];if(!cur)return;const budgets={};PDEPTS.forEach(([k])=>{const i=$('#pb-'+k);if(i&&i.value.trim()!=='')budgets[k]=i.value.trim()});
 const data=Object.assign({},cur.data,{budgets,total:($('#pTotal')||{value:''}).value.trim()});const name=($('#pName')||{value:cur.name}).value.trim()||cur.name;
 try{await api('PUT','/productions/'+cur.id,{name,data});await loadProd(cur.id);const a=document.activeElement&&document.activeElement.id;render();if(a&&$('#'+a))$('#'+a).focus();status('Saved')}catch(e){status(e.message)}}
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.pb||t.dataset.pt||t.id==='pName'){prodSave();return}
 if(t.dataset.pmdept){const cur=prod.det[prod.cur];try{await api('PUT',`/productions/${cur.id}/members/${t.dataset.pmdept}`,{dept:t.value});await loadProd(cur.id);render()}catch(x){status(x.message)}}});
