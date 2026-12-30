// ---------- Script Library: core, sign-in, the shelf and the title editor ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API=(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\.)(mytheatrelabs|mchstheatre)\.com$/.test(location.hostname)?'https://api.mytheatrelabs.com':''})();
const low=s=>String(s||'').toLowerCase().trim(),today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const fdate=s=>{if(!s)return '';const d=new Date(s+'T12:00');return isNaN(d)?s:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
const ftime=t=>t?new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
const money=n=>'$'+(Number(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
const KINDS=['Play','Musical','Anthology','Monologues','Scenes','Textbook','Reference','Other'];
const CSTATE={ok:'Good to use',worn:'Worn',lost:'Lost',retired:'Retired'};
const CONDS=['New','Good','Fair','Poor'];
const RSTAT=[['ordered','Ordered'],['here','Arrived'],['out','Handed out'],['collected','All collected'],['shipped','Shipped back'],['closed','Closed']];const RN=Object.fromEntries(RSTAT);
const kindsOf=(base,extra)=>{const b=base.filter(k=>k!=='Other');return b.concat((extra||[]).filter(k=>!b.some(x=>low(x)===low(k))),['Other'])};
const tKinds=()=>kindsOf(KINDS,lib&&lib.settings&&lib.settings.kinds),bKinds=()=>kindsOf(BOOKKINDS,lib&&lib.settings&&lib.settings.bookKinds);
// a kind picker: the list, and a box to type what it is when Other is picked (or the saved kind isn't on the list)
function kindPick(id,list,val,attrs,dis){const known=list.some(k=>k===val),other=!known&&val&&val!=='Other'||val==='Other';
 return `<span class="kpick"><select id="${id}" class="kselect"${attrs||''}${dis?' disabled':''}>${list.map(k=>`<option${(known?val===k:k==='Other')?' selected':''}>${esc(k)}</option>`).join('')}</select><input id="${id}_o" class="kother" placeholder="What kind?" aria-label="What kind is it?" maxlength="60" value="${esc(known||val==='Other'?'':val||'')}"${other?'':' hidden'}${dis?' readonly':''}></span>`}
const kindVal=id=>{const s=document.getElementById(id);if(!s)return '';if(s.value!=='Other')return s.value;const o=document.getElementById(id+'_o');return (o&&o.value.trim().replace(/\s+/g,' '))||'Other'};
const BOOKKINDS=['Script','Libretto','Libretto-vocal book','Vocal book','Piano-conductor score','Rehearsal piano score','Conductor score','Orchestra part','Stage manager script','Director’s script','Other'];
let acct={},cfg=null,libs=null,lib=null,tab='shelf',scanStop=null;
try{acct=JSON.parse(localStorage.getItem('lpw.acct')||'{}')||{}}catch(e){acct={}}
const st={q:'',kind:'all',avail:'all',more:120,outBy:'title',desk:{mode:'out',list:[],who:'',grp:'',due:'',note:''},rCur:null};
function status(t){const s=$('#status');if(s)s.textContent=t||''}
const role=()=>lib?lib.role:'viewer',can=r=>({viewer:0,editor:1,manager:2})[role()]>=({viewer:0,editor:1,manager:2})[r];
async function api(m,p,b){const r=await fetch(API+p,{method:m,headers:Object.assign({'Content-Type':'application/json'},acct.token?{Authorization:'Bearer '+acct.token}:{}),body:b?JSON.stringify(b):undefined});let d={};try{d=await r.json()}catch(e){}
 if(r.status===401&&acct.token&&!p.startsWith('/auth'))signedOut('Your sign-in expired. Sign in again.');
 if(!r.ok){const e=new Error(d.error||('Server error '+r.status));e.status=r.status;throw e}return d}
function signedOut(m){acct={};try{localStorage.removeItem('lpw.acct')}catch(e){}libs=null;lib=null;render();if(m)status(m)}
// ---------- sign in (the same account as every lab) ----------
let gisLoaded=false;
function openSignin(){const d=$('#signin');$('#sinErr').textContent='';$('#codeRow').hidden=true;const g=cfg&&cfg.google_client_id,e=cfg&&cfg.email;$('#gwrap').hidden=!g;$('#ewrap').hidden=!e;$('#orline').hidden=!(g&&e);
 if(!cfg)$('#sinErr').textContent='Can’t reach the server right now. Try again in a minute.';
 if(g&&!gisLoaded){gisLoaded=true;const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{try{google.accounts.id.initialize({client_id:g,callback:x=>finishSignin(api('POST','/auth/google',{credential:x.credential}))});google.accounts.id.renderButton($('#gbtn'),{theme:'outline',size:'large',width:300})}catch(err){$('#gnote').hidden=false}};s.onerror=()=>{$('#gnote').hidden=false};document.head.appendChild(s)}
 try{d.showModal()}catch(err){d.setAttribute('open','')}setTimeout(()=>{if(e&&!g)$('#em').focus()},50)}
async function finishSignin(p){$('#sinErr').textContent='Signing in…';try{const d=await p;acct={token:d.token,user:d.user};try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}$('#signin').close();await loadLibs()}catch(e){$('#sinErr').textContent=e.message||'Sign-in failed.'}}
function acctUI(){$('#signinBtn').hidden=!API||!!acct.user;$('#acctMenu').hidden=!acct.user;if(acct.user){$('#acctName').textContent=(acct.user.name||acct.user.email.split('@')[0]).split(' ')[0];$('#acctEmail').textContent=/@lms\.invalid$/.test(acct.user.email)?'Signed in through your school’s LMS':'Signed in as '+acct.user.email}}
// ---------- loading ----------
async function loadLibs(pick){render();if(!acct.user)return;status('Loading…');
 try{libs=(await api('GET','/sl')).libs;status('');let id=pick||(()=>{try{return localStorage.getItem('sl.lib')}catch(e){return null}})();if(!libs.some(o=>o.id===id))id=libs[0]&&libs[0].id;if(id)await openLib(id);else render()}
 catch(e){status(e.status===401?'':'Couldn’t load your libraries: '+e.message);render()}}
async function openLib(id,keep){try{const d=await api('GET','/sl/'+encodeURIComponent(id));setLib(d.lib,keep);try{localStorage.setItem('sl.lib',id)}catch(e){}status('')}catch(e){status(e.message);if(e.status===403||e.status===404){try{localStorage.removeItem('sl.lib')}catch(x){}lib=null}}render()}
function setLib(l,keep){lib=l;if(!keep){st.rCur=null;st.desk.list=[]}if(!can('editor')&&!['shelf','team'].includes(tab))tab='shelf';if(tab==='people'&&!can('manager'))tab='shelf'}
const reload=()=>lib&&openLib(lib.id,true);
const titleOf=id=>lib.titles.find(t=>t.id===id);
const copyOf=id=>lib.copies.find(c=>c.id===id);
const copiesOf=tid=>lib.copies.filter(c=>c.title===tid).sort((a,b)=>nat(a.tag,b.tag));
const isOut=c=>!!c.data.out;
const allowedT=t=>!!t&&!t.data.lock&&t.data.ok!==false;
const whyNotT=t=>t.data.lock?'Only a manager can check it out'+(t.data.lockWhy?': '+t.data.lockWhy:''):'Waiting for a manager’s okay';
const usable=c=>c.state==='ok'||c.state==='worn';
const onShelf=c=>usable(c)&&!isOut(c);
const late=c=>isOut(c)&&c.data.out.due&&c.data.out.due<today();
const byTag=v=>{v=String(v||'').trim();{const i=isbnNorm(v),t=i&&titleByIsbn(i);if(t&&/^[\d\-\s]{10,17}$/.test(v)){const cs=copiesOf(t.id).filter(usable);if(cs.length===1)return cs[0]}}let id=null;try{const u=new URL(v);id=u.searchParams.get('copy')}catch(e){}return id?copyOf(id):lib.copies.find(c=>low(c.tag)===low(v))};
const copyURL=c=>`${/(^|\.)(mytheatrelabs|mchstheatre)\.com$/.test(location.hostname)?'https://scripts.mytheatrelabs.com/':location.origin+location.pathname}?lib=${encodeURIComponent(lib.id)}&copy=${encodeURIComponent(c.id)}`;
// ---------- page frame ----------
const TABS=[['shelf','Shelf',''],['desk','Check out & in','editor'],['out','Checked out','editor'],['rentals','Rental materials','editor'],['people','Students','manager'],['team','Team & settings','']];
function render(){acctUI();const m=$('#main');
 if(!API){m.innerHTML='<p class="empty">The Script Library needs its server, which isn’t set up here.</p>';return}
 if(!acct.user){m.innerHTML=heroHTML();return}
 if(!libs){m.innerHTML='<p class="empty">Loading…</p>';return}
 if(!lib){m.innerHTML=startHTML();return}
 const nOut=lib.copies.filter(isOut).length,nLate=lib.copies.filter(late).length,nR=lib.rentals.filter(r=>!['shipped','closed'].includes(r.status)).length;
 m.innerHTML=`<div class="orgbar"><div><h2 class="v" style="margin:0">${esc(lib.name)}</h2><small class="note">${lib.titles.length} title${lib.titles.length===1?'':'s'} · ${lib.copies.filter(usable).length} copies · ${esc({manager:'You’re a manager',editor:'You can edit',viewer:'You can look things up'}[lib.role])}</small></div>
  <div class="tool">${libs.length>1?`<label class="ck" style="min-height:0">Library <select id="libPick">${libs.map(o=>`<option value="${esc(o.id)}"${o.id===lib.id?' selected':''}>${esc(o.name)}</option>`).join('')}</select></label>`:''}<button class="btn" id="libMore">Start or join another</button></div></div>
  <div class="tabs" role="tablist" aria-label="Pages">${TABS.filter(t=>!t[2]||can(t[2])).map(([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${l}${k==='out'&&nOut?`<span class="badge${nLate?' bad':''}">${nOut}</span>`:''}${k==='rentals'&&nR?`<span class="badge">${nR}</span>`:''}</button>`).join('')}</div>
  <div class="tabbody" id="tabBody">${tabHTML()}</div>`;afterRender()}
function renderTab(){const b=$('#tabBody');if(b){b.innerHTML=tabHTML();afterRender()}else render()}
function tabHTML(){return ({shelf:shelfHTML,desk:deskHTML,out:outHTML,rentals:rentalsHTML,people:rosterHTML,team:teamHTML}[tab]||shelfHTML)()}
function heroHTML(){return `<section class="hero"><h2 class="v">Every script your program owns, and every rental book</h2>
 <p class="lead3">Keep a shelf list of your scripts with numbered copies and labels, check them out to students and teachers with due dates, and track the rental materials you get from MTI, Concord, Music Theatre International, Dramatists, Playscripts and other licensors: who has book #14, whether it’s been erased, and when the box ships back.</p>
 <p><button class="btn pri" id="signinBig">Sign in to start</button></p>
 <ul class="feat"><li>Number each copy and print QR labels for the inside cover</li><li>Hand out a class set in one step: paste the names, copies are assigned in order</li><li>Scan a label with a phone or a scanner to check a script out or in</li><li>Rental books: who has each number, what part they play, erased or not, and a return checklist</li><li>A Monday email to managers with overdue scripts and rentals due back</li></ul>
 <p class="note">Script Library keeps facts about your books, never the script files themselves.</p></section>`}
function startHTML(){return `<section class="hero"><h2 class="v">${libs.length?'Start or join another library':'Set up your script library'}</h2>
 <div class="sgrid"><div class="panel"><h3 style="margin-top:0">Start a library</h3><p class="note">You’ll be its manager. Add your scripts, then invite the rest of your team.</p><div class="tool"><input id="newLib" placeholder="e.g. Mayde Creek Theatre scripts" aria-label="Library name" style="flex:1"><button class="btn pri" id="newLibBtn">Start it</button></div></div>
 <div class="panel"><h3 style="margin-top:0">Join a library</h3><p class="note">Got a code from your teacher or director?</p><div class="tool"><input id="joinLib" placeholder="Code" aria-label="Join code" style="flex:1;text-transform:uppercase"><button class="btn pri" id="joinLibBtn">Join</button></div></div></div>
 ${libs.length?`<p><button class="btn" id="backLib">Back to ${esc(libs[0].name)}</button></p>`:''}</section>`}
// ---------- the shelf ----------
const hay=t=>low([t.title,t.author,t.data.kind,t.data.pub,t.data.cast,t.data.shelf,t.data.tags,t.data.isbn,isbnNorm(t.data.isbn),...copiesOf(t.id).map(c=>c.tag)].join(' '));
function shelfRows(){const q=low(st.q).split(/\s+/).filter(Boolean),qi=/^[\d\-\sXx]{10,17}$/.test(st.q.trim())&&isbnNorm(st.q);if(qi)return lib.titles.filter(t=>isbnNorm(t.data.isbn)===qi);return lib.titles.filter(t=>(st.kind==='all'||t.data.kind===st.kind)&&(!q.length||q.every(w=>hay(t).includes(w)))&&(st.avail==='all'||(st.avail==='in'?copiesOf(t.id).some(onShelf):st.avail==='wait'?t.data.ok===false:st.avail==='lock'?!!t.data.lock:copiesOf(t.id).some(isOut))))}
const ruleChip=t=>t.data.lock?`<span class="st st-lock">🔒 Managers only</span>`:t.data.ok===false?`<span class="st st-wait">Waiting for an okay</span>`:'';
function availTxt(t){const cs=copiesOf(t.id).filter(usable),n=cs.filter(c=>!isOut(c)).length,l=cs.filter(late).length;if(!cs.length)return '<span class="st st-lost">No copies</span>'+ruleChip(t);return `<span class="st ${n?'st-in':'st-out'}">${n} of ${cs.length} on the shelf</span>${l?` <span class="st st-late">${l} overdue</span>`:''}${ruleChip(t)}`}
function shelfHTML(){const L=shelfRows(),kinds=[...new Set(tKinds().concat(lib.titles.map(t=>t.data.kind)))].filter(k=>lib.titles.some(t=>t.data.kind===k));
 return `<div class="tool" style="margin-top:12px"><input id="q" type="search" placeholder="Search titles, authors, tags or a copy number" aria-label="Search" value="${esc(st.q)}" style="flex:1 1 22em">
  <select id="avail" aria-label="Show"><option value="all"${st.avail==='all'?' selected':''}>Every title</option><option value="in"${st.avail==='in'?' selected':''}>On the shelf now</option><option value="out"${st.avail==='out'?' selected':''}>With copies out</option>${lib.titles.some(t=>t.data.ok===false)||st.avail==='wait'?`<option value="wait"${st.avail==='wait'?' selected':''}>Waiting for an okay (${lib.titles.filter(t=>t.data.ok===false).length})</option>`:''}${lib.titles.some(t=>t.data.lock)||st.avail==='lock'?`<option value="lock"${st.avail==='lock'?' selected':''}>Managers only</option>`:''}</select>
  <button class="btn" id="scanBtn">Scan a label</button>${can('editor')?'<button class="btn" id="bcOpen">Add by barcode</button><button class="btn pri" id="addTitle">Add a title</button>':''}</div>
 ${can('manager')&&lib.titles.some(t=>t.data.ok===false)?`<p class="panel wait">${lib.titles.filter(t=>t.data.ok===false).length} title${lib.titles.filter(t=>t.data.ok===false).length===1?' is':'s are'} waiting for your okay before anyone can check ${lib.titles.filter(t=>t.data.ok===false).length===1?'it':'them'} out. ${st.avail==='wait'?`<button class="btn sm pri" id="okAll">Okay all ${L.length} shown</button>`:'<button class="btn sm" id="showWait">Show them</button>'}</p>`:''}
 ${kinds.length>1?`<div class="dchips">${[['all','All']].concat(kinds.map(k=>[k,k])).map(([k,l])=>`<button class="dchip${st.kind===k?' on':''}" data-kind="${esc(k)}">${esc(l)}${k!=='all'?` <small>${lib.titles.filter(t=>t.data.kind===k).length}</small>`:''}</button>`).join('')}</div>`:''}
 ${L.length?`<div class="tlist">${L.slice(0,st.more).map(t=>`<button class="tcard" data-title="${t.id}"><b>${esc(t.title)}</b><small>${esc([t.author,t.data.kind,t.data.cast&&'Cast '+t.data.cast,t.data.shelf&&'Shelf: '+t.data.shelf].filter(Boolean).join(' · '))}</small><span class="irow">${availTxt(t)}</span></button>`).join('')}</div>${L.length>st.more?`<p><button class="btn" id="more">Show more (${L.length-st.more} left)</button></p>`:''}`
  :lib.titles.length?'<p class="empty">Nothing matches. Try fewer words.</p>':`<p class="empty">No scripts yet. ${can('editor')?'Add your first title, or import your list from a spreadsheet.':'Ask a manager to add the library’s scripts.'}</p>`}
 ${can('editor')?`<p class="tool" style="margin-top:14px">${csvBtn('titles')}<button class="btn" id="lblOpen">Print labels</button><button class="btn" id="expCsv">Download the shelf list (.csv)</button><button class="btn" id="prShelf">Print the shelf list</button></p>`:''}`}
// ---------- the title editor ----------
let ed=null;
function openTitle(id,copyId){const t=id?titleOf(id):null;if(id&&!t){status('That title isn’t in this library any more.');return}
 ed=t?{id:t.id,title:t.title,author:t.author,data:Object.assign({},t.data),hist:null,hl:copyId||null}:{id:null,title:'',author:'',data:{kind:'Play'},copies:1,hist:null};paintTitle();const d=$('#itemDlg');try{if(!d.open)d.showModal()}catch(e){d.setAttribute('open','')}setTimeout(()=>{const f=copyId?document.querySelector(`[data-copy="${copyId}"]`):$(can('editor')?'#tTitle':'#iClose');if(f)f.focus();if(copyId&&f)f.scrollIntoView({block:'center'})},30)}
function paintTitle(){const e=ed,d=e.data,R=can('editor'),cs=e.id?copiesOf(e.id):[],F=(k,l,ph)=>`<label>${l}<input data-tf="${k}" id="tf_${k}" value="${esc(d[k]||'')}"${ph?` placeholder="${esc(ph)}"`:''}${R?'':' readonly'}></label>`;
 $('#itemBody').innerHTML=`<div class="ihead"><h2 id="tHead">${esc(e.title||'New title')}</h2></div>
 <fieldset class="iform"${R?'':' disabled'}><div class="fgrid"><label style="grid-column:1/-1">Title<input id="tTitle" value="${esc(e.title)}" placeholder="e.g. Our Town" required></label>
  <label>Author or writers<input id="tAuthor" value="${esc(e.author)}" placeholder="e.g. Thornton Wilder"></label><label>Kind${kindPick('tf_kind',tKinds(),d.kind||'Play','',!R)}</label>
  ${F('pub','Publisher or licensor','e.g. Samuel French, Dramatists')}${F('cast','Cast size','e.g. 6M 5W, flexible')}${F('shelf','Shelf or location','e.g. Drama room, shelf B')}${F('isbn','ISBN')}${F('ed','Edition')}${F('tags','Tags','e.g. UIL, classic, comedy')}
  ${e.id?'':`<label>Copies to add<input id="tCopies" type="number" min="0" max="200" value="${e.copies}"></label>`}</div>
  <label style="margin-top:8px">Notes<textarea data-tf="notes" id="tf_notes" rows="2"${R?'':' readonly'}>${esc(d.notes||'')}</textarea></label></fieldset>
 ${rulesHTML(e)}
 ${e.id?`<h3>Copies<span class="note"> ${cs.filter(onShelf).length} of ${cs.filter(usable).length} on the shelf</span></h3>${cs.length?`<div class="scroll"><table class="ctab"><thead><tr><th>Copy</th><th>Status</th><th>Condition</th>${R?'<th></th>':''}</tr></thead><tbody>${cs.map(c=>{const o=c.data.out;return `<tr data-copy="${c.id}" tabindex="-1" class="${e.hl===c.id?'hl':''}"><td><b>${esc(c.tag)}</b>${c.data.note?`<small>${esc(c.data.note)}</small>`:''}</td><td>${!usable(c)?`<span class="st st-lost">${CSTATE[c.state]}</span>`:o?`<span class="st ${late(c)?'st-late':'st-out'}">${o.who?'With '+esc(o.who):'Checked out'}${o.due?' · due '+fdate(o.due):''}</span>${o.grp?`<small>${esc(o.grp)}</small>`:''}`:'<span class="st st-in">On the shelf</span>'}</td><td>${esc([c.data.cond,c.state==='worn'?'worn':''].filter(Boolean).join(', '))}</td>${R?`<td class="rowact">${o?`<button class="btn sm" data-cin="${c.id}">Check in</button>`:usable(c)?`<button class="btn sm" data-cout="${c.id}">Check out</button>`:''}<button class="btn sm" data-cedit="${c.id}">Edit</button></td>`:''}</tr>`}).join('')}</tbody></table></div>`:'<p class="note">No copies yet.</p>'}
  ${R?`<p class="tool"><input id="addN" type="number" min="1" max="200" value="1" aria-label="How many copies" style="width:5em"><button class="btn" id="addCopies">Add copies</button><button class="btn" id="lblTitle">Print labels for this title</button><button class="btn" id="histBtn">Checkout history</button></p>${e.hist?histHTML(e.hist):''}`:''}`:''}
 <p class="err" id="iErr" role="alert"></p>
 <div class="dfoot">${R&&e.id?`<button class="btn dng" id="delTitle">Delete title</button>`:''}<span style="flex:1"></span><button class="btn" id="iClose">${R?'Cancel':'Close'}</button>${R?`<button class="btn pri" id="saveTitle">${e.id?'Save':'Add it'}</button>`:''}</div>`}
function rulesHTML(e){const d=e.data,M=can('manager'),pend=d.ok===false;
 if(!M){if(!e.id||(!d.lock&&!pend))return '';return `<p class="panel ${d.lock?'lockp':'wait'}"><b>${d.lock?'🔒 Only a manager can check this out.':'Waiting for a manager’s okay.'}</b> ${d.lock&&d.lockWhy?esc(d.lockWhy)+'. ':''}${pend?'Nobody can check it out until a manager okays it.':''}</p>`}
 return `<div class="panel rules"><h3 style="margin-top:0">Checking out</h3>${pend&&e.id?`<p class="wait"><b>Waiting for your okay.</b> Nobody but a manager can check it out until you okay it. <button class="btn sm pri" id="okTitle">Okay to check out</button></p>`:''}
  <label class="ck" style="min-height:0"><input type="checkbox" id="tLock"${d.lock?' checked':''}> Only managers can check this out (students and editors can’t, and it’s hidden from self checkout)</label>
  <label style="margin-top:6px">Why (they’ll see this)<input id="tLockWhy" value="${esc(d.lockWhy||'')}" placeholder="e.g. Mature content; ask Mr. Cobb"></label>
  ${d.okBy&&!pend?`<p class="note" style="margin:6px 0 0">Okayed by ${esc(d.okBy)}${d.okAt?' on '+ftime(d.okAt):''}.</p>`:''}${e.id&&!pend&&lib.settings.approve?'<p style="margin:6px 0 0"><button class="btn sm" id="unokTitle">Take back the okay</button></p>':''}</div>`}
const histHTML=h=>h.length?`<div class="scroll"><table class="ctab"><thead><tr><th>Copy</th><th>Who</th><th>Out</th><th>Due</th><th>Back</th></tr></thead><tbody>${h.map(l=>`<tr><td>${esc(l.tag)}</td><td>${esc(l.who||'(name cleared after a year)')}${l.grp?`<small>${esc(l.grp)}</small>`:''}</td><td>${ftime(l.out)}</td><td>${fdate(l.due)}</td><td>${l.back?ftime(l.back):'<b>Still out</b>'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="note">Nobody has checked this title out yet.</p>';
function readTitle(){const e=ed;e.title=$('#tTitle').value;e.author=$('#tAuthor').value;$$('#itemBody [data-tf]').forEach(t=>{e.data[t.dataset.tf]=t.value});if($('#tf_kind'))e.data.kind=kindVal('tf_kind');const lk=$('#tLock');if(lk){e.data.lock=lk.checked;e.data.lockWhy=$('#tLockWhy').value}const n=$('#tCopies');if(n)e.copies=Math.max(0,Math.min(200,Math.round(+n.value)||0));return e}
async function saveTitle(){const e=readTitle();if(!e.title.trim()){$('#iErr').textContent='Type the title first.';$('#tTitle').focus();return}const ni=isbnNorm(e.data.isbn);if(ni)e.data.isbn=ni;
 try{const d=e.id?await api('PUT',`/sl/${lib.id}/titles/${e.id}`,{title:e.title,author:e.author,data:e.data}):await api('POST',`/sl/${lib.id}/titles`,{title:e.title,author:e.author,data:e.data,copies:e.copies});
  setLib(d.lib,true);$('#itemDlg').close();ed=null;renderTab();status(e.id?'Saved':`Added ${e.title}${e.copies?` with ${e.copies} cop${e.copies===1?'y':'ies'}`:''}`);if(e.fromScan){const t=lib.titles.find(x=>!e.id&&x.title===e.title.trim());bc.log=[];openBarcode();bcSay(`Added <b>${esc(e.title)}</b>${e.copies?` with ${e.copies} cop${e.copies===1?'y':'ies'}`:''}. Scan the next book.`)}}catch(x){$('#iErr').textContent=x.message}}
function editCopy(c){openDlg(`<h2>Copy ${esc(c.tag)}</h2><div class="fgrid"><label>Copy number<input id="cTag" value="${esc(c.tag)}"></label><label>Condition<select id="cCond"><option value="">—</option>${CONDS.map(k=>`<option${c.data.cond===k?' selected':''}>${k}</option>`).join('')}</select></label>
 <label>Status<select id="cState">${Object.entries(CSTATE).map(([k,l])=>`<option value="${k}"${c.state===k?' selected':''}>${l}</option>`).join('')}</select></label><label>Came from<input id="cSrc" value="${esc(c.data.src||'')}" placeholder="Bought, donated…"></label><label>Cost<input id="cCost" inputmode="decimal" value="${esc(c.data.cost||'')}"></label><label>Date it came in<input id="cGot" type="date" value="${esc(c.data.got||'')}"></label></div>
 <label style="margin-top:8px">Note<input id="cNote" value="${esc(c.data.note||'')}" placeholder="e.g. Highlighted for Emily"></label><p class="err" id="cErr"></p>
 <div class="dfoot">${isOut(c)?'':`<button class="btn dng" data-cdel="${c.id}">Delete copy</button>`}<span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" data-csave="${c.id}">Save</button></div>`)}
