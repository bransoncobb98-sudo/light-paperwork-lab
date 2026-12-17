// ---------- collect from the cast: a link or code anyone can fill in without an account ----------
// Shared by SM Lab (conflicts, contact details) and Costume Lab (measurements). Each lab defines FORM_CFG.
// The form itself lives on the landing page (labs.mchstheatre.com/?f=...); answers wait on the server
// until the owner adds or dismisses them here, and are deleted then.
const HUB_URL=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)?'http://127.0.0.1:8085/':'https://labs.mchstheatre.com/';
const fst={};
const fKey=kind=>show.id+'|'+kind;
// a lab can have several custom forms: their kind is 'custom:<form id>'
const fCfg=kind=>FORM_CFG[kind]||(FORM_CFG._custom&&kind.startsWith('custom:')?FORM_CFG._custom(kind.slice(7)):null);
const fDom=kind=>kind.replace(/[^\w-]/g,'_');
const fOf=kind=>x=>x.kind==='custom'?kind==='custom:'+x.key:x.kind===kind;
async function formLoad(kind,force){const k=fKey(kind);if(!force&&fst[k]&&(fst[k].loading||fst[k].loaded))return;fst[k]=Object.assign(fst[k]||{},{loading:true});
 try{const d=await api('GET','/forms?show='+encodeURIComponent(show.id)),f=d.forms.find(fOf(kind));const s=fst[k];s.form=f||null;s.resp=f&&f.responses?(await api('GET',`/forms/${f.id}/responses`)).responses:[];s.err='';s.loaded=true;s.loading=false;if(force)status(s.resp.length?`${s.resp.length} answer${s.resp.length===1?'':'s'} to add`:'No new answers yet')}
 catch(e){fst[k]={loaded:true,loading:false,err:e.status===404?'':e.message,form:null,resp:[]}}
 formPaint(kind)}
function formPaint(kind){const el=document.getElementById('fp-'+fDom(kind));if(el)el.outerHTML=formPanel(kind)}
function formPanel(kind){const C=fCfg(kind),s=fst[fKey(kind)];let inner;
 if(inClaude||!API)inner='<p class="note" style="margin:0">Links work on the website when you’re signed in.</p>';
 else if(!acct.user)inner=`<p style="margin:0">${C.blurb} <button class="btn sm" data-signin="1">Sign in to make a link</button></p>`;
 else if(show.sample)inner=`<p style="margin:0">${C.blurb} <span class="note">This is the sample show: start your own show to make a link.</span></p>`;
 else if(!s||!s.loaded){if(!s||!s.loading)setTimeout(()=>formLoad(kind),0);inner='<p class="note" style="margin:0">Loading…</p>'}
 else if(s.err)inner=`<p class="err" style="margin:0">${esc(s.err)}</p>`;
 else if(!s.form)inner=`<p style="margin:0 0 8px">${C.blurb}</p><button class="btn pri" data-fmake="${kind}">Make a link and code</button>`;
 else{const f=s.form,link=HUB_URL+'?f='+f.id,R=s.resp||[];
  inner=`<div class="flink"><input readonly value="${esc(link)}" id="fl-${fDom(kind)}" aria-label="Link to the form"><button class="btn sm pri" data-fcopy="${kind}">Copy link</button></div><p class="fcode">Or go to <b>labs.mchstheatre.com</b> and type the code <b class="code">${esc(f.code)}</b></p>
  <p class="tool" style="margin:6px 0 0">${f.open?`<span class="pill">Open</span><button class="btn sm" data-fopen="${kind}|0">Close the form</button>`:`<span class="pill bad">Closed</span><button class="btn sm" data-fopen="${kind}|1">Open it again</button>`}<button class="btn sm" data-fmake="${kind}">${C.update}</button><button class="btn sm" data-fload="${kind}">Check for new answers</button></p>
  ${R.length?`<h4 style="margin:12px 0 4px">${R.length} answer${R.length===1?'':'s'} to add</h4><div class="fresp">${R.map(r=>`<div class="fr"><div><b>${esc(r.name)}</b>${r.person_id?'':' <small class="note">(not on the list)</small>'} <small class="note">${esc(new Date(r.created).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</small><div class="frd">${C.summary(r)}</div></div><span class="tool" style="margin:0"><button class="btn sm pri" data-fadd="${kind}|${r.id}">Add</button><button class="btn sm" data-fdis="${kind}|${r.id}">${arm==='fd'+r.id?'Sure?':'Dismiss'}</button></span></div>`).join('')}</div>${R.length>1?`<p class="tool" style="margin:8px 0 0"><button class="btn pri" data-faddall="${kind}">Add all ${R.length}</button></p>`:''}`:'<p class="note" style="margin:8px 0 0">No new answers yet.</p>'}`}
 return `<div class="panel fpanel" id="fp-${fDom(kind)}"><h3 style="margin:0 0 6px">${C.label}</h3>${inner}${C.opts&&API&&!inClaude&&acct.user&&!show.sample?C.opts(kind):''}<p class="note" style="margin:8px 0 0">${C.privacy}</p></div>`}
async function formAct(t){const d=t.dataset;
 if(d.fmake){const kind=d.fmake,C=fCfg(kind),k=fKey(kind);if(C.ready&&!C.ready())return true;t.disabled=true;try{await push();const r=await api('POST','/forms',{show_id:show.id,kind:kind.split(':')[0],people:C.people(),extra:C.extra()}),s=fst[k]=fst[k]||{};const had=!!s.form;s.form=r.form;s.loaded=true;s.err='';if(!s.resp)s.resp=[];status(had?'The form now matches the show':'Link made. Copy it to your cast, or give them the code.')}catch(e){status(e.message)}formPaint(kind);return true}
 if(d.fcopy){const el=document.getElementById('fl-'+fDom(d.fcopy)),v=el.value;try{await navigator.clipboard.writeText(v);status('Link copied. Paste it into Remind, GroupMe or an email.')}catch(e){el.select();status('Select the link and copy it')}return true}
 if(d.fopen){const [kind,o]=d.fopen.split('|'),s=fst[fKey(kind)];try{await api('PUT','/forms/'+s.form.id,{open:o==='1'});s.form.open=o==='1';status(o==='1'?'The form is open again':'The form is closed. The link stops taking answers.')}catch(e){status(e.message)}formPaint(kind);return true}
 if(d.fload){formLoad(d.fload,true);return true}
 const one=async(kind,id,add)=>{const s=fst[fKey(kind)],r=(s.resp||[]).find(x=>x.id===id);if(!r)return '';let msg='';if(add)commit(()=>{msg=fCfg(kind).apply(r)},true);try{await api('DELETE',`/forms/${s.form.id}/responses/${encodeURIComponent(id)}`)}catch(e){}s.resp=s.resp.filter(x=>x.id!==id);return msg};
 if(d.fadd){const [kind,id]=d.fadd.split('|'),msg=await one(kind,id,true);renderTab();status(msg||'Added');return true}
 if(d.faddall){const kind=d.faddall,ids=(fst[fKey(kind)].resp||[]).map(x=>x.id);for(const id of ids)await one(kind,id,true);renderTab();status(`Added ${ids.length} answer${ids.length===1?'':'s'}`);return true}
 if(d.fdis){const [kind,id]=d.fdis.split('|');if(arm!=='fd'+id){arm='fd'+id;formPaint(kind);return true}arm=null;await one(kind,id,false);formPaint(kind);status('Dismissed');return true}
 return false}
// take a form's link down when the lab deletes the form itself
async function formDrop(kind){const s=fst[fKey(kind)];let id=s&&s.form&&s.form.id;
 if(!id&&acct.user&&API&&!show.sample){try{const d=await api('GET','/forms?show='+encodeURIComponent(show.id)),f=d.forms.find(fOf(kind));id=f&&f.id}catch(e){}}
 if(id){try{await api('DELETE','/forms/'+id)}catch(e){}}delete fst[fKey(kind)]}
