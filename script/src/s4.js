// ---------- self checkout: the link and poster students scan, no account needed ----------
const kioskURL=k=>`${/(^|\.)mchstheatre\.com$/.test(location.hostname)?'https://scriptlab.mchstheatre.com/':location.origin+location.pathname}?k=${encodeURIComponent(k)}`;
let ks=null;
async function startKiosk(tok){ks={tok,lib:null,err:'',done:null,q:'',busy:false};$('#signinBtn').hidden=true;$('#acctMenu').hidden=true;$('#hTitle').textContent='Check out a script';
 try{const r=await fetch(API+'/sl/k/'+encodeURIComponent(tok));const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Couldn’t open self checkout.');ks.lib=d;$('#hTitle').textContent=d.name}catch(e){ks.err=e.message}paintKiosk()}
function paintKiosk(){const m=$('#main'),k=ks;if(k.err&&!k.lib){m.innerHTML=`<section class="hero"><h2 class="v">Self checkout</h2><p class="err">${esc(k.err)}</p></section>`;return}
 const L=k.lib,q=low(k.q),T=L.titles.filter(t=>!q||low(t.title+' '+t.author).includes(q));
 if(k.done){const d=k.done;m.innerHTML=`<section class="kdone" aria-live="polite"><p class="kbig">✓ It’s checked out to you</p><h2 class="v">${esc(d.title)}</h2><p class="kcopy">Copy <b>${esc(d.tag)}</b></p><p>Due back <b>${esc(fdate(d.due))}</b>. Return it to your teacher by then, and use pencil only.</p><p class="tool"><button class="btn pri" id="kAgain">Check out another script</button></p></section>`;$('#kAgain').focus();return}
 m.innerHTML=`<section class="kiosk"><p class="lead3" style="margin-top:14px">Check out a script from <b>${esc(L.name)}</b>${L.school?` (${esc(L.school)})`:''}. It’s due back in ${L.days} day${L.days===1?'':'s'}.</p>
 <div class="panel"><h3 style="margin-top:0">1. Your name</h3><div class="fgrid"><label>First and last name<input id="kWho" autocomplete="name" autocapitalize="words"></label><label>Class or show (optional)<input id="kGrp" placeholder="e.g. Theatre 1, 3rd period"></label></div></div>
 <div class="panel"><h3 style="margin-top:0">2. Which script</h3><p class="note">Holding the script? Use the copy number on the label inside the front cover.</p>
  <div class="tool"><input id="kCopy" placeholder="Copy number, like S-0012" aria-label="Copy number" autocomplete="off" style="flex:1 1 14em;text-transform:uppercase"><button class="btn pri" id="kGoCopy">Check it out</button>${'BarcodeDetector' in window?'<button class="btn" id="kScan">Scan the label</button>':''}</div>
  <p class="note" style="margin-top:14px">Or pick a title, and get the next copy on the shelf:</p><input id="kQ" type="search" placeholder="Search titles" aria-label="Search titles" value="${esc(k.q)}">
  <ul class="klist">${T.map(t=>`<li><span><b>${esc(t.title)}</b><small>${esc([t.author,t.kind].filter(Boolean).join(' · '))}</small></span>${t.free?`<button class="btn sm" data-kt="${t.id}">Check out a copy <small>${t.free} left</small></button>`:'<span class="st st-lost">All checked out</span>'}</li>`).join('')||'<li class="note">No titles match.</li>'}</ul></div>
 <p class="err" id="kErr" role="alert">${esc(k.err||'')}</p></section>`}
async function kioskOut(b){const k=ks,who=$('#kWho').value.trim().replace(/\s+/g,' '),grp=$('#kGrp').value.trim();k.err='';
 if(who.length<3||!/\s/.test(who)){$('#kErr').textContent='Type your first and last name first.';$('#kWho').focus();return}if(k.busy)return;k.busy=true;$('#kErr').textContent='Checking it out…';
 try{const r=await fetch(API+'/sl/k/'+encodeURIComponent(k.tok)+'/out',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({who,grp},b))});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'That didn’t work. Try again.');
  k.done=d;const t=k.lib.titles.find(x=>x.title===d.title);if(t&&t.free)t.free--;paintKiosk()}catch(e){$('#kErr').textContent=e.message}k.busy=false}
document.addEventListener('click',e=>{if(!ks)return;const t=e.target.closest('button');if(!t)return;
 if(t.id==='kGoCopy'){const v=$('#kCopy').value.trim();if(!v){$('#kErr').textContent='Type the copy number, or pick a title below.';$('#kCopy').focus();return}kioskOut({copy:v});return}
 if(t.dataset.kt){kioskOut({title:t.dataset.kt});return}
 if(t.id==='kScan'){const who=$('#kWho').value,grp=$('#kGrp').value;openScan(v=>{$('#kWho').value=who;$('#kGrp').value=grp;$('#kCopy').value=v;kioskOut({copy:v})});return}
 if(t.id==='kAgain'){ks.done=null;ks.q='';paintKiosk();$('#kWho').focus();return}});
document.addEventListener('focusin',e=>{if(e.target.id==='kLink')e.target.select()});
document.addEventListener('keydown',e=>{if(!ks||e.key!=='Enter')return;if(e.target.id==='kCopy'){e.preventDefault();$('#kGoCopy').click()}});
let kqT=null;document.addEventListener('input',e=>{if(!ks||e.target.id!=='kQ')return;ks.q=e.target.value;clearTimeout(kqT);kqT=setTimeout(()=>{const w=$('#kWho').value,g=$('#kGrp').value,c=$('#kCopy').value;paintKiosk();$('#kWho').value=w;$('#kGrp').value=g;$('#kCopy').value=c;const q=$('#kQ');q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(x){}},200)});
// the manager's panel, and the poster
function kioskPanel(){if(!can('manager'))return '';const k=lib.kiosk;
 return `<div class="panel" style="margin-top:12px"><h3 style="margin-top:0">Self checkout</h3>${k?`<div class="kpanel"><div class="kqr">${qrSVG(kioskURL(k),150)}</div><div><p>Students scan this code or open the link, type their name, and check out a script by its copy number or by picking a title. They don’t need an account. Returns still go through you or an editor.</p>
  <p class="tool"><input readonly value="${esc(kioskURL(k))}" aria-label="Self checkout link" style="flex:1 1 20em" id="kLink"><button class="btn sm" data-copy="${esc(kioskURL(k))}">Copy link</button></p>
  <p class="tool"><button class="btn pri" id="kPoster">Print a poster</button><button class="btn" id="kNew">Make a new link</button><button class="btn dng" id="kOff">Turn off</button></p>
  <p class="note">The link can only check scripts out. It never shows who has what. If it gets shared too widely, make a new link: the old one and its posters stop working.</p></div></div>`
 :`<p>Let students check out scripts themselves: they scan a QR code on a poster (or open a link), type their name, and pick the script. No account needed, and they can’t see who has what.</p><p><button class="btn pri" id="kOn">Turn on self checkout</button></p>`}</div>`}
function kioskPoster(){const k=lib.kiosk,u=kioskURL(k);printDoc(`<div class="pdoc doc kposter"><p class="kpk">${esc(lib.settings.school||lib.name)}</p><h1>Check out a script</h1><div class="kpq">${qrSVG(u,384).replace('<svg','<svg style="width:4in;height:4in"')}</div>
 <ol><li>Scan the code with your phone’s camera.</li><li>Type your first and last name.</li><li>Type the copy number from the label inside the front cover, or pick the title.</li></ol>
 <p class="kpd">Due back in ${lib.settings.days} day${lib.settings.days===1?'':'s'}. Pencil only. Return scripts to your teacher.</p><p class="kpu">${esc(u)}</p></div>`)}
