# Builds Fly Lab (fly/public/index.html) from Light Lab's index.html (accounts, saving,
# sharing, history, classes, tutorial engine) plus the fly system pages in fly/src/.
# Run: python3 fly/build.py
import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(ROOT,'fly','src')+'/'
L0=open(os.path.join(ROOT,'index.html')).read()
lines=L0.split('\n')
def sec(a):
    i=next(k for k,l in enumerate(lines) if l.startswith(a));j=next((k for k,l in enumerate(lines) if k>i and l.startswith('// ----------')),len(lines))
    return '\n'.join(lines[i:j])
def must(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a[:80],s.count(a));return s.replace(a,b)
css=L0[L0.index('<style>')+7:L0.index('</style>')]
css+='''
:root{--lab:var(--c2);--labd:var(--c2d);--labdd:var(--c2dd)}
.app a.sib{color:inherit;font-weight:500;margin-left:10px;font-size:13px}.app a.sib:hover{opacity:1}
.plot{position:relative;width:100%;overflow:hidden}.plot svg{display:block;width:100%;height:100%;overflow:hidden}
.ln{font:700 13px SourceSans,Helvetica,Arial,sans-serif}.lm{font:12px SourceSans,Helvetica,Arial,sans-serif;fill:#4b547a}.lu{font:600 13px SourceSans,Helvetica,Arial,sans-serif;fill:#141a2e}.tm{font:12px SourceSans,Helvetica,Arial,sans-serif;fill:#4b547a;letter-spacing:.06em}
.pscroll{max-height:min(80vh,900px)}#psvg text{stroke:#fff}.lsg{cursor:pointer;outline:none}.lsg:focus-visible rect:first-child,.lsg:hover rect:first-child{fill:#eef0fa}
.bchip{display:inline-block;font-size:12.5px;font-weight:600;padding:1px 8px;border-radius:10px;border:1px solid var(--okc);color:var(--okc);margin:1px 3px 1px 0;white-space:nowrap}.bchip.warn{border-color:var(--warn);color:var(--warn)}.bchip.error{border-color:var(--acc);color:var(--acc);background:color-mix(in srgb,var(--acc) 8%,transparent)}
.ldp h4{margin:16px 0 6px;font-size:15px}.ldh{display:flex;flex-wrap:wrap;gap:10px;align-items:baseline}.ldf{margin-top:10px}
.calc{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px}.calc div{border:1px solid var(--rule);border-radius:10px;padding:6px 12px;background:var(--bg);min-width:9em}.calc span{display:block;font-size:13px;color:var(--mut)}.calc b{font-size:19px}.calc .error{border:2px solid var(--acc)}.calc .error b{color:var(--acc)}.calc .warn{border:2px solid var(--warn)}.calc .okb{border:2px solid var(--okc)}
.cbar{margin:8px 0;max-width:520px}.cbar span{font-size:14px}.tbarw{height:12px;border-radius:6px;background:var(--rule);overflow:hidden;margin-top:3px}.tbarw i{display:block;height:100%;border-radius:6px}
.pos{display:inline-block;font-size:13px;font-weight:600;border-radius:8px;padding:0 7px;background:var(--paper);border:1px solid var(--rule)}.pos.in{border-color:var(--blue);color:var(--blue)}.pos.out{color:var(--mut)}
table.cues tr.same td:first-child input{color:var(--mut);font-style:italic}table.sheet small.err{display:block;font-size:12px}
.tg th small,.tg td small{display:block;color:var(--mut);font-weight:400}.tg td.mv{background:color-mix(in srgb,var(--blue) 10%,transparent)}.tg td,.tg th{text-align:center}.tg td:first-child,.tg th:first-child{text-align:left}
ul.plain{list-style:none;padding:0;margin:6px 0 0;display:grid;gap:6px}.safety{border-left:4px solid var(--warn);padding:6px 10px;background:color-mix(in srgb,var(--warn) 7%,transparent);border-radius:4px}

.sheet select{width:100%;min-width:0;border:0;border-radius:0;background:transparent;min-height:40px}.sheet td:not(:has(input,select,button)){padding:0 8px}.sheet.fit{min-width:0;width:100%}.sheet .rowact button{min-width:30px}
tr.flash td{animation:fl 1.6s}@keyframes fl{0%{background:color-mix(in srgb,var(--acc) 30%,transparent)}}
'''
dlg=re.search(r'<dialog id="delDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="verDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="signin">.*?</dialog>',L0,re.S).group(0)
dlg=dlg.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to Fly Lab').replace("Your shows save to your account, so they're there on any computer.","Your shows save to your account, so they're there on any computer. It’s the same account as every other lab.")
foot=re.search(r'<footer class="foot">.*?</footer>',L0).group(0)
body='''<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a>Theatre Fly System Lab<a class="sib" href="https://lightlab.mchstheatre.com/">Light Lab →</a><a class="sib" href="https://soundlab.mchstheatre.com/">Sound Lab →</a><a class="sib" href="https://propslab.mchstheatre.com/">Props Lab →</a><a class="sib" href="https://smlab.mchstheatre.com/">SM Lab →</a><a class="sib" href="https://costumelab.mchstheatre.com/">Costume Lab →</a><a class="sib" href="https://sceniclab.mchstheatre.com/">Scenic Lab →</a><a class="sib" href="https://oaplab.mchstheatre.com/">OAP Lab →</a><a class="sib" href="https://labs.mchstheatre.com/inventory.html">Inventory →</a></p><h1 id="showName">Loading…</h1><p class="meta" id="meta"></p><span class="samp" id="samp" hidden>Sample show with two deliberate mistakes for the Check page. Start your own under Theatre &amp; settings.<button class="tutlink" data-t="learn">New here? Open the tutorial</button></span></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span><button class="hb" id="undo" disabled>Undo</button><button class="hb" id="verBtn" title="Saved versions of this show">History</button>
   <details class="menu" id="menu"><summary>Export &amp; import</summary><div class="pop">
    <small>Print</small>
    <button data-x="schedule">Line set schedule</button><button data-x="plot">Hanging plot</button><button data-x="loading">Loading sheet</button><button data-x="cuesheet">Fly cue sheet</button><button data-x="rail">Rail sheets</button><button data-x="tracking">Fly tracking</button><button data-x="calls">Crew and work calls</button><button data-x="goods">Soft goods inventory</button><button data-x="weights">Weight count</button><button data-x="checklist">Rigging checklist</button><button data-x="mlog">Maintenance log</button>
    <small>Labels</small><button data-lbls="lock">Rope lock labels</button><button data-lbls="arbor">Arbor tags</button><button data-lbls="goods">Soft goods tags</button>
    <small>Share</small><button id="shareLinkMenu">Share a view-only link…</button>
    <small>Download</small><button data-x="schedcsv">Line set schedule (.csv)</button><button data-x="cuecsv">Fly cues (.csv)</button><button data-x="json">Show file backup (.json)</button>
    <small>Bring in</small><button data-x="open">Open a show file…</button>
   </div></details>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="acctClasses"><b>My classes &amp; grading</b></button><button id="acctExport">Download my data</button><button id="acctDel">Delete my account…</button><label style="padding:4px 12px;font-size:13px">Your name (teachers see this)<span style="display:flex;gap:6px;margin-top:4px"><input id="myName" maxlength="80" autocomplete="name" style="flex:1;min-height:38px"><button class="btn sm" id="myNameSave" style="all:revert;min-height:38px;padding:0 10px;border-radius:6px;border:1px solid var(--blue);background:var(--blue);color:var(--bg);font:600 14px SourceSans,sans-serif;cursor:pointer">Save</button></span></label><button id="signoutBtn">Sign out</button></div></details>
  </div>
 </div>
 <div class="revbar" id="revBar" hidden></div>
 <div class="revbar collab" id="collabBar" hidden></div>
 <div class="revbar" id="viewBar" hidden></div>
 <div class="figs" id="figs"></div>
</div></header>
<section class="plotband band"><div class="wrap">
 <div class="plothead"><h2>Hanging plot</h2><p>Every line set from the plaster line upstage. Click one to see its load.</p>
 <div class="pctl"><button class="btn sm" id="topAdd">Add a line set</button><button class="btn sm" data-t="load">Loads &amp; weights</button><button class="btn sm" data-x="plot">Print hanging plot</button></div></div>
 <div class="pscroll"><div class="plot" id="plot"><svg id="psvg" xmlns="http://www.w3.org/2000/svg" aria-label="Hanging plot: line sets from the plaster line upstage"></svg></div></div>
</div></section>
<div class="shell" id="shell"><nav class="tabs band" id="tabs" aria-label="Paperwork"></nav>
<main class="band"><div class="wrap" id="view"></div></main></div>
FOOT
<div id="lists" hidden></div>
<input type="file" id="fileIn" accept=".json,application/json" hidden>
DIALOGS'''
kindopts=''.join(f'<option value="{k}">{v}</option>' for k,v in [('main','Main'),('fill','Front fill'),('delay','Delay'),('sub','Subwoofer'),('monitor','Monitor'),('effect','Effect / practical'),('surround','Surround'),('other','Other')])
body=body.replace('KINDOPTS',kindopts).replace('FOOT',foot).replace('DIALOGS',dlg)
# script parts
pro='''const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
'''
state='''// ---------- state ----------
let show,lib={},hist=[],tab='sched',sel=null,dirty=false,db=null,uid=null,dl=null,saveT=null,busy=false,again=false,delArm=null,retryT=null;
const pend=new Set();
const inClaude=!!(window.claude&&window.claude.use);
const PRINTER=(()=>{try{return new URLSearchParams(location.search).has('printer')&&window.parent!==window}catch(e){return false}})();
const API=inClaude||PRINTER?'':(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\\.)mchstheatre\\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
let acct={token:'',user:null},cfg=null;
try{const a=JSON.parse(localStorage.getItem('lpw.acct')||'null');if(a&&a.token&&API)acct=a}catch(e){}
try{const v=JSON.parse(localStorage.getItem('lpw.lib')||'{}');if(v&&typeof v==='object')for(const k in v){if(v[k]&&Array.isArray(v[k].rows)&&v[k].app==='fly')lib[k]=normalize(v[k])}}catch(e){}
const mine=()=>Object.values(lib).filter(x=>!x.owner||(acct.user&&x.owner===acct.user.id));
const newest=()=>mine().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
'''
saving=sec('// ---------- saving')
saving=must(saving,"let printSet=true;try{printSet=localStorage.getItem('lpw.noset')!=='1'}catch(e){}\n","")
saving=must(saving,"let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}\n","")
account=sec('// ---------- account')
account=must(account,"api('GET','/shows')","api('GET','/shows?app=fly')")
collab=sec('// ---------- working together')
collab=must(collab,"aimDrag||pdrag||ddraw||pal||mDrag||","")
collab=must(collab,"skip=new Set(['rows','updated','owner','_rev','_share','sample','id','cues','focus']);","skip=new Set(['rows','updated','owner','_rev','_share','sample','id','wts','goods','cues','crew','calls','tasks','mlog','sys']);")
i=collab.index(" {const bC=new Map((b.cues||[])");j=collab.index(" out.updated=Date.now();return out}")
collab=collab[:i]+''' const mergeArr=(B,M,Tt)=>{B=B||[];M=M||[];Tt=Tt||[];const bm=new Map(B.map(x=>[x.id,x])),mm=new Map(M.map(x=>[x.id,x])),tm=new Map(Tt.map(x=>[x.id,x])),o=[];
  Tt.forEach(tx=>{const bx=bm.get(tx.id),mx=mm.get(tx.id);if(!mx){if(bx&&S(bx)===S(tx))return;o.push(tx);return}if(!bx){o.push(mx);return}const r=Object.assign({},tx);for(const f in mx)if(S(mx[f])!==S(bx[f]))r[f]=mx[f];o.push(r)});
  M.forEach(mx=>{if(tm.has(mx.id))return;const bx=bm.get(mx.id);if(!bx||S(bx)!==S(mx))o.push(mx)});return o};
 ['wts','goods','cues','crew','calls','tasks','mlog'].forEach(k=>{out[k]=mergeArr(b[k],m[k],t[k])});
 ['sys'].forEach(key=>{const bF=b[key]||{},mF=m[key]||{},f=Object.assign({},t[key]||{});new Set([...Object.keys(bF),...Object.keys(mF)]).forEach(k=>{if(S(mF[k])!==S(bF[k])){if(mF[k]==null)delete f[k];else f[k]=mF[k]}});out[key]=f});
'''+collab[j:]
hist_=sec('// ---------- revision history')
a=hist_.index('const canon=');b=hist_.index('const verWhen=')
hist_=hist_[:a]+hist_[b:]
tutsec=sec('// ---------- tutorial')
tutsec=tutsec[tutsec.index('let tutCur=null'):]
tutsec=must(tutsec,"Work through a whole lighting design, one step at a time.","Work through a whole fly system, one step at a time.")
view_=sec('// ---------- view-only links')
cross=sec('// ---------- Light Lab and Sound Lab')
cross=must(cross,"const APP='light',","const APP='fly',")
cls=sec('// ---------- class: turn-in and teacher review')
cls=cls.replace('Clicking an instrument on the plot picks it for a note. ','').replace('Notes on instruments','Notes on line sets').replace('${show.rows.length} instruments','${show.rows.length} line sets').replace('look through every tab (plot, paperwork, magic sheet, Check)','look through every tab (line sets, loads, cues, maintenance, Check)')
cls=cls.replace('Look through every tab (plot, paperwork, magic sheet, Check), then grade here.','Look through every page (line sets, loads, cues, maintenance, Check), then grade here.')
cls=cls.replace("placeholder=\"Note, e.g. This should be R33, not R02\"","placeholder=\"Note, e.g. LS 9 is out of balance\"").replace('<option value="">General note</option>','<option value="">General note</option>')
psvc=sec('// ---------- print service')
boot=sec('// ---------- boot')
boot=boot[:boot.rindex('\n}\n</script>')]
boot=must(boot,"renderAll();\n","show=newest()||sample();if(!newest()){try{if(!localStorage.getItem('lpw.tut'))tab='learn'}catch(e){}}\nrenderAll();\n")
boot=boot.replace("status(mine().length?'Opened your last show':'Sample show loaded');","status(mine().length?'Opened your last show':'Sample show loaded');")
# infra events lines
ev=sec('// ---------- events')
evl=ev.split('\n')
def grab(start,stop):
    i=next(k for k,l in enumerate(evl) if l.startswith(start));j=next(k for k,l in enumerate(evl) if k>i and l.startswith(stop));return '\n'.join(evl[i:j])
click=grab(" if(t.dataset.signin"," if(t.id==='undo')")
shw='\n'.join(l for l in evl if l.startswith((" if(t.dataset.open)"," if(t.id==='newShow')"," if(t.id==='dupShow')"," if(t.id==='sampShow')"," if(t.id==='delShow')")))
shw=shw.replace("tab='show';save();renderAll();$('#s-name').focus();$('#s-name').select();","tab='show';save();renderAll();$('#s-name').focus();$('#s-name').select();")
acc='\n'.join(l for l in evl if l.startswith((" if(t.id==='acctClasses')"," if(t.id==='myNameSave')")))
cm='\n'.join(l for l in evl if l.startswith(" if(t.name==='cmode'"))
inp=ev[ev.index("document.addEventListener('input',e=>{"):ev.index("document.addEventListener('keydown',e=>{")]
inp=inp.replace(" if(e.target.id==='q'){q=e.target.value;fillBody()}\n","").replace(" if(e.target.id==='vq'){vq=e.target.value;clearTimeout(vSearchT);vSearchT=setTimeout(loadVenues,300)}});","});")
assert inp.strip().endswith('});'),inp[-200:]
evs=(open(D+'f3.js').read()+'\n'+open(os.path.join(ROOT,'hub','src','qr.js')).read()+'\n'+open(os.path.join(ROOT,'shared','csv.js')).read()+'\n'+open(os.path.join(ROOT,'shared','prod.js')).read()+'\n'+open(os.path.join(ROOT,'shared','invfit.js')).read()+'\n'+open(os.path.join(ROOT,'shared','invfind.js')).read()).replace('@@INFRA_CLICK@@',click).replace('@@INFRA_SHOW@@',shw).replace('@@INFRA_ACCT@@',acc).replace('@@CMODE@@',cm).replace('@@INPUT@@',inp)
js=pro+open(D+'f1.js').read()+'\n'+state+open(D+'f2.js').read()+'\n'+evs+'\n'+saving+'\n'+account+'\n'+collab+'\n'+hist_+'\n'+tutsec+'\n'+view_+'\n'+cross+'\n'+cls+'\n'+psvc+'\n'+boot
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Fly System Lab</title>
<meta property="og:type" content="website"><meta name="description" content="Fly Lab: line set schedules and hanging plots, arbor loads and counterweight, soft goods and weight inventory, fly cues, rail sheets and rigging maintenance logs for theatre students and teachers.">
<style>'''+css+'</style></head><body>\n'+body+'\n<script>\n{\n'+js+'\n}\n</script>\n</body></html>\n'
os.makedirs(os.path.join(ROOT,'fly','public'),exist_ok=True)
open(os.path.join(ROOT,'fly','public','index.html'),'w').write(html)
print('built',len(html))

import sys; sys.path.insert(0,os.path.join(ROOT,'shared')); import sitekit
print('csp hashes',sitekit.finish(os.path.join(ROOT,'fly','public'), app='fly'))
