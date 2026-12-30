# Builds Script Library (script/public/index.html) from Light Lab's styles, sign-in dialog and
# footer (index.html) plus script/src/. Run: python3 script/build.py
import os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L0=open(os.path.join(ROOT,'index.html')).read()
def cut(a,b):
    i=L0.index(a);return L0[i:L0.index(b,i)+len(b)]
css=L0[L0.index('<style>')+7:L0.index('</style>')]
signin=cut('<dialog id="signin">','</dialog>')
foot=cut('<footer class="foot">','</footer>')
signin=signin.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to Script Library').replace("After you sign in, your classes are in the menu under your name.","It’s the same account as every theatre lab.")
assert 'Sign in to Script Library' in signin
css+='''
:root{--lab:var(--c1);--labd:var(--c1d);--labdd:var(--c1dd)}
[hidden]{display:none!important}a.btn{text-decoration:none;display:inline-flex;align-items:center}
.orgbar{display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between;align-items:flex-end;margin:18px 0 8px}.orgbar select{min-height:34px;font-size:14px}
.tabbody{padding-bottom:30px}.tabs .badge.bad{background:var(--acc)}
.lead3{max-width:50em;margin:16px 0 0}ul.feat{max-width:46em;padding-left:1.2em}ul.feat li{margin:4px 0}
.dchips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px}.dchip{border:1.5px solid var(--blue);color:var(--blue);background:var(--bg);border-radius:999px;padding:3px 12px;font:600 14px SourceSans,sans-serif;cursor:pointer;min-height:34px}.dchip small{font-weight:500;font-size:12px}.dchip.on{background:var(--blue);color:var(--bg)}
.tlist,.rlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;margin-top:10px}
.tcard,.rcard{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;border:1px solid var(--rule);border-left:5px solid var(--lab);border-radius:12px;background:var(--bg);padding:10px 12px;cursor:pointer;font:inherit;color:inherit;min-height:0}.tcard:hover,.rcard:hover{border-color:var(--blue)}
.tcard b,.rcard b{font-size:17px;line-height:1.25}.tcard small,.rcard small{color:var(--mut);font-size:13.5px;display:block}.rcard>span:first-child{display:grid}
.irow{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:4px}
.st{display:inline-block;border-radius:999px;padding:1px 9px;font-size:13px;font-weight:600;background:var(--paper);color:var(--mut)}.st-in{background:color-mix(in srgb,var(--okc) 15%,transparent);color:light-dark(#3f5c2c,var(--okc))}.st-out{background:color-mix(in srgb,var(--blue) 14%,transparent);color:var(--blue)}.st-late{background:color-mix(in srgb,var(--acc) 13%,transparent);color:var(--acc)}.st-soon{background:color-mix(in srgb,var(--warn) 14%,transparent);color:var(--warn)}.st-lost{background:var(--rule);color:var(--mut)}.st-lock{background:color-mix(in srgb,var(--acc) 12%,transparent);color:var(--acc)}.st-wait{background:color-mix(in srgb,var(--warn) 14%,transparent);color:var(--warn)}.panel.wait,p.wait{border-color:var(--warn)}.panel.lockp{border-color:var(--acc)}.rules{margin-top:12px}.kseg{margin-top:14px}.kseg .btn{flex:1}
.st-r-ordered{background:var(--rule);color:var(--ink)}.st-r-here,.st-r-out{background:color-mix(in srgb,var(--blue) 14%,transparent);color:var(--blue)}.st-r-collected{background:color-mix(in srgb,var(--warn) 14%,transparent);color:var(--warn)}.st-r-shipped,.st-r-closed{background:color-mix(in srgb,var(--okc) 15%,transparent);color:light-dark(#3f5c2c,var(--okc))}
dialog.wide,#itemDlg{width:min(920px,96vw)}#itemDlg .dlg{padding:18px 22px}.ihead h2{font:600 26px/1.1 Oswald,sans-serif;color:var(--blue);margin:0 0 8px}
fieldset{border:0;padding:0;margin:0;min-width:0}.iform textarea,.panel textarea{width:100%;padding:8px;font:15px/1.4 SourceSans,sans-serif}
.ctab,.btab{width:100%;border-collapse:collapse;font-size:15px}.ctab th,.btab th{text-align:left;border-bottom:2px solid var(--rule);padding:4px 6px;font-size:13.5px;color:var(--mut)}.ctab td{border-bottom:1px solid var(--rule);padding:6px;vertical-align:top}.ctab td small{display:block;color:var(--mut)}.ctab tr.hl td{background:color-mix(in srgb,var(--lab) 22%,transparent)}
.btab td{border-bottom:1px solid var(--rule);padding:0}.btab input,.btab select{width:100%;border:0;border-radius:0;background:transparent;min-height:38px;padding:0 6px}.btab input[type=checkbox]{width:22px;min-height:22px;margin:0 auto;display:block}.btab tr.warnrow td{background:color-mix(in srgb,var(--warn) 9%,transparent)}
.rowact{white-space:nowrap;text-align:right}.rowact .btn{margin:0 0 0 4px}.rowact>button:not(.btn){border:0;background:none;color:var(--mut);font-size:18px;min-width:32px;cursor:pointer}
ul.outs{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}ul.outs li{display:flex;gap:10px;justify-content:space-between;align-items:center;border:1px solid var(--rule);border-left:4px solid var(--blue);border-radius:8px;padding:6px 10px}ul.outs li.late{border-left-color:var(--acc)}ul.outs small{display:block;color:var(--mut)}
.sgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:12px 24px}.sgrid .panel h3{margin-top:0}
.seg{display:flex;gap:6px}.err.info{color:var(--blue)}.kpick{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.kpick select{flex:1 1 9em;min-width:0}.kpick .kother{flex:1 1 9em;min-width:0}label>.kpick{flex-wrap:nowrap}label>.kpick select,label>.kpick .kother{flex-basis:0}.kpick .kother[hidden]{display:none}.kchips{list-style:none;padding:0;margin:8px 0;display:flex;flex-wrap:wrap;gap:6px}.kchips li{display:inline-flex;align-items:center;gap:2px;padding:2px 4px 2px 10px;border:1px solid var(--rule);border-radius:999px}.kx{border:0;background:none;color:inherit;font-size:1.1em;min-width:32px;min-height:32px;cursor:pointer;border-radius:50%}.kx:hover,.kx:focus-visible{background:color-mix(in srgb,currentColor 10%,transparent)}.mono{font-variant-numeric:tabular-nums;letter-spacing:.03em}.rtab td{vertical-align:middle}.lb.lcardw{padding:.14in .16in;align-items:stretch;font:8pt/1.2 SourceSans,Helvetica,Arial,sans-serif}.lcard{display:grid;grid-template-rows:auto 1fr auto auto;width:100%;min-width:0;gap:.04in}.lc-top{display:flex;justify-content:space-between;align-items:baseline;gap:.1in;border-bottom:2.5pt solid #557340;padding-bottom:.03in;min-width:0}.lc-kind{font:600 9pt/1.1 Oswald,Helvetica,Arial,sans-serif;white-space:nowrap;color:#304026}.lc-home{font-size:7pt;text-align:right;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.lc-mid{display:flex;align-items:center;gap:.1in;min-height:0}.lc-who{flex:1;min-width:0;display:grid}.lc-name{font:600 15pt/1.05 Oswald,Helvetica,Arial,sans-serif;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.lc-grp{font-size:8.5pt;margin-top:1pt}.lc-qr{flex:none;display:grid;justify-items:center;width:.72in}.lc-qr svg{width:.66in;height:.66in;display:block}.lc-qr small{font-size:5.5pt;white-space:nowrap}.lc-bar{display:flex;align-items:flex-end;gap:.08in}.lc-bar svg{display:block;margin:0}.lc-id{font:600 9pt/1 Helvetica,Arial,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}.lc-rule{margin:0;font-size:6.3pt;line-height:1.2;color:#333}.cprev{margin:12px 0 4px;padding:16px;background:color-mix(in srgb,currentColor 7%,transparent);border-radius:8px;overflow:auto}.cprev .lb{box-shadow:0 1px 4px rgba(0,0,0,.25);border-radius:6px;color:#000}.lb.idc>div{display:grid;justify-items:start;gap:1px}.lb.idc b{font-size:10pt}.lb.idc svg{margin:1px 0}.cntmsg{min-height:1.4em;margin:6px 0 0;font-weight:600}.cntmsg.ok{color:var(--okc)}.cntmsg.bad{color:var(--acc)}
.rhead{display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between;align-items:flex-start;margin:6px 0 10px}.rhead .tool{margin:0}
.dfoot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.dfoot .btn{margin:0}.lateb{color:var(--acc);font-weight:700}.code{font:700 20px SourceSans,sans-serif;letter-spacing:.1em}
#kCopy::placeholder{text-transform:none}.kiosk .panel{margin-top:12px}.kiosk input{font-size:17px;min-height:46px}ul.klist{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px;max-height:60vh;overflow:auto}ul.klist li{display:flex;gap:10px;justify-content:space-between;align-items:center;border:1px solid var(--rule);border-radius:10px;padding:8px 12px;background:var(--bg)}ul.klist small{display:block;color:var(--mut);font-weight:400}ul.klist .btn small{display:inline;color:inherit;margin-left:4px}
.kdone{text-align:center;padding:40px 10px}.kdone .kbig{font:600 22px SourceSans,sans-serif;color:var(--okc);margin:0}.kdone h2{font-size:36px;margin:8px 0}.kcopy{font-size:22px}.kdone .tool{justify-content:center}
.kpanel{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}.kpanel>div:last-child{flex:1 1 20em}.kqr{background:#fff;padding:8px;border-radius:8px;line-height:0}
.kposter{text-align:center}.kposter h1{font-size:48pt!important;margin:6px 0 18px!important}.kpk{font-size:16pt;margin:0;color:#333}.kpq{line-height:0;margin:0 auto 18px}.kposter ol{text-align:left;max-width:5.2in;margin:0 auto;font-size:17pt;line-height:1.5}.kpd{font-size:14pt;margin:18px 0 6px}.kpu{font-size:10pt;color:#555;word-break:break-all}
@media(max-width:640px){.dchips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.dchip{flex:none}.orgbar .tool{width:100%}.tlist,.rlist{grid-template-columns:1fr}}
/* printing */
#printArea{background:#fff;color:#111}.pvbar{display:flex;gap:8px;align-items:center;padding:10px;position:sticky;top:0;background:var(--paper);z-index:5}body.pv>header,body.pv>main,body.pv>footer{display:none}
.pdoc{background:#fff;color:#111;margin:10px auto;max-width:8.5in;padding:.5in;box-shadow:0 2px 10px #0002}
.doc{font:11pt/1.45 Helvetica,Arial,sans-serif}.doc h1{font:600 22pt/1.1 Oswald,sans-serif;color:#4659b0;margin:0}.doc h2{font:700 12pt Helvetica,Arial,sans-serif;margin:16px 0 6px;border-bottom:1.5px solid #4659b0}
.dh{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;border-bottom:3px solid #4659b0;padding-bottom:10px;margin-bottom:12px}.dorg{display:grid;font-size:10pt;color:#333}.dorg b{font-size:13pt;color:#111}.dtitle{text-align:right}.dtitle p{margin:2px 0 0;color:#444}
.dtab{width:100%;border-collapse:collapse;font-size:10pt}.dtab th{text-align:left;border-bottom:1.5px solid #333;padding:4px 6px;font-size:9pt}.dtab td{border-bottom:1px solid #ccc;padding:6px;vertical-align:top}.dtab .r{text-align:right}.dmsg{background:#f1f3fb;border-radius:6px;padding:8px 10px}.dcredit{font-size:10pt;color:#444}
.pdoc.lbl{padding:0;width:8.5in;height:11in;position:relative;overflow:hidden;max-width:none}.lsheet{position:relative;width:8.5in;height:11in}
.lb{position:absolute;display:flex;align-items:center;gap:.07in;padding:.05in .08in;box-sizing:border-box;overflow:hidden;font:8pt/1.15 Helvetica,Arial,sans-serif;color:#000;background:#fff}.lb>div{display:grid;grid-template-columns:minmax(0,1fr);min-width:0}.lb svg{flex:none}.lb b{font-size:11pt}.lb b{overflow-wrap:anywhere}.lb .ln1{font-weight:600;line-height:1.1;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.lb small{font-size:7pt;line-height:1.15;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.lb .org{color:#444}
.l5163{gap:.14in;padding:.12in .18in}.l5163 b{font-size:20pt}.lb.l5163 .ln1{font-size:13pt;-webkit-line-clamp:3}.lb.l5163 small{-webkit-line-clamp:2}.lb.l5160 small{-webkit-line-clamp:1}.lb>div>svg{margin-top:2px}.l5163 small{font-size:10pt}.l5167{gap:.04in;padding:.03in .06in}.l5167 b{font-size:8pt}.lb.l5167 .ln1{font-size:6.5pt;-webkit-line-clamp:1}.lb.l5167 small{-webkit-line-clamp:1}
@media print{.noprint,.pvbar{display:none!important}body.pv{background:#fff}.pdoc{box-shadow:none;margin:0;padding:0;max-width:none}.pdoc.doc{padding:0}.pdoc.lbl{break-after:page}.pdoc.lbl:last-child{break-after:auto}}
'''
D=os.path.join(ROOT,'script','src')
js=''.join(open(p).read()+'\n' for p in [os.path.join(ROOT,'hub','src','qr.js'),os.path.join(ROOT,'hub','src','c128.js'),os.path.join(ROOT,'shared','csv.js'),os.path.join(D,'s1.js'),os.path.join(D,'s2.js'),os.path.join(D,'s4.js'),os.path.join(D,'s5.js'),os.path.join(D,'s6.js'),os.path.join(D,'s3.js')])
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Script Library · Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="A free script library for theatre programs: numbered copies with QR labels, checkouts to students and teachers, class sets, and rental materials from licensors with numbered books, erasing checks and return dates.">
<style>{css}</style><style id="pvPages"></style></head><body>
<header class="top band"><div class="wrap"><div class="tbar">
  <div><p class="app"><a class="sib home" href="https://labs.mchstheatre.com/" title="All the labs, your recent projects and classes">All labs</a> Script Library<a class="sib" href="https://labs.mchstheatre.com/inventory.html">Theatre Inventory →</a><a class="sib" href="https://smlab.mchstheatre.com/">SM Lab →</a></p><h1 id="hTitle">Script Library</h1></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="signoutBtn">Sign out</button><button id="signoutAll">Sign out on every device</button></div></details>
  </div></div></div></header>
<main class="band"><div class="wrap" id="main"></div></main>
{foot}
{signin}
<dialog id="itemDlg" aria-labelledby="tHead"><div class="dlg" id="itemBody"></div></dialog>
<dialog id="dlg"><div class="dlg" id="dlgBody"></div></dialog>
<div id="printArea" hidden></div>
<script>
{{
{js}
}}
</script>
</body></html>'''
PUB=os.path.join(ROOT,'script','public');os.makedirs(PUB,exist_ok=True)
open(os.path.join(PUB,'index.html'),'w').write(html)
sys.path.insert(0,os.path.join(ROOT,'shared'));import sitekit
print('built script library',len(html),'csp hashes',sitekit.finish(PUB,app='script'))
