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
[hidden]{display:none!important}.prod{margin-top:10px}.prodh{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;align-items:flex-start}.pname{font:600 20px Barlow,sans-serif;min-width:16em;max-width:100%}.pcode{display:grid;gap:4px;justify-items:start}.pcode small{color:var(--mut)}.pcode .code{font-size:26px;letter-spacing:.12em}.pbud td,.pbud th{white-space:nowrap}.pbud .dol{display:inline-flex;align-items:center;gap:2px}.pbud input{width:7em;text-align:right;min-height:34px}.pbud td.over{color:var(--acc);font-weight:700}.prodtabs{display:flex;flex-wrap:wrap;gap:6px}.fcust{display:grid;gap:12px;max-width:640px}.fcust label{display:grid;gap:4px}.fq{border:0;padding:0;margin:0}.fq legend{padding:0;margin-bottom:4px}.fopt{display:inline-flex!important;gap:6px;align-items:center;margin:0 16px 6px 0;font-weight:400}.req{color:var(--acc)}.codebox{margin-top:20px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between}.codebox label{margin:0}#fcode{text-transform:uppercase;letter-spacing:.1em;font-weight:600}
.fform{margin-top:20px;max-width:760px}.fform>label{display:grid;gap:4px;margin:10px 0}.fform select{min-height:44px;font-size:16px}.fform h3{margin:16px 0 6px}
.fconf{display:grid;gap:6px}.fc{display:grid;grid-template-columns:minmax(9em,1fr) minmax(12em,auto);gap:6px 10px;align-items:center;border:1px solid var(--rule);border-left:5px solid var(--rule);border-radius:10px;padding:8px 10px;background:var(--bg)}.fc.busy{border-left-color:var(--acc)}.fc b{display:block}.fc small{color:var(--mut)}.fc select{min-height:40px}.fcx{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px}.fcx label{display:flex;gap:6px;align-items:center;margin:0;font-size:14px}.fcn{grid-column:1/-1;min-height:38px}
.fmeas{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
@media(max-width:600px){.fc{grid-template-columns:1fr}}
.featlink{font:600 15px Barlow,sans-serif;margin-left:10px;color:var(--blue);vertical-align:middle}
.gcbar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:8px}.gch{display:inline-flex;gap:6px;align-items:center}.gcpick{display:inline-flex!important;gap:8px;align-items:center;margin:0}.gcpick select{min-height:36px}.pill{display:inline-block;border:1px solid var(--rule);border-radius:999px;padding:1px 9px;font-size:13px}.lti{border-left:5px solid var(--acc)}.ltilist{display:grid;gap:6px;margin:10px 0}.ltiopt{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--rule);border-radius:8px;cursor:pointer}.ltiopt:has(input:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 8%,transparent)}.ltiopt small{color:var(--mut)}.ltiadm{margin-top:26px}.ltiadm summary{cursor:pointer;min-height:32px}.ltiadm code{word-break:break-all;font-size:13px}.ltiadm td small{display:block;color:var(--mut)}.ltiadm h3{margin:16px 0 6px}tr.flash td{animation:fl 1.8s}@keyframes fl{0%{background:color-mix(in srgb,var(--acc) 25%,transparent)}}
.lead2{max-width:46em;margin:6px 0 0;opacity:.92}
.labs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin:6px 0 4px}
.lab{border:1px solid var(--rule);border-radius:14px;background:var(--bg);padding:14px 14px 10px;display:flex;flex-direction:column;border-top:5px solid var(--lc)}
.lab p{margin:6px 0;color:var(--mut);font-size:14px;flex:1}.lab .lh{display:flex;gap:10px;align-items:center;color:var(--lc)}.lab h3{margin:0;font:400 24px/1.1 'Architects Daughter',cursive;color:var(--ink)}.lab .lsub{margin:0;font-size:12px;flex:0;text-transform:uppercase;letter-spacing:.05em}.lab .lact{display:flex;gap:6px;flex-wrap:wrap;flex:0;margin-top:8px}.lab .lact .btn{text-decoration:none;min-height:36px;display:inline-flex;align-items:center}
.l-light{--lc:light-dark(#a87400,#f0c040)}.l-sound{--lc:light-dark(#1f7a8c,#5fc8dc)}.l-props{--lc:light-dark(#8a4f2a,#e0a070)}.l-sm{--lc:light-dark(#2236a8,#8fa0ff)}.l-scenic{--lc:light-dark(#4f6b2a,#a8d070)}.l-costume{--lc:light-dark(#a0306e,#f080b8)}.l-oap{--lc:light-dark(#6a3ea8,#c0a0f0)}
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
  <div><p class="app">Free for any teacher or theatre student</p><h1>Theatre Design &amp; Paperwork Labs</h1><p class="lead2">Seven free labs for lighting, sound, props, stage management, costumes, scenic construction and UIL One-Act Play. One account works in all of them.</p></div>
  <div class="acts"><span class="status" id="status" aria-live="polite"></span>
   <button class="hb solid" id="signinBtn" hidden>Sign in</button>
   <details class="menu" id="acctMenu" hidden><summary id="acctName">Account</summary><div class="pop"><small id="acctEmail"></small><button id="signoutBtn">Sign out</button></div></details>
  </div>
 </div>
</div></header>
<main class="band"><div class="wrap">
 <div class="panel codebox" id="codeBox"><label for="fcode"><b>Got a code</b> from your stage manager or costume designer?</label><span class="joinrow"><input id="fcode" maxlength="8" placeholder="Code" autocomplete="off" autocapitalize="characters"><button class="btn pri" id="fcodeGo">Open the form</button></span></div>
 <h2 class="v" style="margin-top:22px" id="labsH">Open a lab <a class="featlink" href="features.html">See everything each lab does →</a></h2>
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

# ---------- features page ----------
ICON={'light':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
 'sound':'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 'props':'<path d="M5 8h11v5a5.5 5.5 0 0 1-11 0V8z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16M4 21h13"/>',
 'sm':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
 'costume':'<path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .6-2 1.6V10L3.5 16.2c-.9.7-.4 1.8.6 1.8h15.8c1 0 1.5-1.1.6-1.8L12 10"/>',
 'scenic':'<path d="M3 9h18M5 9l-2 11M19 9l2 11M9 9l-1.5 11M15 9l1.5 11M6.5 15h11"/>',
 'oap':'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5"/>'}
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
  ('Note',['OAP Lab isn’t made or endorsed by UIL. Always go by the current One-Act Play handbook'])])]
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
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{css}
.fnav{{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 6px}}.fnav a{{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--lc);color:var(--lc);border-radius:999px;padding:4px 12px 4px 8px;font-weight:600;text-decoration:none;background:var(--bg)}}
.flab{{border:1px solid var(--rule);border-top:6px solid var(--lc);border-radius:16px;background:var(--bg);padding:18px 20px;margin:20px 0;scroll-margin-top:12px}}
.flh{{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}}.flh>div{{display:flex;gap:12px;align-items:center;color:var(--lc)}}.flh h2{{margin:0;font:400 32px/1.1 'Architects Daughter',cursive;color:var(--ink)}}.flh small{{display:block;text-transform:uppercase;letter-spacing:.05em;font-size:12px;color:var(--mut)}}
.flab>p{{margin:8px 0 4px;font-size:17px}}.fgroups{{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:4px 24px}}.fgroups h3{{margin:12px 0 4px;font-size:15px;color:var(--lc);text-transform:uppercase;letter-spacing:.04em}}.fgroups ul{{margin:0;padding-left:1.1em}}.fgroups li{{margin:3px 0}}
.callout{{margin:12px 0 4px;border:2px solid var(--lc);border-radius:12px;padding:12px 14px;background:color-mix(in srgb,var(--lc) 8%,var(--bg));font-size:16px}}.callout b{{display:block;font-size:18px;margin-bottom:2px}}.callout .chips{{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}}.cchip{{display:inline-flex;align-items:center;gap:5px;border:1.5px solid var(--lc);color:var(--lc);background:var(--bg);border-radius:999px;padding:2px 10px 2px 7px;font-weight:600;font-size:14px}}
.shared{{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}}.shared div{{border:1px solid var(--rule);border-radius:12px;padding:12px 14px;background:var(--bg)}}.shared b{{display:block;margin-bottom:2px}}
.app a{{color:inherit}}
</style></head><body>
<header class="top band"><div class="wrap"><div class="tbar"><div><p class="app"><a href="./">← All labs</a></p><h1>What the labs can do</h1><p class="lead2">Seven free labs for theatre students and teachers. Here’s everything in each one.</p></div></div></div></header>
<main class="band"><div class="wrap">
<nav class="fnav" aria-label="Labs">{''.join(f'<a class="l-{k}" href="#{k}">{ico(k,18)}{n}</a>' for k,n,*_ in FEAT)}<a class="l-sm" href="#all">In every lab</a></nav>
{''.join(f"""<section class="flab l-{k}" id="{k}"><div class="flh"><div>{ico(k)}<h2>{n}<small>{sub}</small></h2></div><span class="tool" style="margin:0"><a class="btn pri" href="https://{host}/">Open {n}</a><a class="btn" href="https://{host}/?new=1">New show</a></span></div><p>{tag}</p>{IMPORT if k=='sm' else ''}<div class="fgroups">{''.join(f'<div><h3>{g}</h3><ul>{"".join(f"<li>{x}</li>" for x in items)}</ul></div>' for g,items in groups)}</div></section>""" for k,n,sub,host,tag,groups in FEAT)}
<section id="all" style="scroll-margin-top:12px"><h2 class="v" style="margin-top:28px">In every lab</h2><div class="shared">{''.join(f'<div><b>{t}</b>{d}</div>' for t,d in SHARED)}</div></section>
<p style="margin:26px 0"><a class="btn pri" href="./">Go to the labs</a> <a class="btn" href="https://lightlab.mchstheatre.com/about.html">Help &amp; privacy</a></p>
</div></main>
{foot}
</body></html>"""
open(os.path.join(ROOT,'hub','public','features.html'),'w').write(feat.replace('’','’'))
print('built features',len(feat))
