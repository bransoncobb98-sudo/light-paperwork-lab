// ---------- Theatre Inventory: core, sign-in, stock list and the item editor ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API=(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\.)(mytheatrelabs|mchstheatre)\.com$/.test(location.hostname)?'https://api.mytheatrelabs.com':''})();
const APP='inv',low=s=>String(s||'').toLowerCase().trim(),today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const DEPTS=[['costume','Costumes','#984ca8'],['props','Props','#557340'],['furniture','Furniture','#7a5a3c'],['scenic','Scenic','#527165'],['lighting','Lighting','#ab5030'],['sound','Sound','#487083'],['rigging','Rigging','#2a3e48'],['wigs','Makeup & wigs','#532d5b'],['tools','Tools & shop','#4659b0'],['other','Other','#5c6178']];
const DEPT=Object.fromEntries(DEPTS.map(d=>[d[0],d]));
const STATE={ok:'In good shape',repair:'Needs repair',lost:'Lost',retired:'Retired'};
const CONDS=['New','Excellent','Good','Fair','Poor'];
const UNITN={day:'day',week:'week',run:'run of the show',flat:'flat fee'};
const FL={cat:'Type',size:'Size',cut:'Cut',period:'Period or era',color:'Color',fabric:'Fabric',care:'Care',mat:'Material',dims:'Size (W × D × H)',style:'Style',mfr:'Make',model:'Model',serial:'Serial number',lens:'Lens or beam angle',watt:'Watts',wll:'Working load limit',len:'Length',insp:'Last inspected',src:'Came from',bought:'Date it came in',svc:'Next service or inspection'};
const FDATE=new Set(['insp','bought','svc']);
const DF={costume:['cat','size','cut','period','color','fabric','care'],props:['cat','period','color','mat','dims'],furniture:['cat','period','style','color','mat','dims'],scenic:['cat','dims','mat','color'],
 lighting:['cat','mfr','model','lens','watt','serial'],sound:['cat','mfr','model','serial'],rigging:['cat','wll','len','insp','mfr','serial'],wigs:['cat','color','len','style','period'],tools:['cat','mfr','model','serial'],other:['cat','color','dims']};
const CATS={costume:['Shirt or blouse','Bodice','Vest','Jacket','Coat','Suit','Dress','Gown','Skirt','Pants','Shorts','Underpinnings','Robe','Uniform','Hat','Shoes','Gloves','Accessory','Jewelry'],
 props:['Hand prop','Set prop','Set dressing','Consumable','Stage weapon','Fake food','Paper prop','Luggage','Lamp'],furniture:['Chair','Table','Sofa','Bench','Stool','Desk','Bed','Cabinet','Shelf','Rug'],
 scenic:['Flat','Platform','Step unit','Wagon','Drop','Ramp','Column','Door unit','Window unit','Hardware'],lighting:['Ellipsoidal','PAR','Fresnel','LED wash','Moving light','Strip or cyc light','Followspot','Practical','Console','Dimmer','Cable','Accessory'],
 sound:['Wireless mic','Wired mic','Speaker','Monitor','Mixer','Amplifier','Playback','Cable','Stand','DI box','Intercom'],rigging:['Shackle','Wire rope','Span set','Chain hoist','Truss','Clamp','Batten hardware','Fall arrest'],
 wigs:['Wig','Facial hair','Hairpiece','Makeup','Prosthetic'],tools:['Power tool','Hand tool','Saw','Drill or driver','Ladder','Lift','Sewing machine','Serger','Steamer','Iron'],other:[]};
const OPTS={cut:['Women’s','Men’s','Unisex','Children’s']};
const MEASN=[['chest','Chest or bust'],['waist','Waist'],['hip','Hips'],['inseam','Inseam'],['neck','Neck'],['sleeve','Sleeve'],['girth','Girth'],['length','Back length'],['head','Head'],['shoe','Shoe']];
let acct={},cfg=null,orgs=null,org=null,tab='stock',busy=false;
try{acct=JSON.parse(localStorage.getItem('lpw.acct')||'{}')||{}}catch(e){acct={}}
const st={dept:'all',q:'',filt:'all',loc:'',view:'grid',sel:new Set(),more:120,rf:'open',nf:'open',fit:null,stats:null};
let ed=null,edLog=null,edPend=[],rCur=null,nCur=null,pubMode=null;
function status(t){const s=$('#status');if(s)s.textContent=t||''}
const money=n=>(n<0?'−':'')+'$'+Math.abs(Number(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fdate=s=>{if(!s)return '';const d=new Date(s+'T12:00');return isNaN(d)?s:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
const ftime=t=>t?new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}):'';
const role=()=>org?org.role:'viewer',can=r=>({viewer:0,editor:1,manager:2})[role()]>=({viewer:0,editor:1,manager:2})[r];
const photoURL=(id,t)=>API+'/inv/p/'+encodeURIComponent(id)+(t?'.t':'');
const itemURL=it=>`${location.origin}${location.pathname}?org=${encodeURIComponent(org.id)}&item=${encodeURIComponent(it.id)}`;

async function api(m,p,b){const r=await fetch(API+p,{method:m,headers:Object.assign({'Content-Type':'application/json'},acct.token?{Authorization:'Bearer '+acct.token}:{}),body:b?JSON.stringify(b):undefined});let d={};try{d=await r.json()}catch(e){}
 if(r.status===401&&acct.token&&!p.startsWith('/auth')&&!pubMode){signedOut('Your sign-in expired. Sign in again.')}
 if(!r.ok){const e=new Error(d.error||('Server error '+r.status));e.status=r.status;e.data=d;throw e}return d}
function signedOut(m){acct={};try{localStorage.removeItem('lpw.acct')}catch(e){}orgs=null;org=null;render();if(m)status(m)}
// ---------- sign in (same account as every lab) ----------
let gisLoaded=false;
function openSignin(){const d=$('#signin');$('#sinErr').textContent='';$('#codeRow').hidden=true;const g=cfg&&cfg.google_client_id,e=cfg&&cfg.email;$('#gwrap').hidden=!g;$('#ewrap').hidden=!e;$('#orline').hidden=!(g&&e);
 if(!cfg)$('#sinErr').textContent='Can’t reach the server right now. Try again in a minute.';
 if(g&&!gisLoaded){gisLoaded=true;const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{try{google.accounts.id.initialize({client_id:g,callback:x=>finishSignin(api('POST','/auth/google',{credential:x.credential}))});google.accounts.id.renderButton($('#gbtn'),{theme:'outline',size:'large',width:300})}catch(err){$('#gnote').hidden=false}};s.onerror=()=>{$('#gnote').hidden=false};document.head.appendChild(s)}
 try{d.showModal()}catch(err){d.setAttribute('open','')}setTimeout(()=>{if(e&&!g)$('#em').focus()},50)}
async function finishSignin(p){$('#sinErr').textContent='Signing in…';try{const d=await p;acct={token:d.token,user:d.user};try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}$('#signin').close();await loadOrgs()}catch(e){$('#sinErr').textContent=e.message||'Sign-in failed.'}}
function acctUI(){const on=!!API&&!pubMode;$('#signinBtn').hidden=!on||!!acct.user;$('#acctMenu').hidden=!acct.user||!!pubMode;if(acct.user){$('#acctName').textContent=(acct.user.name||acct.user.email.split('@')[0]).split(' ')[0];$('#acctEmail').textContent=/@lms\.invalid$/.test(acct.user.email)?'Signed in through your school’s LMS':'Signed in as '+acct.user.email}}

// ---------- loading ----------
async function loadOrgs(pick){render();if(!acct.user)return;status('Loading…');
 try{orgs=(await api('GET','/inv')).orgs;status('');let id=pick||(()=>{try{return localStorage.getItem('inv.org')}catch(e){return null}})();if(!orgs.some(o=>o.id===id))id=orgs[0]&&orgs[0].id;if(id)await openOrg(id);else render()}
 catch(e){status(e.status===401?'':'Couldn’t load your inventories: '+e.message);render()}}
async function openOrg(id,keep){try{const d=await api('GET','/inv/'+encodeURIComponent(id));org=d.org;try{localStorage.setItem('inv.org',id)}catch(e){}if(!keep){st.sel.clear();rCur=nCur=null;try{const c=JSON.parse(localStorage.getItem('inv.count.'+org.id)||'null');st.count=c&&Array.isArray(c.found)&&can('editor')?c:null}catch(x){st.count=null}if(st.count)tab='stock';if(!can('editor')&&!['stock','out','reports'].includes(tab))tab='stock'}status('')}catch(e){status(e.message);if(e.status===403||e.status===404){try{localStorage.removeItem('inv.org')}catch(x){}org=null}}render()}
const reload=()=>org&&openOrg(org.id,true);
const item=id=>org&&org.items.find(i=>i.id===id);
const outsOf=it=>(it.data.outs||[]);
const outQty=it=>outsOf(it).reduce((t,x)=>t+x.qty,0);
const availOf=it=>Math.max(0,it.qty-outQty(it));
const overdue=x=>x.due&&x.due<today();

// ---------- page frame ----------
function render(){acctUI();const m=$('#main');if(pubMode){renderPublic();return}
 if(!API){m.innerHTML='<div class="panel"><p>This page needs the labs’ server, which isn’t set up here.</p></div>';return}
 if(!acct.user){m.innerHTML=heroHTML();return}
 if(!orgs){m.innerHTML='<p class="note">Loading…</p>';return}
 if(!org){m.innerHTML=startHTML();return}
 const T=[['stock','Stock'],['out','Checked out'],...(can('editor')?[['rentals','Rentals & reservations']]:[]),...(can('manager')?[['invoices','Invoices']]:[]),['reports','Reports'],...(can('manager')?[['settings','Settings']]:[['settings','Team']])];
 const nOut=org.items.reduce((t,i)=>t+outsOf(i).length,0),nReq=(org.rentals||[]).filter(r=>r.status==='request').length,nSig=(org.rentals||[]).filter(r=>r.status==='signed').length;
 m.innerHTML=`<div class="orgbar"><div><p class="app" style="color:var(--mut);margin:0">${orgs.length>1?`<select id="orgPick" aria-label="Inventory">${orgs.map(o=>`<option value="${o.id}"${o.id===org.id?' selected':''}>${esc(o.name)}</option>`).join('')}<option value="+">Start or join another…</option></select>`:`<button class="tutlink" id="orgMore">Start or join another inventory</button>`}</p>
  <h2 class="v" style="margin:2px 0 0">${esc(org.name)}</h2><p class="note" style="margin:0">${org.items.length} item${org.items.length===1?'':'s'} · you’re ${role()==='manager'?'a manager':role()==='editor'?'an editor':'a viewer'}${role()==='viewer'?' (ask a manager if you need to make changes)':''}</p></div>
  <span class="tool" style="margin:0">${can('editor')?`<button class="btn pri" id="addItem">Add an item</button><button class="btn" id="quickAdd">Quick add</button><button class="btn" id="countBtn">Count</button>`:''}<button class="btn" id="scanBtn">Scan a label</button></span></div>
 <nav class="tabs" role="tablist">${T.map(([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${l}${k==='out'&&nOut?` <span class="badge">${nOut}</span>`:''}${k==='rentals'&&nReq+nSig?` <span class="badge">${nReq+nSig}</span>`:''}</button>`).join('')}</nav>
 <div id="tabBody" class="tabbody">${tabHTML()}</div>`;
 afterRender()}
function renderTab(){const b=$('#tabBody');if(b){b.innerHTML=tabHTML();afterRender()}else render()}
function tabHTML(){if(tab==='out')return outHTML();if(tab==='rentals')return rentalsHTML();if(tab==='invoices')return invoicesHTML();if(tab==='reports')return reportsHTML();if(tab==='settings')return settingsHTML();return stockHTML()}
function heroHTML(){return `<section class="hero"><h2 class="v">One inventory for the whole theatre</h2>
 <p>Costumes, props, furniture, scenic stock, lighting and sound gear, rigging, wigs and tools, in one list your whole team can search, with pictures, sizes, locations and QR labels.</p>
 <ul class="feat"><li><b>Check things out</b> to a show or a person, and see what’s overdue.</li><li><b>Rent and loan</b> to other schools and theatres, with an agreement the renter signs online.</li><li><b>Invoice</b> rentals, late returns and damage, and record payments.</li><li><b>Track what you borrow</b> from other theatres and when it goes back.</li><li><b>Share a public catalog</b> so others can browse and ask to rent.</li></ul>
 <p><button class="btn pri" id="signinBig">Sign in to start</button> <span class="note">It’s free, and it’s the same account as the labs.</span></p></section>`}
function startHTML(){return `<section class="hero"><h2 class="v">${orgs.length?'Start or join another inventory':'Set up your inventory'}</h2>
 <div class="cols2"><div class="panel"><h3 style="margin-top:0">Start one</h3><p class="note">For your theatre or program. You’ll be its manager, and you can invite your team with a code.</p><span class="joinrow"><input id="newOrg" placeholder="e.g. Mayde Creek Theatre" maxlength="120" aria-label="Inventory name"><button class="btn pri" id="newOrgBtn">Start</button></span></div>
 <div class="panel"><h3 style="margin-top:0">Join one</h3><p class="note">Got a code from your director or a manager? You’ll join as a viewer, and a manager can let you make changes.</p><span class="joinrow"><input id="joinOrg" placeholder="Code" maxlength="8" autocapitalize="characters" aria-label="Join code"><button class="btn" id="joinOrgBtn">Join</button></span></div></div>
 ${orgs.length?`<p><button class="btn" id="backOrg">Back to ${esc((orgs.find(o=>o.id===(()=>{try{return localStorage.getItem('inv.org')}catch(e){}})())||orgs[0]).name)}</button></p>`:''}</section>`}

// ---------- stock ----------
const depts=()=>DEPTS.filter(d=>org.items.some(i=>i.dept===d[0]&&i.state!=='retired')||st.dept===d[0]);
const deptsOn=cur=>DEPTS.filter(d=>!org.settings.depts||org.settings.depts.includes(d[0])||d[0]===cur);
const sumOf=it=>{const d=it.data,b=[d.cat,d.size&&'Size '+d.size,d.cut,d.period,[d.mfr,d.model].filter(Boolean).join(' '),d.color,d.dims].filter(Boolean);return b.slice(0,3).join(' · ')};
const hay=it=>low([it.name,it.tag,DEPT[it.dept][1],...Object.entries(it.data).filter(([k,v])=>typeof v==='string'&&k!=='priv').map(x=>x[1]),...outsOf(it).map(x=>x.to)].join(' '));
function filtered(){const q=low(st.q).split(/\s+/).filter(Boolean);return org.items.filter(it=>(st.dept==='all'||it.dept===st.dept)&&(!st.loc||(it.data.loc||'')===st.loc)&&
 (st.filt==='all'?it.state!=='retired':st.filt==='in'?it.state==='ok'&&availOf(it)>0:st.filt==='out'?outQty(it)>0:st.filt==='pub'?it.public:it.state===st.filt)&&(!q.length||(h=>q.every(w=>h.includes(w)))(hay(it))))}
const kitTxt=it=>it.data.kit?`<small class="kitl">📦 Kit or bin · ${kidsOf(it.id).length} inside</small>`:it.data.parent&&item(it.data.parent)?`<small class="kitl">In ${esc(item(it.data.parent).name)}</small>`:'';
const thumb=(it,cls='')=>it.data.photos&&it.data.photos.length?`<img class="th ${cls}" src="${esc(photoURL(it.data.photos[0],1))}" alt="" loading="lazy">`:`<span class="th ph ${cls}" style="--dc:${DEPT[it.dept][2]}">${esc(DEPT[it.dept][1][0])}</span>`;
const availTxt=it=>it.state!=='ok'?`<span class="st st-${it.state}">${STATE[it.state]}</span>`:outQty(it)?(it.qty>1?`<span class="st st-out">${availOf(it)} of ${it.qty} in</span>`:`<span class="st st-out">Out${outsOf(it)[0]?' · '+esc(outsOf(it)[0].to):''}</span>`):`<span class="st st-in">${it.qty>1?it.qty+' in':'In'}</span>`;
function stockHTML(){if(st.count)return countHTML();const L0=filtered(),fits=st.fit?new Map(L0.filter(i=>i.dept==='costume').map(i=>[i.id,fitOf(i.data.m,st.fit)])):null,L=fits?L0.filter(i=>i.dept==='costume').sort((a,b)=>{const f=x=>{const r=fits.get(x.id);return (r?{good:0,alter:20,no:60}[r.level]+r.score:45)+(availOf(x)?0:100)};return f(a)-f(b)}):L0,locs=[...new Set(org.items.map(i=>i.data.loc).filter(Boolean))].sort(),show=L.slice(0,st.more),n=st.sel.size,cnt=d=>org.items.filter(i=>i.dept===d&&i.state!=='retired').length;
 if(!org.items.length)return `<div class="panel empty"><h3 style="margin-top:0">Your stock list is empty</h3><p>${can('editor')?'Add your first item, or bring in a spreadsheet you already keep.':'A manager or editor hasn’t added anything yet.'}</p>${can('editor')?`<p class="tool"><button class="btn pri" id="addItem2">Add an item</button>${csvBtn('items','Import from a spreadsheet')}</p>`:''}</div>`;
 return `<div class="tool sbar"><input type="search" id="q" value="${esc(st.q)}" placeholder="Search names, tags, sizes, colors, locations…" aria-label="Search" style="flex:1 1 18em">
  <select id="filt" aria-label="Show">${[['all','Everything (not retired)'],['in','Available now'],['out','Checked out'],['repair','Needs repair'],['lost','Lost'],['retired','Retired'],['pub','In the public catalog']].map(([k,l])=>`<option value="${k}"${st.filt===k?' selected':''}>${l}</option>`).join('')}</select>
  ${locs.length?`<select id="locf" aria-label="Location"><option value="">Every location</option>${locs.map(l=>`<option${st.loc===l?' selected':''}>${esc(l)}</option>`).join('')}</select>`:''}
  <button class="btn" id="fitBtn">Find a fit</button><span class="seg" role="group" aria-label="View"><button data-view="grid" aria-pressed="${st.view==='grid'}">Cards</button><button data-view="list" aria-pressed="${st.view==='list'}">List</button></span></div>
 <div class="dchips"><button class="dchip${st.dept==='all'?' on':''}" data-dept="all">All <small>${org.items.filter(i=>i.state!=='retired').length}</small></button>${depts().map(([k,l,c])=>`<button class="dchip${st.dept===k?' on':''}" data-dept="${k}" style="--dc:${c}">${l} <small>${cnt(k)}</small></button>`).join('')}</div>
 ${st.fit?`<div class="panel fitbar"><span>Costumes ranked by fit for <b>${esc(Object.entries(st.fit).filter(([k,v])=>v).map(([k,v])=>FIT_KEYS.find(f=>f[0]===k)[2].toLowerCase()+' '+v).join(', '))}</b>. Garments without measurements come after the ones that fit.</span><button class="btn sm" id="fitBtn2">Change</button><button class="btn sm" id="fitClear">Clear</button></div>`:''}
 ${n?`<div class="selbar" role="region" aria-label="Selected items"><b>${n} selected</b>${can('editor')?`<button class="btn sm" id="bOut">Check out</button>`:''}${can('editor')?`<button class="btn sm" id="bRent">${can('manager')?'Add to a rental or reservation':'Reserve for a show'}</button><button class="btn sm" id="bKit">Put in a kit or bin…</button>`:''}<button class="btn sm" id="bLabels">Print labels</button>${can('editor')?`<button class="btn sm" id="bMove">Move to…</button><button class="btn sm" id="bPub">Public catalog…</button><button class="btn sm" id="bState">Mark as…</button>`:''}${can('manager')?`<button class="btn sm dng" id="bDel">Delete</button>`:''}<button class="tutlink" id="bClear">Clear</button></div>`:''}
 <p class="note" style="margin:6px 0">${L.length===org.items.length?'':`${L.length} of ${org.items.length} items · `}<button class="tutlink" id="selAll">${L.length&&L.every(i=>st.sel.has(i.id))?'Unselect':'Select'} all ${L.length}</button>${can('editor')?` · ${csvBtn('items','Import from a spreadsheet').replace('class="btn"','class="tutlink"')}`:''} · <button class="tutlink" id="csvOut">Download as a spreadsheet</button></p>
 ${!L.length?'<p class="note">Nothing matches. Try fewer words or another department.</p>':st.view==='grid'?`<div class="igrid">${show.map(it=>`<article class="icard${st.sel.has(it.id)?' sel':''}" data-open="${it.id}"><label class="pick" title="Select"><input type="checkbox" data-sel="${it.id}"${st.sel.has(it.id)?' checked':''} aria-label="Select ${esc(it.name)}"></label>${thumb(it)}<div class="ib"><b><button class="linkbtn" data-open="${it.id}">${esc(it.name)}</button></b><small>${esc(it.tag)} · ${esc(DEPT[it.dept][1])}</small><small>${esc(sumOf(it))}</small>${kitTxt(it)}${fits&&fits.get(it.id)?`<small><span class="fitb fit-${fits.get(it.id).level}">${FIT_LABEL[fits.get(it.id).level]}</span> ${esc(fits.get(it.id).notes.join(' · '))}</small>`:fits?'<small>No garment measurements yet</small>':''}<span class="irow">${availTxt(it)}${it.data.loc?`<small class="loc">${esc(it.data.loc)}</small>`:''}</span></div></article>`).join('')}</div>`
 :`<div class="scroll"><table class="atable ilist"><thead><tr><th style="width:2em"></th><th></th><th>Item</th><th>Tag</th><th>Department</th><th>Details</th><th>Location</th><th>Status</th>${can('editor')?'<th class="r">Value</th>':''}</tr></thead><tbody>${show.map(it=>`<tr data-open="${it.id}"${st.sel.has(it.id)?' class="sel"':''}><td><input type="checkbox" data-sel="${it.id}"${st.sel.has(it.id)?' checked':''} aria-label="Select ${esc(it.name)}"></td><td>${thumb(it,'sm')}</td><td><b><button class="linkbtn" data-open="${it.id}">${esc(it.name)}</button></b>${it.qty>1?` <small>× ${it.qty}</small>`:''}</td><td>${esc(it.tag)}</td><td>${esc(DEPT[it.dept][1])}</td><td>${esc(sumOf(it))}</td><td>${esc(it.data.loc||'')}</td><td>${availTxt(it)}</td>${can('editor')?`<td class="r">${it.data.val?money(it.data.val*it.qty):''}</td>`:''}</tr>`).join('')}</tbody></table></div>`}
 ${L.length>st.more?`<p><button class="btn" id="more">Show ${Math.min(240,L.length-st.more)} more</button></p>`:''}`}

// ---------- the item editor ----------
function openItem(id,dept){const it=id?item(id):null;if(id&&!it){status('That item isn’t in this inventory any more.');return}
 ed=it?JSON.parse(JSON.stringify(it)):{id:null,name:'',tag:'',dept:dept||(st.dept!=='all'?st.dept:'costume'),qty:1,state:'ok',public:false,data:{rateU:'week',photos:[],outs:[]}};edLog=null;edPend=[];paintItem();
 const d=$('#itemDlg');try{d.showModal()}catch(e){d.setAttribute('open','')}if(!id)setTimeout(()=>$('#iName')&&$('#iName').focus(),40);
 if(id)api('GET',`/inv/${org.id}/items/${id}/log`).then(r=>{if(ed&&ed.id===id){edLog=r.log;const h=$('#iLog');if(h)h.innerHTML=logHTML()}}).catch(()=>{})}
const logHTML=()=>edLog?edLog.length?`<ul class="log">${edLog.map(l=>`<li><small>${esc(ftime(l.at))} · ${esc(l.who)}</small> ${esc(l.what)}</li>`).join('')}</ul>`:'<p class="note">Nothing yet.</p>':'<p class="note">Loading…</p>';
function fieldHTML(k,v,dept){const id='f_'+k,lab=FL[k];
 if(FDATE.has(k))return `<label>${lab}<input type="date" data-if="d.${k}" value="${esc(v||'')}"></label>`;
 if(OPTS[k])return `<label>${lab}<select data-if="d.${k}"><option value=""></option>${OPTS[k].map(o=>`<option${v===o?' selected':''}>${o}</option>`).join('')}</select></label>`;
 const list=k==='cat'?CATS[dept]:null;return `<label>${lab}<input data-if="d.${k}" value="${esc(v||'')}" maxlength="200"${list&&list.length?` list="dl_${dept}"`:''}></label>`}
function paintItem(){const e=ed,d=e.data,R=can('editor'),locs=(org.settings.locs||[]).map(l=>l.name),ph=(d.photos||[]).map(p=>({id:p,src:photoURL(p)})).concat(edPend.map((p,i)=>({pend:i,src:p.img})));
 $('#itemBody').innerHTML=`<div class="ihead"><h2 style="margin:0">${e.id?esc(e.name||'Item'):'New item'}</h2>${e.id?`<span class="note">${esc(e.tag)}</span>`:''}<button class="btn sm" id="iX" style="margin-left:auto">Close</button></div>
 <fieldset class="iform"${R?'':' disabled'}><div class="icols"><div class="iphotos">${ph.map(p=>`<figure><img src="${esc(p.src)}" alt="" data-zoom="${esc(p.src)}">${R?`<button class="btn sm" ${p.pend!=null?`data-ppdel="${p.pend}"`:`data-pdel="${p.id}"`} aria-label="Delete this picture">Delete</button>`:''}</figure>`).join('')}
  ${R&&ph.length<4?`<label class="btn addph">Add a picture<input type="file" id="iPhoto" accept="image/*" hidden></label><p class="note">Up to 4. Pictures are shrunk before they upload.</p>`:''}
  ${e.id?`<div class="qrbox">${qrSVG(itemURL(e),96)}<small>Scan to open this item</small></div>`:''}</div>
 <div><div class="fgrid">
  <label style="grid-column:1/-1">Name<input id="iName" data-if="name" value="${esc(e.name)}" maxlength="160" placeholder="e.g. Blue Victorian bodice"></label>
  <label>Department<select data-if="dept" id="iDept">${deptsOn(e.dept).map(([k,l])=>`<option value="${k}"${e.dept===k?' selected':''}>${l}</option>`).join('')}</select></label>
  <label>Tag or barcode<input data-if="tag" value="${esc(e.tag)}" maxlength="40" placeholder="${e.id?'':'Filled in for you'}"></label>
  <label>How many<input type="number" min="1" max="99999" data-if="qty" value="${e.qty}"></label>
  <label>Status<select data-if="state">${Object.entries(STATE).map(([k,l])=>`<option value="${k}"${e.state===k?' selected':''}>${l}</option>`).join('')}</select></label>
  <label>Condition<select data-if="d.cond"><option value=""></option>${CONDS.map(c=>`<option${d.cond===c?' selected':''}>${c}</option>`).join('')}</select></label>
  <label>Location<input data-if="d.loc" value="${esc(d.loc||'')}" maxlength="200" list="dl_locs" placeholder="e.g. Costume loft, rack B"></label>${fieldHTML('svc',d.svc,e.dept)}</div>
 <h3>${esc(DEPT[e.dept][1])} details</h3><div class="fgrid">${DF[e.dept].map(k=>fieldHTML(k,d[k],e.dept)).join('')}</div>
 ${e.dept==='costume'?`<h3>Measurements <span class="note">of the garment, for fitting</span></h3><div class="fgrid mgrid">${MEASN.map(([k,l])=>`<label>${l}<input data-if="m.${k}" value="${esc((d.m||{})[k]||'')}" maxlength="20" inputmode="decimal"></label>`).join('')}</div>`:''}
 <h3>Value and renting</h3><div class="fgrid">
  <label>Replacement value (each)<input data-if="d.val" value="${d.val??''}" inputmode="decimal" placeholder="$"></label>
  ${R?`<label>What it cost (each)<input data-if="d.cost" value="${d.cost??''}" inputmode="decimal" placeholder="$"></label>`:''}
  <label>Rental rate<input data-if="d.rate" value="${d.rate??''}" inputmode="decimal" placeholder="$"></label>
  <label>Per<select data-if="d.rateU">${Object.entries(UNITN).map(([k,l])=>`<option value="${k}"${(d.rateU||'week')===k?' selected':''}>${l}</option>`).join('')}</select></label>
  ${fieldHTML('src',d.src,e.dept)}${fieldHTML('bought',d.bought,e.dept)}</div>
 <h3>Kits and bins</h3><div class="fgrid"><label class="ck" style="grid-column:1/-1"><input type="checkbox" data-if="d.kit"${d.kit?' checked':''}> This is a kit or bin: it holds other items</label>
  <label style="grid-column:1/-1">Kept in<select data-if="d.parent"><option value="">Not in a kit or bin</option>${org.items.filter(i=>i.data.kit&&i.id!==e.id).map(i=>`<option value="${i.id}"${d.parent===i.id?' selected':''}>${esc(i.name)} (${esc(i.tag)})</option>`).join('')}</select></label></div>
 ${e.id&&d.kit?`<p class="note" style="margin:4px 0 0">Inside: ${kidsOf(e.id).length?kidsOf(e.id).map(k=>`<button class="tutlink" data-open="${k.id}">${esc(k.name)}</button>`).join(', '):'nothing yet. On the Stock page, select items and choose Put in a kit or bin.'} Checking out the kit checks out everything inside.</p>`:''}
 <label class="ck"><input type="checkbox" data-if="public"${e.public?' checked':''}> Show in the public catalog${org.pub?'':' <small class="note">(turn the catalog on in Settings)</small>'}</label>
 <label>Public description <small class="note">shown in the catalog</small><textarea data-if="d.desc" rows="2" maxlength="600">${esc(d.desc||'')}</textarea></label>
 <label>Notes<textarea data-if="d.notes" rows="3" maxlength="3000">${esc(d.notes||'')}</textarea></label>
 ${R?`<label>Private notes <small class="note">only editors and managers see these</small><textarea data-if="d.priv" rows="2" maxlength="2000">${esc(d.priv||'')}</textarea></label>`:''}
 </div></div></fieldset>
 ${e.id?`<h3>Where it is</h3>${outsOf(e).length?`<ul class="outs">${outsOf(e).map(x=>`<li${overdue(x)?' class="late"':''}><span><b>${x.qty>1?x.qty+' × ':''}${esc(x.to)}</b><small>Out since ${esc(ftime(x.at))} by ${esc(x.by||'')}${x.due?' · due '+esc(fdate(x.due)):''}${overdue(x)?' · overdue':''}${x.note?' · '+esc(x.note):''}</small></span>${x.r?`<button class="btn sm" data-ropen="${x.r}">Open the rental</button>`:R?`<button class="btn sm" data-cin="${x.id}">Check in</button>`:''}</li>`).join('')}</ul>`:`<p class="note" style="margin:0">${e.qty>1?'All '+e.qty+' are':'It’s'} in${d.loc?' at '+esc(d.loc):''}.</p>`}
  ${R&&availOf(e)>0&&e.state==='ok'?`<p class="tool" style="margin-top:6px"><button class="btn sm" id="iOut">Check out</button></p>`:''}
  ${bookings(e.id).length?`<h3>Booked</h3><ul class="outs">${bookings(e.id).map(r=>`<li><span><b>${esc(r.kind==='hold'?(r.data.show||'Reserved'):(r.data.who.org||r.data.who.name||''))}</b><small>${esc(r.num)} · ${esc(KIND[r.kind])} · ${esc(fdate(r.data.out))} to ${esc(fdate(r.data.due))}</small></span>${can('editor')?`<button class="btn sm" data-ropen="${r.id}">Open</button>`:''}</li>`).join('')}</ul>`:''}
  <h3>Maintenance${d.svc?` <span class="note">next due ${esc(fdate(d.svc))}${d.svc<today()?' · <b class="lateb">overdue</b>':''}</span>`:''}</h3>${(d.maint||[]).length?`<ul class="outs maint">${d.maint.map(x=>`<li><span><b>${esc(x.what)}</b><small>${esc(fdate(x.date))}${x.by?' · '+esc(x.by):''}${x.cost?' · '+money(x.cost):''}</small></span>${R?`<button class="btn sm" data-mdel2="${x.id}" aria-label="Remove">✕</button>`:''}</li>`).join('')}</ul>`:'<p class="note" style="margin:0">Nothing logged yet: cleaning, repairs, lamp changes, inspections.</p>'}
  ${R?`<div class="payrow mrow"><label>Date<input type="date" id="mDate" value="${today()}"></label><label style="flex:3 1 16em">What was done<input id="mWhat" maxlength="300" placeholder="e.g. Replaced the zipper, new lamp, annual inspection"></label><label>Cost<input id="mCost" inputmode="decimal" placeholder="$"></label>${e.state==='repair'?'<label class="ck" style="flex:none"><input type="checkbox" id="mFixed" checked> It’s fixed</label>':''}<button class="btn" id="mAdd">Log it</button></div>`:''}
  <details class="ilog"><summary>History</summary><div id="iLog">${logHTML()}</div></details>`:''}
 <p class="err" id="iErr" aria-live="polite"></p>
 <div class="dfoot">${e.id&&can('manager')?`<button class="btn dng" id="iDel">Delete</button>`:''}${e.id?`<button class="btn" id="iLabel">Print a label</button>${R?`<button class="btn" id="iCopy">Make a copy</button>`:''}`:''}<span style="flex:1"></span><button class="btn" id="iCancel">${R?'Cancel':'Close'}</button>${R?`<button class="btn pri" id="iSave">${e.id?'Save':'Add it'}</button>`:''}</div>
 <datalist id="dl_${e.dept}">${(CATS[e.dept]||[]).map(c=>`<option value="${esc(c)}">`).join('')}</datalist><datalist id="dl_locs">${[...new Set(locs.concat(org.items.map(i=>i.data.loc).filter(Boolean)))].map(l=>`<option value="${esc(l)}">`).join('')}</datalist>`}
function readItem(){const e=ed;$$('#itemBody [data-if]').forEach(t=>{const k=t.dataset.if,v=t.type==='checkbox'?t.checked:t.value;
 if(k.startsWith('d.'))e.data[k.slice(2)]=v;else if(k.startsWith('m.')){e.data.m=e.data.m||{};e.data.m[k.slice(2)]=v}else if(k==='qty')e.qty=Math.max(1,parseInt(v)||1);else e[k]=v});return e}
async function saveItem(close=true){const e=readItem();if(!e.name.trim()){$('#iErr').textContent='Name the item first.';$('#iName').focus();return null}
 $('#iErr').textContent='Saving…';try{let it;
  if(e.id)it=(await api('PUT',`/inv/${org.id}/items/${e.id}`,{name:e.name,tag:e.tag,dept:e.dept,qty:e.qty,state:e.state,public:e.public,data:e.data,updated:e.updated})).item;
  else it=(await api('POST',`/inv/${org.id}/items`,{item:{name:e.name,tag:e.tag,dept:e.dept,qty:e.qty,state:e.state,public:e.public,data:e.data}})).items[0];
  upsert(it);for(const p of edPend.splice(0)){try{it=(await api('POST',`/inv/${org.id}/items/${it.id}/photos`,p)).item;upsert(it)}catch(x){status('A picture didn’t upload: '+x.message)}}
  $('#iErr').textContent='';if(close){$('#itemDlg').close();ed=null}else{ed=JSON.parse(JSON.stringify(it));paintItem()}status(e.id?'Saved':'Added '+it.tag);renderTab();return it}
 catch(x){$('#iErr').textContent=x.message;return null}}
function upsert(it){const i=org.items.findIndex(x=>x.id===it.id);if(i<0)org.items.push(it);else org.items[i]=it;org.items.sort((a,b)=>a.dept.localeCompare(b.dept)||a.name.localeCompare(b.name))}
// pictures: shrink in the browser (WebP when it can, else JPEG), plus a small thumbnail
async function shrink(file){const bmp=await new Promise((res,rej)=>{const img=new Image();img.onload=()=>res(img);img.onerror=()=>rej(new Error('That file isn’t a picture this browser can read.'));img.src=URL.createObjectURL(file)});
 const draw=(max,type,q)=>{const s=Math.min(1,max/Math.max(bmp.naturalWidth,bmp.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.naturalWidth*s));c.height=Math.max(1,Math.round(bmp.naturalHeight*s));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);return c.toDataURL(type,q)};
 let type=draw(8,'image/webp',.7).startsWith('data:image/webp')?'image/webp':'image/jpeg',img=draw(1200,type,.72);for(let q=.6,mx=1000;img.length>560000&&q>.3;q-=.1,mx-=150)img=draw(mx,type,q);
 return {img,thumb:draw(240,type,.7)}}
