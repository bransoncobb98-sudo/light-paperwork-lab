# Builds Stage Management Lab (sm/public/index.html) from Light Lab's index.html (accounts, saving,
# sharing, history, classes, tutorial engine) plus the stage management pages in sm/src/.
# Run: python3 sm/build.py
import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(ROOT,'sm','src')+'/'
L0=open(os.path.join(ROOT,'index.html')).read()
lines=L0.split('\n')
def sec(a):
    i=next(k for k,l in enumerate(lines) if l.startswith(a));j=next((k for k,l in enumerate(lines) if k>i and l.startswith('// ----------')),len(lines))
    return '\n'.join(lines[i:j])
def must(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a[:80],s.count(a));return s.replace(a,b)
css=L0[L0.index('<style>')+7:L0.index('</style>')]
css+='''
:root{--lab:var(--c6);--labd:var(--c6d);--labdd:var(--c6dd)}
.agrid .insall{display:block;margin:0 auto 4px;font-size:12px;min-height:26px;padding:2px 8px;white-space:nowrap}
.rgroup{margin:14px 0}.rgroup.unplaced{border-left:4px solid var(--acc);padding-left:10px}.rgh{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin-bottom:6px}.rgh b{font-size:17px}.rgh .btn{margin-left:auto}.whos{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.who{display:inline-flex;align-items:center;gap:2px;background:color-mix(in srgb,var(--blue) 12%,transparent);border-radius:999px;padding:1px 4px 1px 9px;font-size:13px}.who button{border:0;background:none;color:inherit;cursor:pointer;font-size:15px;min-height:24px;padding:0 4px}.whos select{flex:1;min-width:7em;font-size:13px}table.runs tr.dim td{opacity:.35}table.runs td{vertical-align:top}table.runs td select,table.runs td input{width:100%;min-width:0;max-width:100%}.whos select{width:100%}
.callmode{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:10px 0}.seg{display:inline-flex;border:1px solid var(--rule);border-radius:8px;overflow:hidden}.seg button{font:500 15px SourceSans,sans-serif;border:0;background:var(--bg);color:var(--ink);padding:7px 14px;cursor:pointer}.seg button[aria-checked="true"]{background:var(--blue);color:var(--bg)}.cform{margin-top:12px}.cfsecs{border:0;padding:0;margin:0 0 10px;display:flex;flex-direction:column;gap:6px}.cfsecs legend{padding:0;margin-bottom:4px}.cfsecs .cbl{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;margin:0;font-weight:400}.cfsecs input{width:auto;min-height:0}.cfh{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-bottom:8px}.cfh b{font-size:17px}.cfed{border:1px dashed var(--rule);border-radius:8px;padding:10px;margin-bottom:10px}.cfq{display:grid;grid-template-columns:1.6em minmax(12em,2fr) 9em minmax(10em,1.4fr) auto auto;gap:6px;align-items:center;margin-top:6px}.cfn{color:var(--mut);font-weight:600;text-align:right}.cfr{display:flex!important;gap:4px;align-items:center;margin:0;font-size:14px;white-space:nowrap}.cform .fpanel{margin:8px 0}table.cfans td small{display:block;color:var(--mut)}table.cfans th{white-space:normal;min-width:8em}
@media (max-width:700px){.cfq{grid-template-columns:1.6em 1fr}.cfq>*:nth-child(n+3){grid-column:2}}
.app a.sib{color:inherit;font-weight:500;margin-left:10px;font-size:13px}.app a.sib:hover{opacity:1}
.callcard{border:2px solid var(--blue);border-radius:12px;padding:12px 16px;background:var(--bg)}.callcard.empty{border-style:dashed;color:var(--mut)}.cch{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:17px;font-weight:600}.ccd{font:700 22px SourceSans,sans-serif;color:var(--blue)}.ccw{margin:6px 0 0}
.sheet.dl{min-width:760px}.sheet.dl td small{display:block;padding:0 8px 4px}
.rollhead label{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0}.rollhead select{min-height:40px;max-width:100%}.rcount{margin:10px 0}
.roll{display:grid;gap:6px}.rrow{display:grid;grid-template-columns:minmax(9em,1fr) auto;gap:4px 12px;align-items:center;border:1px solid var(--rule);border-left:5px solid var(--rule);border-radius:10px;padding:8px 10px;background:var(--bg)}.rrow.done{border-left-color:var(--okc)}
.rn b{display:block;font-size:17px}.rn small{display:block;color:var(--mut)}.rn small.err{color:var(--acc)}
.rbtns{display:flex;flex-wrap:wrap;gap:6px}.rb{min-width:64px;min-height:52px;border:1.5px solid var(--rule);border-radius:10px;background:var(--bg);color:var(--ink);cursor:pointer;display:grid;place-items:center;padding:4px 8px;font:600 18px SourceSans,sans-serif;line-height:1.05}.rb small{font-size:11px;font-weight:500;color:var(--mut)}.rb.on{background:var(--blue);border-color:var(--blue);color:#fff}.rb.on small{color:#fffc}
.rextra{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.rextra:empty{display:none}.rextra label{display:flex;gap:6px;align-items:center;margin:0;font-size:14px}.rextra input{min-height:36px}.rextra [data-rolln]{flex:1;min-width:12em}
.rmore{margin-top:12px}.rmore summary{cursor:pointer;font-weight:600;color:var(--blue);margin-bottom:6px}
@media(max-width:600px){.rrow{grid-template-columns:1fr}.rb{flex:1;min-width:0}}
.fpanel h3{font-size:17px}.flink{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.flink input{flex:1;min-width:14em;min-height:36px;font-size:13px}.fcode{margin:6px 0 0}.fcode .code{font:700 18px SourceSans,sans-serif;letter-spacing:.12em;color:var(--blue)}
.fresp{display:grid;gap:6px}.fr{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;border:1px solid var(--rule);border-radius:8px;padding:8px 10px;background:var(--bg)}.frd{font-size:14px;margin-top:2px}
.asmbox{margin:0 0 12px}.asmn{display:inline-flex!important;align-items:center;gap:8px}.asmn input{width:5em}.asmrows{display:grid;gap:6px;margin-top:6px}.asmrow{display:grid;grid-template-columns:4.5em 1fr 1.3fr auto;gap:6px;align-items:center}@media(max-width:600px){.asmrow{grid-template-columns:1fr 1fr auto}.asmrow .note{grid-column:1/-1}}
.pdfnav{display:inline-flex;gap:6px;align-items:center}.pdfnav label{display:flex!important;align-items:center;gap:6px;margin:0;white-space:nowrap}.pdfnav input{width:4.5em;min-height:34px}.pdfedit{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;padding-top:8px;border-top:1px solid var(--rule)}
.pdfwrap{display:flex;gap:0;margin-top:10px;align-items:flex-start}.pdfpage{position:relative;box-shadow:0 2px 10px #0003;background:#fff;flex:none;cursor:crosshair;touch-action:manipulation}.pdfpage canvas{display:block}.pdfov{position:absolute;inset:0}
.pdfgut{position:relative;width:170px;flex:none}.gchip{position:absolute;left:8px;right:0;text-align:left;border:1.5px solid var(--dc);color:var(--dc);background:var(--bg);border-radius:5px;padding:1px 6px;font:700 12px SourceSans,sans-serif;cursor:pointer;line-height:1.3}.gchip.k-go{background:var(--dc);color:#fff}.gchip.k-warn{border-style:dashed}.gchip small{font-weight:400;opacity:.9}.gchip.on{outline:3px solid var(--acc)}
.pln{position:absolute;right:0;height:0;border-top:1.5px solid var(--dc);pointer-events:none;opacity:.8}
.pm{position:absolute;transform:translate(-50%,-50%);cursor:grab;border:0;padding:0;background:none;touch-action:none}.pmc i{display:block;width:12px;height:12px;border-radius:50%;background:var(--dc);border:2px solid #fff;box-shadow:0 0 0 1px var(--dc)}.pmc.k-sb i,.pmc.k-warn i{background:#fff}.pmc span{display:none}.pm.on i{box-shadow:0 0 0 3px var(--acc)}
.pmn{transform:translate(-4px,-50%);background:#fff8c4;color:#3a3300;border:1px solid #d9c860;border-radius:4px;padding:1px 5px;font:12px SourceSans,sans-serif;max-width:200px;text-align:left}.pmn.on{outline:3px solid var(--acc)}.pnote-i{background:#fff8c4;color:#3a3300;border-radius:3px;padding:0 4px;font-size:13px}
.pmlist{margin-top:12px}.pmlist summary{cursor:pointer;font-weight:600;color:var(--blue)}.pmlist p{margin:6px 0}
@media(max-width:700px){.pdfgut{display:none}.pmc span{display:inline-block;position:absolute;left:10px;top:-9px;white-space:nowrap;background:var(--dc);color:#fff;border-radius:4px;padding:0 4px;font:700 11px SourceSans,sans-serif}.pmc.k-sb span,.pmc.k-warn span{background:#fff;color:var(--dc);border:1px solid var(--dc)}.pln{display:none}}
.bned{margin:10px 0}.bned summary{cursor:pointer;font-weight:600;color:var(--blue)}.bnedg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-top:8px}.bnedg label{display:grid;gap:3px;margin:0;font-weight:600;font-size:14px}.bnedg .note{font-weight:400}.bnedg textarea{width:100%;padding:6px;font-size:14px}.bnblk{grid-column:1/-1}
.gen{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}.genprev{position:sticky;top:10px}.gpbox{overflow:hidden;border:1px solid var(--rule);border-radius:8px;background:#fff}.gpbox iframe{border:0;transform-origin:0 0;display:block;background:#fff}
.gen h3{margin:0 0 8px}.gro{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin:0 0 10px}.gro>b{flex-basis:100%;font-size:14px}.gro>.note{flex-basis:100%}.gro label.ck{margin:0;width:auto;display:inline-flex;gap:6px;align-items:center}.gfrom{display:inline-flex;gap:6px;align-items:center}.gfrom input{width:4.5em;min-height:34px}
.sw2{display:inline-block;width:16px;height:16px;border-radius:4px;border:1px solid #0003;vertical-align:-3px}.bxl{display:grid;gap:4px;flex-basis:100%}.bxr{display:flex;gap:4px;align-items:center}.bxr input{flex:1;min-height:34px}
@media(max-width:900px){.gen{grid-template-columns:1fr}.genprev{position:static}}
.mailbox{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center}.mailbox small{margin-left:2px}
.pill{display:inline-block;border:1px solid var(--rule);border-radius:999px;padding:1px 9px;margin:2px 0;font-size:13px;background:color-mix(in srgb,var(--blue) 8%,var(--bg))}.pill.bad{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 13%,transparent);color:var(--acc);font-weight:600}
.addwho{display:inline-flex;gap:6px;align-items:center;font-size:13px;margin-left:6px}.addwho select{min-height:30px;width:auto}
label.ck.chipck{display:inline-flex;min-height:34px;width:auto;color:var(--ink);align-items:center;gap:4px;border:1px solid var(--rule);border-radius:999px;padding:2px 10px;margin:2px;font-size:13px;cursor:pointer}label.ck.chipck input{margin:0;width:auto;min-height:0}.rhs{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:6px 10px}
.agrid td,.agrid th{text-align:center;padding:3px}.agrid td:first-child,.agrid th:first-child{text-align:left;white-space:nowrap}.agrid th small{display:block;color:var(--mut);font-weight:400}.agrid button.ck{min-width:40px;min-height:34px;border:1.5px dashed var(--rule);border-radius:8px;background:transparent;color:var(--ink);font-weight:700;cursor:pointer}.agrid button.ck.on{border:2px solid var(--blue);background:color-mix(in srgb,var(--blue) 16%,var(--bg))}
.lg{display:inline-flex;gap:4px;margin:3px 8px 3px 0}.lg input{width:5em}.lg input+input{width:9em}
.pgtabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.pgtabs button[aria-pressed=true]{background:var(--blue);color:var(--bg)}
table.pb td{vertical-align:top}.pb td.sl{white-space:pre-wrap;font-family:"Courier New",monospace;font-size:14px;max-width:34em}.pb tr.sel td{background:color-mix(in srgb,var(--acc) 10%,transparent)}
.cues{display:flex;flex-wrap:wrap;gap:3px;align-items:center}.cue{border:1.5px solid var(--dc);color:light-dark(var(--dc),color-mix(in srgb,var(--dc) 45%,#fff));background:var(--bg);border-radius:6px;padding:1px 6px;font:600 12px SourceSans,sans-serif;cursor:pointer;min-height:26px}.cue.k-go{background:var(--dc);color:#fff}.cue.k-warn{border-style:dashed}.addcue{border:1px dashed var(--rule);background:transparent;color:var(--blue);border-radius:6px;font-size:12px;cursor:pointer;min-height:26px;padding:0 6px}
.cform{display:flex;flex-wrap:wrap;gap:8px;align-items:end;border:2px solid var(--blue);border-radius:10px;padding:10px;margin:6px 0}.cform label{display:grid;gap:2px;font-size:12px}.cform input,.cform select{min-height:36px}
.gt input,.gt select{width:100%;min-width:0}.gt td{vertical-align:top}
tr.flash td{animation:fl 1.6s}@keyframes fl{0%{background:color-mix(in srgb,var(--acc) 30%,transparent)}}
'''
dlg=re.search(r'<dialog id="delDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="verDlg">.*?</dialog>',L0,re.S).group(0)+'\n'+re.search(r'<dialog id="signin">.*?</dialog>',L0,re.S).group(0)
dlg=dlg.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to SM Lab').replace("Your shows save to your account, so they're there on any computer.","Your shows save to your account, so they're there on any computer. It’s the same account as the other labs.")
foot=re.search(r'<footer class="foot">.*?</footer>',L0).group(0)
body='''<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a>Theatre Stage Management &amp; Paperwork Lab<a class="sib" href="https://lightlab.mchstheatre.com/">Light Lab →</a><a class="sib" href="https://soundlab.mchstheatre.com/">Sound Lab →</a><a class="sib" href="https://propslab.mchstheatre.com/">Props Lab →</a><a class="sib" href="https://costumelab.mchstheatre.com/">Costume Lab →</a><a class="sib" href="https://sceniclab.mchstheatre.com/">Scenic Lab →</a><a class="sib" href="https://oaplab.mchstheatre.com/">OAP Lab →</a><a class="sib" href="https://flylab.mchstheatre.com/">Fly Lab →</a><a class="sib" href="https://labs.mchstheatre.com/inventory.html">Inventory →</a></p><h1 id="showName">Loading…</h1><p class="meta" id="meta"></p><span class="samp" id="samp" hidden>Sample prompt book with a couple of deliberate mistakes for the Check page. Start your own under Show &amp; settings.<button class="tutlink" data-t="learn">New here? Open the tutorial</button></span></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span><button class="hb" id="undo" disabled>Undo</button><button class="hb" id="verBtn" title="Saved versions of this show">History</button>
   <details class="menu" id="menu"><summary>Export &amp; import</summary><div class="pop">
    <small>Print</small>
    <button data-x="binder"><b>Whole prompt book</b></button><button data-x="calendar">Rehearsal calendar</button><button data-x="castlist">Cast list</button><button data-x="contacts">Contact sheet</button><button data-x="signin">Sign-in sheet</button><button data-x="location">Scenic/location breakdown</button><button data-x="actorscene">Actor scene breakdown</button><button data-x="blocking">Blocking script</button><button data-x="calling">Calling script</button><button data-x="runsheet">Run sheet</button><button data-x="tracks">Crew tracks</button><button data-x="reports">All reports</button><button data-x="g:propt">Prop tracking</button><button data-x="g:cost">Costume tracking</button><button data-x="g:lx">Light cue sheet</button><button data-x="g:sq">Sound cue sheet</button>
    <small>Share</small><button id="shareLinkMenu">Share a view-only link…</button>
    <small>Download</small><button data-x="json">Show file backup (.json)</button>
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
 <div class="plothead"><h2>Next daily call</h2><p>The next rehearsal on the calendar. Print it for the callboard or copy it for a group text.</p>
 <div class="pctl"><button class="btn sm" data-t="cal">Calendar</button><button class="btn sm" data-t="reports">Reports</button><button class="btn sm" data-t="book">Prompt book</button></div></div>
 <div id="callBoard"></div>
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
let show,lib={},hist=[],tab='cal',sel=null,dirty=false,db=null,uid=null,dl=null,saveT=null,busy=false,again=false,delArm=null,retryT=null;
const pend=new Set();
const inClaude=!!(window.claude&&window.claude.use);
const PRINTER=(()=>{try{return new URLSearchParams(location.search).has('printer')&&window.parent!==window}catch(e){return false}})();
const API=inClaude||PRINTER?'':(()=>{try{const o=localStorage.getItem('lpw.api');if(o)return o}catch(e){}return /(^|\\.)mchstheatre\\.com$/.test(location.hostname)?'https://lightlab-api.mchstheatre.com':''})();
let acct={token:'',user:null},cfg=null;
try{const a=JSON.parse(localStorage.getItem('lpw.acct')||'null');if(a&&a.token&&API)acct=a}catch(e){}
try{const v=JSON.parse(localStorage.getItem('lpw.lib')||'{}');if(v&&typeof v==='object')for(const k in v){if(v[k]&&Array.isArray(v[k].rows)&&v[k].app==='sm')lib[k]=normalize(v[k])}}catch(e){}
const mine=()=>Object.values(lib).filter(x=>!x.owner||(acct.user&&x.owner===acct.user.id));
const newest=()=>mine().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
'''
saving=sec('// ---------- saving')
saving=must(saving,"let printSet=true;try{printSet=localStorage.getItem('lpw.noset')!=='1'}catch(e){}\n","")
saving=must(saving,"let navSide=false;try{navSide=localStorage.getItem('lpw.nav')==='side'}catch(e){}\n","")
account=sec('// ---------- account')
account=must(account,"api('GET','/shows')","api('GET','/shows?app=sm')")
collab=sec('// ---------- working together')
collab=must(collab,"aimDrag||pdrag||ddraw||pal||mDrag||","")
collab=must(collab,"skip=new Set(['rows','updated','owner','_rev','_share','sample','id','cues','focus']);","skip=new Set(['rows','updated','owner','_rev','_share','sample','id','scenes','reh','pages','reports','dist','sent','asms','pmarks','ins','att','attn','bnotes','tasks','conf','lx','sq','propt','cost','run','fly','fight','duties','cforms','cans','runs']);")
i=collab.index(" {const bC=new Map((b.cues||[])");j=collab.index(" out.updated=Date.now();return out}")
collab=collab[:i]+''' const mergeArr=(B,M,Tt)=>{B=B||[];M=M||[];Tt=Tt||[];const bm=new Map(B.map(x=>[x.id,x])),mm=new Map(M.map(x=>[x.id,x])),tm=new Map(Tt.map(x=>[x.id,x])),o=[];
  Tt.forEach(tx=>{const bx=bm.get(tx.id),mx=mm.get(tx.id);if(!mx){if(bx&&S(bx)===S(tx))return;o.push(tx);return}if(!bx){o.push(mx);return}const r=Object.assign({},tx);for(const f in mx)if(S(mx[f])!==S(bx[f]))r[f]=mx[f];o.push(r)});
  M.forEach(mx=>{if(tm.has(mx.id))return;const bx=bm.get(mx.id);if(!bx||S(bx)!==S(mx))o.push(mx)});return o};
 ['scenes','reh','pages','reports','dist','sent','asms','pmarks','tasks','conf','lx','sq','propt','cost','run','fly','fight','duties','cforms','runs'].forEach(k=>{out[k]=mergeArr(b[k],m[k],t[k])});
 {const bC=b.cans||{},mC=m.cans||{},o=JSON.parse(JSON.stringify(t.cans||{}));new Set([...Object.keys(bC),...Object.keys(mC)]).forEach(f=>{const bf=bC[f]||{},mf=mC[f]||{};new Set([...Object.keys(bf),...Object.keys(mf)]).forEach(p=>{if(S(mf[p])!==S(bf[p])){o[f]=o[f]||{};if(mf[p]==null)delete o[f][p];else o[f][p]=mf[p]}})});out.cans=o}
 ['ins','att','attn','bnotes'].forEach(key=>{const bF=b[key]||{},mF=m[key]||{},f=Object.assign({},t[key]||{});new Set([...Object.keys(bF),...Object.keys(mF)]).forEach(k=>{if(S(mF[k])!==S(bF[k])){if(mF[k]==null)delete f[k];else f[k]=mF[k]}});out[key]=f});
'''+collab[j:]
hist_=sec('// ---------- revision history')
a=hist_.index('const canon=');b=hist_.index('const verWhen=')
hist_=hist_[:a]+hist_[b:]
tutsec=sec('// ---------- tutorial')
tutsec=tutsec[tutsec.index('let tutCur=null'):]
tutsec=must(tutsec,"Work through a whole lighting design, one step at a time.","Work through a whole prompt book, one step at a time.")
view_=sec('// ---------- view-only links')
cross=sec('// ---------- Light Lab and Sound Lab')
cross=must(cross,"const APP='light',","const APP='sm',")
cls=sec('// ---------- class: turn-in and teacher review')
cls=cls.replace('Clicking an instrument on the plot picks it for a note. ','').replace('Notes on instruments','Notes on people').replace('${show.rows.length} instruments','${show.rows.length} people').replace('look through every tab (plot, paperwork, magic sheet, Check)','look through every page (calendar, prompt book, reports, Check)')
cls=cls.replace('Look through every tab (plot, paperwork, magic sheet, Check), then grade here.','Look through every page (calendar, prompt book, reports, tracking, Check), then grade here.')
cls=cls.replace("placeholder=\"Note, e.g. This should be R33, not R02\"","placeholder=\"Note, e.g. Add a standby before LX 12\"").replace('<option value="">General note</option>','<option value="">General note</option>')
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
evs=(open(D+'s3.js').read()+'\n'+open(os.path.join(ROOT,'shared','forms.js')).read()+'\n'+open(os.path.join(ROOT,'shared','csv.js')).read()).replace('@@INFRA_CLICK@@',click).replace('@@INFRA_SHOW@@',shw).replace('@@INFRA_ACCT@@',acc).replace('@@CMODE@@',cm).replace('@@INPUT@@',inp)
js=pro+open(D+'s1.js').read()+'\n'+state+open(D+'s2.js').read()+'\n'+open(D+'s4.js').read()+'\n'+open(D+'s5.js').read()+'\n'+evs+'\n'+saving+'\n'+account+'\n'+collab+'\n'+hist_+'\n'+tutsec+'\n'+view_+'\n'+cross+'\n'+cls+'\n'+psvc+'\n'+boot
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Stage Management &amp; Paperwork Lab</title>
<meta property="og:type" content="website"><meta name="description" content="SM Lab: rehearsal calendars, daily calls, sign-in sheets, blocking and calling scripts, rehearsal and performance reports, and a Thespy-ready prompt book for student stage managers.">
<style>'''+css+'</style></head><body>\n'+body+'\n<script>\n{\n'+js+'\n}\n</script>\n</body></html>\n'
os.makedirs(os.path.join(ROOT,'sm','public'),exist_ok=True)
open(os.path.join(ROOT,'sm','public','index.html'),'w').write(html)
print('built',len(html))

import sys; sys.path.insert(0,os.path.join(ROOT,'shared')); import sitekit
print('csp hashes',sitekit.finish(os.path.join(ROOT,'sm','public'), pdfjs=True, app='sm'))
