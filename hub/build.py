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
foot=foot.replace('/faq.html">FAQ</a>','/faq.html">FAQ</a> <a href="gear.html">Recommended gear</a>',1)
assert 'gear.html' in foot
assert 'Sign in to Theatre Lighting Design' in signin
signin=signin.replace('Sign in to Theatre Lighting Design &amp; Paperwork Lab','Sign in to the theatre labs').replace("After you sign in, your classes are in the menu under your name.","It’s the same account in every lab.")
css+='''
:root{--lab:var(--c6);--labd:var(--c6d);--labdd:var(--c6dd)}
a.btn{text-decoration:none;display:inline-flex;align-items:center}
[hidden]{display:none!important}.prod{margin-top:10px}.prodh{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;align-items:flex-start}.pname{font:600 20px SourceSans,sans-serif;min-width:16em;max-width:100%}.pcode{display:grid;gap:4px;justify-items:start}.pcode small{color:var(--mut)}.pcode .code{font-size:26px;letter-spacing:.12em}.pbud td,.pbud th{white-space:nowrap}.pbud .dol{display:inline-flex;align-items:center;gap:2px}.pbud input{width:7em;text-align:right;min-height:34px}.pbud td.over{color:var(--acc);font-weight:700}.prodtabs{display:flex;flex-wrap:wrap;gap:6px}.fcust{display:grid;gap:12px;max-width:640px}.fcust label{display:grid;gap:4px}.fq{border:0;padding:0;margin:0}.fq legend{padding:0;margin-bottom:4px}.fopt{display:inline-flex!important;gap:6px;align-items:center;margin:0 16px 6px 0;font-weight:400}.req{color:var(--acc)}.codebox{margin-top:20px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between}.codebox label{margin:0}#fcode{text-transform:uppercase;letter-spacing:.1em;font-weight:600}
.fform{margin-top:20px;max-width:760px}.fform>label{display:grid;gap:4px;margin:10px 0}.fform select{min-height:44px;font-size:16px}.fform h3{margin:16px 0 6px}
.fconf{display:grid;gap:6px}.fc{display:grid;grid-template-columns:minmax(9em,1fr) minmax(12em,auto);gap:6px 10px;align-items:center;border:1px solid var(--rule);border-left:5px solid var(--rule);border-radius:10px;padding:8px 10px;background:var(--bg)}.fc.busy{border-left-color:var(--acc)}.fc b{display:block}.fc small{color:var(--mut)}.fc select{min-height:40px}.fcx{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px}.fcx label{display:flex;gap:6px;align-items:center;margin:0;font-size:14px}.fcn{grid-column:1/-1;min-height:38px}
.fmeas{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
@media(max-width:600px){.fc{grid-template-columns:1fr}}
.featlink{font:600 15px SourceSans,sans-serif;margin-left:10px;color:var(--blue);vertical-align:middle}.gstrip{margin:30px 0 8px;padding-top:6px}.gstrip .gnote{margin:2px 0 12px;color:var(--mut);font-size:16px;max-width:70ch}.gstrip .gnote span{display:block;font-size:14px}.gpicks{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}.gpick{border:1px solid var(--rule);border-top:5px solid #D28D75;border-radius:12px;background:var(--bg);padding:12px 14px;display:flex;flex-direction:column}.gpick h3{margin:0 0 4px;font-size:18px}.gpick p{margin:0 0 10px;color:var(--mut);font-size:15px;flex:1}.gpick .gacts{flex:0;margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}.gpick .gacts a:not(.btn){color:var(--blue);font-weight:600;font-size:15px}.buy{text-decoration:none;display:inline-flex;align-items:center;min-height:36px}
.gcbar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:8px}.gch{display:inline-flex;gap:6px;align-items:center}.gcpick{display:inline-flex!important;gap:8px;align-items:center;margin:0}.gcpick select{min-height:36px}.pill{display:inline-block;border:1px solid var(--rule);border-radius:999px;padding:1px 9px;font-size:13px}.lti{border-left:5px solid var(--acc)}.ltilist{display:grid;gap:6px;margin:10px 0}.ltiopt{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--rule);border-radius:8px;cursor:pointer}.ltiopt:has(input:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 8%,transparent)}.ltiopt small{color:var(--mut)}.ltiadm{margin-top:26px}.ltiadm summary{cursor:pointer;min-height:32px}.ltiadm code{word-break:break-all;font-size:13px}.ltiadm td small{display:block;color:var(--mut)}.ltiadm h3{margin:16px 0 6px}tr.flash td{animation:fl 1.8s}@keyframes fl{0%{background:color-mix(in srgb,var(--acc) 25%,transparent)}}
.lead2{max-width:46em;margin:6px 0 0;opacity:.92}
.labs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin:6px 0 4px}
.lab{border:1px solid var(--rule);border-radius:14px;background:var(--bg);padding:14px 14px 10px;display:flex;flex-direction:column;border-top:5px solid var(--lc)}
.lab p{margin:6px 0;color:var(--mut);font-size:14px;flex:1}.lab .lh{display:flex;gap:10px;align-items:center;color:var(--lc)}.lab h3{margin:0;font:600 24px/1.1 Oswald,sans-serif;color:var(--ink)}.lab .lsub{margin:0;font-size:12px;flex:0;text-transform:uppercase;letter-spacing:.05em}.lab .lact{display:flex;gap:6px;flex-wrap:wrap;flex:0;margin-top:8px}.lab .lact .btn{text-decoration:none;min-height:36px;display:inline-flex;align-items:center}
.l-light{--lc:light-dark(#ab5030,#D28D75)}.l-sound{--lc:light-dark(#487083,#82A5B6)}.l-props{--lc:light-dark(#557340,#84A86B)}.l-sm{--lc:light-dark(#4659b0,#9FB0EA)}.l-scenic{--lc:light-dark(#527165,#6F9385)}.l-costume{--lc:light-dark(#984ca8,#BE8EC8)}.l-oap{--lc:light-dark(#984ca8,#BE8EC8)}.l-script{--lc:light-dark(#557340,#84A86B)}.l-fly{--lc:light-dark(#487083,#82A5B6)}.l-inv{--lc:light-dark(#ab5030,#e0c070)}
.labchip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--lc);color:var(--lc);border-radius:999px;padding:1px 8px 1px 6px;font-size:12px;font-weight:600;white-space:nowrap}
.shead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:26px 0 8px}.shead h2{margin:0}.filt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.recs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}.rec{display:flex;gap:10px;align-items:center;border:1px solid var(--rule);border-left:5px solid var(--lc);border-radius:10px;padding:10px 12px;color:var(--ink);text-decoration:none;background:var(--bg)}.rec:hover{border-color:var(--lc)}.rec svg{color:var(--lc);flex:none}.rec b{display:block}.rec small{color:var(--mut)}
.joinrow{display:inline-flex;gap:6px;align-items:center}.joinrow input{min-height:36px;width:12em}
.ctitle{margin:0 0 6px;font-size:17px}.cbar{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center}.code{font:700 18px SourceSans,sans-serif;letter-spacing:.12em;color:var(--blue)}
.atable{width:100%;border-collapse:collapse}.atable th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;border-bottom:1.5px solid var(--blue);padding:4px 6px}.atable td{border-bottom:1px solid var(--rule);padding:8px 6px;vertical-align:top}.atable td small{display:block;color:var(--mut);font-size:12px}.atable .c{text-align:center}.atable .r{text-align:right;white-space:nowrap}.atable .r .btn{margin-left:4px;text-decoration:none;display:inline-flex;align-items:center}.atable tr.sel>td{background:color-mix(in srgb,var(--blue) 7%,transparent)}.atable input{width:100%}.atable details{margin-top:4px;font-size:14px}.txt{white-space:pre-wrap}
.tt{margin-top:10px}.st{display:inline-block;border-radius:999px;padding:1px 9px;font-size:13px;font-weight:600}.st-todo{background:var(--rule);color:var(--ink)}.st-late{background:#a8432a22;color:#a0004a}.st-in{background:color-mix(in srgb,var(--blue) 14%,transparent);color:var(--blue)}.st-done{background:color-mix(in srgb,var(--okc) 18%,transparent);color:var(--okc)}
.gpanel>td{background:color-mix(in srgb,var(--blue) 4%,transparent)}.gp{padding:4px 2px}.pts{display:inline-flex;gap:4px;align-items:center;white-space:nowrap}.pts input{width:4.5em}
.hero{margin-top:20px}.hero p{max-width:46em}.badge{display:inline-block;background:var(--acc);color:#fff;border-radius:999px;font-size:11px;padding:0 6px;margin-left:2px}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.pcol{border:1px solid var(--rule);border-top:4px solid var(--lc);border-radius:10px;padding:8px 10px;background:var(--bg)}.pch{display:flex;justify-content:space-between;align-items:center;margin:0 0 4px}
label.pck2{display:flex;gap:8px;align-items:flex-start;padding:4px 0;font-size:14px;cursor:pointer}label.pck2 input{margin-top:3px;width:auto;min-height:0}label.pck2 small{display:block;color:var(--mut);font-size:12px}.pdocs{margin-top:6px;border-top:1px solid var(--rule);padding-top:4px}.pdocs summary{cursor:pointer;font-size:13px;color:var(--blue);font-weight:600}
.pframe{position:fixed;left:-12000px;top:0;width:1200px;height:900px;border:0;opacity:0;pointer-events:none}
#printArea{position:fixed;inset:0;z-index:60;overflow:auto;background:#d9dce8;padding:0 0 40px;color:#111}body.pv{overflow:hidden}
.ptool{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;background:var(--bg);color:var(--ink);padding:10px 20px;border-bottom:1px solid var(--rule)}
.pdoc{display:block;background:#fff;width:8.5in;max-width:calc(100% - 24px);margin:16px auto 0;padding:.4in;box-shadow:0 2px 10px #0003;box-sizing:border-box;color:#111;color-scheme:light}.pdoc.land{width:11in}.pdoc.toc{font:12pt/1.5 Helvetica,Arial,sans-serif}.pdoc.toc h1{font:600 30pt Oswald,sans-serif;color:#4659b0;margin:0}.pdoc.toc small{color:#4b547a}
@media print{body.pv>*:not(#printArea){display:none!important}body.pv{overflow:visible;background:#fff}#printArea{position:static;overflow:visible;background:#fff;padding:0}.ptool{display:none}.pdoc,.pdoc.land{width:auto;max-width:none;margin:0;padding:0;box-shadow:none}.pdoc+.pdoc{break-before:page}}
@media(max-width:640px){.atable thead{display:none}.atable tr{display:block;border-bottom:1px solid var(--rule);padding:6px 0}.atable td{display:block;border:0;padding:3px 4px}.atable .r{text-align:left;white-space:normal}.atable .c{text-align:left}.joinrow input{width:9em}}
'''
# ---------- gear for Theatre Inventory (gear.html) ----------
# Amazon Associates tracking ID. Links are Amazon searches for the exact model, so they never point at a dead listing.
AMZ_TAG='bransonrecomm-20'
from urllib.parse import quote_plus
def amz(q,label=None):
    return f'<a class="btn buy" href="https://www.amazon.com/s?k={quote_plus(q)}&amp;tag={AMZ_TAG}" target="_blank" rel="sponsored noopener">{(label+" on Amazon") if label else "Find on Amazon"}</a>'
GEAR=[('scan','Scanners','You don’t need one: an Android phone or a Chromebook scans labels with its camera in the inventory, and an iPhone’s Camera app opens the item from its QR label. A handheld scanner is faster for counting a whole room, checking returns in at a table, or scanning library cards at the script desk. Any of these work: they type the tag and press Enter, like a keyboard.',[
  ('Budget wireless 2D scanner','For one person counting stock. Pick one that says <b>2D</b> or <b>QR</b> and comes with both a USB receiver and Bluetooth, so it works with a laptop or an iPad. Less sturdy when dropped.',[('Tera 2D wireless barcode scanner','Tera'),('Eyoyo 2D Bluetooth barcode scanner','Eyoyo'),('NetumScan 2D wireless barcode scanner','NetumScan')]),
  ('Honeywell Voyager XP 1472g','The cordless 2D scanner stores use. Survives drops onto concrete, has a charging stand, and pairs with an iPad by Bluetooth. The one to buy if students do the scanning.',[('Honeywell Voyager 1472g 2D scanner',None)]),
  ('Zebra DS2278','Another store-grade cordless 2D scanner with a charging stand. Works with computers, Chromebooks and iPads.',[('Zebra DS2278 2D scanner',None)]),
  ('Socket Mobile scanners','Small Bluetooth scanners built around iPhones and iPads. Good for a shop that runs on iPads.',[('Socket Mobile 2D barcode scanner',None)])]),
 ('print','Printers','The labels print on ordinary Avery sheets, so the printer you already have works. Print one sheet on plain paper first and hold it against a label sheet to check it lines up.',[
  ('Brother HL-L2460DW (laser)','A low-cost black-and-white laser printer. Laser gives the sharpest barcodes and the toner doesn’t smear when hands touch it. Feed label sheets and card stock through the manual slot.',[('Brother HL-L2460DW',None)]),
  ('Any inkjet printer, for fabric labels','Printable fabric sheets are made for inkjet printers; laser toner can crack on fabric after washing. Use the inkjet you have, or one in the school building.',[])]),
 ('labels','Labels','Choose the matching size in the label menu of Theatre Inventory, Script Library or Fly Lab.',[
  ('Avery 5160 (1″ × 2⅝″, 30 a sheet)','The everyday label for boxes, bins and shelves.',[('Avery 5160 address labels',None)]),
  ('Avery 5163 (2″ × 4″, 10 a sheet)','Big labels for crates, road cases and storage shelves you read from across a room.',[('Avery 5163 shipping labels',None)]),
  ('Avery 5167 (½″ × 1¾″, 80 a sheet)','Small labels for small props, jewelry boxes and makeup kits.',[('Avery 5167 return address labels',None)]),
  ('Avery 5371 or 8371 cards (2″ × 3½″)','Business card stock for Script Library cards, and for hang tags: punch a hole and tie the tag on a hanger, a prop or a fixture. 5371 for laser printers, 8371 for inkjet.',[('Avery 5371 business cards','5371 (laser)'),('Avery 8371 business cards','8371 (inkjet)')]),
  ('Avery WeatherProof 5520 and 5523','Film labels that shrug off water, scuffs and tearing, for scenic stock, lumber, platforms, tools and anything outdoors. 5520 is the 5160 size and 5523 is the 5163 size; choose those in the label menu.',[('Avery 5520 weatherproof labels','5520'),('Avery 5523 weatherproof labels','5523')]),
  ('Printable fabric sheets','For costume labels you sew or iron in. Choose <b>Costume labels</b> in the label menu and cut them apart.',[('June Tailor Colorfast printable fabric sheets','June Tailor'),('Printed Treasures printable fabric sheets','Printed Treasures')])])]

# the few picks shown on the landing page; the rest are on gear.html
PICKS_L=[('scan','A barcode scanner','Scans labels, library cards and copy numbers into Theatre Inventory and Script Library. A phone camera works too.','Tera 2D wireless barcode scanner','Tera'),
 ('print','A laser printer','Sharp barcodes that don’t smear. Prints every label and card the labs make.','Brother HL-L2460DW',None),
 ('labels','Avery 5160 labels','The everyday 30-a-sheet label for boxes, bins, scripts and fly lines.','Avery 5160 address labels',None),
 ('labels','Avery 8371 cards','Library cards for Script Library, and hang tags for costumes and props.','Avery 8371 business cards',None)]
PICKS=''.join(f'<div class="gpick"><h3>{n}</h3><p>{d}</p><p class="gacts">{amz(q,l)} <a href="gear.html#{k}">More choices</a></p></div>' for k,n,d,q,l in PICKS_L)
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="Free theatre design and paperwork tools for students and teachers: Light Lab, Sound Lab, Props Lab, SM Lab and Costume Lab, with your recent projects and classes in one place.">
<style>{css}</style></head><body>
<header class="top band"><div class="wrap">
 <div class="tbar">
  <div><p class="app">Free for any teacher or theatre student</p><h1>Theatre Design &amp; Paperwork Labs</h1><p class="lead2">Eight free labs for lighting, sound, props, stage management, costumes, scenic construction, fly systems and UIL One-Act Play, plus a shared inventory for your whole theatre. One account works in all of them.</p></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="signoutBtn">Sign out</button><button id="signoutAll">Sign out on every device</button></div></details>
  </div>
 </div>
</div></header>
<main class="band"><div class="wrap">
 <div class="panel codebox" id="codeBox"><label for="fcode"><b>Got a code</b> from your stage manager or costume designer?</label><span class="joinrow"><input id="fcode" maxlength="8" placeholder="Code" autocomplete="off" autocapitalize="characters"><button class="btn pri" id="fcodeGo">Open the form</button></span></div>
 <h2 class="v" style="margin-top:22px" id="labsH">Open a lab <a class="featlink" href="features.html">See everything each lab does →</a> <a class="featlink" href="faq.html">Questions &amp; answers →</a> <a class="featlink" href="#gear">Recommended gear →</a></h2>
 <div class="labs" id="labs"></div>
 <div id="main"></div>
 <section class="gstrip" id="gear" aria-labelledby="gearH"><h2 class="v" id="gearH">Recommended gear <a class="featlink" href="gear.html">See all gear →</a></h2>
  <p class="gnote">The labs work with what you have. These make labeling and checkouts faster. <span>As an Amazon Associate I earn from qualifying purchases.</span></p>
  <div class="gpicks">{PICKS}</div></section>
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

# ---------- features page ----------
ICON={'light':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
 'sound':'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 'props':'<path d="M5 8h11v5a5.5 5.5 0 0 1-11 0V8z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16M4 21h13"/>',
 'sm':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
 'costume':'<path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .6-2 1.6V10L3.5 16.2c-.9.7-.4 1.8.6 1.8h15.8c1 0 1.5-1.1.6-1.8L12 10"/>',
 'scenic':'<path d="M3 9h18M5 9l-2 11M19 9l2 11M9 9l-1.5 11M15 9l1.5 11M6.5 15h11"/>',
 'oap':'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5"/>',
 'fly':'<path d="M3 3h18M8 3v4M16 3v4M3.5 7h17"/><path d="M5 7v11.5c1.17 1.2 2.33 1.2 3.5 0 1.17 1.2 2.33 1.2 3.5 0 1.17 1.2 2.33 1.2 3.5 0 1.17 1.2 2.33 1.2 3.5 0V7M8.5 7v11.5M12 7v11.5M15.5 7v11.5"/>'}
ico=lambda k,n=34:f'<svg class="ico" viewBox="0 0 24 24" width="{n}" height="{n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{ICON[k]}</svg>'
FEAT=[
 ('light','Light Lab','Lighting design','lightlab.mchstheatre.com','Draw a light plot, and every piece of lighting paperwork fills in from it.',[
  ('Works with SM Lab',['Your light cue sheet imports straight into SM Lab, ready for the stage manager’s calling script']),
  ('Design',['Drag-and-design light plot: place instruments on hang positions, aim them, and draw the set','Pick a theatre from a shared venue library, or build your own venue with its pipes, booms and circuits','Upload a ground plan (picture or PDF) to design over','Beam spread and pool size for every instrument, from its throw distance','Section view showing trim heights, throws and sightlines','Magic sheet laid out the way you’ll use it at the console']),
  ('Paperwork',['Worksheet, instrument schedule and channel hookup','Patch, DMX addresses and an address check for overlaps','Positions and dimmers, color and gobos, and an equipment list','Focus charts with photos','Cue sheet with a builder, plus a tracking sheet']),
  ('Print and export',['Light plot on letter paper, a large-format sheet (Arch D or E), or tiled pages to tape together, drawn to USITT plot conventions','All paperwork in one printout, plus hang labels (Avery 5160)','Gel cut list with buying totals and printable cutting templates','Patch and cues as a USITT ASCII file for the light board, and spreadsheets (.csv) for Sheets or Excel']),
  ('Checking',['A Check page that finds overlapping addresses, overloaded dimmers, instruments with no channel or patch, and circuits on the wrong position'])]),
 ('sound','Sound Lab','Sound design','soundlab.mchstheatre.com','Plan every cue, speaker and mic, and print the paperwork a sound team needs.',[
  ('Works with SM Lab',['Your sound cue sheet imports straight into SM Lab, ready for the stage manager’s calling script']),
  ('Design',['Speaker plot with coverage shapes and delay times, over your ground plan','Mic plot by scene, with mic swaps and conflicts found for you','Signal flow diagram you can wire by dragging, or build from your input and output lists']),
  ('Paperwork',['Sound cue sheet with placement, type, duration, fades and levels','Input and output lists','Equipment pull list']),
  ('Print and export',['Cue sheet, speaker plot, mic plot, signal flow, input and output list and equipment list','Cue sheet and input list as spreadsheets (.csv)']),
  ('Festival',['A design packet for the Thespian sound design event']),
  ('Checking',['A Check page that finds one mic on two actors at once, duplicate cue numbers, two inputs on one channel, and seats no speaker reaches'])]),
 ('props','Props Lab','Props design','propslab.mchstheatre.com','Track every prop from the first read to the last performance.',[
  ('Design and tracking',['Props list with who uses each prop, where it comes from, cost, and a safety plan for risky props','Tracking grid: where every prop is in every scene, with checks that it’s on the right side','Prop table maps you lay out by dragging, with outline labels (Avery 5160)','Build log with photos of each step']),
  ('Running the show',['Preset sheet and running sheet for the props crew']),
  ('Budget',['Shopping list and expenses, with photos of receipts']),
  ('For teachers',['Props storage: a list of what your theatre already owns, shared with your classes so students can pull from it']),
  ('Festival',['A Thespian festival binder']),
  ('Checking',['A Check page for risky props with no safety plan, props never used, table spots that don’t match the preset, and going over budget'])]),
 ('sm','SM Lab','Stage management','smlab.mchstheatre.com','A prompt book that can be handed to someone else to take over the show.',[
  ('Rehearsals',['Rehearsal calendar: pick the scenes and the right actors are called, with conflict warnings','Daily calls to print, copy for a group text, or email','Take roll at each rehearsal on a phone, with late arrivals time-stamped, and a sign-in sheet','Rehearsal reports and performance reports with notes for every department']),
  ('Pre-production',['Pre-production checklist, scenic and location breakdown, and actor scene breakdown','Cast list and contact sheet (kept private)']),
  ('The prompt book',['Use your script PDF as the prompt book: click on a page to place cues and blocking notes, and print it with every cue in the margin. The PDF stays on your computer','Or type in the pages you need: blocking script with your blocking legend','Calling script with warnings, standbys and GOs, color-coded by department, with standbys added for you','A print generator for the binder: script pages with cues in the margin, each facing a blocking sheet you design (portrait or landscape, on the left or right, your own boxes and colors, your ground plan), set up for double-sided printing']),
  ('Working with the team',['A distribution list that opens reports and daily calls in your own email app, with everyone in BCC','Links the cast fill in without an account: their rehearsal conflicts and their contact information']),
  ('Tech and performance',['Prop and costume tracking, light and sound cue sheets, fly rail sheet, fight call, and preshow and postshow duties','A run sheet built section by section (preshow, every scene, intermission, postshow) with who, where and how long, plus a printed crew track for each person']),
  ('Custom forms',['Write your own questions, like T-shirt sizes or a parent’s phone number, and collect the answers with a link or code']),
  ('Festival',['A Thespy binder that prints the whole prompt book in order, with presentation notes']),
  ('Checking',['A Check page for conflicts, GOs without a standby, cues that are never called, and overdue tasks'])]),
 ('costume','Costume Lab','Costume design','costumelab.mchstheatre.com','From the first sketch to the last load of laundry.',[
  ('Design',['Characters and looks, each with colors, a rendering, fabric swatches and the pieces that make it up','Costume plot: which look every character wears in every scene','Color story: every character’s colors scene by scene, at a glance','Quick changes found for you, including actors who play two parts']),
  ('Building the show',['Piece list with where each piece comes from and how close it is to ready, plus pull and shopping lists','Measurements (kept private), with blank forms to print, or a link actors fill in themselves','Fitting schedule and alterations','Quick-change plot with the dresser, where it happens and every step','Hanger tags for every look, with the actor, character, scenes and a checklist of pieces','A costume plot for each actor: what they wear in every scene and every change they make']),
  ('Running the show',['Wardrobe run sheet, laundry and maintenance plan, and a rack list of each actor’s costumes in order']),
  ('Budget',['Expenses with photos of receipts, and the estimated cost of what’s still needed']),
  ('Festival',['A Thespy packet: up to five renderings with title blocks, design statement, research, sketches, budget and costume plot']),
  ('Checking',['A Check page for actors in two places at once, quick changes with no dresser, and the budget'])]),
 ('scenic','Scenic Lab','Scenic construction','sceniclab.mchstheatre.com','Build it in 3D first, then hand the shop exactly what to cut and buy.',[
  ('Build in 3D',['Place 2×4, 2×6, 4×4, plywood, lauan and Masonite pieces in 3D; they snap against the boards they touch','Miter and bevel end cuts, notches and cutouts drawn right on the board','Measure the gap between any two faces','Select, move, duplicate and link pieces into assemblies']),
  ('Shop paperwork',['Cut list grouped by stock, size and cuts','Purchase list that packs every cut onto 8, 10, 12 or 16 ft boards and 4 × 8 sheets','Build drawings: an overview plus front, top and side views, printed with the cut list']),
  ('Cut optimizer',['Plans every cut on the fewest boards, sheets and fabric off the roll, with saw kerf, grain direction and the cutting order','Uses your own stock sizes, prices and offcuts, plus extra parts you type or paste from a spreadsheet','Tap parts as they’re cut; finished boards put their usable offcuts back into stock','Prints cut sheets and downloads the plan as a spreadsheet']),
  ('Reuse',['Save standard parts, like a 4 × 8 platform or a flat frame, and insert them into any build']),
  ('Checking',['A Check page for pieces that touch nothing and would fall, boards longer than 16 ft, and panels bigger than a sheet']),
  ('Credit',['The 3D build bench is based on the Lumber Drafting Bench by Kasey Willeby, used with permission'])]),
 ('oap','OAP Lab','UIL One-Act Play','oaplab.mchstheatre.com','Everything a Texas One-Act Play company has to get right, in one place.',[
  ('Unit set in 3D',['Place the 28-piece UIL Approved Unit Set at the sizes in UIL’s construction drawings (platforms, 1′ cubes, ramps, steps, pylons, two-fold and three-fold flats) plus door, window and French window/door units, furniture boxes and actor markers','Stacking is automatic, and the counts show what’s left in the set','A ground plan with heights on every piece, the curtain line and an inventory']),
  ('Your own pieces',['Draw a shape (start from an arch, tree, fence, column, rock or sign) or upload a picture of any piece','Choose what it counts as (furniture, tree or plant, self-supported scenery, special door, capital) and it’s held to that allowance','Trees, plants, fences and railings, capitals, A-frame ladders and furniture boxes are built in too']),
  ('Rules checked as you go',['Stacks over 12′, pylons on cubes, a 4 × 8 on its end, anything over 6′ in front of the curtain line','Actors on anything over 6′, or under a piece over 4′ with someone on it','More than 6 added instruments or 50 light cues, stands too tall, moving heads, and over 19 minutes of live music']),
  ('Set, strike and time',['Plan who moves what, with each person’s total against the 7-minute limit','Timers for set up, strike and the 18 to 40 minute run, with the timekeepers’ warnings','A rehearsal-hours log that warns past 60 minutes in a school day or 8 hours in a school week']),
  ('Paperwork',['Contest dates, UIL deadlines and the entry due date, worked out for you','A paperwork checklist for every level: license and royalties, integrity script, Community Standards form, eligibility','Cast and crew from SM Lab, with every crew member’s tech assignment']),
  ('Note',['OAP Lab isn’t made or endorsed by UIL. Always go by the current One-Act Play handbook'])]),
 ('fly','Fly Lab','Fly system','flylab.mchstheatre.com','Every line set in your theatre, balanced, cued and kept safe.',[
  ('Line sets and the hanging plot',['A line set schedule: number, distance from the plaster line, what hangs on it, in and out trims, and where it starts the show','Mark each line set as counterweight (rope), electric winch, hemp or dead hung, and its condition','Add a whole rail at once from the first distance and the spacing','A hanging plot that draws borders, legs, electrics, drops, scrims and travelers from the plaster line upstage']),
  ('Loads and counterweight',['Add up what hangs on each batten, from your soft goods list or typed in with weights','The weight to add for single or double purchase, and one click to load the arbor from the bricks you have free','Balance, arbor capacity, batten rating and winch capacity checked for every line set','A loading sheet for the loading gallery, with the order to load and unload']),
  ('Weights and soft goods',['Count every kind of brick and sandbag you own, and see how many are on arbors and how many are free','A soft goods inventory: size, fabric, fullness, weight, where it’s hung or stored, and flame-retardant status with the treatment date','Pull soft goods from your Theatre Inventory']),
  ('Fly cues and the schedule',['Fly cues in order, with the line set, in or out, speed, operator and what it goes on','Warnings when a cue flies something that’s already there, moves a dead-hung or out-of-service pipe, or gives one operator two ropes','Rail sheets for each operator, a fly tracking sheet, and work calls to hang, load, trim and strike','SM Lab brings the fly cues into its fly tracking sheet']),
  ('Maintenance',['A rigging checklist by how often each check is due, from before every performance to the yearly inspection by a qualified inspector','A maintenance log; marking a line set out of service flags every cue that uses it','Printable checklists and logs to keep on the rail']),
  ('Labels',['Rope lock labels for the rail, with a red banner on anything out of service','Arbor tags for the loading gallery with the bricks to load','Soft goods tags for storage, with a QR code for goods from Theatre Inventory','On Avery 5160 or 5163 sheets, or the WeatherProof 5520 and 5523']),
  ('Note',['Fly Lab helps students plan and learn. It doesn’t replace your theatre’s procedures, your equipment’s ratings or a trained rigger'])])]
SHARED=[('Free, for anyone','Any teacher or theatre student can use the labs. Signing in is optional: without an account, work saves on your device.'),
 ('One account everywhere','Sign in with Google or an emailed code, and your shows are saved to your account and open on any computer.'),
 ('Classes and grading','Teachers make a class and give students its code. Make assignments for any lab, with your own rubrics or ones built on the Thespy® criteria for each design category, and grade them on this site or inside the lab, with notes right on the student’s design.'),
 ('Productions for the whole team','The technical director starts a production on the landing page and shares its code. Everyone joins with their own account and links the shows they make in any lab, so the costume designer can bring in the stage manager’s cast without sharing an account. The TD sets each department’s budget, which fills into Props Lab and Costume Lab, and sees what each one has spent.'),
 ('Works with Google Classroom','Share a class or an assignment to Google Classroom with one click; students who open it join the class. Or connect Google Classroom to post lab assignments there and send grades straight to the Classroom gradebook.'),
 ('Works with Schoology','Once your school connects the labs as an LTI 1.3 app, teachers add lab assignments from Add Materials in a Schoology course. Students click the assignment and land in the right lab, already signed in, and grades go back to the Schoology gradebook with one click.'),
 ('Work together','Share a show with classmates by code, see each other’s changes as they happen, and take turns editing.'),
 ('Labs work together','Light and sound cue sheets, props tracking and costume tracking all import into SM Lab, and Costume Lab can bring in the cast and scenes from SM Lab.'),
 ('History','Every show keeps saved versions you can compare and go back to.'),
 ('View-only links','Share a link that lets a director or designer look without changing anything. Private details like contacts and measurements are left out.'),
 ('Print from several shows at once','On this site, choose shows from any lab and print all their paperwork in one go.'),
 ('A tutorial in every lab','Step-by-step lessons that check themselves off as you go, with a sample show to practice on.'),
 ('Import from a spreadsheet','Bring in a CSV file or cells pasted from Google Sheets or Excel: contacts, measurements, cue sheets, props lists, scenes, rehearsal calendars, piece lists and more. The lab guesses which column is which, and you can fix it before importing.'),
 ('Phones and tablets','Every lab works on a phone, a tablet or a computer.')]
IMPORT='<div class="callout"><b>Every cue sheet comes in with one click.</b> SM Lab imports the light cue sheet from Light Lab, the sound cue sheet from Sound Lab, props tracking from Props Lab and costume tracking from Costume Lab. No retyping: the cues are ready to place in the calling script, and the Check page tells you which ones aren’t called yet.<span class="chips">'+''.join(f'<span class="cchip l-{k}">{ico(k,16)}{n}</span>' for k,n in [('light','Light cues'),('sound','Sound cues'),('props','Props tracking'),('costume','Costume tracking')])+'</span></div>'
LABURL=lambda k:'https://'+[f[3] for f in FEAT if f[0]==k][0]+'/'
feat=f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Features · Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="Everything Light Lab, Sound Lab, Props Lab, SM Lab and Costume Lab can do: free theatre design and stage management paperwork for students and teachers.">
<style>{css}
.fnav{{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 6px}}.fnav a{{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--lc);color:var(--lc);border-radius:999px;padding:4px 12px 4px 8px;font-weight:600;text-decoration:none;background:var(--bg)}}
.flab{{border:1px solid var(--rule);border-top:6px solid var(--lc);border-radius:16px;background:var(--bg);padding:18px 20px;margin:20px 0;scroll-margin-top:12px}}
.flh{{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}}.flh>div{{display:flex;gap:12px;align-items:center;color:var(--lc)}}.flh h2{{margin:0;font:600 32px/1.1 Oswald,sans-serif;color:var(--ink)}}.flh small{{display:block;text-transform:uppercase;letter-spacing:.05em;font-size:12px;color:var(--mut)}}
.flab>p{{margin:8px 0 4px;font-size:17px;max-width:68ch}}.fgroups li{{max-width:68ch}}.fgroups{{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:4px 24px}}.fgroups h3{{margin:12px 0 4px;font-size:15px;color:var(--lc);text-transform:uppercase;letter-spacing:.04em}}.fgroups ul{{margin:0;padding-left:1.1em}}.fgroups li{{margin:3px 0}}
.callout{{margin:12px 0 4px;border:2px solid var(--lc);border-radius:12px;padding:12px 14px;background:color-mix(in srgb,var(--lc) 8%,var(--bg));font-size:16px}}.callout b{{display:block;font-size:18px;margin-bottom:2px}}.callout .chips{{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}}.cchip{{display:inline-flex;align-items:center;gap:5px;border:1.5px solid var(--lc);color:var(--lc);background:var(--bg);border-radius:999px;padding:2px 10px 2px 7px;font-weight:600;font-size:14px}}
.shared{{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}}.shared div{{border:1px solid var(--rule);border-radius:12px;padding:12px 14px;background:var(--bg)}}.shared b{{display:block;margin-bottom:2px}}
.app a{{color:inherit}}
</style></head><body>
<header class="top band"><div class="wrap"><div class="tbar"><div><p class="app"><a href="./">← All labs</a></p><h1>What the labs can do</h1><p class="lead2">Eight free labs for theatre students and teachers. Here’s everything in each one.</p></div></div></div></header>
<main class="band"><div class="wrap">
<nav class="fnav" aria-label="Labs">{''.join(f'<a class="l-{k}" href="#{k}">{ico(k,18)}{n}</a>' for k,n,*_ in FEAT)}<a class="l-inv" href="#inventory">Theatre Inventory</a><a class="l-script" href="#scripts">Script Library</a><a class="l-sm" href="#all">In every lab</a></nav>
{''.join(f"""<section class="flab l-{k}" id="{k}"><div class="flh"><div>{ico(k)}<h2>{n}<small>{sub}</small></h2></div><span class="tool" style="margin:0"><a class="btn pri" href="https://{host}/">Open {n}</a><a class="btn" href="https://{host}/?new=1">New show</a></span></div><p>{tag}</p>{IMPORT if k=='sm' else ''}<div class="fgroups">{''.join(f'<div><h3>{g}</h3><ul>{"".join(f"<li>{x}</li>" for x in items)}</ul></div>' for g,items in groups)}</div></section>""" for k,n,sub,host,tag,groups in FEAT)}
<section class="flab l-inv" id="inventory"><div class="flh"><div><svg class="ico" viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9M7.5 5.2l9 4.6"/></svg><h2>Theatre Inventory<small>Every department</small></h2></div><span class="tool" style="margin:0"><a class="btn pri" href="inventory.html">Open the inventory</a></span></div>
<p>One stock list your whole team shares, from the costume loft to the lighting cage.</p><div class="fgroups">
<div><h3>Stock</h3><ul><li>Costumes, props, furniture, scenic stock, lighting, sound, rigging, makeup and wigs, and tools, each with the details that matter (sizes and garment measurements, make and model, serial numbers, working load limits)</li><li>Quick add: picture, name, next, for entering a lot of stock fast</li><li>Up to four pictures for each item, quantities, condition, storage locations, replacement value and rental rate</li><li>Search everything, filter by department, location or status, and bring in a spreadsheet you already keep</li></ul></div>
<div><h3>Labels and checkouts</h3><ul><li>QR labels on Avery 5160, 5163 or 5167 sheets, hang tags, and costume labels for printable fabric: scan one with a phone to open the item</li><li>An optional line barcode on every label, for basic USB scanners</li><li><a href="gear.html">Scanners, printers and labels</a> that work with it</li><li>Count a shelf, rack or room by scanning, and see what’s missing</li><li>Kits and bins that check out with everything inside</li><li>Check things out to a show or a person, with due dates, overdue warnings and condition when they come back</li><li>Every item keeps its history</li></ul></div>
<div><h3>Rentals and loans</h3><ul><li>Rent or loan to other schools and theatres, with dates, rates, fees and a deposit</li><li>The renter reads and signs the agreement online from a link, on a phone or computer, with no account</li><li>Check out and check in against the rental, with damage and late charges</li><li>Track what you borrow from other theatres and when it goes back</li><li>Reserve stock for your own shows, see every booking on a calendar, and print pull lists</li><li>Reminder emails to renters before items are due and while they’re overdue, and a Monday summary for managers</li></ul></div>
<div><h3>Invoices and reports</h3><ul><li>Invoices made from a rental in one click, shared by link or printed, with payments you record</li><li>A public catalog people can browse and ask to rent from</li><li>A value report for insurance, a full stock list, and totals by department, location and condition</li></ul></div>
<div><h3>Works with the labs</h3><ul><li>Costume Lab’s 🔍 on a piece searches the inventory and ranks costumes by how they fit the actor, using the garment’s and the actor’s measurements</li><li>Props Lab pulls props and furniture straight onto the props list</li><li>Either one can check the item out to the show in the same step, and a production’s page lists everything pulled for it</li></ul></div>
<div><h3>Fit and upkeep</h3><ul><li>Find a fit: type an actor’s measurements and see which costumes fit as they are, which need letting out or taking in, and which won’t work</li><li>A maintenance log for each item, the next service or inspection date, and a list of what’s due or waiting for repair</li><li>What gets used most, and payments by month</li></ul></div>
<div><h3>Your team</h3><ul><li>Managers, editors and viewers: invite people with a code, and decide who can change things</li></ul></div></div></section>
<section class="flab l-script" id="scripts"><div class="flh"><div><svg class="ico" viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></svg><h2>Script Library<small>Scripts and rental books</small></h2></div><span class="tool" style="margin:0"><a class="btn pri" href="https://scriptlab.mchstheatre.com/">Open Script Library</a></span></div>
<p>Every script your program owns, and every rental book you borrow.</p><div class="fgroups"><div><h3>Your shelf</h3><ul><li>Titles with author, kind, publisher or licensor, cast size, shelf and tags</li><li>Each copy numbered (S-0001, S-0002…) with its condition and where it came from</li><li>QR labels for the inside cover on Avery 5160, 5163 or 5167 sheets, with an optional line barcode</li><li>Import your list from a spreadsheet, and download or print the shelf list</li></ul></div>
<div><h3>Checking out</h3><ul><li>Scan a label or type a copy number to check scripts out or in</li><li>Hand out a class set in one step: paste the names, copies go out in number order, and a sign-out sheet prints</li><li>Collect a set back, see everything checked out by title, person or class, and the overdue ones first</li><li>Self checkout and check-in: print a poster with a QR code, and students check scripts out (and back in, if you allow it) by name or ID number, with no account</li><li>A student list with ID numbers: add a class by pasting or importing it, print library cards with barcodes, and choose to let only students on the list check out</li><li>Keep a title for managers only, or have new titles wait for a manager’s okay before anyone can check them out</li><li>Each title’s checkout history; names are cleared a year after a script comes back</li></ul></div>
<div><h3>Rental materials</h3><ul><li>Libretti, vocal books, scores and parts from MTI, Concord, Dramatists and other licensors</li><li>Add books by number range, give them out by name and part, and mark each one back and erased</li><li>Arrival, performance and ship-back dates, deposits, fees and tracking numbers</li><li>A sign-out sheet and a return checklist that flags missing and unerased books</li></ul></div>
<div><h3>The team</h3><ul><li>Managers, editors (like student librarians) and viewers who can see what’s on the shelf but not who has what</li><li>A Monday email to managers with overdue scripts and rentals due back</li><li>Script Library keeps facts about your books, never the script files</li></ul></div></div></section>
<section id="all" style="scroll-margin-top:12px"><h2 class="v" style="margin-top:28px">In every lab</h2><div class="shared">{''.join(f'<div><b>{t}</b>{d}</div>' for t,d in SHARED)}</div></section>
<p style="margin:26px 0"><a class="btn pri" href="./">Go to the labs</a> <a class="btn" href="faq.html">Questions &amp; answers</a> <a class="btn" href="https://lightlab.mchstheatre.com/about.html">Help &amp; privacy</a></p>
</div></main>
{foot}
</body></html>"""
open(os.path.join(ROOT,'hub','public','features.html'),'w').write(feat.replace('’','’'))
print('built features',len(feat))

# ---------- FAQ page ----------
HELP='https://lightlab.mchstheatre.com/about.html'
FAQ=[('start','Getting started',[
 ('What are the labs?','Eight free websites for theatre classes: <a href="https://lightlab.mchstheatre.com/">Light Lab</a> (lighting plots and paperwork), <a href="https://soundlab.mchstheatre.com/">Sound Lab</a>, <a href="https://propslab.mchstheatre.com/">Props Lab</a>, <a href="https://smlab.mchstheatre.com/">SM Lab</a> (stage management), <a href="https://costumelab.mchstheatre.com/">Costume Lab</a>, <a href="https://sceniclab.mchstheatre.com/">Scenic Lab</a> (3D scenic construction), <a href="https://flylab.mchstheatre.com/">Fly Lab</a> (fly systems and rigging) and <a href="https://oaplab.mchstheatre.com/">OAP Lab</a> (UIL One-Act Play). This landing page ties them together with classes, grading, productions and printing. <a href="features.html">See everything each lab does</a>.'),
 ('Do they cost anything?','No. The labs are free for any teacher or theatre student, with no ads and no paid tier. They’re made and run by a theatre teacher. If they help your program, you can <a href="https://buymeacoffee.com/bransoncobb" target="_blank" rel="noopener">buy the maker a coffee</a>, but it’s never required. The <a href="gear.html">gear page</a> for Theatre Inventory uses Amazon affiliate links, which earn a small commission if you buy through them.'),
 ('Do I need an account?','No. Open any lab and start working; your work saves in that browser on that computer. Sign in when you want your work on any computer, to join a class, or to work with others.'),
 ('How do I sign in?','Choose <b>Sign in</b> and use Google, or type any email address and enter the 6-digit code it sends. One account works in every lab and on this page.'),
 ('Where do I start?','Open the lab for the job you’re doing and go to its <b>Tutorial</b> page. Each tutorial walks through a whole project step by step, checks steps off as you do them, and comes with a sample show to practice on.'),
 ('Does it work on phones, tablets and Chromebooks?','Yes. Every lab works in a current browser on a phone, tablet, Chromebook or computer. The 3D stages in Scenic Lab and OAP Lab need a browser with 3D graphics (WebGL) turned on; if it’s off, every other page still works.')]),
('work','Saving and sharing your work',[
 ('Where is my work saved?','Signed in, your shows are saved to your account and open on any computer where you sign in. Not signed in, they’re saved only in that browser, so clearing the browser’s data or switching computers loses them.'),
 ('Can I go back to an earlier version?','Yes. <b>History</b> keeps saved versions of every show. Name a version before big changes, compare versions, and go back to any of them.'),
 ('How do I keep a backup?','Use <b>Export &amp; import</b> in any lab to download a show file (.json). You can open it again later in the same lab, on any computer.'),
 ('Can classmates work on the same show?','Yes. Share a show by code from its Show page. Everyone sees changes as they happen and takes turns editing. When one person turns it in, it’s turned in for the whole group.'),
 ('How do I show my work to someone without an account?','Make a view-only link. Anyone with the link can look but not change anything. Private details are left out: SM Lab leaves out the cast’s contact information, and Costume Lab leaves out measurements. Turn the link off any time.'),
 ('Can different departments share information?','Yes. SM Lab imports the light, sound, props and costume cue sheets from the other labs, and Costume Lab and OAP Lab bring in the cast from SM Lab. For a whole production team, use <b>Productions</b> (below) so everyone keeps their own account.'),
 ('Is there a size limit?','A single show can hold about 1.8 MB. That’s plenty for paperwork, but it limits how many photos, uploaded pictures and large ground plan images one show can hold.')]),
('teach','Teachers, classes and grading',[
 ('How do I set up a class?','Sign in on this page, create a class, and give students its 6-character code. They sign in and join. Then make assignments for any lab with a due date, instructions and, if you like, a rubric.'),
 ('How do I grade?','Your gradebook on this page shows every student and assignment. Open a turn-in to see a read-only copy of the student’s work in its lab, leave notes on specific items, score the rubric and return it. Work history shows how the project developed before it was turned in.'),
 ('Are there ready-made rubrics?','Yes. Each lab has a starter rubric, and design labs offer <b>Use the Thespy® criteria</b>: the five criteria and 4-point scale EdTA’s Thespy adjudicators use for Lighting, Sound, Scenic and Costume Design, Props Construction and Stage Management. The labs show the overall rating as you score. The labs aren’t affiliated with EdTA.'),
 ('Can I print paperwork from many students at once?','Yes. On this page, choose shows from any lab and print all their paperwork in one go.'),
 ('Does it work with Google Classroom?','Yes. Share a class or assignment to Google Classroom with one click, or connect Google Classroom to post lab assignments there and send grades to the Classroom gradebook.'),
 ('Does it work with Schoology, Canvas, Moodle or Brightspace?','Yes, through LTI 1.3. Your school’s LMS admin connects the labs once; after that, teachers add lab assignments in their course, students land in the right lab already signed in, and grades go back to the LMS gradebook. To connect, ask for a one-time setup link through <a href="'+HELP+'#contact">Send feedback</a>. <a href="'+HELP+'#moodle">Setup steps for each LMS</a>.'),
 ('What is a production?','A shared space for a real show’s team. The technical director starts a production here and shares its code; designers and stage managers join with their own accounts and link the shows they make in any lab. Teammates can import from each other’s shows (read-only), and the TD sets each department’s budget, which fills into Props Lab and Costume Lab, and sees what’s been spent.'),
 ('Can I use the labs for Thespian festival or Thespy prep?','Yes. Sound Lab, Props Lab, SM Lab and Costume Lab each print a design packet, binder or prompt book, and assignments can be graded on the Thespy criteria. Rules change from year to year and state to state, so check your festival’s current rules.')]),
('labs','Questions about specific labs',[
 ('Is OAP Lab official UIL software?','No. OAP Lab isn’t made or endorsed by UIL. It checks a plan against the 2026–27 High School One-Act Play Handbook and UIL’s Approved Unit Set drawings, but the current handbook and your contest manager always have the final word.'),
 ('What does OAP Lab check?','The unit set (piece counts, 12′ stacks, pylons on cubes, a 4×8 on its end, 6′ in front of the curtain line), where actors stand, trees and plants, scenery, capitals and ladders, the 7-minute set up and strike, the 18 to 40 minute run, added lights and cues, live music, rehearsal hours, company size and contest paperwork deadlines.'),
 ('Can students add pieces that aren’t in the unit set?','Yes. In OAP Lab they can draw a piece or upload a picture of it, then choose which handbook allowance it counts toward (furniture, tree or plant, self-supported scenery, special door, capital, or needs League approval). The Check page holds it to that allowance.'),
 ('Our unit set was built a little differently. Can I change the sizes?','Yes. In OAP Lab, open <b>Show &amp; settings → Unit set sizes</b> and change any piece. The plan and every check use your sizes.'),
 ('What does the Scenic Lab cut optimizer do?','It plans every cut on the fewest boards and sheets (lumber, plywood, lauan, Masonite and fabric off the roll) with saw kerf, grain direction and the cutting order. Students tick parts off as they cut, and usable offcuts go back into stock.'),
 ('Who made the Scenic Lab 3D bench?','It’s based on the Lumber Drafting Bench by Kasey Willeby, used with permission.'),
 ('Is a licensed script uploaded when I use it in SM Lab?','No. A script PDF used for a prompt book stays in your own browser and is never uploaded, so licensed scripts aren’t shared.')]),
('script','Script Library',[
  ('What is Script Library?','A shared list of your program’s scripts at <a href="https://scriptlab.mchstheatre.com/">scriptlab.mchstheatre.com</a>: every title, each numbered copy with a QR label, who has it and when it’s due, plus the rental books you get from licensors with the performance rights.'),
  ('Does it store the scripts themselves?','No. It keeps facts about your books (titles, copy numbers, who has them), never script files, so nothing licensed is copied or shared.'),
  ('Can students see who has a script?','No. People join as viewers, who can see what’s on the shelf and when copies are due, but not who has them. Make student librarians editors so they can check scripts in and out.'),
  ('Can students check out scripts themselves?','Yes. Under Team &amp; settings, turn on Self checkout and print the poster. Students scan its QR code (or open the link), type their first and last name, and check out a script by the copy number inside the cover or by picking a title. They don’t need an account, and the page never shows who has what. You can also let them return scripts with the same link; those wait under Checked out for you to look over. If the link gets passed around, make a new one and the old posters stop working.'),
  ('Can I add my own kinds of books?','Yes. Managers open Team &amp; settings and use Book types to add kinds of titles (like Children’s theatre) and kinds of rental books (like Choreographer’s book). They show up in every Kind list. Anyone adding a book can also pick Other and type what it is.'),
  ('Can students check out with an ID number?','Yes. Managers open the Students tab and add people with an ID number (a school ID, or leave it blank and one is made up). Students then type or scan that number at self checkout, and at the desk you can scan an ID card to pick the borrower. Tick Only people on this list can check out scripts to turn away anyone not on the list. Only managers can see the numbers. Click Print library cards to make wallet-size cards on Avery 8371 business card sheets (with the student’s name, class, a barcode of their ID and, if you like, the self checkout QR code and your borrowing rules), or stickers on Avery 5160 labels to put on a school ID.'),
  ('Should I use real school ID numbers?','It’s up to your district. Student ID numbers are part of a student’s record, and some schools use them for lunch or computer logins. If you aren’t sure, leave the ID blank when you add someone and Script Library makes up a six-digit library number just for scripts.'),
  ('Can I keep some scripts from being checked out?','Yes. In a title, tick Only managers can check this out and add a reason students will see; it disappears from self checkout and editors can’t check it out. Or, under Team &amp; settings, turn on New titles need a manager’s okay: titles an editor adds wait under Waiting for an okay on the Shelf until a manager okays them.'),
  ('How do I hand out a class set?','On Check out &amp; in, choose the title under Hand out a class set, paste the class list (one name per line), and choose Hand them out. Copies go out in number order, one per name, and a sign-out sheet opens to print.'),
  ('How does it help with rental materials?','Add the rental when you order it, then add the books by kind and number range when the box arrives. Give them out by name and part, mark each one back and erased as it comes in, and print a return checklist that flags anything missing or not erased before you ship it back.')]),
 ('inv','Theatre Inventory',[
  ('What is Theatre Inventory?','A shared stock list for a whole theatre program, at <a href="inventory.html">labs.mchstheatre.com/inventory.html</a>. It covers every department (costumes, props, furniture, scenic stock, lighting, sound, rigging, makeup and wigs, and tools), with pictures, QR labels, checkouts, rentals and loans, borrowing and invoices. It uses the same account as the labs.'),
  ('Who can see and change our inventory?','Only the people on its team. The person who starts it is a manager and invites others with a join code. New people join as viewers, who can look things up. A manager can make someone an editor (add and change items, check things in and out) or a manager (rentals, invoices, settings and the team). Private notes and purchase costs are hidden from viewers.'),
  ('How do labels work?','Select items and choose Print labels. Pick Avery 5160 (30 a sheet), 5163 (10 a sheet) or 5167 (80 small labels), hang tags on Avery 8371 card stock, or costume labels to print on printable fabric and sew or iron on. Every label has a QR code: scanning it with a phone camera opens that item for anyone on the team who is signed in. Tick “Add a line barcode” to add a regular barcode too, so basic (1D) USB scanners work. Scan into the search box and the item opens. Print a test page on plain paper first to check that it lines up with your sheets.'),
  ('How do I count our stock?','Choose Count, pick the shelf, rack, room or bin, then scan labels (with a barcode scanner, or the camera on Android phones and Chrome) or tap items as you see them. It shows what’s still missing and what turned up from somewhere else, which you can move here. When you finish, it saves the count and can mark the missing items lost. If you stop halfway, your progress stays on that device.'),
  ('How do reservations work?','Reserve stock for one of your own shows from Rentals &amp; reservations, or select items on the Stock page and choose Reserve for a show. Editors can make reservations; only managers make rentals and loans. Reserved items stay on the shelf, but rentals, loans and other reservations for the same dates see that they aren’t free, and checking them out warns you. When it’s time, check them out from the reservation and print a pull list sorted by location. The calendar shows every booking.'),
  ('What emails does it send?','A renter or borrower with an email address gets a reminder two days before items are due back, and a note once a week while they’re overdue. Managers get a summary every Monday: overdue items, reservations to pull, unsigned agreements, rental requests, maintenance and unpaid invoices. Managers also get an email when someone signs an agreement or asks to rent. Turn the reminders and the Monday summary off in Settings.'),
  ('What are kits and bins?','A kit or bin is an item that holds other items, like a lighting kit with its cables or a bin of hats. Tick “This is a kit or bin” on an item, then select items on the Stock page and choose Put in a kit or bin. Checking out or reserving the kit includes everything inside, and scanning a bin during a count counts what’s in it.'),
  ('Is there a fast way to enter lots of items?','Yes: Quick add. Take a picture, type a name and press Enter, and it’s ready for the next one, keeping the department and location you used last. It works well on a phone for a student intake day. Fill in the details later.'),
  ('How does a renter sign the agreement?','Make a rental, add the items, dates and fees, then choose Get the signing link. Send the link to the renter by email or text. They open it on any phone or computer, read the agreement, type their name, sign with a finger or mouse, and tick that they agree. No account is needed. You get an email when they sign, and the agreement locks so it can’t change unless they sign again. You can sign for the theatre too.'),
  ('Is an online signature legally binding?','It’s a simple electronic signature: the signer’s typed name and drawn signature, the time, their network address, and a fingerprint of exactly what they signed. Many places accept electronic signatures for agreements like this, but this isn’t legal advice. If your district needs a particular contract or process, use theirs, and you can still track the rental here.'),
  ('Can people pay invoices online?','Not through this site. Invoices show how to pay (your instructions in Settings), and you can add a link to your own payment page, such as a school payment portal. Record payments on the invoice when they come in, and the balance updates.'),
  ('What is the public catalog?','An optional page anyone with its link can browse, showing only the items you choose, with pictures, sizes and rates. Locations, costs and notes stay hidden. Visitors can ask to rent, and the request waits for a manager under Rentals &amp; loans. Turn it on or off in Settings.'),
  ('Can Costume Lab and Props Lab use the inventory?','Yes. In Costume Lab, a piece whose source is “Pull from stock” has a 🔍 button. It searches every inventory you’re on and ranks costumes by how well they fit that character’s actor. In Props Lab, choose Pull from the theatre inventory on the props list. If you’re an editor or manager of the inventory, the item can be checked out to your show in the same step. When your show is linked to a production, the production’s page lists everything pulled for it.'),
  ('How does Find a fit work?','Enter a costume’s garment measurements when you add it (chest, waist, hips, inseam and so on, measured on the garment). Then choose Find a fit on the Stock page, or 🔍 in Costume Lab, and the actor’s measurements are compared with each costume’s. Each one is marked Fits, Fits with alterations (with what to let out or take in) or Doesn’t fit. It’s a starting point for a fitting, not a replacement for one.'),
  ('Can I keep a maintenance log?','Yes. Each item has a maintenance log (cleaning, repairs, lamp changes, inspections, with the cost) and a date for the next service or inspection. Reports lists what’s due in the next 30 days and what’s waiting for repair, and prints a checklist.'),
  ('Can I import the spreadsheet we already keep?','Yes. On the Stock page choose Import from a spreadsheet, then pick a CSV file or paste cells from Google Sheets or Excel. Include a Department column to sort items into departments. You can download the whole inventory as a spreadsheet any time.')]),
('privacy','Privacy and safety',[
 ('What do you collect?','Only what’s needed to run the sites: your email, the name you show your teacher, and the work you save. There are no ads, no analytics or tracking tools, and nothing is sold or shared for marketing. <a href="'+HELP+'#privacy">Read the full privacy details</a>.'),
 ('Who can see my work?','Shows saved to your account are private to you and anyone you share them with. Your teacher sees the copies you turn in to their class. Production teammates can read shows you link to that production.'),
 ('Can students under 13 use the labs?','The labs are designed for classroom use. Students under 13 should sign in through their school, with the school’s permission and under its rules for student data, or use the labs without signing in.'),
 ('My district needs to approve apps or sign a data agreement.','Check with your technology office before asking students to sign in. Students can always use the labs without an account. If your district needs something from the labs’ side, <a href="'+HELP+'#contact">send a note</a>.'),
 ('How do I download or delete my data?','Signed in, open the menu under your name: <b>Download my data</b> gives you everything in your account, and <b>Delete my account</b> permanently deletes it and everything saved to it.')]),
('help','Getting help',[
 ('My sign-in code didn’t arrive.','Check your spam or junk folder, and that the address is typed correctly. Codes are limited per address and per network, so if they stop arriving, wait a while or use Google sign-in. School email filters sometimes hold outside mail; Google sign-in avoids that.'),
 ('My work isn’t on another computer.','Work made without signing in stays in the browser where you made it. Sign in there, or download a show file from <b>Export &amp; import</b> and open it on the other computer.'),
 ('I found a bug or have an idea.','<a href="'+HELP+'#contact">Send feedback</a>. Add your email if you’d like a reply. Suggestions from teachers shape what gets built next.')])]
import re as _re, json as _json
faqld=_json.dumps({'@context':'https://schema.org','@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':_re.sub('<[^>]+>','',a)}} for _,_,qs in FAQ for q,a in qs]},ensure_ascii=False)
faqp=f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FAQ · Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="Answers to common questions about the free theatre labs: accounts, saving, classes and grading, LMS connections, OAP Lab, privacy and help.">
<script type="application/ld+json">{faqld}</script>
<style>{css}
.app a{{color:inherit}}.fqnav{{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 4px}}.fqnav a{{border:1.5px solid var(--blue);color:var(--blue);border-radius:999px;padding:4px 12px;font-weight:600;text-decoration:none;background:var(--bg)}}
.fqsearch{{display:flex;gap:8px;align-items:center;margin:14px 0 0;max-width:560px}}.fqsearch input{{flex:1;font:inherit;font-size:17px;padding:9px 12px;border:1.5px solid var(--rule);border-radius:10px;background:var(--bg);color:var(--ink)}}
.fqsec{{scroll-margin-top:12px;margin-top:24px}}.fqsec h2{{margin:0 0 8px}}
details.fq{{border:1px solid var(--rule);border-radius:12px;background:var(--bg);margin:8px 0}}details.fq summary{{cursor:pointer;list-style:none;padding:13px 44px 13px 16px;font-weight:600;font-size:17px;position:relative}}details.fq summary::-webkit-details-marker{{display:none}}
details.fq summary::after{{content:'+';position:absolute;right:16px;top:9px;font-size:24px;font-weight:400;color:var(--blue)}}details.fq[open] summary::after{{content:'–'}}details.fq>div{{padding:0 16px 14px;font-size:16px;line-height:1.55;max-width:75ch}}
details.fq summary:focus-visible{{outline:3px solid var(--blue);outline-offset:2px;border-radius:12px}}#fqNone{{margin:16px 0}}
</style></head><body>
<header class="top band"><div class="wrap"><div class="tbar"><div><p class="app"><a href="./">← All labs</a></p><h1>Questions &amp; answers</h1><p class="lead2">How the free theatre labs work, for students, teachers and schools.</p></div></div></div></header>
<main class="band"><div class="wrap">
<div class="fqsearch"><input id="fqQ" type="search" placeholder="Search the questions" aria-label="Search the questions"></div>
<nav class="fqnav" aria-label="Topics">{''.join(f'<a href="#{k}">{t}</a>' for k,t,_ in FAQ)}</nav>
{''.join(f'<section class="fqsec" id="{k}"><h2 class="v">{t}</h2>'+''.join(f'<details class="fq" id="{k}-{i+1}"><summary>{q}</summary><div><p>{a}</p></div></details>' for i,(q,a) in enumerate(qs))+'</section>' for k,t,qs in FAQ)}
<p id="fqNone" hidden>No questions match. <a href="{HELP}#contact">Ask yours</a>.</p>
<p style="margin:26px 0"><a class="btn pri" href="./">Go to the labs</a> <a class="btn" href="features.html">What each lab does</a> <a class="btn" href="{HELP}">Help &amp; privacy</a></p>
</div></main>
{foot}
<script>
const q=document.getElementById('fqQ'),all=[...document.querySelectorAll('details.fq')];
q.addEventListener('input',()=>{{const v=q.value.trim().toLowerCase();let n=0;all.forEach(d=>{{const hit=!v||d.textContent.toLowerCase().includes(v);d.hidden=!hit;if(hit)n++;d.open=!!v&&hit}});document.querySelectorAll('.fqsec').forEach(s=>{{s.hidden=![...s.querySelectorAll('details.fq')].some(d=>!d.hidden)}});document.getElementById('fqNone').hidden=n>0}});
const openHash=()=>{{const d=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(d&&d.tagName==='DETAILS'){{d.open=true;d.scrollIntoView({{block:'start'}})}}}};openHash();addEventListener('hashchange',openHash);
</script>
</body></html>"""
open(os.path.join(ROOT,'hub','public','faq.html'),'w').write(faqp)
print('built faq',len(faqp))

# ---------- the theatre inventory (inventory.html) ----------
H0=open(os.path.join(ROOT,'hub','src','hub.js')).read()
dguard=H0[H0.index('// Date fields.'):H0.index("e.preventDefault();dateCommit(t)}},true);")+len("e.preventDefault();dateCommit(t)}},true);")]
assert 'dateBounds' in dguard
invcss=css+'''
:root{--lab:var(--c4);--labd:var(--c4d);--labdd:var(--c4dd)}
.orgbar{display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between;align-items:flex-end;margin:18px 0 8px}.orgbar select{min-height:34px;font-size:14px}
.tabbody{padding-bottom:30px}.tabs{margin-bottom:4px}.tabs .badge{vertical-align:2px}
ul.feat{max-width:46em;padding-left:1.2em}ul.feat li{margin:4px 0}
.dchips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.dchip{--dc:var(--blue);border:1.5px solid var(--dc);color:var(--dc);background:var(--bg);border-radius:999px;padding:3px 12px;font:600 14px SourceSans,sans-serif;cursor:pointer;min-height:34px}.dchip small{opacity:.8;font-weight:500;font-size:12px}.dchip.on{background:var(--dc);color:#fff}
.selbar{position:sticky;top:48px;z-index:15;display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;background:var(--paper);border:1px solid var(--blue);border-radius:10px;padding:8px 12px;margin:8px 0}.selbar .btn{margin:0}
.igrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.icard{position:relative;border:1px solid var(--rule);border-radius:12px;background:var(--bg);overflow:hidden;cursor:pointer;display:flex;flex-direction:column}.icard:hover{border-color:var(--blue)}.icard.sel{outline:3px solid var(--blue)}
.icard .th{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:var(--paper)}.th.ph{display:grid;place-items:center;font:600 40px Oswald,sans-serif;color:var(--dc);background:color-mix(in srgb,var(--dc) 12%,var(--bg))}
.icard .th.ph{aspect-ratio:5/2}@media(max-width:640px){.igrid{grid-template-columns:1fr;gap:8px}.icard{flex-direction:row;align-items:stretch}.icard .th,.icard .th.ph{width:96px;min-height:96px;aspect-ratio:auto;flex:none;font-size:30px}.icard .ib{padding:8px 10px 8px 12px;min-width:0}.pick{top:4px;left:4px}}
.th.sm{width:44px;height:44px;aspect-ratio:auto;border-radius:6px;object-fit:cover;font-size:20px}.ilist .icard .th.ph{aspect-ratio:5/2}@media(max-width:640px){.igrid{grid-template-columns:1fr;gap:8px}.icard{flex-direction:row;align-items:stretch}.icard .th,.icard .th.ph{width:96px;min-height:96px;aspect-ratio:auto;flex:none;font-size:30px}.icard .ib{padding:8px 10px 8px 12px;min-width:0}.pick{top:4px;left:4px}}
.th.sm{display:grid}
.icard .ib{padding:8px 10px 10px;display:grid;gap:1px}.icard .ib b{line-height:1.25}.icard small{color:var(--mut);font-size:13px}.irow{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:4px}
.pick{position:absolute;top:6px;left:6px;z-index:2;background:#fffd;border-radius:6px;padding:4px;display:flex!important;min-height:0}.pick input{width:24px;height:24px;min-height:0;margin:0}
.st-in{background:color-mix(in srgb,var(--okc) 15%,transparent);color:light-dark(#3f5c2c,var(--okc))}.st-out{background:color-mix(in srgb,var(--blue) 14%,transparent);color:var(--blue)}.st-repair{background:#c8800022;color:var(--warn)}.st-lost,.st-retired{background:var(--rule);color:var(--mut)}
.st-r-request,.st-r-signed{background:#c8800026;color:var(--warn)}.st-r-draft,.st-r-cancelled,.st-r-closed,.st-n-draft,.st-n-void{background:var(--rule);color:var(--mut)}.st-r-sent,.st-r-out,.st-n-sent,.st-n-part{background:color-mix(in srgb,var(--blue) 14%,transparent);color:var(--blue)}.st-r-returned,.st-n-paid{background:color-mix(in srgb,var(--okc) 15%,transparent);color:var(--okc)}.st-n-late{background:#a8432a22;color:var(--acc)}
.ilist tr{cursor:pointer}.ilist tr.sel td{background:color-mix(in srgb,var(--blue) 8%,transparent)}.atable td small{display:block}
tr.click{cursor:pointer}tr.click:hover td{background:var(--paper)}tr.late td{background:color-mix(in srgb,var(--acc) 6%,transparent)}.lateb{color:var(--acc);font-weight:700}
dialog.wide,#itemDlg{width:min(980px,96vw)}#itemDlg .dlg{padding:18px 22px}.ihead{display:flex;gap:10px;align-items:baseline;margin-bottom:8px}.ihead h2{font:600 26px/1.1 Oswald,sans-serif;color:var(--blue)}
fieldset{border:0;padding:0;margin:0;min-width:0}.icols{display:grid;grid-template-columns:220px minmax(0,1fr);gap:20px}@media(max-width:720px){.icols{grid-template-columns:1fr}}
.iphotos{display:grid;gap:8px;align-content:start}.iphotos figure{margin:0;position:relative}.iphotos img{width:100%;border-radius:8px;display:block;cursor:zoom-in;aspect-ratio:4/3;object-fit:cover}.iphotos figure .btn{position:absolute;right:6px;bottom:6px;margin:0;min-height:30px;background:var(--bg)}.addph{display:flex!important;justify-content:center;align-items:center;cursor:pointer;margin:0}
.qrbox{display:grid;justify-items:center;gap:2px;margin-top:6px}.qrbox small{color:var(--mut);font-size:12px}
.iform h3,.rform h3{margin:16px 0 6px;font-size:16px}.iform textarea,.rform textarea,section textarea,fieldset textarea{width:100%;padding:8px;font:15px/1.4 SourceSans,sans-serif}.iform label{margin-top:6px}.mgrid{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
ul.outs{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}ul.outs li{display:flex;gap:10px;justify-content:space-between;align-items:center;border:1px solid var(--rule);border-left:4px solid var(--blue);border-radius:8px;padding:6px 10px}ul.outs li.late{border-left-color:var(--acc)}ul.outs small{display:block;color:var(--mut)}
.ilog summary{cursor:pointer;font-weight:600;margin-top:10px}ul.log{list-style:none;padding:0;margin:6px 0;max-height:220px;overflow:auto}ul.log li{padding:4px 0;border-bottom:1px solid var(--rule);font-size:14px}ul.log small{color:var(--mut);display:block}
.dfoot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.dfoot .btn{margin:0}
.rhead{display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between;align-items:flex-start;margin:6px 0 10px}.rhead .st{margin-top:4px}.rhead .btn{margin:0}
.linkbox input{font-size:14px}.rlines input,.rlines select{min-height:36px;width:100%}.rlines td{vertical-align:top}.rlines .lnote{margin-top:4px;font-size:14px;min-height:32px}.rlines td.r input{text-align:right}
.picker{margin:8px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.picker input{flex:1 1 20em}ul.plist{list-style:none;padding:0;margin:0;width:100%;border:1px solid var(--rule);border-radius:10px;max-height:340px;overflow:auto}ul.plist li{display:flex;gap:10px;align-items:center;padding:6px 10px;border-bottom:1px solid var(--rule)}ul.plist li span{flex:1}ul.plist small{display:block;color:var(--mut)}
.fee{display:flex;gap:8px;align-items:center;margin:4px 0;max-width:520px}.fee input:first-child{flex:1}
table.totals{width:auto;min-width:300px;margin:12px 0 0 auto}table.totals td{padding:3px 8px;border:0}table.totals td+td{text-align:right;font-variant-numeric:tabular-nums}table.totals tr.tt td{font-weight:700;border-top:1px solid var(--rule)}
.sigs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}.sigbox{border:1px solid var(--rule);border-radius:10px;padding:8px 12px;background:#fff;color:#111}.sigbox img{max-width:100%;height:70px;object-fit:contain;display:block}.sigbox p{margin:4px 0 0}.sigbox small{display:block;color:#555}.sigbox .hash{font-family:monospace;font-size:11px}
.sigpad{position:relative;margin:10px 0;border:1.5px dashed var(--blue);border-radius:10px;background:#fff;touch-action:none}.sigpad canvas{display:block;width:100%;height:auto;aspect-ratio:900/240;touch-action:none;cursor:crosshair}.sigpad .tutlink{position:absolute;right:10px;top:6px}.sigline{position:absolute;left:5%;right:5%;bottom:22%;border-top:1px solid #888;font-size:11px;color:#777;pointer-events:none;padding-top:2px}
.milist{display:grid;gap:6px;margin:8px 0}.milist .btn{margin:0;justify-content:flex-start}.milist .ck{border:1px solid var(--rule);border-radius:8px;padding:4px 10px}
.payrow{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-top:8px}.payrow label{flex:1 1 9em}.payrow .btn{margin:0}
.kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:10px}.kpi{border:1px solid var(--rule);border-radius:10px;padding:10px 12px;background:var(--paper)}.kpi b{display:block;font:600 24px SourceSans,sans-serif;font-variant-numeric:tabular-nums}.kpi span{color:var(--mut);font-size:14px}.kpi.bad b{color:var(--acc)}.kpi.warn b{color:var(--warn)}
.sgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:10px 28px}section h3{margin:20px 0 6px}.ckgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}
.fitb{display:inline-block;border-radius:999px;padding:0 8px;font-size:12px;font-weight:700}.fit-good{background:#4d6e3622;color:var(--okc)}.fit-alter{background:#c8800026;color:var(--warn)}.fit-no{background:#a8432a1a;color:var(--acc)}
.fitbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.fitbar span{flex:1 1 20em}.fitbar .btn{margin:0}.mrow{margin-top:6px}
.bars{display:grid;gap:4px;max-width:760px}.bar{display:grid;grid-template-columns:minmax(8em,16em) 1fr 3em;gap:10px;align-items:center}.bar .tutlink{text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bt{height:12px;background:var(--paper);border-radius:6px;overflow:hidden}.bt span{display:block;height:100%;background:var(--blue);border-radius:6px}.bar b{text-align:right;font-variant-numeric:tabular-nums}
.mbars{display:grid;grid-template-columns:repeat(12,1fr);gap:6px;align-items:end;height:170px;max-width:760px;padding-top:18px}.mbars>div{display:grid;grid-template-rows:1fr auto;height:100%;position:relative;text-align:center}.mbars span{align-self:end;background:var(--okc);border-radius:4px 4px 0 0;display:block}.mbars small{color:var(--mut);font-size:12px}.mbars b{position:absolute;left:0;right:0;font-size:11px;font-weight:600;top:-16px}
.warnp{border-color:var(--warn);margin:8px 0}.warnp ul{margin:4px 0;padding-left:1.2em}
.calm{font-size:18px;min-width:9em;text-align:center}.calkey span{display:inline-block;padding:0 8px;border-radius:999px;margin-right:4px;color:#fff;font-size:12px}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-left:1px solid var(--rule);border-top:1px solid var(--rule)}.cdh{font:600 12px SourceSans,sans-serif;color:var(--mut);padding:4px 6px;border-right:1px solid var(--rule);border-bottom:1px solid var(--rule);background:var(--paper)}
.cday{min-height:96px;border-right:1px solid var(--rule);border-bottom:1px solid var(--rule);padding:2px 0;display:flex;flex-direction:column;gap:2px}.cday>small{padding:0 6px;color:var(--mut);font-size:12px}.cday.oth{background:color-mix(in srgb,var(--paper) 60%,transparent)}.cday.oth>small{opacity:.5}.cday.tod>small{color:var(--acc);font-weight:700}.cday .more{font-size:11px}
.cbk{border:0;color:#fff;font:600 11px/16px SourceSans,sans-serif;text-align:left;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;min-height:16px;margin:0}.cbk.st{margin-left:3px;border-radius:5px 0 0 5px}.cbk.en{margin-right:3px;border-radius:0 5px 5px 0}.cbk.st.en{border-radius:5px}
.ck-rent{background:#4659b0}.ck-loan{background:#487083}.ck-hold{background:#8a4f9e}.ck-borrow{background:#8a5200}@media(max-width:640px){.cday{min-height:64px}.cbk{font-size:0;min-height:8px}}
.countp{margin-top:12px}.countp video{width:100%;max-width:420px;border-radius:10px;background:#000;margin-top:6px;display:block}.countp video[hidden]{display:none}.cntmsg{min-height:1.4em;margin:6px 0 0;font-weight:600}.cntmsg.ok{color:var(--okc)}.cntmsg.bad{color:var(--acc)}
.cntbar{height:10px;background:var(--paper);border-radius:6px;overflow:hidden;margin-top:12px}.cntbar span{display:block;height:100%;background:var(--okc)}ul.cntl li{border-left-color:var(--rule)}ul.cntl.ok li{border-left-color:var(--okc)}
.qphoto{display:flex!important;flex-direction:column;align-items:center;gap:6px;padding:14px;width:100%;margin:4px 0 8px;cursor:pointer}.qphoto img{max-height:160px;border-radius:8px}
.kitl{color:var(--blue)!important}
.lmini{gap:.04in;padding:.03in .06in}.lmini b{font-size:9pt}.lmini .ln1{font-size:6.5pt;font-weight:500;-webkit-line-clamp:1}.lb.l5163 .ln1,.lb.l8371 .ln1,.lb.lfab .ln1,.lb.l5163 small,.lb.l8371 small{-webkit-line-clamp:3}.lb .mb{display:grid;justify-items:center;width:100%}.lb .mb b{font-size:8pt}.lb svg+small,.lb div>svg{margin:1px 0}
.lb.cut{outline:1px dashed #999;outline-offset:-1px}.lb.htag{padding-left:.5in}.htag .hole{position:absolute;left:.18in;top:50%;width:.18in;height:.18in;margin-top:-.09in;border:1px solid #888;border-radius:50%}
.linkbtn{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-align:left;cursor:pointer;min-height:0}.linkbtn:hover{text-decoration:underline}.sigtyped{font-size:14px;margin-top:-4px}
.empty{margin-top:14px}@media(max-width:640px){.dchips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.dchip{flex:none}.orgbar .tool{width:100%}}.hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.lead3{max-width:50em;margin:16px 0 0}.dorg.pubc{display:flex;flex-wrap:wrap;gap:2px 14px;color:var(--mut);font-size:14px;margin-top:8px}.dorg.pubc b{display:none}.rate{color:var(--ink)}
.pdoc.onscreen{margin:10px 0 0;max-width:100%;box-shadow:0 2px 10px #0002;border:1px solid var(--rule)}.signbox{margin-top:14px;max-width:8.5in}.signbox .ck{align-items:flex-start;min-height:0;margin:6px 0}.signbox .ck input{margin-top:3px}
/* the printed agreement, invoice and reports */
.doc{font:11pt/1.45 Helvetica,Arial,sans-serif;color:#111}.doc h1{font:600 24pt/1.1 Oswald,sans-serif;color:#4659b0;margin:0}.doc h2{font:700 12pt Helvetica,Arial,sans-serif;margin:16px 0 6px;border-bottom:1.5px solid #4659b0;padding-bottom:2px}.doc h2 small{font-weight:400;color:#555}
.dh{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;border-bottom:3px solid #4659b0;padding-bottom:10px;margin-bottom:12px}.dorg{display:grid;font-size:10pt;color:#333}.dorg b{font-size:13pt;color:#111}.dtitle{text-align:right}.dtitle p{margin:2px 0 0;font-weight:700}.dtitle .void{color:#a8432a;font-size:16pt;letter-spacing:.2em}
.dmsg{background:#f1f3fb;border-radius:6px;padding:8px 10px}.dparties{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:10px 0}.dparties>div{display:grid;align-content:start}.dparties small{color:#555;text-transform:uppercase;font-size:8pt;letter-spacing:.05em}
.dtab{width:100%;border-collapse:collapse;font-size:10pt;margin-top:6px}.dtab th{text-align:left;border-bottom:1.5px solid #333;padding:4px 6px;font-size:9pt;color:#333}.dtab td{border-bottom:1px solid #ccc;padding:4px 6px;vertical-align:top}.dtab small{color:#555}.dtab .r,.dsum td+td{text-align:right;font-variant-numeric:tabular-nums}
.dsum{margin:8px 0 0 auto;border-collapse:collapse;min-width:280px;font-size:10.5pt}.dsum td{padding:2px 6px}.dsum tr.b td{font-weight:700;border-top:1px solid #333}
.dterms{font-size:9.5pt;columns:2;column-gap:24px}@media screen and (max-width:640px){.dh{flex-direction:column;gap:6px}.dtitle{text-align:left}.dterms{columns:1;font-size:10.5pt}.dparties{grid-template-columns:1fr}.dsigs{grid-template-columns:1fr}.pdoc.onscreen{padding:16px}.dsum{min-width:0;width:100%}}.dcredit{font-size:10pt}.dsigs{display:grid;grid-template-columns:1fr 1fr;gap:24px;break-inside:avoid}.dsig img{height:64px;max-width:100%;object-fit:contain;display:block;border-bottom:1px solid #333}.dsig p{margin:2px 0;font-size:10pt}.dsig.blank .ln{display:block;height:64px;border-bottom:1px solid #333;margin-bottom:2px}.dfine{font-size:8.5pt;color:#555}
.printonly{display:none}
/* labels */
.pdoc.lbl{padding:0;width:8.5in;height:11in;position:relative;overflow:hidden}.lsheet{position:relative;width:8.5in;height:11in}.lb{position:absolute;display:flex;flex-direction:row;align-items:center;gap:.06in;border:0;border-radius:0;background:#fff;padding:.05in .08in;box-sizing:border-box;overflow:hidden;font:8pt/1.15 Helvetica,Arial,sans-serif;color:#000}
.lb>div{display:grid;grid-template-columns:minmax(0,1fr);min-width:0}.lb svg{flex:none}.lb b{font-size:11pt}.lb b{overflow-wrap:anywhere}.lb .ln1{font-weight:600;line-height:1.1;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.lb small{font-size:7pt;line-height:1.15;color:#000;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.lb .org{color:#555}.l5163{font-size:11pt}.l5163 b{font-size:18pt}.l5163 small{font-size:9pt}
@media print{.noprint{display:none!important}.printonly{display:block}body.public header.top,body.public .foot{display:none}body.public .pdoc.onscreen{border:0;box-shadow:none;padding:0;margin:0}body.public main{padding:0}}
'''
invjs=open(os.path.join(ROOT,'hub','src','qr.js')).read()+'\n'+open(os.path.join(ROOT,'hub','src','c128.js')).read()+'\n'+open(os.path.join(ROOT,'shared','invfit.js')).read()+'\n'+open(os.path.join(ROOT,'shared','csv.js')).read()+'\n'+dguard+'\n'+''.join(open(os.path.join(ROOT,'hub','src',f)).read()+'\n' for f in ['inv1.js','inv2.js','inv3.js'])
invhtml=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre Inventory · Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="A free inventory for school and community theatres: costumes, props, furniture, scenic stock, lighting, sound, rigging, wigs and tools, with QR labels, checkouts, rentals with signed online agreements, borrowing and invoices.">
<style>{invcss}</style><style id="pvPages"></style></head><body>
<header class="top band"><div class="wrap"><div class="tbar">
  <div><p class="app" id="hApp"><a href="./" style="color:inherit">← All labs</a></p><h1 id="hTitle">Theatre Inventory</h1></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="signoutBtn">Sign out</button><button id="signoutAll">Sign out on every device</button></div></details>
  </div></div></div></header>
<main class="band"><div class="wrap" id="main"></div></main>
{foot}
{signin}
<dialog id="itemDlg" aria-label="Item"><div class="dlg" id="itemBody"></div></dialog>
<dialog id="dlg"><div class="dlg" id="dlgBody"></div></dialog>
<div id="printArea" hidden></div>
<script>
{{
{invjs}
}}
</script>
</body></html>'''
open(os.path.join(ROOT,'hub','public','inventory.html'),'w').write(invhtml)
print('built inventory',len(invhtml))


gearp=f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recommended gear · Theatre Design &amp; Paperwork Labs</title>
<meta name="description" content="Barcode scanners, printers, labels and card stock that work with Theatre Inventory, Script Library and Fly Lab.">
<style>{css}
.app a{{color:inherit}}.gsec{{margin:26px 0}}.gsec>p{{max-width:68ch;font-size:17px;margin:4px 0 12px}}
.gear{{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}}.gi{{border:1px solid var(--rule);border-top:5px solid var(--lc);border-radius:12px;background:var(--bg);padding:12px 14px;display:flex;flex-direction:column}}
.gi h3{{margin:0 0 4px;font-size:18px}}.gi p{{margin:0 0 10px;color:var(--mut);font-size:15px;flex:1}}.gi .tool{{margin:0;display:flex;flex-wrap:wrap;gap:6px}}.buy{{text-decoration:none;display:inline-flex;align-items:center;min-height:36px}}
.disc{{border:1px solid var(--rule);border-radius:10px;padding:10px 14px;background:var(--paper);max-width:68ch;font-size:15px}}
</style></head><body>
<header class="top band"><div class="wrap"><div class="tbar"><div><p class="app"><a href="./">← All labs</a></p><h1>Recommended gear</h1><p class="lead2">Scanners, printers, labels and card stock that work with Theatre Inventory, Script Library and Fly Lab. None of it is required.</p></div></div></div></header>
<main class="band l-inv"><div class="wrap">
<p class="disc"><b>About these links:</b> as an Amazon Associate I earn from qualifying purchases. If you buy through a link below, the labs get a small commission at no extra cost to you. Nobody paid to be on this page, and the labs work the same whether you buy anything or not.</p>
{''.join(f"""<section class="gsec" id="{k}"><h2>{t}</h2><p>{intro}</p><div class="gear">{''.join(f'<div class="gi"><h3>{n}</h3><p>{d}</p>' + (f'<div class="tool">{"".join(amz(q,l) for q,l in L)}</div>' if L else '') + '</div>' for n,d,L in items)}</div></section>""" for k,t,intro,items in GEAR)}
<p style="margin:26px 0"><a class="btn pri" href="./">Go to the labs</a> <a class="btn" href="inventory.html">Open the inventory</a> <a class="btn" href="faq.html">Questions &amp; answers</a></p>
</div></main>
{foot}
</body></html>"""
open(os.path.join(ROOT,'hub','public','gear.html'),'w').write(gearp)
print('built gear',len(gearp))

# Installing as an app: the same footer link and dialog as the labs, on every hub page.
appjs=L0[L0.index('// ---- app install'):L0.index('// ---- /app install')]
esc0=L0[L0.index('const esc=v=>'):L0.index('\n',L0.index('const esc=v=>'))]
import glob
for pg in glob.glob(os.path.join(ROOT,'hub','public','*.html')):
    h=open(pg).read()
    if '// ---- app install' in h: continue
    i=h.rindex('</body>');h=h[:i]+'<script>{'+esc0+'\n'+appjs+'}</script>\n'+h[i:];open(pg,'w').write(h)

import sys; sys.path.insert(0,os.path.join(ROOT,'shared')); import sitekit
print('csp hashes',sitekit.finish(os.path.join(ROOT,'hub','public'),app='hub',pages={'inventory.html':'inv'}))
