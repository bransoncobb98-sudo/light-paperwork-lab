# Builds Sound Lab (sound/public/index.html) from Light Lab's index.html (accounts, saving,
# sharing, history, classes, tutorial engine) plus the sound pages in sound/src/.
# Run: python3 sound/build.py
import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(ROOT,'sound','src')+'/'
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
.plot{position:relative;width:100%;overflow:hidden}.plot svg{display:block;width:100%;height:100%;touch-action:none;overflow:hidden}
.plot .spk{cursor:grab}.plot.aim .spk{cursor:crosshair}.plot .sl{font:700 15px SourceSans,Helvetica,Arial,sans-serif;fill:#141a2e;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}.plot .pl2,.pl2{font:600 15px SourceSans,Helvetica,Arial,sans-serif;fill:#4b547a}.pl3{font:700 22px SourceSans,Helvetica,Arial,sans-serif;fill:#9aa0b8;letter-spacing:.2em}
.cuesheet textarea{width:100%;min-height:36px;resize:vertical;font:inherit;padding:6px 8px;border:1px solid transparent;border-radius:4px;background:transparent;color:inherit}.cuesheet textarea:focus{border-color:var(--blue);background:var(--field)}
.mgrid th.c{min-width:92px;vertical-align:bottom}.mgrid td{padding:3px}.mgrid td small{display:block;color:var(--mut)}.mgrid .scn{width:5.5em;font-weight:700;text-align:center;min-height:30px}.mgrid .sct{width:6.5em;font-size:12px;min-height:26px;margin-top:2px;text-align:center}.mgrid .scb{display:flex;justify-content:center;gap:2px;margin-top:2px}.mgrid .scb button{border:1px solid var(--rule);background:var(--bg);color:var(--ink);border-radius:4px;min-width:24px;cursor:pointer}
.mpc{width:100%;min-width:64px;min-height:40px;border:1.5px dashed var(--rule);border-radius:8px;background:transparent;color:var(--ink);font-weight:700;cursor:pointer;position:relative}.mpc.on{background:color-mix(in srgb,var(--blue) 18%,var(--bg));border:2px solid var(--blue)}.mpc.swap{background:color-mix(in srgb,#e0a100 25%,var(--bg));border:2px solid #b07d00}.mpc.bad{background:color-mix(in srgb,#a8432a 22%,var(--bg));border:2px solid #a8432a}.mpc i{display:block;font-size:10px;font-style:normal;font-weight:600}
.cukey .k{display:inline-block;width:14px;height:14px;border-radius:4px;border:2px solid;margin-right:-8px;vertical-align:-2px}.cukey .k.on{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 18%,transparent)}.cukey .k.swap{border-color:#b07d00;background:#e0a10040}.cukey .k.bad{border-color:#a8432a;background:#a8432a38}.cukey{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center}
.flowbox{border:1px solid var(--rule);border-radius:6px;overflow:auto;background:#fff;max-height:78vh}.flowbox svg{display:block;width:100%;min-width:900px;height:auto;touch-action:none}.fbk{cursor:grab}.fbt{font:700 13px SourceSans,Helvetica,Arial,sans-serif;fill:#141a2e}.fbm{font:11px SourceSans,Helvetica,Arial,sans-serif;fill:#4b547a}.fbp{font:10px SourceSans,Helvetica,Arial,sans-serif;fill:#4b547a}[data-po],[data-pi]{cursor:crosshair}
.pck{list-style:none;padding:0;margin:0;display:grid;gap:4px}.pck li{color:var(--mut)}.pck li.ok{color:var(--okc);font-weight:600}
tr.flash td{animation:fl 1.6s}@keyframes fl{0%{background:color-mix(in srgb,var(--acc) 30%,transparent)}}
'''
dlg=re.search(r'<dialog id="delDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="verDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="signin">.*?</dialog>',L0,re.S).group(0)
dlg=dlg.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to Sound Lab').replace("Your shows save to your account, so they're there on any computer.","Your shows save to your account, so they're there on any computer. It’s the same account as Light Lab.")
foot=re.search(r'<footer class="foot">.*?</footer>',L0).group(0)
body='''<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a>Theatre Sound Design &amp; Paperwork Lab<a class="sib" href="https://lightlab.mchstheatre.com/">Light Lab →</a><a class="sib" href="https://propslab.mchstheatre.com/">Props Lab →</a><a class="sib" href="https://smlab.mchstheatre.com/">SM Lab →</a><a class="sib" href="https://costumelab.mchstheatre.com/">Costume Lab →</a><a class="sib" href="https://sceniclab.mchstheatre.com/">Scenic Lab →</a><a class="sib" href="https://oaplab.mchstheatre.com/">OAP Lab →</a><a class="sib" href="https://flylab.mchstheatre.com/">Fly Lab →</a><a class="sib" href="https://labs.mchstheatre.com/inventory.html">Inventory →</a></p><h1 id="showName">Loading…</h1><p class="meta" id="meta"></p><span class="samp" id="samp" hidden>Sample show with two deliberate mistakes for the Check page. Start your own under Show &amp; settings.<button class="tutlink" data-t="learn">New here? Open the tutorial</button></span></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span><button class="hb" id="undo" disabled>Undo</button><button class="hb" id="verBtn" title="Saved versions of this show">History</button>
   <details class="menu" id="menu"><summary>Export &amp; import</summary><div class="pop">
    <small>Print</small>
    <button data-x="cues">Cue sheet</button><button data-x="plot">Speaker plot</button><button data-x="flow">Signal flow</button><button data-x="mics">Mic plot</button><button data-x="io">Input &amp; output list</button><button data-x="equip">Equipment pull list</button><button data-x="packet"><b>Whole design packet</b></button>
    <small>Share</small><button id="shareLinkMenu">Share a view-only link…</button>
    <small>Download</small><button data-x="cuecsv">Cue sheet spreadsheet (.csv)</button><button data-x="incsv">Input list spreadsheet (.csv)</button><button data-x="json">Show file backup (.json)</button>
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
 <div class="plothead"><h2>Speaker plot</h2><p id="covNote"></p>
 <div class="pctl"><span class="note">Drag to</span><div class="seg" role="group" aria-label="What dragging does"><button data-pm="move" aria-pressed="true">Move</button><button data-pm="aim" aria-pressed="false">Aim</button></div><label class="ck" style="margin:0"><input type="checkbox" id="covChk" checked>Show coverage</label><select id="topKind" aria-label="Speaker kind">KINDOPTS</select><button class="btn sm" id="topAdd">Add speaker</button><button class="btn sm" id="planUp">Upload ground plan…</button><label class="ck" id="planOpW" hidden style="margin:0">Fade<input type="range" id="planOp" min="0.15" max="1" step="0.05" aria-label="Ground plan fade"></label><button class="btn sm dng" id="planRm" hidden>Remove drawing</button><button class="btn sm" data-x="plot">Print</button></div></div>
 <div class="pscroll"><div class="plot" id="plot"><svg id="psvg" xmlns="http://www.w3.org/2000/svg" aria-label="Speaker plot"></svg></div></div>
 <input type="file" id="planIn" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.pdf" hidden>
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
let show,lib={},hist=[],tab='cues',sel=null,dirty=false,db=null,uid=null,dl=null,saveT=null,busy=false,again=false,delArm=null,retryT=null;
const pend=new Set();
const inClaude=!!(window.claude&&window.claude.use);
const PRINTER=(()=>{try{return new URLSearchParams(location.search).has('printer')&&window.parent!==window}catch(e){return false}})();
const API=inClaude||PRINTER?'':(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\\.)mchstheatre\\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
let acct={token:'',user:null},cfg=null;
try{const a=JSON.parse(localStorage.getItem('lpw.acct')||'null');if(a&&a.token&&API)acct=a}catch(e){}
try{const v=JSON.parse(localStorage.getItem('lpw.lib')||'{}');if(v&&typeof v==='object')for(const k in v){if(v[k]&&Array.isArray(v[k].rows)&&v[k].app==='sound')lib[k]=normalize(v[k])}}catch(e){}
const mine=()=>Object.values(lib).filter(x=>!x.owner||(acct.user&&x.owner===acct.user.id));
const newest=()=>mine().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
'''
saving=sec('// ---------- saving')
saving=must(saving,"let printSet=true;try{printSet=localStorage.getItem('lpw.noset')!=='1'}catch(e){}\n","")
saving=must(saving,"let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}\n","")
account=sec('// ---------- account')
account=must(account,"api('GET','/shows')","api('GET','/shows?app=sound')")
collab=sec('// ---------- working together')
collab=must(collab,"aimDrag||pdrag||ddraw||pal||mDrag||","pdrag||fdrag||wire||")
collab=must(collab,"skip=new Set(['rows','updated','owner','_rev','_share','sample','id','cues','focus']);","skip=new Set(['rows','updated','owner','_rev','_share','sample','id','speakers','cast','scenes','inputs','outputs','mp']);")
i=collab.index(" {const bC=new Map((b.cues||[])");j=collab.index(" out.updated=Date.now();return out}")
collab=collab[:i]+''' const mergeArr=(B,M,Tt)=>{B=B||[];M=M||[];Tt=Tt||[];const bm=new Map(B.map(x=>[x.id,x])),mm=new Map(M.map(x=>[x.id,x])),tm=new Map(Tt.map(x=>[x.id,x])),o=[];
  Tt.forEach(tx=>{const bx=bm.get(tx.id),mx=mm.get(tx.id);if(!mx){if(bx&&S(bx)===S(tx))return;o.push(tx);return}if(!bx){o.push(mx);return}const r=Object.assign({},tx);for(const f in mx)if(S(mx[f])!==S(bx[f]))r[f]=mx[f];o.push(r)});
  M.forEach(mx=>{if(tm.has(mx.id))return;const bx=bm.get(mx.id);if(!bx||S(bx)!==S(mx))o.push(mx)});return o};
 ['speakers','cast','scenes','inputs','outputs'].forEach(k=>{out[k]=mergeArr(b[k],m[k],t[k])});
 {const bF=b.mp||{},mF=m.mp||{},f=Object.assign({},t.mp||{});new Set([...Object.keys(bF),...Object.keys(mF)]).forEach(k=>{if(S(mF[k])!==S(bF[k])){if(mF[k]==null)delete f[k];else f[k]=mF[k]}});out.mp=f}
'''+collab[j:]
hist_=sec('// ---------- revision history')
a=hist_.index('const canon=');b=hist_.index('const verWhen=')
hist_=hist_[:a]+hist_[b:]
tutsec=sec('// ---------- tutorial')
tutsec=tutsec[tutsec.index('let tutCur=null'):]
tutsec=must(tutsec,"Work through a whole lighting design, one step at a time.","Work through a whole sound design, one step at a time.")
view_=sec('// ---------- view-only links')
cross=sec('// ---------- Light Lab and Sound Lab')
cross=must(cross,"const APP='light',","const APP='sound',")
cls=sec('// ---------- class: turn-in and teacher review')
cls=cls.replace('Clicking an instrument on the plot picks it for a note. ','').replace('Notes on instruments','Notes on cues').replace('${show.rows.length} instruments','${show.rows.length} cues').replace('look through every tab (plot, paperwork, magic sheet, Check)','look through every tab (cue sheet, speakers, mic plot, signal flow, Check)')
cls=cls.replace('Look through every tab (plot, paperwork, magic sheet, Check), then grade here.','Look through every page (cue sheet, speakers, mic plot, signal flow, Check), then grade here.')
cls=cls.replace("placeholder=\"Note, e.g. This should be R33, not R02\"","placeholder=\"Note, e.g. This cue needs a placement\"").replace('<option value="">General note</option>','<option value="">General note</option>')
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
evs=(open(D+'ev.js').read()+'\n'+open(os.path.join(ROOT,'shared','csv.js')).read()).replace('@@INFRA_CLICK@@',click).replace('@@INFRA_SHOW@@',shw).replace('@@INFRA_ACCT@@',acc).replace('@@CMODE@@',cm).replace('@@INPUT@@',inp)
js=pro+open(D+'dom1.js').read()+'\n'+state+open(D+'dom2.js').read()+'\n'+open(D+'dom3.js').read()+'\n'+open(D+'dom4.js').read()+'\n'+saving+'\n'+account+'\n'+collab+'\n'+hist_+'\n'+open(D+'tut.js').read()+'\n'+tutsec+'\n'+view_+'\n'+cross+'\n'+cls+'\n'+evs+'\n'+psvc+'\n'+boot
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Sound Design &amp; Paperwork Lab</title>
<meta property="og:type" content="website"><meta name="description" content="Sound Lab: cue sheets, speaker plots with coverage and delay times, mic plots, signal flow and design packets for theatre students.">
<style>'''+css+'</style></head><body>\n'+body+'\n<script>\n{\n'+js+'\n}\n</script>\n</body></html>\n'
os.makedirs(os.path.join(ROOT,'sound','public'),exist_ok=True)
open(os.path.join(ROOT,'sound','public','index.html'),'w').write(html)
print('built',len(html))

import sys; sys.path.insert(0,os.path.join(ROOT,'shared')); import sitekit
print('csp hashes',sitekit.finish(os.path.join(ROOT,'sound','public'), pdfjs=True, app='sound'))
