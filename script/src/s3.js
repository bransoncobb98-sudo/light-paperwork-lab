// ---------- team & settings ----------
// the library's own kinds of titles and rental books (managers)
function typesPanel(){const s=lib.settings,one=(key,base,lbl,ph)=>{const L=s[key]||[];return `<div><h4>${lbl}</h4><p class="note">Built in: ${esc(base.filter(k=>k!=='Other').join(', '))}, and Other (type what it is).</p>
 ${L.length?`<ul class="kchips">${L.map((k,i)=>`<li>${esc(k)}<button class="kx" data-kdel="${key}:${i}" aria-label="Remove ${esc(k)}">×</button></li>`).join('')}</ul>`:''}
 <div class="tool"><input id="kn_${key}" placeholder="${ph}" maxlength="40" aria-label="New ${lbl.toLowerCase()}" style="flex:1 1 12em"><button class="btn" data-kadd="${key}">Add</button></div></div>`};
 return `<div class="panel" style="margin-top:12px"><h3 style="margin-top:0">Book types</h3><p class="note">Add your own kinds to the Kind lists. Removing one here doesn’t change books that already use it.</p><div class="sgrid">${one('kinds',KINDS,'Kinds of titles','e.g. Children’s theatre')}${one('bookKinds',BOOKKINDS,'Kinds of rental books','e.g. Choreographer’s book')}</div></div>`}
async function saveKinds(key,L,msg){try{const d=await api('PUT',`/sl/${lib.id}`,{name:lib.name,settings:Object.assign({},lib.settings,{[key]:L})});lib.settings=d.settings;renderTab();status(msg);const f=$('#kn_'+key);if(f)f.focus()}catch(x){status(x.message)}}
function teamHTML(){const M=can('manager'),s=lib.settings;
 return `<div class="sgrid" style="margin-top:12px">${M?`<div class="panel"><h3 style="margin-top:0">Library</h3><div class="fgrid"><label>Name<input id="sName" value="${esc(lib.name)}"></label><label>Checkout length (days)<input id="sDays" type="number" min="1" max="365" value="${s.days}"></label><label>Copy number prefix<input id="sPre" value="${esc(s.pre)}" maxlength="6"></label><label>School or program (on labels)<input id="sSchool" value="${esc(s.school||'')}" placeholder="e.g. Mayde Creek HS Theatre"></label></div>
  <label class="ck" style="margin-top:8px"><input type="checkbox" id="sDigest"${s.digest?' checked':''}> Email managers on Mondays about overdue scripts and rentals due back</label>
  <label class="ck"><input type="checkbox" id="sApprove"${s.approve?' checked':''}> New titles need a manager’s okay before anyone can check them out</label><p class="note" style="margin:0 0 0 30px">Titles a manager adds are okayed right away. Titles an editor adds wait in “Waiting for an okay” on the Shelf.</p><p class="tool"><button class="btn pri" id="sSave">Save</button></p><p class="note">New copies are numbered ${esc(s.pre)}-0001, ${esc(s.pre)}-0002 and so on. Changing the prefix doesn’t renumber copies you already have.</p></div>`:''}
 <div class="panel"><h3 style="margin-top:0">Team<span class="note"> ${lib.members.length}</span></h3>${M?`<p>Join code: <b class="code">${esc(lib.code)}</b> <button class="btn sm" data-copy="${esc(lib.code)}">Copy</button> <button class="btn sm" id="newCode">New code</button></p><p class="note">People join as viewers: they can look up what’s on the shelf, but not who has what. Make student librarians editors so they can check scripts in and out.</p>`:''}
  <ul class="outs">${lib.members.map(p=>`<li><span><b>${esc(p.name)}</b>${p.owner?' · started it':''}<small>${esc(p.email)}</small></span>${M&&!p.owner?`<span class="tool" style="margin:0"><select data-mrole="${p.id}" aria-label="Role for ${esc(p.name)}">${['viewer','editor','manager'].map(r=>`<option value="${r}"${p.role===r?' selected':''}>${{viewer:'Viewer',editor:'Editor',manager:'Manager'}[r]}</option>`).join('')}</select><button class="btn sm" data-mdel="${p.id}" aria-label="Remove ${esc(p.name)}">Remove</button></span>`:`<span class="st">${{viewer:'Viewer',editor:'Editor',manager:'Manager'}[p.role]}</span>`}</li>`).join('')}</ul></div></div>
 ${M?typesPanel():''}${kioskPanel()}<div class="panel" style="margin-top:12px"><h3 style="margin-top:0">Leave or delete</h3>${lib.owner?`<p class="note">Deleting removes every title, copy, checkout record and rental, for everyone. Type the library’s name to confirm.</p><div class="tool"><input id="delName" placeholder="${esc(lib.name)}" aria-label="Type the library’s name"><button class="btn dng" id="delLib">Delete this library</button></div>`:'<p><button class="btn dng" id="leaveLib">Leave this library</button></p>'}
 <p class="note">Names on checkouts are cleared a year after the script comes back. Script Library keeps facts about your books, never the script files.</p></div>`}
// ---------- printing (in the page) ----------
function printDoc(html,landscape){const a=$('#printArea');$('#pvPages').textContent=`@page{size:letter ${landscape&&landscape!=='lbl'?'landscape':'portrait'};margin:${landscape==='lbl'?'0':'.5in'}}`;a.innerHTML=`<div class="pvbar noprint"><button class="btn pri" id="pvPrint">Print</button><button class="btn" id="pvClose">Close</button><span class="note">Check the preview, then print. For labels, set the margins to None and the scale to 100%.</span></div>${html}`;a.hidden=false;document.body.classList.add('pv');window.scrollTo(0,0);$('#pvPrint').focus()}
const docHead=(t,sub)=>`<div class="dh"><div class="dorg"><b>${esc(lib.name)}</b>${lib.settings.school?`<span>${esc(lib.settings.school)}</span>`:''}</div><div class="dtitle"><h1>${esc(t)}</h1><p>${esc(sub||'Printed '+fdate(today()))}</p></div></div>`;
function prShelf(){const L=[...lib.titles].sort((a,b)=>nat(a.title,b.title));printDoc(`<div class="pdoc doc">${docHead('Shelf list',`${L.length} titles · ${lib.copies.filter(usable).length} copies · printed ${fdate(today())}`)}<table class="dtab"><thead><tr><th>Title</th><th>Author</th><th>Kind</th><th>Cast</th><th>Shelf</th><th class="r">Copies</th><th class="r">Out</th></tr></thead><tbody>${L.map(t=>{const cs=copiesOf(t.id).filter(usable);return `<tr><td><b>${esc(t.title)}</b>${t.data.pub?`<br><small>${esc(t.data.pub)}</small>`:''}</td><td>${esc(t.author)}</td><td>${esc(t.data.kind)}</td><td>${esc(t.data.cast||'')}</td><td>${esc(t.data.shelf||'')}</td><td class="r">${cs.length}</td><td class="r">${cs.filter(isOut).length||''}</td></tr>`}).join('')}</tbody></table></div>`)}
function prOut(){const L=lib.copies.filter(isOut).sort((a,b)=>nat((titleOf(a.title)||{}).title||'',(titleOf(b.title)||{}).title||'')||nat(a.tag,b.tag));printDoc(`<div class="pdoc doc">${docHead('Checked out')}<table class="dtab"><thead><tr><th>Copy</th><th>Title</th><th>Who</th><th>Class or show</th><th>Out</th><th>Due</th><th>✓ Back</th></tr></thead><tbody>${L.map(c=>{const o=c.data.out;return `<tr><td>${esc(c.tag)}</td><td>${esc((titleOf(c.title)||{}).title||'')}</td><td><b>${esc(o.who)}</b></td><td>${esc(o.grp||'')}</td><td>${ftime(o.at)}</td><td${late(c)?' class="lateb"':''}>${fdate(o.due)}</td><td>☐</td></tr>`}).join('')}</tbody></table></div>`)}
function prHandout(t,rows,grp,due){printDoc(`<div class="pdoc doc">${docHead('Script sign-out: '+t.title,[grp,due&&'Due back '+fdate(due),'printed '+fdate(today())].filter(Boolean).join(' · '))}<table class="dtab"><thead><tr><th>Copy</th><th>Name</th><th style="width:2.2in">Signature</th><th>✓ Back</th></tr></thead><tbody>${rows.map(([c,n])=>`<tr><td><b>${esc(c.tag)}</b></td><td>${esc(n)}</td><td></td><td>☐</td></tr>`).join('')}</tbody></table><p class="dcredit">Please don’t write in pen. Return your copy in the same condition by the due date.</p></div>`)}
function prRental(kind){readRental();const d=rd.data,B=[...d.books].sort((a,b)=>nat(a.kind,b.kind)||nat(a.num,b.num));
 if(kind==='sheet')return printDoc(`<div class="pdoc doc">${docHead('Rental book sign-out: '+d.title,[d.lic,d.prod,d.due&&'Back to the licensor by '+fdate(d.due)].filter(Boolean).join(' · '))}<p class="dmsg">These books belong to ${esc(d.lic||'the licensor')}. Use pencil only, and erase every mark before you turn it in. Lost or damaged books are charged to the production.</p><table class="dtab"><thead><tr><th>Book</th><th>No.</th><th>Name</th><th>Part</th><th style="width:1.8in">Signature</th><th>Out</th><th>Back</th></tr></thead><tbody>${B.map(b=>`<tr><td>${esc(b.kind)}</td><td><b>${esc(b.num)}</b></td><td>${esc(b.who)}</td><td>${esc(b.part)}</td><td></td><td>${fdate(b.out)}</td><td>${fdate(b.back)}</td></tr>`).join('')}</tbody></table></div>`,1);
 const miss=B.filter(b=>!b.back),ne=B.filter(b=>b.back&&!b.erased);
 printDoc(`<div class="pdoc doc">${docHead('Return checklist: '+d.title,[d.lic,d.order&&'Order '+d.order,d.due&&'Ship by '+fdate(d.due)].filter(Boolean).join(' · '))}
  <p>${B.length} books · <b>${B.length-miss.length} back</b>${miss.length?` · <span class="lateb">${miss.length} still out</span>`:''}${ne.length?` · <span class="lateb">${ne.length} not erased</span>`:''}</p>
  <table class="dtab"><thead><tr><th>✓ In the box</th><th>Book</th><th>No.</th><th>Last had it</th><th>Back</th><th>Erased</th><th>Damage</th></tr></thead><tbody>${B.map(b=>`<tr><td>☐</td><td>${esc(b.kind)}</td><td><b>${esc(b.num)}</b></td><td>${esc(b.who)}</td><td>${b.back?fdate(b.back):'<b class="lateb">Missing</b>'}</td><td>${b.erased?'✓':b.back?'<b class="lateb">No</b>':''}</td><td>${esc(b.dmg)}</td></tr>`).join('')}</tbody></table>
  <h2>Before it ships</h2><ul><li>Every book is back and erased, in number order</li><li>Damaged or missing books are listed above for the licensor</li><li>Packed with the licensor’s return form, and insured if they ask for it</li><li>Tracking number written down: ${esc((d.sout||{}).track||'__________________')}</li></ul></div>`)}
// ---------- labels ----------
const LFMT={'5160':{n:'Avery 5160 (1″ × 2⅝″, 30 a sheet)',cols:3,w:2.625,h:1,l:.1875,t:.5,dx:2.75,dy:1,per:30,q:.8},'5163':{n:'Avery 5163 (2″ × 4″, 10 a sheet)',cols:2,w:4,h:2,l:.15625,t:.5,dx:4.1875,dy:2,per:10,q:1.4},'5167':{n:'Avery 5167 (½″ × 1¾″, 80 a sheet)',cols:4,w:1.75,h:.5,l:.28125,t:.5,dx:2.0625,dy:.5,per:80,q:.42}};
let lbl={fmt:'5160',which:'all',title:'',start:1,bar:0};
function lblCopies(){const cs=lbl.which==='title'?copiesOf(lbl.title):lbl.which==='new'?lib.copies.filter(c=>!c.data.lbl):lib.copies;return cs.filter(usable).sort((a,b)=>nat((titleOf(a.title)||{}).title||'',(titleOf(b.title)||{}).title||'')||nat(a.tag,b.tag))}
function openLabels(tid){if(tid){lbl.which='title';lbl.title=tid}else if(lbl.which==='title'&&!titleOf(lbl.title))lbl.which='all';paintLabels()}
function paintLabels(){const n=lblCopies().length,F=LFMT[lbl.fmt];openDlg(`<h2>Print labels</h2><p class="note">One label per copy, for the inside of the front cover. The QR code opens the copy here, so anyone on the team can check it out or in from a phone.</p>
 <div class="fgrid"><label>Copies<select id="lWhich"><option value="all"${lbl.which==='all'?' selected':''}>Every copy</option>${lib.titles.length?`<option value="title"${lbl.which==='title'?' selected':''}>One title</option>`:''}</select></label>${lbl.which==='title'?`<label>Title<select id="lTitle">${lib.titles.map(t=>`<option value="${t.id}"${lbl.title===t.id?' selected':''}>${esc(t.title)}</option>`).join('')}</select></label>`:''}
 <label>Label sheet<select id="lFmt">${Object.entries(LFMT).map(([k,v])=>`<option value="${k}"${lbl.fmt===k?' selected':''}>${v.n}</option>`).join('')}</select></label><label>Start at label<input id="lStart" type="number" min="1" max="${F.per}" value="${lbl.start}"></label><p class="note" style="grid-column:1/-1;margin:0"><a href="${/(^|\.)(mytheatrelabs|mchstheatre)\.com$/.test(location.hostname)?'https://mytheatrelabs.com':'http://127.0.0.1:8085'}/gear.html#labels" target="_blank" rel="noopener">Which labels, printers and scanners to buy</a></p></div>
 <label class="ck" style="margin-top:8px"><input type="checkbox" id="lBar"${lbl.bar?' checked':''}> Add a line barcode too, for basic (1D) scanners</label>
 <p class="note">${n} label${n===1?'':'s'}. <b>Start at label</b> skips spots already used on a partly used sheet.</p>
 <div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" id="lGo"${n?'':' disabled'}>Preview ${n} label${n===1?'':'s'}</button></div>`)}
function labelsHTML(){const F=LFMT[lbl.fmt],cs=lblCopies(),skip=Math.max(0,Math.min(F.per-1,(+lbl.start||1)-1)),slots=Array(skip).fill(null).concat(cs),pages=[];for(let i=0;i<slots.length;i+=F.per)pages.push(slots.slice(i,i+F.per));
 const who=lib.settings.school||lib.name,tiny=lbl.fmt==='5167';
 return pages.map(pg=>`<div class="pdoc lbl"><div class="lsheet">${pg.map((c,i)=>{if(!c)return '';const t=titleOf(c.title)||{},x=F.l+(i%F.cols)*F.dx,y=F.t+Math.floor(i/F.cols)*F.dy;
  return `<div class="lb l${lbl.fmt}" style="left:${x.toFixed(4)}in;top:${y.toFixed(4)}in;width:${F.w}in;height:${F.h}in">${qrSVG(copyURL(c),Math.round(F.q*96)).replace('<svg','<svg style="width:'+F.q+'in;height:'+F.q+'in"')}<div><b>${esc(c.tag)}</b><span class="ln1">${esc(t.title||'')}</span>${tiny?'':`<small>${esc(t.author||'')}</small><small class="org">Property of ${esc(who)}</small>`}${lbl.bar&&!tiny?c128SVG(c.tag,Math.min(1.5,F.w-F.q-.3),.22):''}</div></div>`}).join('')}</div></div>`).join('')}
// ---------- spreadsheet import ----------
const commit=f=>f();
const CSV_CFG={people:ROSTER_CSV,titles:{label:'a list of your scripts',hint:'One row per title. Add a Copies column to say how many you have.',match:'Every row is added as a new title.',need:'title',
 fields:[['title','Title',['play','show','name']],['author','Author',['playwright','writer','writers','by']],['copies','Copies',['qty','quantity','how many','count']],['kind','Kind',['type','genre']],['pub','Publisher',['licensor','publisher or licensor']],['cast','Cast size',['cast','characters']],['shelf','Shelf',['location','where']],['isbn','ISBN',[]],['tags','Tags',['keywords']],['notes','Notes',[]]],
 apply:recs=>{importTitles(recs);return `Adding ${recs.length} title${recs.length===1?'':'s'}…`}}};
async function importTitles(recs){const list=recs.slice(0,2000).map(x=>({title:x.title,author:x.author,copies:Math.max(0,Math.min(200,parseInt(x.copies)||1)),data:{kind:tKinds().find(k=>low(k)===low(x.kind))||(x.kind&&String(x.kind).trim().slice(0,60))||'Play',pub:x.pub,cast:x.cast,shelf:x.shelf,isbn:x.isbn,tags:x.tags,notes:x.notes}}));
 try{for(let i=0;i<list.length;i+=100){status(`Adding titles ${i+1}–${Math.min(list.length,i+100)} of ${list.length}…`);const d=await api('POST',`/sl/${lib.id}/titles`,{titles:list.slice(i,i+100)});setLib(d.lib,true)}status(`Added ${list.length} title${list.length===1?'':'s'}`);renderTab()}catch(x){status(x.message);reload()}}
function expCsv(){const q=v=>/[",\n]/.test(String(v??''))?'"'+String(v).replace(/"/g,'""')+'"':String(v??'');const rows=[['Title','Author','Kind','Publisher','Cast size','Shelf','ISBN','Tags','Copies','On the shelf','Copy numbers','Notes']];
 lib.titles.forEach(t=>{const cs=copiesOf(t.id).filter(usable);rows.push([t.title,t.author,t.data.kind,t.data.pub,t.data.cast,t.data.shelf,t.data.isbn,t.data.tags,cs.length,cs.filter(c=>!isOut(c)).length,cs.map(c=>c.tag).join(' '),t.data.notes])});
 const u=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'})),a=document.createElement('a');a.href=u;a.download=(lib.name.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'scripts')+' shelf list.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
// ---------- the camera ----------
async function openScan(done){const has='BarcodeDetector' in window;
 openDlg(`<h2>Scan a label</h2>${has?'<video id="scanV" playsinline muted style="width:100%;border-radius:10px;background:#000"></video><p class="note">Hold the QR code or barcode inside the frame.</p>':'<p>This browser can’t scan with the camera here. On an iPhone, open the Camera app and point it at the QR label: it opens the copy in Script Library. A USB or Bluetooth scanner works in any browser: scan into the copy number box.</p>'}
 <div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Close</button></div>`);
 if(!has)return;try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),v=$('#scanV');v.srcObject=s;await v.play();const bd=new BarcodeDetector({formats:['qr_code','code_128']});let on=true;
  scanStop=()=>{on=false;s.getTracks().forEach(t=>t.stop())};const tick=async()=>{if(!on||!$('#scanV'))return scanStop&&scanStop();try{const r=await bd.detect(v);if(r[0]){scanStop();scanStop=null;closeDlg();done(r[0].rawValue);return}}catch(e){}requestAnimationFrame(tick)};tick()}
 catch(e){const v=$('#scanV');if(v)v.insertAdjacentHTML('afterend','<p class="err">Couldn’t use the camera. Allow camera access, or type the copy number instead.</p>')}}
function scanToShelf(v){const i=isbnNorm(v);if(i&&!titleByIsbn(i)&&/^[\d\-\s]{10,17}$/.test(String(v).trim())){if(can('editor')){bc.log=[];openBarcode();bcCode(v)}else status('That book isn’t in this library yet.');return}const c=byTag(v);if(!c){status(`No copy here matches “${String(v).slice(0,40)}”.`);return}openTitle(c.title,c.id)}
// ---------- events ----------
function afterRender(){const i=$('#deskIn');if(i&&tab==='desk'&&!document.activeElement.matches('input,select,textarea'))i.focus()}
document.addEventListener('click',async e=>{const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.kadd){const key=t.dataset.kadd,f=$('#kn_'+key),v=f.value.trim().replace(/\s+/g,' '),base=key==='kinds'?KINDS:BOOKKINDS,L=(lib.settings[key]||[]).slice();if(!v){status('Type the kind first.');f.focus();return}
  if(base.concat(L).some(k=>low(k)===low(v))){status(`${v} is already on the list.`);return}L.push(v);await saveKinds(key,L,`Added ${v}`);return}
 if(t.dataset.kdel){const [key,i]=t.dataset.kdel.split(':'),L=(lib.settings[key]||[]).slice(),k=L.splice(+i,1)[0];await saveKinds(key,L,`Removed ${k}`);return}
 if(await csvAct(t))return;
 if(t.id==='signinBtn'||t.id==='signinBig'){openSignin();return}
 if(t.id==='sinClose'){$('#signin').close();return}
 if(t.id==='emSend'){const em=$('#em').value.trim();$('#sinErr').textContent='Sending…';t.disabled=true;try{const d=await api('POST','/auth/email/start',{email:em,app:'hub'});$('#codeRow').hidden=false;$('#sinErr').textContent=d.dev_code?'Test mode code: '+d.dev_code:'Check your email for a 6-digit code (look in spam too).';$('#emCode').focus()}catch(err){$('#sinErr').textContent=err.message}t.disabled=false;return}
 if(t.id==='emVerify'){finishSignin(api('POST','/auth/email/verify',{email:$('#em').value.trim(),code:$('#emCode').value.trim()}));return}
 if(t.id==='signoutBtn'||t.id==='signoutAll'){$('#acctMenu').open=false;try{await api('POST',t.id==='signoutAll'?'/auth/logout-all':'/auth/logout')}catch(x){}signedOut(t.id==='signoutAll'?'Signed out on every device':'Signed out');return}
 if(t.dataset.copy!=null&&t.tagName==='BUTTON'&&!t.closest('tr')){try{await navigator.clipboard.writeText(t.dataset.copy);status('Copied')}catch(x){status('Copy didn’t work. Select the code and copy it.')}return}
 if(t.dataset.x!=null){if(askRes)askDone(false);else{if(scanStop){scanStop();scanStop=null}closeDlg()}return}
 if(t.id==='askYes'){askDone(true);return}if(t.id==='askNo'){askDone(false);return}
 if(t.id==='pvPrint'){window.print();return}if(t.id==='pvClose'){$('#printArea').hidden=true;$('#printArea').innerHTML='';document.body.classList.remove('pv');return}
 // start, join, switch
 if(t.id==='newLibBtn'){const n=$('#newLib').value.trim();if(!n){status('Name it first.');return}try{const d=await api('POST','/sl',{name:n});libs.push({id:d.lib.id,name:d.lib.name,role:'manager',owner:true});setLib(d.lib);tab='shelf';try{localStorage.setItem('sl.lib',lib.id)}catch(x){}render();status('Your library is ready. Add your first title.')}catch(x){status(x.message)}return}
 if(t.id==='joinLibBtn'){const c=$('#joinLib').value.trim();if(!c){status('Type the code first.');return}try{const d=await api('POST','/sl/join',{code:c});if(!libs.some(o=>o.id===d.lib.id))libs.push({id:d.lib.id,name:d.lib.name,role:d.lib.role});setLib(d.lib);tab='shelf';try{localStorage.setItem('sl.lib',lib.id)}catch(x){}render();status(d.already?'You were already on this library.':`You joined ${d.lib.name}.`)}catch(x){status(x.message)}return}
 if(t.id==='libMore'){lib=null;render();return}if(t.id==='backLib'){loadLibs();return}
 if(t.dataset.tab){tab=t.dataset.tab;if(tab!=='rentals')st.rCur=null;render();return}
 // shelf
 if(t.dataset.kind){st.kind=t.dataset.kind;renderTab();return}
 if(t.id==='more'){st.more+=200;renderTab();return}
 if(t.dataset.title){openTitle(t.dataset.title);return}
 if(t.id==='addTitle'){openTitle(null);return}
 if(t.id==='scanBtn'){openScan(scanToShelf);return}
 if(t.id==='lblOpen'){openLabels();return}
 if(t.id==='expCsv'){expCsv();return}if(t.id==='prShelf'){prShelf();return}
 // title dialog
 if(t.id==='iClose'){$('#itemDlg').close();ed=null;return}
 if(t.id==='saveTitle'){saveTitle();return}
 if(t.id==='delTitle'){const id=ed.id;if(!(await ask(`Delete ${ed.title} and all ${copiesOf(id).length} of its copies? Their checkout history goes too.`,'Delete',1)))return;try{const d=await api('DELETE',`/sl/${lib.id}/titles/${id}`);setLib(d.lib,true);$('#itemDlg').close();ed=null;renderTab();status('Deleted')}catch(x){status(x.message)}return}
 if(t.id==='addCopies'){const n=Math.max(1,Math.min(200,Math.round(+$('#addN').value)||1));try{const d=await api('POST',`/sl/${lib.id}/titles/${ed.id}/copies`,{n});setLib(d.lib,true);readTitle();paintTitle();renderTab();status(`Added ${n} cop${n===1?'y':'ies'}`)}catch(x){$('#iErr').textContent=x.message}return}
 if(t.id==='lblTitle'){openLabels(ed.id);return}
 if(t.id==='histBtn'){try{const d=await api('GET',`/sl/${lib.id}/titles/${ed.id}/history`);readTitle();ed.hist=d.loans;paintTitle()}catch(x){$('#iErr').textContent=x.message}return}
 if(t.dataset.cedit){editCopy(copyOf(t.dataset.cedit));return}
 if(t.dataset.csave){const c=copyOf(t.dataset.csave);try{const d=await api('PUT',`/sl/${lib.id}/copies/${c.id}`,{tag:$('#cTag').value.trim(),state:$('#cState').value,data:{cond:$('#cCond').value,note:$('#cNote').value,src:$('#cSrc').value,cost:$('#cCost').value,got:$('#cGot').value}});setLib(d.lib,true);closeDlg();if(ed){readTitle();paintTitle()}renderTab();status('Saved')}catch(x){$('#cErr').textContent=x.message}return}
 if(t.dataset.cdel){const c=copyOf(t.dataset.cdel);closeDlg();if(!(await ask(`Delete copy ${c.tag}?`,'Delete',1)))return;try{const d=await api('DELETE',`/sl/${lib.id}/copies/${c.id}`);setLib(d.lib,true);if(ed){readTitle();paintTitle()}renderTab()}catch(x){status(x.message)}return}
 if(t.dataset.cin){const r=await doDesk('in',[t.dataset.cin]);if(r){if(ed){readTitle();paintTitle()}renderTab();status('Checked in')}return}
 if(t.dataset.cout){const c=copyOf(t.dataset.cout);openDlg(`<h2>Check out ${esc(c.tag)}</h2><div class="fgrid"><label>Who’s taking it<input id="qWho" autocomplete="off"></label><label>Class or show<input id="qGrp"></label><label>Due back<input id="qDue" type="date" value="${esc(addDays(today(),lib.settings.days))}"></label></div><p class="err" id="qErr"></p><div class="dfoot"><span style="flex:1"></span><button class="btn" data-x>Cancel</button><button class="btn pri" data-qout="${c.id}">Check out</button></div>`);return}
 if(t.dataset.qout){const who=$('#qWho').value.trim();if(!who){$('#qErr').textContent='Who is taking it?';$('#qWho').focus();return}const r=await doDesk('out',[t.dataset.qout],{who,grp:$('#qGrp').value.trim(),due:$('#qDue').value});if(r){closeDlg();if(ed){readTitle();paintTitle()}renderTab();status(`Checked out to ${who}`)}return}
 // the desk
 if(t.dataset.mode){keepDesk();st.desk.mode=t.dataset.mode;st.desk.list=[];renderTab();return}
 if(t.id==='deskAdd'){deskAdd($('#deskIn').value);return}
 if(t.id==='scanDesk'){keepDesk();openScan(v=>deskAdd(v));return}
 if(t.dataset.drop){keepDesk();st.desk.list=st.desk.list.filter(x=>x!==t.dataset.drop);renderTab();return}
 if(t.id==='dClear'){keepDesk();st.desk.list=[];renderTab();return}
 if(t.id==='doOut'){keepDesk();const d=st.desk;if(!d.who.trim()){status('Who is taking the scripts?');$('#dWho').focus();return}const n=d.list.length,r=await doDesk('out',d.list,Object.assign(whoArgs(d.who,d.grp.trim()),{due:d.due,note:d.note}));if(r){d.list=[];d.who='';d.note='';renderTab();status(`Checked out ${r.n} cop${r.n===1?'y':'ies'}${r.skipped.length?`. Skipped ${r.skipped.join(', ')}: already out or not available`:''}`)}return}
 if(t.id==='doIn'){const d=st.desk,r=await doDesk('in',d.list,{cond:$('#dCond').value,state:$('#dState').value});if(r){d.list=[];renderTab();status(`Checked in ${r.n} cop${r.n===1?'y':'ies'}`)}return}
 if(t.id==='setGo'){const tid=$('#setT').value,T=titleOf(tid),names=$('#setNames').value.split('\n').map(s=>s.trim()).filter(Boolean),grp=$('#setGrp').value.trim(),due=$('#setDue').value;
  if(!T){status('Pick a title first.');return}if(!names.length){status('Paste the names first, one per line.');$('#setNames').focus();return}
  const free=copiesOf(tid).filter(onShelf);if(names.length>free.length){status(`Only ${free.length} cop${free.length===1?'y is':'ies are'} on the shelf for ${names.length} names.`);return}
  const pairs=names.map((n,i)=>[free[i],n]);try{for(const[c,n]of pairs){const r=await api('POST',`/sl/${lib.id}/out`,Object.assign({copies:[c.id],due},whoArgs(n.slice(0,120),grp)));setLib(r.lib,true)}renderTab();status(`Handed out ${pairs.length} copies of ${T.title}`);prHandout(T,pairs.map(([c,n])=>[c,(personFor(n)||{}).name||n]),grp,due)}catch(x){status(x.message);reload()}return}
 if(t.id==='collectGo'){const ids=$$('[data-collect]:checked').map(x=>x.dataset.collect);if(!ids.length)return;const r=await doDesk('in',ids,{});if(r){renderTab();status(`Checked in ${r.n} cop${r.n===1?'y':'ies'}`)}return}
 // checked out
 if(t.id==='prOut'){prOut();return}
 if(t.id==='outIn'){const ids=$$('[data-oin]:checked').map(x=>x.dataset.oin);if(!ids.length){status('Tick the copies that came back first.');return}const r=await doDesk('in',ids,{});if(r){renderTab();status(`Checked in ${r.n} cop${r.n===1?'y':'ies'}`)}return}
 // rentals
 if(t.id==='rNew'){newRental();return}
 if(t.dataset.r){openRental(t.dataset.r);return}
 if(t.id==='rBack'){st.rCur=null;rd=null;renderTab();return}
 if(t.dataset.rst){readRental();rd.status=t.dataset.rst;const d=rd.data,td=today();if(rd.status==='here'&&!d.arrived)d.arrived=td;if(rd.status==='shipped'&&!d.sout.date)d.sout.date=td;if(rd.id)await saveRental(true,true);else renderTab();status(`Marked ${RN[rd.status].toLowerCase()}`);return}
 if(t.id==='bkAdd'){readRental();const k=kindVal('bkKind'),nums=numRange($('#bkNums').value);if(!nums.length){status('Type the book numbers, like 1-30.');$('#bkNums').focus();return}const have=new Set(rd.data.books.filter(b=>b.kind===k).map(b=>b.num));let n=0;nums.forEach(x=>{if(!have.has(x)){rd.data.books.push({id:Math.random().toString(36).slice(2,10),kind:k,num:x,who:'',part:'',out:'',back:'',erased:false,dmg:''});n++}});renderTab();status(`Added ${n} book${n===1?'':'s'}. Save when you’re done.`);return}
 if(t.dataset.bdel){readRental();rd.data.books=rd.data.books.filter(b=>b.id!==t.dataset.bdel);renderTab();return}
 if(t.id==='hoGo'){readRental();const k=$('#hoKind').value,lines=$('#hoNames').value.split('\n').map(s=>s.trim()).filter(Boolean),free=rd.data.books.filter(b=>b.kind===k&&!b.who&&!(b.out&&!b.back)).sort((a,b)=>nat(a.num,b.num));
  if(!lines.length){status('Paste the names first.');return}if(lines.length>free.length){status(`Only ${free.length} ${k.toLowerCase()} book${free.length===1?' is':'s are'} free for ${lines.length} names.`);return}
  lines.forEach((l,i)=>{const[n,...p]=l.split(/\s*[,\t]\s*/);Object.assign(free[i],{who:n.slice(0,120),part:p.join(', ').slice(0,80),out:today(),back:'',erased:false})});if(rd.status==='here'||rd.status==='ordered')rd.status='out';await saveRental(true,true);status(`Gave out ${lines.length} books`);return}
 if(t.id==='allBack'){readRental();let n=0;rd.data.books.forEach(b=>{if(b.out&&!b.back){b.back=today();n++}});renderTab();status(`Marked ${n} back. Save when you’re done.`);return}
 if(t.id==='allErased'){readRental();rd.data.books.forEach(b=>{if(b.back)b.erased=true});renderTab();return}
 if(t.id==='rSave'){saveRental();return}
 if(t.id==='rSheet'){prRental('sheet');return}if(t.id==='rCheck'){prRental('check');return}
 if(t.id==='rDel'){if(!(await ask(`Delete ${rd.data.title||'these rental materials'}? This can’t be undone.`,'Delete',1)))return;try{const d=await api('DELETE',`/sl/${lib.id}/rentals/${rd.id}`);setLib(d.lib,true);st.rCur=null;rd=null;renderTab();status('Deleted')}catch(x){status(x.message)}return}
 // labels
 if(t.id==='lGo'){closeDlg();printDoc(labelsHTML(),'lbl');return}
 // team
 if(t.id==='sSave'){try{const d=await api('PUT',`/sl/${lib.id}`,{name:$('#sName').value.trim(),settings:{days:$('#sDays').value,pre:$('#sPre').value.trim(),school:$('#sSchool').value.trim(),digest:$('#sDigest').checked,approve:$('#sApprove').checked}});lib.name=d.name;lib.settings=d.settings;const o=libs.find(x=>x.id===lib.id);if(o)o.name=d.name;render();status('Saved')}catch(x){status(x.message)}return}
 if(t.id==='kOn'||t.id==='kNew'||t.id==='kOff'){if(t.id==='kNew'&&!(await ask('Make a new self-checkout link? The old link and any posters with it stop working.','New link')))return;if(t.id==='kOff'&&!(await ask('Turn off self checkout? The link and posters stop working until you turn it back on.','Turn off',1)))return;try{const d=await api('POST',`/sl/${lib.id}/kiosk`,{on:t.id!=='kOff',rotate:t.id==='kNew'});lib.kiosk=d.kiosk;renderTab();status(d.kiosk?'Self checkout is on':'Self checkout is off')}catch(x){status(x.message)}return}
 if(t.id==='kPoster'){kioskPoster();return}
 if(t.id==='okTitle'||t.id==='unokTitle'){readTitle();try{const d=await api('POST',`/sl/${lib.id}/titles/${ed.id}/ok`,{ok:t.id==='okTitle',lock:ed.data.lock,lockWhy:ed.data.lockWhy});setLib(d.lib,true);ed.data=Object.assign({},titleOf(ed.id).data);paintTitle();renderTab();status(t.id==='okTitle'?'Okayed: anyone can check it out':'Okay taken back')}catch(x){$('#iErr').textContent=x.message}return}
 if(t.id==='showWait'){st.avail='wait';renderTab();return}
 if(t.id==='okAll'){const L=shelfRows().filter(x=>x.data.ok===false);if(!(await ask(`Okay ${L.length} title${L.length===1?'':'s'} so anyone can check ${L.length===1?'it':'them'} out?`,'Okay')))return;try{for(const x of L){const d=await api('POST',`/sl/${lib.id}/titles/${x.id}/ok`,{ok:true});setLib(d.lib,true)}st.avail='all';renderTab();status(`Okayed ${L.length}`)}catch(x){status(x.message);reload()}return}
 if(t.dataset.chkok||t.id==='chkAll'){const ids=t.id==='chkAll'?lib.copies.filter(c=>c.data.chk).map(c=>c.id):[t.dataset.chkok];const r=await doDesk('in',ids,{});if(r){renderTab();status('Cleared')}return}
 if(t.id==='newCode'){if(!(await ask('Make a new join code? The old one stops working.','New code')))return;try{const d=await api('POST',`/sl/${lib.id}/code`);lib.code=d.code;renderTab()}catch(x){status(x.message)}return}
 if(t.dataset.mdel){const p=lib.members.find(x=>x.id===t.dataset.mdel);if(!(await ask(`Remove ${p.name} from ${lib.name}?`,'Remove',1)))return;try{await api('DELETE',`/sl/${lib.id}/members/${p.id}`);reload()}catch(x){status(x.message)}return}
 if(t.id==='leaveLib'){if(!(await ask(`Leave ${lib.name}? You’ll need the code to join again.`,'Leave',1)))return;try{await api('DELETE',`/sl/${lib.id}/members/${lib.me}`);libs=libs.filter(o=>o.id!==lib.id);lib=null;try{localStorage.removeItem('sl.lib')}catch(x){}loadLibs()}catch(x){status(x.message)}return}
 if(t.id==='delLib'){if($('#delName').value.trim()!==lib.name){status('Type the library’s name exactly to delete it.');return}if(!(await ask(`Delete ${lib.name} and everything in it, for everyone?`,'Delete',1)))return;try{await api('DELETE',`/sl/${lib.id}`);libs=libs.filter(o=>o.id!==lib.id);lib=null;try{localStorage.removeItem('sl.lib')}catch(x){}loadLibs();status('Deleted')}catch(x){status(x.message)}return}
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.classList&&t.classList.contains('kselect')){const o=document.getElementById(t.id+'_o');if(o){o.hidden=t.value!=='Other';if(!o.hidden)o.focus()}}
 if(t.id==='libPick'){openLib(t.value);return}
 if(t.id==='avail'){st.avail=t.value;renderTab();return}
 if(t.id==='outBy'){st.outBy=t.value;renderTab();return}
 if(t.id==='setCls'){const L=P().filter(p=>p.grp===t.value);$('#setNames').value=L.map(p=>p.name).join('\n');const g=$('#setGrp');if(g&&!g.value)g.value=t.value;return}
 if(t.id==='setT'&&st.desk.mode==='in'){$('#setList').innerHTML=t.value?setListHTML(t.value):'';return}
 if(t.id==='lWhich'){lbl.which=t.value;if(t.value==='title'&&!lbl.title&&lib.titles[0])lbl.title=lib.titles[0].id;paintLabels();return}
 if(t.id==='lTitle'){lbl.title=t.value;paintLabels();return}if(t.id==='lFmt'){lbl.fmt=t.value;lbl.start=Math.min(lbl.start,LFMT[lbl.fmt].per);paintLabels();return}
 if(t.id==='lStart'){lbl.start=Math.max(1,Math.min(LFMT[lbl.fmt].per,Math.round(+t.value)||1));paintLabels();return}if(t.id==='lBar'){lbl.bar=t.checked?1:0;return}
 if(t.id==='kSelfIn'){try{const d=await api('PUT',`/sl/${lib.id}`,{name:lib.name,settings:Object.assign({},lib.settings,{selfIn:!lib.settings.selfIn})});lib.settings=d.settings;renderTab();status(d.settings.selfIn?'Students can return scripts with the same link':'Self check-in is off')}catch(x){status(x.message)}return}
 if(t.dataset.mrole){try{await api('PUT',`/sl/${lib.id}/members/${t.dataset.mrole}`,{role:t.value});status('Saved');reload()}catch(x){status(x.message)}return}
});
let qT=null;document.addEventListener('input',e=>{if(e.target.id==='q'){st.q=e.target.value;st.more=120;clearTimeout(qT);qT=setTimeout(()=>{const p=e.target.selectionStart;renderTab();const q=$('#q');if(q){q.focus();try{q.setSelectionRange(p,p)}catch(x){}}},180)}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter')return;
 if(t.id==='em'){$('#emSend').click();return}if(t.id==='emCode'){$('#emVerify').click();return}
 if(t.id==='newLib'){$('#newLibBtn').click();return}if(t.id==='joinLib'){$('#joinLibBtn').click();return}
 if(t.id==='deskIn'){e.preventDefault();const v=t.value;t.value='';deskAdd(v);return}
 if(t.id==='q'){const c=byTag(t.value);if(c){e.preventDefault();t.value='';st.q='';openTitle(c.title,c.id)}return}
 if(t.id==='qWho'||t.id==='qGrp'){const b=document.querySelector('[data-qout]');if(b)b.click();return}
 if(t.id==='bkNums'||t.id==='bkKind_o'){$('#bkAdd').click();return}
 if(t.id&&t.id.startsWith('kn_')){const b=document.querySelector(`[data-kadd="${t.id.slice(3)}"]`);if(b)b.click();return}});
// ---------- start ----------
(async()=>{const sp=new URLSearchParams(location.search),go={lib:sp.get('lib'),copy:sp.get('copy')};if(sp.get('k')&&API){startKiosk(sp.get('k'));return}if(go.lib)history.replaceState(null,'',location.pathname);
 if(!API){render();return}
 try{cfg=await (await fetch(API+'/config')).json()}catch(e){cfg=null}
 if(!acct.token){render();if(go.lib)status('Sign in to open that script.');return}
 try{const d=await api('GET','/me');acct.user=d.user;try{localStorage.setItem('lpw.acct',JSON.stringify(acct))}catch(e){}}catch(e){if(e.status!==401)status('Couldn’t reach your account right now');render();return}
 await loadLibs(go.lib);
 if(go.copy&&lib&&lib.id===go.lib){const c=copyOf(go.copy);if(c)openTitle(c.title,c.id);else status('That copy isn’t in this library any more.')}})();
