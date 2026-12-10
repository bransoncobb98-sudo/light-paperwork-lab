// ---------- production budget: when this show is linked to a production on labs.mchstheatre.com,
// the technical director's budget for this department fills in here and can only be changed there ----------
const prodInfo={};
async function prodCheck(){if(!acct.user||!API||!show||show.sample||viewLink||rev)return;const id=show.id,x=prodInfo[id];if(x&&(x.busy||Date.now()-x.at<60000))return prodDecorate();prodInfo[id]={busy:1,at:0};
 try{const d=await api('GET','/productions/for-show?id='+encodeURIComponent(id)),P=d.productions||[],p=P.find(y=>y.budget!=null)||P[0]||null;prodInfo[id]={at:Date.now(),p};
  if(p&&p.budget!=null&&show.id===id&&String(show.budget)!==String(p.budget)){show.budget=String(p.budget);save();header();if(tab==='budget')renderTab()}}
 catch(e){prodInfo[id]={at:Date.now(),p:null}}prodDecorate()}
function prodDecorate(){const i=document.getElementById('budget');if(!i||i.dataset.pd)return;const x=prodInfo[show.id],p=x&&x.p;if(!p||p.budget==null)return;
 i.dataset.pd='1';i.disabled=true;i.title='Set by the technical director';i.insertAdjacentHTML('afterend',`<span class="note" style="margin-left:6px">set by the TD for ${esc(p.name)}</span>`)}
new MutationObserver(()=>{if(document.getElementById('budget'))prodCheck()}).observe(document.getElementById('view'),{childList:true});
