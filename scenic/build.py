# Builds Scenic Lab (scenic/public/index.html) from Light Lab's index.html (accounts, saving,
# sharing, history, classes, tutorial engine) plus the scenic pages and the 3D build bench in scenic/src/.
# The bench is adapted from Kasey Willeby's Lumber Drafting Bench, used with permission.
# Run: python3 scenic/build.py
import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(ROOT,'scenic','src')+'/'
L0=open(os.path.join(ROOT,'index.html')).read()
lines=L0.split('\n')
def sec(a):
    i=next(k for k,l in enumerate(lines) if l.startswith(a));j=next((k for k,l in enumerate(lines) if k>i and l.startswith('// ----------')),len(lines))
    return '\n'.join(lines[i:j])
def must(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a[:80],s.count(a));return s.replace(a,b)
css=L0[L0.index('<style>')+7:L0.index('</style>')]
css+='''
/* cut optimizer */
.codiag{width:100%;max-width:820px;max-height:460px;height:auto;display:block;font:12px Barlow,sans-serif;margin:6px 0}.codiag text{fill:#2a2118;pointer-events:none}
.copart{cursor:pointer}.copart:hover rect,.copart:focus rect{stroke:var(--blue);stroke-width:2.5}.copart:focus{outline:none}
.cores{border:1px solid var(--rule);border-radius:10px;padding:12px 14px;margin:14px 0}.corh{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between}
.costats{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.costats div{border:1px solid var(--rule);border-radius:8px;padding:6px 10px;min-width:92px}.costats b{display:block;font-size:15px}.costats span{font-size:12px;color:var(--mut)}
.coboard{border-top:1px dashed var(--rule);padding-top:8px;margin-top:8px}.cobh{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}.cobh .btn{margin-left:auto}
.cochk{display:inline-flex!important;gap:6px;align-items:center;margin:0!important;font-weight:400}.cochk input{width:auto;min-height:0}
.costock input,.coparts input,.costock select,.coparts select{width:100%;min-width:64px}.costock td.dol{white-space:nowrap}.costock td.dol input{width:72px;min-width:0}
.costeps summary{cursor:pointer;color:var(--blue)}.costeps ol{margin:6px 0 0;padding-left:22px}.panel>summary{cursor:pointer}

.app a.sib{color:inherit;opacity:.8;font-weight:500;margin-left:10px;font-size:13px}.app a.sib:hover{opacity:1}
.fg.wide b{font-size:clamp(18px,2.2vw,24px)}.fg b.err{color:#ffd0e2}
/* the 3D bench */
.bench{--line:var(--rule);--panel:var(--bg);--mono:ui-monospace,Menlo,Consolas,monospace;display:grid;grid-template-columns:270px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"top top" "rail stage" "rail foot";height:min(78vh,760px);min-height:460px;border:1px solid var(--rule);border-radius:10px;overflow:hidden;background:var(--bg);margin-top:10px}
.bench button{font:500 14px Barlow,sans-serif;background:var(--bg);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:5px 10px;cursor:pointer;min-height:32px}
.bench button:hover{border-color:var(--blue)}.bench button:disabled{opacity:.45;cursor:default;border-color:var(--rule)}
.bench button[aria-pressed="true"]{background:var(--blue);color:var(--bg);border-color:var(--blue)}
.bench input,.bench select{font:13px var(--mono);width:100%;min-height:32px;padding:4px 8px}
.bench input[aria-invalid="true"]{border-color:#c8005a}
.btop{grid-area:top;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:8px 12px;border-bottom:1px solid var(--rule);background:color-mix(in srgb,var(--blue) 5%,var(--bg))}
.btop .grp{display:flex;gap:4px;align-items:center}.btop .grp span{color:var(--mut);font-size:12px;margin-right:2px}
.brail{grid-area:rail;overflow-y:auto;padding:12px;border-right:1px solid var(--rule);display:flex;flex-direction:column;gap:16px}
.brail h3{font:600 12px Barlow,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);margin:0 0 6px}
.bstock{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.bstock button{font:13px var(--mono);padding:6px 4px}.bstock button.wide{grid-column:span 3;text-align:left}
.bfields{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bfields label,.bcut label,.bsel label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut);margin:0}
.bchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.bchips button{font:12px var(--mono);padding:3px 7px;min-height:28px}
.bcut{display:grid;grid-template-columns:1.3fr 1fr auto;gap:6px;align-items:end;margin-bottom:6px}
.btot{color:var(--mut);font-size:12px;margin:6px 0}
#b-rotate{width:100%;display:flex;justify-content:space-between;gap:8px;text-align:left}
.bench kbd{font:500 12px var(--mono);border:1px solid var(--rule);border-radius:3px;padding:0 4px}
#b-selBox{border:1.5px solid var(--blue);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px}#b-selBox[hidden]{display:none}
#b-selName{font:500 13px var(--mono)}.bbtns{display:flex;gap:4px;flex-wrap:wrap}.bbtns button{flex:1}
.bstage{grid-area:stage;position:relative;min-height:0;background:#eef1f7;overflow:hidden}
#b-bench{position:absolute;inset:0;touch-action:none}#b-bench canvas{display:block;width:100%;height:100%}
#b-readout{position:absolute;left:10px;top:10px;pointer-events:none;font:500 12px/1.5 var(--mono);background:var(--bg);border:1px solid var(--rule);border-radius:6px;padding:5px 9px;max-width:calc(100% - 20px)}
#b-readout.bad{border-color:#c8005a;color:#c8005a}#b-readout:empty{display:none}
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
dlg=dlg.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to Scenic Lab').replace("Your shows save to your account, so they're there on any computer.","Your builds save to your account, so they're there on any computer. It’s the same account as all the other labs.")
foot=re.search(r'<footer class="foot">.*?</footer>',L0).group(0)
bench='''<section class="plotband band" id="benchBand"><div class="wrap">
 <div class="plothead"><h2>Build bench</h2><p>Put the pieces together in 3D. Everything you place goes on the cut list and purchase list below.</p></div>
 <div class="bench">
  <div class="btop">
   <div class="grp" role="group" aria-label="Tool"><button id="b-modePlace" aria-pressed="true" title="Build (B)">Build</button><button id="b-modeSelect" aria-pressed="false" title="Select (V)">Select</button><button id="b-modeMeasure" aria-pressed="false" title="Measure between two faces (T)">Measure</button></div>
   <div class="grp"><button id="b-undo" title="Undo (Ctrl+Z)">Undo</button><button id="b-clear">Clear all</button></div>
   <div class="grp" role="group" aria-label="View"><span>View</span><button data-bview="iso">Iso</button><button data-bview="top">Top</button><button data-bview="front">Front</button><button data-bview="back">Back</button><button data-bview="left">Left</button><button data-bview="side">Right</button><button data-bview="fit">Fit</button></div>
  </div>
  <aside class="brail"><p class="ronote">Read-only. Click a piece to see what it is, or use Measure.</p>
   <section class="edit"><h3>Stock</h3><div class="bstock" id="b-stock"></div></section>
   <section class="edit"><h3>Size</h3><div class="bfields"><label for="b-len">Length<input id="b-len" type="text" autocomplete="off" value='96"'></label><label for="b-wid" id="b-widLabel">Width<input id="b-wid" type="text" autocomplete="off" value='48"'></label></div><div class="bchips" id="b-presets"></div></section>
   <section class="edit"><h3>Orientation</h3><button id="b-rotate"><span id="b-rotLabel">Flat, along X</span><kbd>R</kbd></button></section>
   <section class="edit"><h3>End cuts</h3><p class="btot" id="b-cutTarget" style="margin-top:0">Applies to the next piece you place.</p>
    <div class="bcut"><label for="b-cutType0">Start end<select id="b-cutType0"><option value="">Square</option><option value="m">Miter</option><option value="b">Bevel</option></select></label><label for="b-cutAng0">Degrees<input id="b-cutAng0" type="text" inputmode="decimal" autocomplete="off" value="45"></label><button id="b-cutFlip0" title="Put the long point on the other edge">Flip</button></div>
    <div class="bcut"><label for="b-cutType1">Far end<select id="b-cutType1"><option value="">Square</option><option value="m">Miter</option><option value="b">Bevel</option></select></label><label for="b-cutAng1">Degrees<input id="b-cutAng1" type="text" inputmode="decimal" autocomplete="off" value="45"></label><button id="b-cutFlip1" title="Put the long point on the other edge">Flip</button></div>
    <div class="bchips"><button id="b-cutFrame">45° miter both ends</button><button id="b-cutBrace">45° brace</button><button id="b-cutNone">Square both ends</button></div>
    <p class="btot">Miter angles across the wide face, bevel across the thin edge. Length stays the long-point length.</p></section>
   <section id="b-selBox" hidden><h3>Selected</h3><div id="b-selName"></div>
    <label for="b-selLen" id="b-selLenLabel" style="display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut)">Length<input id="b-selLen" type="text" autocomplete="off"></label>
    <div id="b-selEdit" style="display:flex;flex-direction:column;gap:6px"><button id="b-dOpen">Cut</button><div id="b-notchBox"><div class="bbtns"><button id="b-nClear">Remove cutouts</button></div></div>
    <div class="bbtns"><button id="b-selMove" title="Move (M)">Move</button><button id="b-selDup" title="Duplicate (C)">Duplicate</button><button id="b-selDel" title="Delete (Del)">Delete</button></div>
    <div class="bbtns"><button id="b-selLink" title="Link selected pieces (L)">Link</button><button id="b-selUnlink" title="Unlink (U)">Unlink</button></div></div></section>
  </aside>
  <div class="bstage"><div id="b-bench"></div><div id="b-readout"></div><div id="b-measLabel" hidden></div>
   <div id="b-draw" hidden><div class="bbtns"><button id="b-dNew">New line</button><button id="b-dDel">Remove last point</button><button id="b-dClear">Erase all lines</button><button id="b-dDone">Done</button></div>
    <p class="btot">Draw the sides of a square or rectangular cut, then press Done to cut it out. From a board edge, end on an edge; in the middle, draw at least three sides. A straight line from edge to edge cuts the board shorter. Click a point to pick it, then use arrow keys (1/8", Shift for 1/16").</p>
    <div style="overflow:auto"><svg id="b-drawSvg"></svg></div><div class="btot" id="b-dInfo"></div></div>
   <div id="b-loadErr" hidden>The 3D library didn’t load. Check your connection and reload the page.</div></div>
  <div class="bfoot"><span class="hint" id="b-hint"></span><span>Overall <b id="b-overall">0</b></span></div>
 </div>
</div></section>'''
body='''<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a>Theatre Scenic Construction Lab<a class="sib" href="https://lightlab.mchstheatre.com/">Light Lab →</a><a class="sib" href="https://soundlab.mchstheatre.com/">Sound Lab →</a><a class="sib" href="https://propslab.mchstheatre.com/">Props Lab →</a><a class="sib" href="https://smlab.mchstheatre.com/">SM Lab →</a><a class="sib" href="https://costumelab.mchstheatre.com/">Costume Lab →</a><a class="sib" href="https://oaplab.mchstheatre.com/">OAP Lab →</a><a class="sib" href="https://labs.mchstheatre.com/inventory.html">Inventory →</a></p><h1 id="showName">Loading…</h1><p class="meta" id="meta"></p><span class="samp" id="samp" hidden>Sample build with one deliberate mistake for the Check page. Start your own under Show &amp; settings.<button class="tutlink" data-t="learn">New here? Open the tutorial</button></span></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span><button class="hb" id="undo" disabled>Undo</button><button class="hb" id="verBtn" title="Saved versions of this build">History</button>
   <details class="menu" id="menu"><summary>Export &amp; import</summary><div class="pop">
    <small>Print</small><button data-x="cut">Cut list</button><button data-x="buy">Purchase list</button><button data-x="drawings"><b>Build drawings</b></button>
    <small>Share</small><button id="shareLinkMenu">Share a view-only link…</button>
    <small>Download</small><button data-x="cutcsv">Cut list spreadsheet (.csv)</button><button data-x="json">Build file backup (.json)</button>
    <small>Bring in</small><button data-x="open">Open a build file…</button>
   </div></details>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="acctClasses"><b>My classes &amp; grading</b></button><button id="acctExport">Download my data</button><button id="acctDel">Delete my account…</button><label style="padding:4px 12px;font-size:13px">Your name (teachers see this)<span style="display:flex;gap:6px;margin-top:4px"><input id="myName" maxlength="80" autocomplete="name" style="flex:1;min-height:38px"><button class="btn sm" id="myNameSave" style="all:revert;min-height:38px;padding:0 10px;border-radius:6px;border:1px solid var(--blue);background:var(--blue);color:var(--bg);font:600 14px Barlow,sans-serif;cursor:pointer">Save</button></span></label><button id="signoutBtn">Sign out</button></div></details>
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
let show,lib={},hist=[],tab='cut',sel=null,dirty=false,db=null,uid=null,dl=null,saveT=null,busy=false,again=false,delArm=null,retryT=null;
const pend=new Set();
const inClaude=!!(window.claude&&window.claude.use);
const PRINTER=(()=>{try{return new URLSearchParams(location.search).has('printer')&&window.parent!==window}catch(e){return false}})();
const API=inClaude||PRINTER?'':(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\\.)mchstheatre\\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
let acct={token:'',user:null},cfg=null;
try{const a=JSON.parse(localStorage.getItem('lpw.acct')||'null');if(a&&a.token&&API)acct=a}catch(e){}
try{const v=JSON.parse(localStorage.getItem('lpw.lib')||'{}');if(v&&typeof v==='object')for(const k in v){if(v[k]&&Array.isArray(v[k].rows)&&v[k].app==='scenic')lib[k]=normalize(v[k])}}catch(e){}
const mine=()=>Object.values(lib).filter(x=>!x.owner||(acct.user&&x.owner===acct.user.id));
const newest=()=>mine().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
'''
saving=sec('// ---------- saving')
saving=must(saving,"let printSet=true;try{printSet=localStorage.getItem('lpw.noset')!=='1'}catch(e){}\n","")
saving=must(saving,"let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}\n","")
account=sec('// ---------- account')
account=must(account,"api('GET','/shows')","api('GET','/shows?app=scenic')")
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
tutsec=must(tutsec,"Work through a whole lighting design, one step at a time.","Work through a whole build, one step at a time.")
tutsec=tutsec.replace('words you’ll hear in the lighting booth','words you’ll hear in the scene shop').replace('Start a practice show','Start a practice build').replace('Open the sample show','Open the sample build').replace('Practice show','Practice build')
view_=sec('// ---------- view-only links')
cross=sec('// ---------- Light Lab and Sound Lab')
cross=must(cross,"const APP='light',","const APP='scenic',")
cls=sec('// ---------- class: turn-in and teacher review')
cls=cls.replace('Clicking an instrument on the plot picks it for a note. ','Clicking a piece in the drawing picks it for a note. ').replace('Notes on instruments','Notes on pieces').replace('${show.rows.length} instruments','${show.rows.length} pieces').replace('look through every tab (plot, paperwork, magic sheet, Check)','look through the drawing and every tab (cut list, purchase list, Check)')
cls=cls.replace('Look through every tab (plot, paperwork, magic sheet, Check), then grade here.','Look through the drawing and every page (cut list, purchase list, Check), then grade here.')
cls=cls.replace("placeholder=\"Note, e.g. This should be R33, not R02\"","placeholder=\"Note, e.g. Add a toggle every 2 ft\"")
cls=cls.replace('Show &amp; types','Show &amp; settings').replace('Show & types','Show & settings')
psvc=sec('// ---------- print service')
boot=sec('// ---------- boot')
boot=boot[:boot.rindex('\n}\n</script>')]
boot=must(boot,"renderAll();\n","show=newest()||sample();if(!newest()){try{if(!localStorage.getItem('lpw.tut'))tab='learn'}catch(e){}}\nrenderAll();\n")
boot=boot.replace("status(mine().length?'Opened your last show':'Sample show loaded');","status(mine().length?'Opened your last build':'Sample build loaded');")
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
evs=open(D+'s2.js').read().replace('@@INFRA_CLICK@@',click).replace('@@INFRA_SHOW@@',shw).replace('@@INFRA_ACCT@@',acc).replace('@@CMODE@@',cm).replace('@@INPUT@@',inp)
js=pro+open(D+'s1.js').read()+'\n'+state+open(D+'bench.js').read()+'\n'+evs+'\n'+open(D+'s3.js').read()+'\n'+saving+'\n'+account+'\n'+collab+'\n'+hist_+'\n'+tutsec+'\n'+view_+'\n'+cross+'\n'+cls+'\n'+psvc+'\n'+boot
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Scenic Construction Lab</title>
<meta property="og:type" content="website"><meta name="description" content="Scenic Lab: build platforms, flats and set pieces in 3D, then print cut lists, purchase lists and build drawings for the scene shop.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>'''+css+'</style></head><body>\n'+body+'\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script>\n{\n'+js+'\n}\n</script>\n</body></html>\n'
os.makedirs(os.path.join(ROOT,'scenic','public'),exist_ok=True)
open(os.path.join(ROOT,'scenic','public','index.html'),'w').write(html)
print('built',len(html))
