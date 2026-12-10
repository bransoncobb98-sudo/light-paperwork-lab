// ---------- events ----------
const spAt=k=>{const R=show.room,n=show.speakers.filter(p=>p.kind===k).length;return {main:[n%2?19:-19,-1],fill:[n%2?8:-8,3.5],delay:[n%2?14:-14,R.row1+(R.rowN-R.row1)*.6],sub:[0,1.5],monitor:[n%2?9:-9,-6],effect:[-R.stageW/2+4,-R.stageD/2],surround:[n%2?R.houseW/2:-R.houseW/2,(R.row1+R.rowN)/2],other:[0,-R.stageD/2]}[k]};
function addSpeaker(k){const d=SKINDS[k],[x,y]=spAt(k),n=show.speakers.filter(p=>p.kind===k).length+1,p={id:rid(),label:k==='main'?(n%2?'Main L':'Main R')+(n>2?' '+Math.ceil(n/2):''):d.n+' '+n,model:'',kind:k,x,y,h:d.h,aim:k==='surround'?(x>0?90:270):d.aim,tilt:0,hd:d.hd,vd:d.vd,R:d.R,out:'',amp:'',notes:''};commit(()=>show.speakers.push(p),true);sel=p.id;if(tab!=='spk'){tab='spk';header()}renderTab();drawPlot();status(`${p.label} added. Drag it on the plot to place it.`)}
function micsToInputs(){const have=show.inputs.map(x=>low(x.name+' '+x.src)),used=new Set(show.inputs.map(x=>parseInt(x.ch)).filter(n=>n>0));let c=1,added=0;const mics=[...new Set(show.cast.map(x=>x.mic).filter(Boolean))].sort(nat);if(!mics.length){status('Give actors mic numbers on the Mic plot first');return}
 commit(()=>mics.forEach(m=>{if(have.some(t=>new RegExp('(rf|wireless)\\s*#?'+m.replace(/[^\w]/g,'')+'\\b').test(t)))return;while(used.has(c))c++;used.add(c);const cs=show.cast.filter(x=>x.mic===m);show.inputs.push({id:rid(),ch:String(c),name:'RF '+m,src:'Wireless '+m+' ('+cs.map(x=>x.char||x.actor).join(' / ')+')',kind:'Wireless mic',mic:(cs.find(x=>x.elem)||{}).elem||'',stand:'',phantom:0,loc:'Body pack',notes:''});added++}),true);renderTab();status(added?`Added ${added} wireless mic${added===1?'':'s'} to the input list`:'Every mic is already on the input list')}
document.addEventListener('click',async e=>{const t=e.target.closest('button,[data-mpc]');if(!t)return;
 if(t.dataset.t){tab=t.dataset.t;header();renderTab();if(!t.closest('#tabs'))$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.go){tab=t.dataset.go;header();renderTab();$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.goto){const [g,id]=t.dataset.goto.split('|');goTo(g,id);return}
 if(t.dataset.jump){jump(t.dataset.jump);return}
@@INFRA_CLICK@@
 if(t.id==='undo')return undo();
@@INFRA_SHOW@@
 if(t.dataset.x){$('#menu').open=false;doX(t.dataset.x);return}
@@INFRA_ACCT@@
 if(await verAct(t))return;
 if(t.id==='verBtn'){openVer();return}
 if(t.id==='verBack'&&rev&&rev.subShow){show=rev.subShow;rev.subShow=null;rev.verView=null;sel=null;renderAll();status('Back to the turned-in version');return}
 if(await collabAct(t))return;
 if(await csvAct(t))return;
 if(await clsAct(t))return;
 if(t.id==='navMode'){navSide=!navSide;try{localStorage.setItem('lpw.nav',navSide?'side':'top')}catch(x){}header();$('#tabs').scrollIntoView({block:'start'});return}
 if(t.dataset.pm){plotMode=t.dataset.pm;try{localStorage.setItem('lsw.pm',plotMode)}catch(x){}drawPlot();status(plotMode==='aim'?'Drag a speaker to point it':'Drag a speaker to move it');return}
 if(t.id==='topAdd'){addSpeaker($('#topKind').value);return}
 if(t.id==='spAdd'){addSpeaker($('#spKind').value);return}
 if(t.id==='planUp'){$('#planIn').value='';$('#planIn').click();return}
 if(t.id==='planRm'){if(mArm!=='planrm'){mArm='planrm';t.textContent='Click again to remove';return}mArm=null;commit(()=>{Object.assign(show.plan,{img:'',iw:0,ih:0})},true);t.textContent='Remove drawing';status('Ground plan image removed');return}
 if(t.id==='cuAdd'){const c=blankCue({n:nextCue(null)});commit(()=>show.rows.push(c),true);sel=c.id;renderCues();const i=$('#ck-'+c.id+'-call');if(i)i.focus();return}
 if(t.dataset.cuins){const c0=show.rows.find(x=>x.id===t.dataset.cuins);if(!c0)return;const c=blankCue({n:nextCue(c0),act:c0.act,page:c0.page});commit(()=>show.rows.push(c),true);sel=c.id;renderCues();const i=$('#ck-'+c.id+'-call');if(i){i.focus();i.scrollIntoView({block:'center'})}status('Added cue '+c.n);return}
 if(t.dataset.cudel){const id=t.dataset.cudel;if(cArm!==id){cArm=id;renderCues();return}cArm=null;const c=show.rows.find(x=>x.id===id);commit(()=>{show.rows=show.rows.filter(x=>x.id!==id)},true);renderCues();status('Deleted cue '+(c&&c.n));return}
 if(t.dataset.spdel){const id=t.dataset.spdel;if(cArm!=='s'+id){cArm='s'+id;renderSpk();return}cArm=null;commit(()=>{show.speakers=show.speakers.filter(x=>x.id!==id)},true);sel=null;renderSpk();drawPlot();return}
 if(t.id==='mpActor'){const c={id:rid(),actor:'',char:'',mic:String(Math.max(0,...show.cast.map(x=>parseInt(x.mic)||0))+1),elem:'',color:'',tx:'',notes:''};commit(()=>show.cast.push(c),true);renderMics();const i=$('#mk-'+c.id+'-actor');if(i){i.focus();i.scrollIntoView({block:'center'})}return}
 if(t.id==='mpScene'){const n=show.scenes.length+1,s={id:rid(),name:'Sc '+n,title:''};commit(()=>show.scenes.push(s),true);renderMics();const i=$('#scn-'+s.id);if(i){i.focus();i.select()}return}
 if(t.id==='mpToIn'){micsToInputs();return}
 if(t.dataset.mpc){const [cid,sid]=t.dataset.mpc.split('|');commit(()=>{const m=show.mp[cid]=show.mp[cid]||{};if(m[sid])delete m[sid];else m[sid]=1;if(!Object.keys(m).length)delete show.mp[cid]},true);keepFocus(renderMics);const b=document.querySelector(`[data-mpc="${cid}|${sid}"]`);if(b)b.focus();return}
 if(t.dataset.scmv){const [id,d]=t.dataset.scmv.split(':'),i=show.scenes.findIndex(s=>s.id===id);if(i<0)return;commit(()=>{const [s]=show.scenes.splice(i,1);show.scenes.splice(i+(+d),0,s)},true);renderMics();return}
 if(t.dataset.scdel){const id=t.dataset.scdel;if(mArm!=='sc'+id){mArm='sc'+id;renderMics();return}mArm=null;commit(()=>{show.scenes=show.scenes.filter(s=>s.id!==id);for(const k in show.mp)delete show.mp[k][id]},true);renderMics();return}
 if(t.dataset.mkdel){const id=t.dataset.mkdel;if(mArm!=='c'+id){mArm='c'+id;renderMics();return}mArm=null;commit(()=>{show.cast=show.cast.filter(c=>c.id!==id);delete show.mp[id]},true);renderMics();return}
 if(t.id==='inAdd'){const used=new Set(show.inputs.map(x=>parseInt(x.ch)));let c=1;while(used.has(c))c++;const x={id:rid(),ch:String(c),name:'',src:'',kind:'Wired mic',mic:'',stand:'',phantom:0,loc:'',notes:''};commit(()=>show.inputs.push(x),true);renderIO();const i=$('#ik-'+x.id+'-name');if(i){i.focus();i.scrollIntoView({block:'center'})}return}
 if(t.id==='outAdd'){const used=new Set(show.outputs.map(x=>parseInt(x.out)));let c=1;while(used.has(c))c++;const x={id:rid(),out:String(c),name:'',dest:'',amp:'',notes:''};commit(()=>show.outputs.push(x),true);renderIO();const i=$('#ok-'+x.id+'-name');if(i)i.focus();return}
 if(t.id==='outFill'){let added=0;commit(()=>{const used=new Set(show.outputs.map(x=>parseInt(x.out)));let c=1;const next=()=>{while(used.has(c))c++;used.add(c);return String(c)};
  show.speakers.forEach(p=>{if(!p.out)p.out=next()});const groups={};show.speakers.forEach(p=>{(groups[p.out]=groups[p.out]||[]).push(p)});Object.entries(groups).forEach(([o,ps])=>{if(show.outputs.some(x=>low(x.out)===low(o)||low(x.name)===low(o)))return;show.outputs.push({id:rid(),out:o,name:ps.map(spkName).join(' + ').slice(0,40),dest:ps.map(spkName).join(', '),amp:ps.find(p=>p.amp)?.amp||'',notes:''});added++})},true);renderIO();status(added?`Added ${added} output${added===1?'':'s'} for your speakers`:'Every speaker already has an output');return}
 if(t.dataset.indel){const id=t.dataset.indel;if(ioArm!=='i'+id){ioArm='i'+id;renderIO();return}ioArm=null;commit(()=>{show.inputs=show.inputs.filter(x=>x.id!==id)},true);renderIO();return}
 if(t.dataset.outdel){const id=t.dataset.outdel;if(ioArm!=='o'+id){ioArm='o'+id;renderIO();return}ioArm=null;commit(()=>{show.outputs=show.outputs.filter(x=>x.id!==id)},true);renderIO();return}
 if(t.id==='flAuto'){if(show.flow.blocks.length&&fArm!=='auto'){fArm='auto';renderFlow();return}fArm=null;if(!show.inputs.length&&!show.speakers.length){status('Add inputs and speakers first, or add blocks by hand');return}const f=autoFlow(show);commit(()=>{show.flow=f},true);fSel=null;fLink=null;renderFlow();status(`Built ${f.blocks.length} blocks and ${f.links.length} cables from your input list, output list and speakers. Drag blocks to tidy it up.`);return}
 if(t.id==='flAdd'){const k=$('#flKind').value,K=BKINDS[k],n=show.flow.blocks.filter(b=>b.kind===k).length+1,b={id:rid(),kind:k,label:K.n+(n>1?' '+n:''),model:'',x:40+((show.flow.blocks.length*30)%600),y:30+((show.flow.blocks.length*40)%300),ni:K.i,no:K.o};commit(()=>show.flow.blocks.push(b),true);fSel=b.id;renderFlow();return}
 if(t.id==='flDel'&&fSel){if(fArm!=='del'){fArm='del';renderFlow();return}fArm=null;const id=fSel;commit(()=>{show.flow.blocks=show.flow.blocks.filter(b=>b.id!==id);show.flow.links=show.flow.links.filter(l=>l.a!==id&&l.b!==id)},true);fSel=null;renderFlow();return}
 if(t.id==='flDone'){fSel=null;fArm=null;renderFlow();return}
 if(t.id==='flLinkDel'&&fLink){const id=fLink;commit(()=>{show.flow.links=show.flow.links.filter(l=>l.id!==id)},true);fLink=null;renderFlow();return}
});
const numF=new Set(['x','y','h','aim','tilt','hd','R']);
document.addEventListener('change',async e=>{const t=e.target;const rowOf=()=>t.closest('tr')&&t.closest('tr').dataset.rid;
 if(t.dataset.ck){const c=show.rows.find(x=>x.id===rowOf());if(!c)return;const k=t.dataset.ck,v=t.value.trim();if(k==='n'&&v&&isNaN(+v)){status('A cue number is a number, like 12 or 12.5');t.value=c.n;return}commit(()=>{c[k]=k==='n'&&v?String(+v):v},true);if(k==='n')keepFocus(renderCues);return}
 if(t.dataset.sk){const p=show.speakers.find(x=>x.id===rowOf());if(!p)return;const k=t.dataset.sk;let v=t.value.trim();if(numF.has(k)){const n=k==='x'||k==='y'||k==='h'||k==='R'?parseFt(v):parseFloat(v);if(!isFinite(n)){status('Type a number');t.value=p[k];return}v=k==='aim'?((Math.round(n)%360)+360)%360:k==='hd'?Math.min(360,Math.max(10,n)):k==='R'?Math.max(2,n):r1(n)}
  commit(()=>{p[k]=v;if(k==='kind'){const d=SKINDS[v];Object.assign(p,{hd:d.hd,vd:d.vd,R:d.R,h:d.h});if(v==='monitor')p.aim=180}},true);keepFocus(renderSpk);return}
 if(t.dataset.mk){const c=show.cast.find(x=>x.id===rowOf());if(!c)return;const k=t.dataset.mk,v=t.value.trim();commit(()=>{c[k]=v},true);if(k==='mic'||k==='actor')keepFocus(renderMics);return}
 if(t.dataset.scn||t.dataset.sct){const s=show.scenes.find(x=>x.id===(t.dataset.scn||t.dataset.sct));if(!s)return;const v=t.value.trim();if(t.dataset.scn&&!v){t.value=s.name;return}commit(()=>{if(t.dataset.scn)s.name=v;else s.title=v},true);return}
 if(t.dataset.ik){const x=show.inputs.find(y=>y.id===rowOf());if(!x)return;const k=t.dataset.ik,v=k==='phantom'?(t.checked?1:0):t.value.trim();commit(()=>{x[k]=v},true);if(k==='ch')keepFocus(renderIO);return}
 if(t.dataset.ok){const x=show.outputs.find(y=>y.id===rowOf());if(!x)return;const k=t.dataset.ok,v=t.value.trim();commit(()=>{x[k]=v},true);if(k==='out')keepFocus(renderIO);return}
 if(t.dataset.fk&&fSel){const b=show.flow.blocks.find(x=>x.id===fSel);if(!b)return;const k=t.dataset.fk;let v=t.value.trim();if(k==='ni'||k==='no'){v=Math.min(64,Math.max(0,parseInt(v)||0))}commit(()=>{b[k]=v;if(k==='ni')show.flow.links=show.flow.links.filter(l=>!(l.b===b.id&&l.bi>v));if(k==='no')show.flow.links=show.flow.links.filter(l=>!(l.a===b.id&&l.ao>v))},true);keepFocus(renderFlow);return}
 if(t.dataset.inv!=null){const k=low(t.dataset.inv),raw=t.value.trim(),n=parseInt(raw);if(raw!==''&&(isNaN(n)||n<0)){t.value=show.invt[k]??'';status('Type a whole number, or leave it blank');return}commit(()=>{if(raw==='')delete show.invt[k];else show.invt[k]=Math.min(9999,n)},true);keepFocus(renderEquip);return}
 if(t.id==='invLimit'){const on=t.checked;commit(()=>{show.invLimit=on},true);renderEquip();return}
 if(t.dataset.pk){const k=t.dataset.pk,v=t.value;commit(()=>{show.packet[k]=v.slice(0,8000)},true);keepFocus(renderPacket);return}
 if(t.dataset.s){const k=t.dataset.s,v=t.value.trim();commit(()=>{show[k]=v},true);return}
 if(t.dataset.room){const k=t.dataset.room,v=parseFt(t.value);if(!isFinite(v)||v<0){status('Type a distance like 34′-0″ or 34');t.value=fmtFt(show.room[k]);return}commit(()=>{show.room=normRoom(Object.assign({},show.room,{[k]:v}))},true);keepFocus(renderShow);return}
 if(t.dataset.pl){const k=t.dataset.pl,v=parseFt(t.value);if(!isFinite(v)||(k==='wft'&&v<=0)){status('Type a distance in feet');t.value=fmtFt(show.plan[k]);return}commit(()=>{show.plan[k]=v},true);keepFocus(renderShow);return}
 if(t.id==='planGen'){const on=t.checked;commit(()=>{show.plan.gen=on},true);return}
 if(t.id==='covChk'){covOn=t.checked;try{localStorage.setItem('lsw.cov',covOn?'1':'0')}catch(x){}drawPlot();return}
 if(t.id==='planOp'){const v=+t.value;commit(()=>{show.plan.op=v},true);return}
 if(t.id==='planIn'){uploadPlan(t.files[0]);return}
 if(t.id==='fileIn'){readFile(t.files[0]);return}
@@CMODE@@
});
@@INPUT@@
document.addEventListener('keydown',e=>{const t=e.target,typing=/INPUT|SELECT|TEXTAREA/.test(t.tagName);
 if(e.key==='Enter'&&t.id==='em'){$('#emSend').click();return}
 if(e.key==='Enter'&&t.id==='verLabel'){$('#verSave').click();return}
 if(e.key==='Enter'&&t.id==='emCode'){$('#emVerify').click();return}
 if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!e.shiftKey&&!typing){e.preventDefault();undo()}
 if(e.key==='Escape'){$('#menu').open=false;$('#acctMenu').open=false;if(fSel||fLink){fSel=null;fLink=null;if(tab==='flow')renderFlow()}}
 if((e.key==='Delete'||e.key==='Backspace')&&!typing&&tab==='flow'&&fLink){e.preventDefault();$('#flLinkDel')&&$('#flLinkDel').click()}
 if(e.key==='Enter'&&t.dataset&&t.dataset.ck&&t.tagName==='TEXTAREA'&&!e.shiftKey){e.preventDefault();t.blur()}
 if(e.key==='Enter'&&t.id==='joinCode')$('#joinBtn').click();
 if(e.key==='Enter'&&t.id==='joinShowCode')$('#joinShow').click();
 if(e.key==='Enter'&&t.id==='newCls')$('#newClsBtn').click();
 if(e.key==='Enter'&&t.id==='rvText')$('#rvAdd').click();
});
document.addEventListener('input',e=>{const t=e.target;if(t.tagName==='TEXTAREA'&&t.dataset.ck){t.style.height='auto';t.style.height=Math.min(160,t.scrollHeight)+'px'}});
