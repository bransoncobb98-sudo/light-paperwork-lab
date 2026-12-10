# Builds the landing page for all the labs (hub/public/index.html) from Light Lab's
# styles, sign-in dialog and footer (index.html) plus hub/src/hub.js.
# Run: python3 hub/build.py
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L0=open(os.path.join(ROOT,'index.html')).read()
def cut(a,b):
    i=L0.index(a);return L0[i:L0.index(b,i)+len(b)]
css=L0[L0.index('<style>')+7:L0.index('</style>')]
signin=cut('<dialog id="signin">','</dialog>')
foot=cut('<footer class="foot">','</footer>')
assert 'Sign in to Theatre Lighting Design' in signin
signin=signin.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to the theatre labs').replace("After you sign in, your classes are in the menu under your name.","It’s the same account in every lab.")
css+='''
a.btn{text-decoration:none;display:inline-flex;align-items:center}
[hidden]{display:none!important}.codebox{margin-top:20px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between}.codebox label{margin:0}#fcode{text-transform:uppercase;letter-spacing:.1em;font-weight:600}
.fform{margin-top:20px;max-width:760px}.fform>label{display:grid;gap:4px;margin:10px 0}.fform select{min-height:44px;font-size:16px}.fform h3{margin:16px 0 6px}
.fconf{display:grid;gap:6px}.fc{display:grid;grid-template-columns:minmax(9em,1fr) minmax(12em,auto);gap:6px 10px;align-items:center;border:1px solid var(--rule);border-left:5px solid var(--rule);border-radius:10px;padding:8px 10px;background:var(--bg)}.fc.busy{border-left-color:var(--acc)}.fc b{display:block}.fc small{color:var(--mut)}.fc select{min-height:40px}.fcx{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px}.fcx label{display:flex;gap:6px;align-items:center;margin:0;font-size:14px}.fcn{grid-column:1/-1;min-height:38px}
.fmeas{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
@media(max-width:600px){.fc{grid-template-columns:1fr}}
.lead2{max-width:46em;margin:6px 0 0;opacity:.92}
.labs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:6px 0 4px}
.lab{border:1px solid var(--rule);border-radius:14px;background:var(--bg);padding:14px 14px 10px;display:flex;flex-direction:column;border-top:5px solid var(--lc)}
.lab p{margin:6px 0;color:var(--mut);font-size:14px;flex:1}.lab .lh{display:flex;gap:10px;align-items:center;color:var(--lc)}.lab h3{margin:0;font:400 24px/1.1 'Architects Daughter',cursive;color:var(--ink)}.lab .lsub{margin:0;font-size:12px;flex:0;text-transform:uppercase;letter-spacing:.05em}.lab .lact{display:flex;gap:6px;flex-wrap:wrap;flex:0;margin-top:8px}.lab .lact .btn{text-decoration:none;min-height:36px;display:inline-flex;align-items:center}
.l-light{--lc:light-dark(#a87400,#f0c040)}.l-sound{--lc:light-dark(#1f7a8c,#5fc8dc)}.l-props{--lc:light-dark(#8a4f2a,#e0a070)}.l-sm{--lc:light-dark(#2236a8,#8fa0ff)}.l-costume{--lc:light-dark(#a0306e,#f080b8)}
.labchip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--lc);color:var(--lc);border-radius:999px;padding:1px 8px 1px 6px;font-size:12px;font-weight:600;white-space:nowrap}
.shead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:26px 0 8px}.shead h2{margin:0}.filt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.recs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}.rec{display:flex;gap:10px;align-items:center;border:1px solid var(--rule);border-left:5px solid var(--lc);border-radius:10px;padding:10px 12px;color:var(--ink);text-decoration:none;background:var(--bg)}.rec:hover{border-color:var(--lc)}.rec svg{color:var(--lc);flex:none}.rec b{display:block}.rec small{color:var(--mut)}
.joinrow{display:inline-flex;gap:6px;align-items:center}.joinrow input{min-height:36px;width:12em}
.ctitle{margin:0 0 6px;font-size:17px}.cbar{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center}.code{font:700 18px Barlow,sans-serif;letter-spacing:.12em;color:var(--blue)}
.atable{width:100%;border-collapse:collapse}.atable th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;border-bottom:1.5px solid var(--blue);padding:4px 6px}.atable td{border-bottom:1px solid var(--rule);padding:8px 6px;vertical-align:top}.atable td small{display:block;color:var(--mut);font-size:12px}.atable .c{text-align:center}.atable .r{text-align:right;white-space:nowrap}.atable .r .btn{margin-left:4px;text-decoration:none;display:inline-flex;align-items:center}.atable tr.sel>td{background:color-mix(in srgb,var(--blue) 7%,transparent)}.atable input{width:100%}.atable details{margin-top:4px;font-size:14px}.txt{white-space:pre-wrap}
.tt{margin-top:10px}.st{display:inline-block;border-radius:999px;padding:1px 9px;font-size:13px;font-weight:600}.st-todo{background:var(--rule);color:var(--ink)}.st-late{background:#c8005a22;color:#a0004a}.st-in{background:color-mix(in srgb,var(--blue) 14%,transparent);color:var(--blue)}.st-done{background:color-mix(in srgb,var(--okc) 18%,transparent);color:var(--okc)}
.gpanel>td{background:color-mix(in srgb,var(--blue) 4%,transparent)}.gp{padding:4px 2px}.pts{display:inline-flex;gap:4px;align-items:center;white-space:nowrap}.pts input{width:4.5em}
.hero{margin-top:20px}.hero p{max-width:46em}.badge{display:inline-block;background:var(--acc);color:#fff;border-radius:999px;font-size:11px;padding:0 6px;margin-left:2px}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.pcol{border:1px solid var(--rule);border-top:4px solid var(--lc);border-radius:10px;padding:8px 10px;background:var(--bg)}.pch{display:flex;justify-content:space-between;align-items:center;margin:0 0 4px}
label.pck2{display:flex;gap:8px;align-items:flex-start;padding:4px 0;font-size:14px;cursor:pointer}label.pck2 input{margin-top:3px;width:auto;min-height:0}label.pck2 small{display:block;color:var(--mut);font-size:12px}.pdocs{margin-top:6px;border-top:1px solid var(--rule);padding-top:4px}.pdocs summary{cursor:pointer;font-size:13px;color:var(--blue);font-weight:600}
.pframe{position:fixed;left:-12000px;top:0;width:1200px;height:900px;border:0;opacity:0;pointer-events:none}
#printArea{position:fixed;inset:0;z-index:60;overflow:auto;background:#d9dce8;padding:0 0 40px;color:#111}body.pv{overflow:hidden}
.ptool{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;background:var(--bg);color:var(--ink);padding:10px 20px;border-bottom:1px solid var(--rule)}
.pdoc{display:block;background:#fff;width:8.5in;max-width:calc(100% - 24px);margin:16px auto 0;padding:.4in;box-shadow:0 2px 10px #0003;box-sizing:border-box;color:#111;color-scheme:light}.pdoc.land{width:11in}.pdoc.toc{font:12pt/1.5 Helvetica,Arial,sans-serif}.pdoc.toc h1{font:400 30pt 'Architects Daughter',cursive;color:#2236a8;margin:0}.pdoc.toc small{color:#4b547a}
@media print{body.pv>*:not(#printArea){display:none!important}body.pv{overflow:visible;background:#fff}#printArea{position:static;overflow:visible;background:#fff;padding:0}.ptool{display:none}.pdoc,.pdoc.land{width:auto;max-width:none;margin:0;padding:0;box-shadow:none}.pdoc+.pdoc{break-before:page}}
@media(max-width:640px){.atable thead{display:none}.atable tr{display:block;border-bottom:1px solid var(--rule);padding:6px 0}.atable td{display:block;border:0;padding:3px 4px}.atable .r{text-align:left;white-space:normal}.atable .c{text-align:left}.joinrow input{width:9em}}
'''
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="Free theatre design and paperwork tools for students and teachers: Light Lab, Sound Lab, Props Lab, SM Lab and Costume Lab, with your recent projects and classes in one place.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app">Free for any teacher or theatre student</p><h1>Theatre Design &amp; Paperwork Labs</h1><p class="lead2">Five free labs for lighting, sound, props, stage management and costumes. One account works in all of them.</p></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="signoutBtn">Sign out</button></div></details>
  </div>
 </div>
</div></header>
<main class="band"><div class="wrap">
 <div class="panel codebox" id="codeBox"><label for="fcode"><b>Got a code</b> from your stage manager or costume designer?</label><span class="joinrow"><input id="fcode" maxlength="8" placeholder="Code" autocomplete="off" autocapitalize="characters"><button class="btn pri" id="fcodeGo">Open the form</button></span></div>
 <h2 class="v" style="margin-top:22px" id="labsH">Open a lab</h2>
 <div class="labs" id="labs"></div>
 <div id="main"></div>
</div></main>
{foot}
{signin}
<div id="printArea" hidden></div><style id="pvPages"></style>
<script>
{{
{open(os.path.join(ROOT,'hub','src','hub.js')).read()}
}}
</script>
</body></html>'''
os.makedirs(os.path.join(ROOT,'hub','public'),exist_ok=True)
open(os.path.join(ROOT,'hub','public','index.html'),'w').write(html)
print('built',len(html))
