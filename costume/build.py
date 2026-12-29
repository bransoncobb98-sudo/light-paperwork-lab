# Builds Costume Lab (costume/public/index.html) from Light Lab's index.html (accounts, saving,
# sharing, history, classes, tutorial engine) plus the costume pages in costume/src/.
# Run: python3 costume/build.py
import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(ROOT,'costume','src')+'/'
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
.impopts{display:inline-flex;gap:14px;flex-wrap:wrap}.impopts label{display:inline-flex!important;gap:5px;align-items:center;margin:0;font-weight:400}
.app a.sib{color:inherit;font-weight:500;margin-left:10px;font-size:13px}.app a.sib:hover{opacity:1}
.callcard{border:2px solid var(--blue);border-radius:12px;padding:12px 16px;background:var(--bg)}.callcard.empty{border-style:dashed;color:var(--mut)}
.story{display:grid;gap:3px;overflow-x:auto;padding-bottom:4px}.sth{font:600 12px/1.15 SourceSans,sans-serif;color:var(--mut);text-align:center;align-self:end;padding:0 2px 2px}.sth.inter{border-left:3px double var(--mut)}.stc{font:600 14px/1.1 SourceSans,sans-serif;color:var(--ink);align-self:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.stc small{display:block;font-weight:400;font-size:12px;color:var(--mut)}
.stx{position:relative;min-height:36px;border:1px solid var(--rule);border-radius:6px;cursor:pointer;font:700 12px SourceSans,sans-serif;color:#fff;padding:0}.stx span{background:#0007;border-radius:4px;padding:0 4px}.stx.off{background:transparent;border-style:dotted}.stx.tbd{background:repeating-linear-gradient(45deg,var(--bg) 0 5px,var(--rule) 5px 10px);color:var(--ink)}.stx .qk,.cplot .qk{font-style:normal}.stx .qk{position:absolute;top:-7px;right:-5px;background:var(--acc);color:#fff;border-radius:999px;font-size:10px;line-height:16px;width:16px;height:16px}
.chstrip{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.chb{display:grid;text-align:left;gap:1px;border:1.5px solid var(--rule);background:var(--bg);color:var(--ink);border-radius:10px;padding:6px 12px;cursor:pointer;font:15px SourceSans,sans-serif;min-width:9em}.chb small{color:var(--mut);font-size:12px}.chb span{min-height:16px}.chb.on{border-color:var(--blue);box-shadow:inset 0 0 0 1px var(--blue);background:color-mix(in srgb,var(--blue) 8%,var(--bg))}
.fpanel h3{font-size:17px}.flink{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.flink input{flex:1;min-width:14em;min-height:36px;font-size:13px}.fcode{margin:6px 0 0}.fcode .code{font:700 18px SourceSans,sans-serif;letter-spacing:.12em;color:var(--blue)}
.fresp{display:grid;gap:6px}.fr{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;border:1px solid var(--rule);border-radius:8px;padding:8px 10px;background:var(--bg)}.frd{font-size:14px;margin-top:2px}
.dotc{display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #0003;margin:0 2px;vertical-align:-2px}
.look{padding:12px}.lkhead{display:grid;grid-template-columns:150px 1fr;gap:14px}.lkimg img,.lkph{width:150px;height:200px;object-fit:contain;border-radius:8px;border:1px solid var(--rule);background:#fff;display:block}.lkph{opacity:.55}@media(max-width:600px){.lkhead{grid-template-columns:1fr}.lkimg img,.lkph{width:100%;height:180px}}
.colw{display:inline-flex;align-items:center;gap:1px}.colw input{width:38px;height:32px;padding:1px;border-radius:6px;min-height:0}.colw button,.sw button{border:0;background:transparent;color:var(--mut);cursor:pointer;font-size:15px;min-width:20px}.sw{display:inline-flex;align-items:center}.sw img{width:34px;height:34px;object-fit:cover;border-radius:5px;border:1px solid var(--rule)}
.pcell{display:block;border-left:8px solid transparent;border-image:var(--lc) 1;border-radius:4px}.pcell select{min-width:8.5em;width:100%}.cplot td.qkc{background:color-mix(in srgb,var(--acc) 10%,transparent)}.cplot .qk{display:block;font-size:12px;color:var(--acc);font-weight:600}.cplot th.inter,.agrid th small{color:var(--mut)}.cplot th.inter{border-left:3px double var(--mut)}.agrid td,.agrid th{padding:3px;text-align:center}.agrid td:first-child,.agrid th:first-child{text-align:left;white-space:nowrap}.agrid td small,.agrid th small{display:block;color:var(--mut);font-weight:400}
.pill{display:inline-block;border:1px solid var(--rule);border-radius:999px;padding:1px 9px;margin:2px 0;font-size:13px;background:color-mix(in srgb,var(--blue) 8%,var(--bg))}
label.ck.chipck{display:inline-flex;min-height:34px;width:auto;color:var(--ink);align-items:center;gap:4px;border:1px solid var(--rule);border-radius:999px;padding:2px 10px;margin:2px;font-size:13px;cursor:pointer}label.ck.chipck input{margin:0;width:auto;min-height:0}label.ck.chipck.on{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 10%,var(--bg))}.rpick{display:flex;flex-wrap:wrap;gap:2px}
.pgtabs{display:flex;flex-wrap:wrap;gap:6px}.pgtabs small{font-weight:400}.gt input,.gt select{width:100%;min-width:0}.gt td{vertical-align:top}table.meas td{min-width:4.5em}
.pth{width:44px;height:44px;object-fit:cover;border-radius:6px;display:block;margin-bottom:2px}.phb{border:1px dashed var(--rule);background:transparent;color:var(--blue);border-radius:6px;font-size:12px;cursor:pointer;padding:2px 6px;min-height:28px}
.phgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.phgrid figure{margin:0;border:1px solid var(--rule);border-radius:8px;padding:6px;display:grid;gap:6px}.phgrid img{width:100%;height:150px;object-fit:cover;border-radius:6px}.phadd{border:2px dashed var(--rule);border-radius:8px;background:transparent;color:var(--blue);font:600 15px SourceSans,sans-serif;cursor:pointer;min-height:150px}.phadd small{color:var(--mut);font-weight:400}
.tbarw{height:12px;border-radius:6px;background:var(--rule);overflow:hidden}.tbarw i{display:block;height:100%;border-radius:6px}.pck{list-style:none;padding:0;margin:0;display:grid;gap:4px}.pck li{color:var(--mut)}.pck li.ok{color:var(--okc);font-weight:600}.chgarrow{color:var(--acc);font-weight:700}
tr.flash td,section.flash{animation:fl 1.6s}@keyframes fl{0%{background:color-mix(in srgb,var(--acc) 30%,transparent)}}
'''
dlg=re.search(r'<dialog id="delDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="verDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="signin">.*?</dialog>',L0,re.S).group(0)
dlg=dlg.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to Costume Lab').replace("Your shows save to your account, so they're there on any computer.","Your shows save to your account, so they're there on any computer. It’s the same account as Light Lab, Sound Lab, Props Lab and SM Lab.")
foot=re.search(r'<footer class="foot">.*?</footer>',L0).group(0)
body='''<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a>Theatre Costume Design &amp; Paperwork Lab<a class="sib" href="https://lightlab.mchstheatre.com/">Light Lab →</a><a class="sib" href="https://soundlab.mchstheatre.com/">Sound Lab →</a><a class="sib" href="https://propslab.mchstheatre.com/">Props Lab →</a><a class="sib" href="https://smlab.mchstheatre.com/">SM Lab →</a><a class="sib" href="https://sceniclab.mchstheatre.com/">Scenic Lab →</a><a class="sib" href="https://oaplab.mchstheatre.com/">OAP Lab →</a><a class="sib" href="https://flylab.mchstheatre.com/">Fly Lab →</a><a class="sib" href="https://labs.mchstheatre.com/inventory.html">Inventory →</a></p><h1 id="showName">Loading…</h1><p class="meta" id="meta"></p><span class="samp" id="samp" hidden>Sample show with a couple of deliberate mistakes for the Check page. Start your own under Show &amp; settings.<button class="tutlink" data-t="learn">New here? Open the tutorial</button></span></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span><button class="hb" id="undo" disabled>Undo</button><button class="hb" id="verBtn" title="Saved versions of this show">History</button>
   <details class="menu" id="menu"><summary>Export &amp; import</summary><div class="pop">
    <small>Print</small>
    <button data-x="packet"><b>Thespy packet</b></button><button data-x="renderings">Renderings with title blocks</button><button data-x="plot">Costume plot</button><button data-x="actorplot">Costume plot for each actor</button><button data-x="tags">Hanger tags</button><button data-x="story">Color story</button><button data-x="pieces">Piece list</button><button data-x="pull">Pull list</button><button data-x="shopping">Shopping list</button><button data-x="meas">Measurements</button><button data-x="measform">Blank measurement forms</button><button data-x="g:fit">Fitting schedule</button><button data-x="g:alt">Alterations</button><button data-x="qc">Quick-change plot</button><button data-x="rack">Rack list</button><button data-x="g:run">Wardrobe run sheet</button><button data-x="expenses">Expense sheet with receipts</button>
    <small>Share</small><button id="shareLinkMenu">Share a view-only link…</button>
    <small>Download</small><button data-x="piecescsv">Piece list spreadsheet (.csv)</button><button data-x="json">Show file backup (.json)</button>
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
 <div class="plothead"><h2>Color story</h2><p>Every character’s look, scene by scene. ⚡ marks a quick change. Click a square to change it.</p>
 <div class="pctl"><button class="btn sm" data-t="plot">Costume plot</button><button class="btn sm" data-t="chars">Looks</button><button class="btn sm" data-x="story">Print</button></div></div>
 <div id="story"></div>
</div></section>
<div class="shell" id="shell"><nav class="tabs band" id="tabs" aria-label="Paperwork"></nav>
<main class="band"><div class="wrap" id="view"></div></main></div>
FOOT
<div id="lists" hidden></div>
<input type="file" id="fileIn" accept=".json,application/json" hidden>
DIALOGS'''
body=body.replace('FOOT',foot).replace('DIALOGS',dlg)
# script parts
pro='''const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
'''
state='''// ---------- state ----------
let show,lib={},hist=[],tab='chars',sel=null,dirty=false,db=null,uid=null,dl=null,saveT=null,busy=false,again=false,delArm=null,retryT=null;
const pend=new Set();
const inClaude=!!(window.claude&&window.claude.use);
const PRINTER=(()=>{try{return new URLSearchParams(location.search).has('printer')&&window.parent!==window}catch(e){return false}})();
const API=inClaude||PRINTER?'':(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\\.)mchstheatre\\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
let acct={token:'',user:null},cfg=null;
try{const a=JSON.parse(localStorage.getItem('lpw.acct')||'null');if(a&&a.token&&API)acct=a}catch(e){}
try{const v=JSON.parse(localStorage.getItem('lpw.lib')||'{}');if(v&&typeof v==='object')for(const k in v){if(v[k]&&Array.isArray(v[k].rows)&&v[k].app==='costume')lib[k]=normalize(v[k])}}catch(e){}
const mine=()=>Object.values(lib).filter(x=>!x.owner||(acct.user&&x.owner===acct.user.id));
const newest=()=>mine().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
'''
saving=sec('// ---------- saving')
saving=must(saving,"let printSet=true;try{printSet=localStorage.getItem('lpw.noset')!=='1'}catch(e){}\n","")
saving=must(saving,"let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}\n","")
account=sec('// ---------- account')
account=must(account,"api('GET','/shows')","api('GET','/shows?app=costume')")
collab=sec('// ---------- working together')
collab=must(collab,"aimDrag||pdrag||ddraw||pal||mDrag||","")
collab=must(collab,"skip=new Set(['rows','updated','owner','_rev','_share','sample','id','cues','focus']);","skip=new Set(['rows','updated','owner','_rev','_share','sample','id','scenes','looks','fit','alt','run','wash','exp','plot','qc','meas']);")
i=collab.index(" {const bC=new Map((b.cues||[])");j=collab.index(" out.updated=Date.now();return out}")
collab=collab[:i]+''' const mergeArr=(B,M,Tt)=>{B=B||[];M=M||[];Tt=Tt||[];const bm=new Map(B.map(x=>[x.id,x])),mm=new Map(M.map(x=>[x.id,x])),tm=new Map(Tt.map(x=>[x.id,x])),o=[];
  Tt.forEach(tx=>{const bx=bm.get(tx.id),mx=mm.get(tx.id);if(!mx){if(bx&&S(bx)===S(tx))return;o.push(tx);return}if(!bx){o.push(mx);return}const r=Object.assign({},tx);for(const f in mx)if(S(mx[f])!==S(bx[f]))r[f]=mx[f];o.push(r)});
  M.forEach(mx=>{if(tm.has(mx.id))return;const bx=bm.get(mx.id);if(!bx||S(bx)!==S(mx))o.push(mx)});return o};
 ['scenes','looks','fit','alt','run','wash','exp'].forEach(k=>{out[k]=mergeArr(b[k],m[k],t[k])});
 ['plot','qc','meas'].forEach(key=>{const bF=b[key]||{},mF=m[key]||{},f=Object.assign({},t[key]||{});new Set([...Object.keys(bF),...Object.keys(mF)]).forEach(k=>{if(S(mF[k])!==S(bF[k])){if(mF[k]==null)delete f[k];else f[k]=mF[k]}});out[key]=f});
'''+collab[j:]
hist_=sec('// ---------- revision history')
a=hist_.index('const canon=');b=hist_.index('const verWhen=')
hist_=hist_[:a]+hist_[b:]
tutsec=sec('// ---------- tutorial')
tutsec=tutsec[tutsec.index('let tutCur=null'):]
tutsec=must(tutsec,"Work through a whole lighting design, one step at a time.","Work through a whole costume design, one step at a time.")
view_=sec('// ---------- view-only links')
cross=sec('// ---------- Light Lab and Sound Lab')
cross=must(cross,"const APP='light',","const APP='costume',")
cls=sec('// ---------- class: turn-in and teacher review')
cls=cls.replace('Clicking an instrument on the plot picks it for a note. ','').replace('Notes on instruments','Notes on characters').replace('${show.rows.length} instruments','${show.rows.length} characters').replace('look through every tab (plot, paperwork, magic sheet, Check)','look through every page (looks, costume plot, pieces, Check)')
cls=cls.replace('Look through every tab (plot, paperwork, magic sheet, Check), then grade here.','Look through every page (looks, costume plot, pieces, quick changes, Check), then grade here.')
cls=cls.replace("placeholder=\"Note, e.g. This should be R33, not R02\"","placeholder=\"Note, e.g. This look needs a quick-change plan\"").replace('<option value="">General note</option>','<option value="">General note</option>')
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
evs=(open(D+'c3.js').read()+'\n'+open(os.path.join(ROOT,'shared','forms.js')).read()+'\n'+open(os.path.join(ROOT,'shared','csv.js')).read()+'\n'+open(os.path.join(ROOT,'shared','prod.js')).read()+'\n'+open(os.path.join(ROOT,'shared','invfit.js')).read()+'\n'+open(os.path.join(ROOT,'shared','invfind.js')).read()).replace('@@INFRA_CLICK@@',click).replace('@@INFRA_SHOW@@',shw).replace('@@INFRA_ACCT@@',acc).replace('@@CMODE@@',cm).replace('@@INPUT@@',inp)
js=pro+open(D+'c1.js').read()+'\n'+state+open(D+'c2.js').read()+'\n'+evs+'\n'+saving+'\n'+account+'\n'+collab+'\n'+hist_+'\n'+tutsec+'\n'+view_+'\n'+cross+'\n'+cls+'\n'+psvc+'\n'+boot
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Costume Design &amp; Paperwork Lab</title>
<meta property="og:type" content="website"><meta name="description" content="Costume Lab: characters and looks, costume plots and color stories, piece lists, measurements, fittings, quick-change plots, budgets with receipts, and a Thespy costume design packet for theatre students.">
<style>'''+css+'</style></head><body>\n'+body+'\n<script>\n{\n'+js+'\n}\n</script>\n</body></html>\n'
os.makedirs(os.path.join(ROOT,'costume','public'),exist_ok=True)
open(os.path.join(ROOT,'costume','public','index.html'),'w').write(html)
print('built',len(html))

import sys; sys.path.insert(0,os.path.join(ROOT,'shared')); import sitekit
print('csp hashes',sitekit.finish(os.path.join(ROOT,'costume','public'), app='costume'))
