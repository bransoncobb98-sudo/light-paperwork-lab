# Builds OAP Lab (oap/public/index.html) from Light Lab's index.html (accounts, saving,
# sharing, history, classes, tutorial engine) plus the UIL One-Act Play pages and the 3D unit set stage in oap/src/.
# Run: python3 oap/build.py
import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(ROOT,'oap','src')+'/'
L0=open(os.path.join(ROOT,'index.html')).read()
lines=L0.split('\n')
def sec(a):
    i=next(k for k,l in enumerate(lines) if l.startswith(a));j=next((k for k,l in enumerate(lines) if k>i and l.startswith('// ----------')),len(lines))
    return '\n'.join(lines[i:j])
def must(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a[:80],s.count(a));return s.replace(a,b)
css=L0[L0.index('<style>')+7:L0.index('</style>')]
css+='''
:root{--lab:var(--c3);--labd:var(--c3d);--labdd:var(--c3dd)}
/* OAP Lab */
.bfields.three{grid-template-columns:1fr 1fr 1fr}.bench label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut);margin:0}
.ucat{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.ucat button{font:500 13px SourceSans,sans-serif;padding:5px 4px;display:flex;flex-direction:column;align-items:center;line-height:1.15}.ucat button small{font-size:12px;color:var(--mut)}.ucat button[aria-pressed="true"] small{color:inherit}.ucat button.out{opacity:.45}.ucath{grid-column:1/-1;margin:6px 0 0;font:600 12px SourceSans,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}.ucath:first-child{margin-top:0}.ucnew{grid-column:1/-1;margin-top:6px;font:600 13px SourceSans,sans-serif;padding:7px;border:1.5px dashed var(--blue)!important;color:var(--blue);background:transparent}
#u-specName{font-weight:600;font-size:14px}#u-specOpts{display:flex;flex-direction:column;gap:8px}
#u-selBox{border:1.5px solid var(--blue);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px}#u-selBox[hidden]{display:none}#u-selName{font-size:13px;font-weight:600}#u-selEdit{display:flex;flex-direction:column;gap:8px}
.bstage{grid-area:stage;position:relative;min-height:0;background:#eef1f7;overflow:hidden}#u-stage{position:absolute;inset:0;touch-action:none}#u-stage canvas{display:block;width:100%;height:100%}
#u-readout{position:absolute;left:10px;top:10px;pointer-events:none;font:500 12px/1.5 SourceSans,sans-serif;background:var(--bg);border:1px solid var(--rule);border-radius:6px;padding:5px 9px;max-width:calc(100% - 20px)}#u-readout.bad{border-color:#a8432a;color:#a8432a}#u-readout:empty{display:none}
#u-loadErr{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center}#u-loadErr[hidden]{display:none}
.bfoot b.err{color:#a8432a}#u-foot{display:flex;gap:14px}.aud{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font:600 12px SourceSans,sans-serif;letter-spacing:.1em;color:var(--mut);pointer-events:none}
.planbox{border:1px solid var(--rule);border-radius:10px;background:#fff;padding:8px;margin:8px 0}svg.plan{width:100%;height:auto;max-height:70vh;display:block}svg.plan .pl{cursor:pointer}svg.plan .pl:hover rect,svg.plan .pl:hover circle{stroke:var(--blue);stroke-width:3}
tr.late td{background:color-mix(in srgb,#a8432a 7%,transparent)}tr.done td{color:var(--mut)}input.cb{width:20px;height:20px;min-height:0}
table input:not(.cb),table select{width:100%;min-width:5em}
.bars{display:flex;flex-direction:column;gap:4px;margin:8px 0}.bar{display:grid;grid-template-columns:minmax(8em,14em) 1fr 4.5em;gap:8px;align-items:center}.bar i{display:block;height:12px;border-radius:6px;background:var(--blue)}.bar.over i{background:#a8432a}.bar b{text-align:right;font-variant-numeric:tabular-nums}
td .bar{grid-template-columns:1fr 6em}
.tmpanel{text-align:center}.seg{display:inline-flex;border:1px solid var(--rule);border-radius:8px;overflow:hidden}.seg button{font:500 15px SourceSans,sans-serif;border:0;background:var(--bg);color:var(--ink);padding:8px 16px;cursor:pointer}.seg button[aria-pressed="true"]{background:var(--blue);color:var(--bg)}
.tmdisp{font:700 clamp(64px,14vw,140px)/1 SourceSans,sans-serif;font-variant-numeric:tabular-nums;margin:16px 0 6px}.tmdisp.over{color:#a8432a}.tmdisp.under{color:#b06a00}.tmwarn{font-weight:600;min-height:1.4em;color:var(--blue)}
button.x{border:0;background:none;font-size:20px;line-height:1;color:var(--mut);cursor:pointer;padding:4px 8px}button.x:hover{color:#a8432a}

.app a.sib{color:inherit;font-weight:500;margin-left:10px;font-size:13px}.app a.sib:hover{opacity:1}
.fg.wide b{font-size:clamp(18px,2.2vw,24px)}.fg b.err{color:#ffd0e2}
/* the 3D bench */
.bench{--line:var(--rule);--panel:var(--bg);--mono:ui-monospace,Menlo,Consolas,monospace;display:grid;grid-template-columns:270px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"top top" "rail stage" "rail foot";height:min(78vh,760px);min-height:460px;border:1px solid var(--rule);border-radius:10px;overflow:hidden;background:var(--bg);margin-top:10px}
.bench button{font:500 14px SourceSans,sans-serif;background:var(--bg);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:5px 10px;cursor:pointer;min-height:32px}
.bench button:hover{border-color:var(--blue)}.bench button:disabled{opacity:.45;cursor:default;border-color:var(--rule)}
.bench button[aria-pressed="true"]{background:var(--blue);color:var(--bg);border-color:var(--blue)}
.bench input,.bench select{font:13px var(--mono);width:100%;min-height:32px;padding:4px 8px}
.bench input[aria-invalid="true"]{border-color:#a8432a}
.btop{grid-area:top;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:8px 12px;border-bottom:1px solid var(--rule);background:color-mix(in srgb,var(--blue) 5%,var(--bg))}
.btop .grp{display:flex;gap:4px;align-items:center}.btop .grp span{color:var(--mut);font-size:12px;margin-right:2px}
.brail{grid-area:rail;overflow-y:auto;padding:12px;border-right:1px solid var(--rule);display:flex;flex-direction:column;gap:16px}
.brail h3{font:600 12px SourceSans,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);margin:0 0 6px}
.bstock{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.bstock button{font:13px var(--mono);padding:6px 4px}.bstock button.wide{grid-column:span 3;text-align:left}
.bfields{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bfields label,.bcut label,.bsel label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut);margin:0}
.bchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.bchips button{font:12px var(--mono);padding:3px 7px;min-height:28px}
.bcut{display:grid;grid-template-columns:1.3fr 1fr auto;gap:6px;align-items:end;margin-bottom:6px}
.btot{color:var(--mut);font-size:12px;margin:6px 0}
#b-rotate{width:100%;display:flex;justify-content:space-between;gap:8px;text-align:left}
.bench kbd{font:500 11px var(--mono);border:1px solid var(--rule);border-radius:3px;padding:0 4px}
#b-selBox{border:1.5px solid var(--blue);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px}#b-selBox[hidden]{display:none}
#b-selName{font:500 13px var(--mono)}.bbtns{display:flex;gap:4px;flex-wrap:wrap}.bbtns button{flex:1}
.bstage{grid-area:stage;position:relative;min-height:0;background:#eef1f7;overflow:hidden}
#b-bench{position:absolute;inset:0;touch-action:none}#b-bench canvas{display:block;width:100%;height:100%}
#b-readout{position:absolute;left:10px;top:10px;pointer-events:none;font:500 12px/1.5 var(--mono);background:var(--bg);border:1px solid var(--rule);border-radius:6px;padding:5px 9px;max-width:calc(100% - 20px)}
#b-readout.bad{border-color:#a8432a;color:#a8432a}#b-readout:empty{display:none}
#b-measLabel{position:absolute;transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap;font:500 13px var(--mono);background:var(--blue);color:var(--bg);border-radius:4px;padding:2px 8px}#b-measLabel[hidden]{display:none}
.bfoot{grid-area:foot;display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 14px;padding:6px 12px;border-top:1px solid var(--rule);font-size:12px;color:var(--mut)}.bfoot b{font:500 12px var(--mono);color:var(--ink)}
#b-loadErr{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center}#b-loadErr[hidden]{display:none}
#b-draw{position:absolute;inset:auto 0 0 0;max-height:75%;overflow:auto;background:var(--bg);border-top:2px solid var(--blue);padding:8px 12px;z-index:2}#b-draw[hidden]{display:none}
#b-drawSvg{display:block;background:#fff;overflow:visible;margin:24px;cursor:crosshair;touch-action:manipulation}
#b-drawSvg text{font:500 12px var(--mono);fill:var(--ink);paint-order:stroke;stroke:#fff;stroke-width:3px}
.ro .brail .edit,.ro #b-modePlace,.ro #b-clear,.ro #b-undo{display:none}.ronote{display:none}.ro .ronote{display:block;color:var(--mut);font-size:14px}
.bench .empty{color:var(--mut);font-size:13px}
@media (max-width:760px){.bench{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 52vh auto auto;grid-template-areas:"top" "stage" "foot" "rail";height:auto}.brail{border-right:0;border-top:1px solid var(--rule);max-height:none}}
tr.click{cursor:pointer}tr.click:hover td{background:color-mix(in srgb,var(--blue) 7%,transparent)}
.dviews{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}.dviews figure{margin:0;border:1px solid var(--rule);border-radius:8px;padding:6px;background:#fff;text-align:center}.dviews img{width:100%;height:auto;display:block}.dviews figcaption{font-weight:600;color:var(--mut);font-size:14px}
'''
dlg=re.search(r'<dialog id="delDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="verDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="signin">.*?</dialog>',L0,re.S).group(0)
dlg=dlg.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to OAP Lab').replace("Your shows save to your account, so they're there on any computer.","Your plays save to your account, so they're there on any computer. It’s the same account as all the other labs.")
foot=re.search(r'<footer class="foot">.*?</footer>',L0).group(0)
bench='''<section class="plotband band" id="benchBand"><div class="wrap">
 <div class="plothead"><h2>Unit set stage</h2><p>Place the Basic UIL Unit Set the way it will stand at contest. Stacks, heights and counts are checked as you go.</p></div>
 <div class="bench">
  <div class="btop">
   <div class="grp" role="group" aria-label="Tool"><button id="u-modePlace" aria-pressed="true">Place</button><button id="u-modeSelect" aria-pressed="false">Select</button></div>
   <div class="grp"><button id="u-undo" title="Undo (Ctrl+Z)">Undo</button><button id="u-clear">Clear all</button></div>
   <div class="grp" role="group" aria-label="View"><span>View</span><button data-uview="iso">3D</button><button data-uview="top">Top</button><button data-uview="front">Front</button><button data-uview="left">Left</button><button data-uview="right">Right</button></div>
  </div>
  <aside class="brail"><p class="ronote">Read-only. Click a piece to see what it is.</p>
   <section class="edit"><h3>Pieces</h3><div class="ucat" id="u-cat"></div></section>
   <section class="edit"><h3>Next piece</h3><div id="u-specName"></div><div id="u-specOpts"></div></section>
   <section id="u-selBox" hidden><h3>Selected</h3><div id="u-selName"></div><div id="u-selEdit"></div></section>
  </aside>
  <div class="bstage"><div id="u-stage"></div><div id="u-readout"></div><span class="aud">AUDIENCE ↓ (front)</span><div id="u-loadErr" hidden>The 3D library didn’t load. Check your connection and reload the page. The ground plan and every other page still work.</div></div>
  <div class="bfoot"><span class="hint" id="u-hint"></span><span id="u-foot"></span></div>
 </div>
</div></section>'''
body='''<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a>UIL One-Act Play Lab<a class="sib" href="https://lightlab.mchstheatre.com/">Light Lab →</a><a class="sib" href="https://soundlab.mchstheatre.com/">Sound Lab →</a><a class="sib" href="https://propslab.mchstheatre.com/">Props Lab →</a><a class="sib" href="https://smlab.mchstheatre.com/">SM Lab →</a><a class="sib" href="https://costumelab.mchstheatre.com/">Costume Lab →</a><a class="sib" href="https://sceniclab.mchstheatre.com/">Scenic Lab →</a><a class="sib" href="https://flylab.mchstheatre.com/">Fly Lab →</a><a class="sib" href="https://labs.mchstheatre.com/inventory.html">Inventory →</a></p><h1 id="showName">Loading…</h1><p class="meta" id="meta"></p><span class="samp" id="samp" hidden>Sample play with two rule breaks for the Check page to find. Start your own under Show &amp; settings.<button class="tutlink" data-t="learn">New here? Open the tutorial</button></span></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span><button class="hb" id="undo" disabled>Undo</button><button class="hb" id="verBtn" title="Saved versions of this play">History</button>
   <details class="menu" id="menu"><summary>Export &amp; import</summary><div class="pop">
    <small>Print</small><button data-x="plan"><b>Ground plan</b></button><button data-x="shift">Set &amp; strike plan</button><button data-x="tech">Cue sheets</button><button data-x="paper">Contest checklist &amp; entry list</button><button data-x="hours">Rehearsal log</button>
    <small>Share</small><button id="shareLinkMenu">Share a view-only link…</button>
    <small>Download</small><button data-x="json">Play file backup (.json)</button>
    <small>Bring in</small><button data-x="open">Open a play file…</button>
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
BENCH
<div class="shell" id="shell"><nav class="tabs band" id="tabs" aria-label="Paperwork"></nav>
<main class="band"><div class="wrap" id="view"></div></main></div>
FOOT
<div id="lists" hidden></div>
<input type="file" id="fileIn" accept=".json,application/json" hidden>
DIALOGS'''
body=body.replace('BENCH',bench).replace('FOOT',foot).replace('DIALOGS',dlg)
pro='''const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
'''
state='''// ---------- state ----------
let show,lib={},hist=[],tab='play',sel=null,dirty=false,db=null,uid=null,dl=null,saveT=null,busy=false,again=false,delArm=null,retryT=null;
const pend=new Set();
const inClaude=!!(window.claude&&window.claude.use);
const PRINTER=(()=>{try{return new URLSearchParams(location.search).has('printer')&&window.parent!==window}catch(e){return false}})();
const API=inClaude||PRINTER?'':(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\\.)mchstheatre\\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
let acct={token:'',user:null},cfg=null;
try{const a=JSON.parse(localStorage.getItem('lpw.acct')||'null');if(a&&a.token&&API)acct=a}catch(e){}
try{const v=JSON.parse(localStorage.getItem('lpw.lib')||'{}');if(v&&typeof v==='object')for(const k in v){if(v[k]&&Array.isArray(v[k].rows)&&v[k].app==='oap')lib[k]=normalize(v[k])}}catch(e){}
const mine=()=>Object.values(lib).filter(x=>!x.owner||(acct.user&&x.owner===acct.user.id));
const newest=()=>mine().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
'''
saving=sec('// ---------- saving')
saving=must(saving,"let printSet=true;try{printSet=localStorage.getItem('lpw.noset')!=='1'}catch(e){}\n","")
saving=must(saving,"let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}\n","")
account=sec('// ---------- account')
account=must(account,"api('GET','/shows')","api('GET','/shows?app=oap')")
collab=sec('// ---------- working together')
collab=must(collab,"aimDrag||pdrag||ddraw||pal||mDrag||","")
collab=must(collab,"skip=new Set(['rows','updated','owner','_rev','_share','sample','id','cues','focus']);","skip=new Set(['rows','updated','owner','_rev','_share','sample','id']);")
i=collab.index(" {const bC=new Map((b.cues||[])");j=collab.index(" out.updated=Date.now();return out}")
collab=collab[:i]+collab[j:]
hist_=sec('// ---------- revision history')
a=hist_.index('const canon=');b=hist_.index('const verWhen=')
hist_=hist_[:a]+hist_[b:]
tutsec=sec('// ---------- tutorial')
tutsec=tutsec[tutsec.index('let tutCur=null'):]
tutsec=must(tutsec,"Work through a whole lighting design, one step at a time.","Plan a whole One-Act Play entry, one step at a time.")
tutsec=tutsec.replace('words you’ll hear in the lighting booth','words you’ll hear at a One-Act Play contest').replace('Start a practice show','Start a practice play').replace('Open the sample show','Open the sample play').replace('Practice show','Practice play')
view_=sec('// ---------- view-only links')
cross=sec('// ---------- Light Lab and Sound Lab')
cross=must(cross,"const APP='light',","const APP='oap',")
cls=sec('// ---------- class: turn-in and teacher review')
cls=cls.replace('Clicking an instrument on the plot picks it for a note. ','Clicking a piece on the stage picks it for a note. ').replace('Notes on instruments','Notes on pieces').replace('${show.rows.length} instruments','${show.rows.length} pieces').replace('look through every tab (plot, paperwork, magic sheet, Check)','look through the stage and every tab (paperwork, set and strike, timers, Check)')
cls=cls.replace('Look through every tab (plot, paperwork, magic sheet, Check), then grade here.','Look through the stage and every page (paperwork, set and strike, timers, Check), then grade here.')
cls=cls.replace("placeholder=\"Note, e.g. This should be R33, not R02\"","placeholder=\"Note, e.g. This pylon can't sit on a cube\"")
cls=cls.replace('Show &amp; types','Show &amp; settings').replace('Show & types','Show & settings')
psvc=sec('// ---------- print service')
boot=sec('// ---------- boot')
boot=boot[:boot.rindex('\n}\n</script>')]
boot=must(boot,"renderAll();\n","show=newest()||sample();if(!newest()){try{if(!localStorage.getItem('lpw.tut'))tab='learn'}catch(e){}}\nrenderAll();\n")
boot=boot.replace("status(mine().length?'Opened your last show':'Sample show loaded');","status(mine().length?'Opened your last play':'Sample play loaded');")
ev=sec('// ---------- events')
evl=ev.split('\n')
def grab(start,stop):
    i=next(k for k,l in enumerate(evl) if l.startswith(start));j=next(k for k,l in enumerate(evl) if k>i and l.startswith(stop));return '\n'.join(evl[i:j])
click=grab(" if(t.dataset.signin"," if(t.id==='undo')")
shw='\n'.join(l for l in evl if l.startswith((" if(t.dataset.open)"," if(t.id==='newShow')"," if(t.id==='dupShow')"," if(t.id==='sampShow')"," if(t.id==='delShow')")))
acc='\n'.join(l for l in evl if l.startswith((" if(t.id==='acctClasses')"," if(t.id==='myNameSave')")))
cm='\n'.join(l for l in evl if l.startswith(" if(t.name==='cmode'"))
inp=ev[ev.index("document.addEventListener('input',e=>{"):ev.index("document.addEventListener('keydown',e=>{")]
inp=inp.replace(" if(e.target.id==='q'){q=e.target.value;fillBody()}\n","").replace(" if(e.target.id==='vq'){vq=e.target.value;clearTimeout(vSearchT);vSearchT=setTimeout(loadVenues,300)}});","});")
assert inp.strip().endswith('});'),inp[-200:]
evs=open(D+'o2.js').read().replace('@@INFRA_CLICK@@',click).replace('@@INFRA_SHOW@@',shw).replace('@@INFRA_ACCT@@',acc).replace('@@CMODE@@',cm).replace('@@INPUT@@',inp)
js=pro+open(D+'o1.js').read()+'\n'+state+open(D+'stage.js').read()+'\n'+evs+'\n'+saving+'\n'+account+'\n'+collab+'\n'+hist_+'\n'+tutsec+'\n'+view_+'\n'+cross+'\n'+cls+'\n'+psvc+'\n'+boot
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UIL One-Act Play Lab</title>
<meta property="og:type" content="website"><meta name="description" content="OAP Lab: plan a UIL One-Act Play entry. Place the unit set in 3D with the stacking and height rules checked, plan a 7-minute set up and strike, time runs, and track paperwork, cues and rehearsal hours.">
<style>'''+css+'</style></head><body>\n'+body+'\n<script src="vendor/three.min.js"></script>\n<script>\n{\n'+js+'\n}\n</script>\n</body></html>\n'
os.makedirs(os.path.join(ROOT,'oap','public'),exist_ok=True)
open(os.path.join(ROOT,'oap','public','index.html'),'w').write(html)
print('built',len(html))

import sys; sys.path.insert(0,os.path.join(ROOT,'shared')); import sitekit
print('csp hashes',sitekit.finish(os.path.join(ROOT,'oap','public'), three=True, app='oap'))
