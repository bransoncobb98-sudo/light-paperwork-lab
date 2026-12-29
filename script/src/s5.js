// ---------- adding books by their barcode (ISBN) ----------
function isbnNorm(v){let s=String(v||'').toUpperCase().replace(/[^0-9X]/g,'');if(/^97[89]\d{10}/.test(s))s=s.slice(0,13);else if(/^\d{9}[\dX]$/.test(s))s='978'+s.slice(0,9);else return '';
 if(s.length===13&&!/^97[89]\d{10}$/.test(s))return '';if(s.length===12){let t=0;for(let i=0;i<12;i++)t+=(+s[i])*(i%2?3:1);s+=String((10-t%10)%10)}
 let t=0;for(let i=0;i<12;i++)t+=(+s[i])*(i%2?3:1);return (10-t%10)%10===+s[12]?s:''}
const titleByIsbn=i=>i&&lib.titles.find(t=>isbnNorm(t.data.isbn)===i);
let bc={auto:true,log:[],stop:null,last:'',lastAt:0,busy:false};
function openBarcode(){const has='BarcodeDetector' in window;
 openDlg(`<h2>Add books by barcode</h2><p class="note">Scan the barcode on the back cover (the ISBN, starting 978 or 979) with a USB or Bluetooth scanner, type it, or use the camera${has?'':' on an Android phone or a Chromebook'}. New titles are looked up online and open for you to check; a book you already have can add a copy straight away.</p>
 <div class="tool"><input id="bcIn" inputmode="numeric" autocomplete="off" placeholder="ISBN, like 978-0-8222-4573-5" aria-label="ISBN" style="flex:1 1 16em"><button class="btn pri" id="bcGo">Add</button>${has?`<button class="btn" id="bcCam">${bc.stop?'Stop the camera':'Use the camera'}</button>`:''}</div>
 <video id="bcV" playsinline muted ${bc.stop?'':'hidden'} style="width:100%;max-width:420px;border-radius:10px;background:#000;margin-top:8px"></video>
 <label class="ck" style="margin-top:8px"><input type="checkbox" id="bcAuto"${bc.auto?' checked':''}> When I scan a book that’s already here, add another copy of it</label>
 <ul class="outs" id="bcLog" aria-live="polite">${bcLogHTML()}</ul>
 <div class="dfoot"><span style="flex:1"></span><button class="btn" id="bcDone">Done</button></div>`,1);setTimeout(()=>{const i=$('#bcIn');if(i)i.focus()},40)}
const bcLogHTML=()=>bc.log.slice(0,8).map(l=>`<li class="${l.bad?'late':''}"><span>${l.html}</span></li>`).join('');
function bcSay(html,bad){bc.log.unshift({html,bad});const u=$('#bcLog');if(u)u.innerHTML=bcLogHTML()}
function bcStop(){if(bc.stop){bc.stop();bc.stop=null}}
async function bcCamera(){if(bc.stop){bcStop();openBarcode();return}const v=$('#bcV');try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});v.hidden=false;v.srcObject=s;await v.play();const bd=new BarcodeDetector({formats:['ean_13','upc_a']});let on=true;bc.stop=()=>{on=false;s.getTracks().forEach(t=>t.stop())};$('#bcCam').textContent='Stop the camera';
 const tick=async()=>{if(!on||!document.getElementById('bcV'))return bcStop();try{const r=await bd.detect(v);if(r[0]){const c=r[0].rawValue,nw=Date.now();if(!(c===bc.last&&nw-bc.lastAt<3000)&&!bc.busy){bc.last=c;bc.lastAt=nw;bcCode(c)}}}catch(e){}if(on)setTimeout(()=>requestAnimationFrame(tick),120)};tick()}
 catch(e){bcSay('Couldn’t use the camera. Allow camera access, or type the ISBN.',1)}}
async function bcCode(v){const i=isbnNorm(v);if(!i){bcSay(`“${esc(String(v).slice(0,30))}” isn’t a book barcode. Scan the one on the back cover that starts with 978 or 979.`,1);return}
 const t=titleByIsbn(i);bc.busy=true;
 try{if(t){if(bc.auto){const d=await api('POST',`/sl/${lib.id}/titles/${t.id}/copies`,{n:1});setLib(d.lib,true);const cs=copiesOf(t.id),nc=cs[cs.length-1];bcSay(`Added copy <b>${esc(nc?nc.tag:'')}</b> of <b>${esc(t.title)}</b> (now ${cs.filter(usable).length} copies). Put its label on it.`);renderTab()}
   else bcSay(`<b>${esc(t.title)}</b> is already here, with ${copiesOf(t.id).filter(usable).length} copies. <button class="btn sm" data-title="${t.id}">Open it</button>`);return}
  bcSay(`Looking up ${esc(i)}…`);const r=await api('GET',`/sl/${lib.id}/isbn/${i}`);bcStop();closeDlg();
  ed={id:null,title:r.title||'',author:r.author||'',data:{kind:/musical|vocal|libretto/i.test(r.title)?'Musical':'Play',pub:r.pub||'',isbn:i},copies:1,hist:null,fromScan:true};paintTitle();
  $('#iErr').textContent=r.found?`Found in ${r.src}. Check the details, then add it.`:'This book isn’t listed online (many acting editions aren’t). Type the title and author, then add it.';$('#iErr').classList.add('info');
  const d=$('#itemDlg');try{if(!d.open)d.showModal()}catch(e){d.setAttribute('open','')}setTimeout(()=>{const f=$(r.found?'#tCopies':'#tTitle');if(f){f.focus();if(f.select)f.select()}},40)}
 catch(x){bcSay(esc(x.message),1)}finally{bc.busy=false}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||ks)return;
 if(t.id==='bcOpen'){bc.log=[];openBarcode();return}
 if(t.id==='bcGo'){const i=$('#bcIn');bcCode(i.value);i.value='';i.focus();return}
 if(t.id==='bcCam'){bcCamera();return}
 if(t.id==='bcDone'){bcStop();closeDlg();return}
 if(t.dataset.title&&t.closest('#bcLog')){bcStop();closeDlg()}});
document.addEventListener('change',e=>{if(e.target.id==='bcAuto')bc.auto=e.target.checked});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='bcIn'){e.preventDefault();const i=e.target;bcCode(i.value);i.value=''}});
