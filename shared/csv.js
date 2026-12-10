// ---------- import from a spreadsheet: a CSV file or cells pasted from Google Sheets or Excel ----------
// Shared by Sound, Props, SM and Costume Lab. Each lab defines CSV_CFG: {key:{label,fields:[[key,label,[aliases]]],need:key,apply(recs)->message}}.
let csvSt=null;
function parseCSV(text){text=String(text||'').replace(/^﻿/,'').replace(/\r\n?/g,'\n');const first=text.split('\n')[0]||'',d=first.includes('\t')?'\t':(first.split(';').length>first.split(',').length?';':',');
 const rows=[];let row=[],f='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c;continue}
  if(c==='"'&&f==='')q=true;else if(c===d){row.push(f);f=''}else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''}else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}return rows.map(r=>r.map(x=>x.trim())).filter(r=>r.some(Boolean)).slice(0,2000)}
const csvNorm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9#]+/g,' ').trim();
function csvGuess(cfg,head){const map={},used=new Set(),H=head.map(csvNorm);
 cfg.fields.forEach(([k,l,al])=>{const names=[csvNorm(l),csvNorm(k)].concat((al||[]).map(csvNorm));let i=H.findIndex((h,j)=>!used.has(j)&&names.includes(h));if(i<0)i=H.findIndex((h,j)=>!used.has(j)&&h&&names.some(n=>n.length>2&&(h.startsWith(n)||h.includes(n))));if(i>=0){map[k]=i;used.add(i)}});return map}
function csvDate(v){v=String(v||'').trim();if(!v)return '';if(/^\d{4}-\d\d-\d\d$/.test(v))return v;let m=v.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/);if(m){let y=m[3]?+m[3]:new Date().getFullYear();if(y<100)y+=2000;return y+'-'+String(+m[1]).padStart(2,'0')+'-'+String(+m[2]).padStart(2,'0')}
 const t=Date.parse(v);if(!isNaN(t)){const x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}return ''}
function csvTime(v){v=String(v||'').trim().toLowerCase();if(!v)return '';const m=v.match(/^(\d{1,2})(?::(\d\d))?\s*(a|p)?\.?m?\.?$/);if(!m)return '';let h=+m[1],mi=+(m[2]||0);if(m[3]==='p'&&h<12)h+=12;if(m[3]==='a'&&h===12)h=0;if(h>23||mi>59)return '';return String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')}
const csvYes=v=>/^(y|yes|x|✓|true|1|done|checked)$/i.test(String(v||'').trim());
function csvDlg(){let d=document.getElementById('csvDlg');if(!d){d=document.createElement('dialog');d.id='csvDlg';d.innerHTML='<div class="dlg" style="max-width:860px;width:calc(100vw - 32px)"><div id="csvBody"></div></div>';document.body.appendChild(d)}return d}
function csvOpen(key){csvSt={key,rows:null,head:true,map:{},err:''};const d=csvDlg();csvPaint();try{d.showModal()}catch(e){d.setAttribute('open','')}}
function csvPaint(){const C=CSV_CFG[csvSt.key],b=document.getElementById('csvBody'),R=csvSt.rows;
 if(!R){b.innerHTML=`<h2>Import ${esc(C.label)}</h2><p style="margin:0 0 10px">Bring in a spreadsheet: a CSV file, or cells copied from Google Sheets or Excel. ${esc(C.hint||'')}</p>
  <p class="tool"><label class="btn pri" style="cursor:pointer">Choose a CSV file<input type="file" id="csvFile" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden></label></p>
  <label for="csvPaste">Or paste cells here (include the heading row)</label><textarea id="csvPaste" rows="6" style="width:100%;padding:8px;font:13px monospace" placeholder="${esc(C.fields.slice(0,4).map(f=>f[1]).join('\t'))}"></textarea>
  <p class="err" aria-live="polite">${esc(csvSt.err)}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="csvX">Cancel</button><button class="btn pri" id="csvUse">Use pasted cells</button></div>`;return}
 const head=csvSt.head?R[0]:R[0].map((_,i)=>'Column '+(i+1)),body=csvSt.head?R.slice(1):R,n=body.filter(r=>csvSt.map[C.need]!=null&&r[csvSt.map[C.need]]).length,cols=head.map((h,i)=>[String(i),h||'Column '+(i+1)]);
 b.innerHTML=`<h2>Import ${esc(C.label)}</h2><label class="ck" style="margin:0 0 8px"><input type="checkbox" id="csvHead"${csvSt.head?' checked':''}> The first row is headings</label>
  <p class="note" style="margin:0 0 6px">Check which column goes with each field. ${esc(C.match||'')}</p>
  <div class="csvmap">${C.fields.map(([k,l])=>`<label>${esc(l)}${k===C.need?' *':''}<select data-csvf="${k}"><option value="">(skip)</option>${cols.map(([i,h])=>`<option value="${i}"${String(csvSt.map[k])===i?' selected':''}>${esc(h)}</option>`).join('')}</select></label>`).join('')}</div>
  <h3 style="margin:12px 0 4px">Preview <span class="note">${body.length} row${body.length===1?'':'s'}</span></h3><div class="scroll" style="max-height:220px"><table class="csvprev"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${body.slice(0,6).map(r=>`<tr>${head.map((_,i)=>`<td>${esc(r[i]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="err" aria-live="polite">${esc(csvSt.err)}</p><div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn" id="csvBack">Start over</button><button class="btn" id="csvX">Cancel</button><button class="btn pri" id="csvGo"${n?'':' disabled'}>Import ${n} row${n===1?'':'s'}</button></div>`}
function csvLoad(text){const R=parseCSV(text);if(!R.length){csvSt.err='That didn’t have any rows in it.';csvPaint();return}csvSt.rows=R;csvSt.err='';csvSt.map=csvGuess(CSV_CFG[csvSt.key],R[0]);csvSt.head=Object.keys(csvSt.map).length>0;if(!csvSt.head)CSV_CFG[csvSt.key].fields.forEach(([k],i)=>{if(i<R[0].length)csvSt.map[k]=i});csvPaint()}
function csvRun(){const C=CSV_CFG[csvSt.key],body=csvSt.head?csvSt.rows.slice(1):csvSt.rows,recs=body.map(r=>{const o={};C.fields.forEach(([k])=>{const i=csvSt.map[k];o[k]=i==null||i===''?'':String(r[+i]||'').trim()});return o}).filter(o=>o[C.need]);
 let msg='';commit(()=>{msg=C.apply(recs)},true);document.getElementById('csvDlg').close();csvSt=null;renderTab();status(msg)}
async function csvAct(t){if(t.dataset.csv){csvOpen(t.dataset.csv);return true}if(!csvSt)return false;
 if(t.id==='csvX'){document.getElementById('csvDlg').close();csvSt=null;return true}
 if(t.id==='csvUse'){csvLoad(document.getElementById('csvPaste').value);return true}
 if(t.id==='csvBack'){csvSt.rows=null;csvSt.err='';csvPaint();return true}
 if(t.id==='csvGo'){csvRun();return true}return false}
document.addEventListener('change',e=>{const t=e.target;if(!csvSt)return;
 if(t.id==='csvFile'&&t.files[0]){const f=t.files[0];if(f.size>2e6){csvSt.err='That file is too big. Save just the sheet you need as a CSV.';csvPaint();return}const r=new FileReader();r.onload=()=>csvLoad(String(r.result||''));r.readAsText(f)}
 if(t.id==='csvHead'){csvSt.head=t.checked;if(t.checked)csvSt.map=csvGuess(CSV_CFG[csvSt.key],csvSt.rows[0]);csvPaint()}
 if(t.dataset.csvf){csvSt.map[t.dataset.csvf]=t.value===''?null:t.value;csvPaint()}});
const csvBtn=(key,label)=>`<button class="btn" data-csv="${key}">${label||'Import from a spreadsheet'}</button>`;
// find-or-add helper: match by a name-like key, case-insensitive
const csvMatch=(arr,key,v)=>arr.find(x=>low(x[key])===low(v));
