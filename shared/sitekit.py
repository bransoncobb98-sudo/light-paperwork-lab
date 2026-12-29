# Finishing touches for a site built into <lab>/public: copies the self-hosted fonts and libraries,
# and writes Cloudflare's _headers with a strict Content-Security-Policy built from the pages' own inline scripts.
import base64, glob, hashlib, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = 'https://lightlab-api.mchstheatre.com'
# Inline scripts some pages write into print windows they open (those windows inherit this policy).
EXTRA_SCRIPTS = ['addEventListener("load",()=>setTimeout(()=>print(),600))', 'addEventListener("load",()=>setTimeout(()=>print(),700))']

def _h(js):
    return "'sha256-" + base64.b64encode(hashlib.sha256(js.encode('utf-8')).digest()).decode() + "'"

APPS = {
    'light': ('Light Lab', 'Light Lab', '#D28D75', 'Light plots, channel hookups, cue sheets, focus charts and console export.'),
    'sound': ('Sound Lab', 'Sound Lab', '#82A5B6', 'Cue sheets, mic plots, signal flow and sound paperwork.'),
    'props': ('Props Lab', 'Props Lab', '#84A86B', 'Props lists, preset sheets, running lists and storage.'),
    'sm': ('SM Lab', 'SM Lab', '#9FB0EA', 'Stage management: calls, reports, contacts, conflicts and the prompt book.'),
    'costume': ('Costume Lab', 'Costume Lab', '#BE8EC8', 'Costume plots, piece lists, measurements, quick changes and the shop.'),
    'scenic': ('Scenic Lab', 'Scenic Lab', '#6F9385', 'Build drawings, cut lists, purchase lists and the drafting bench.'),
    'oap': ('OAP Lab', 'OAP Lab', '#BE8EC8', 'UIL One-Act Play: unit set, timing, lights, sound and the rules check.'),
    'fly': ('Fly Lab', 'Fly Lab', '#82A5B6', 'Line sets, arbor loads, weights and soft goods, fly cues and rigging maintenance.'),
    'script': ('Script Library', 'Scripts', '#84A86B', 'Your program’s scripts and rental books: copies, labels, checkouts and returns.'),
    'hub': ('Theatre Labs', 'Theatre Labs', '#9FB0EA', 'Free theatre design and paperwork labs, classes and productions.'),
    'inv': ('Theatre Inventory', 'Inventory', '#D28D75', 'Your theatre’s stock: labels, checkouts, rentals, reservations and invoices.'),
}

def _sw(version, shell):
    import json
    return '''// Lets the site open without signal: pages come from the network first, everything else from the cache first.
const V=%s,SHELL=%s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/sw.js'))return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(u.pathname,c))}return res}).catch(()=>caches.match(u.pathname).then(m=>m||caches.match('./'))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})))});
''' % (json.dumps(version), json.dumps(shell))

def _manifest(key, start):
    import json
    n, sn, col, desc = APPS[key]
    ic = 'icons/' + ('inv/' if key == 'inv' and start != './' else '')
    return json.dumps({'id': start, 'name': n, 'short_name': sn, 'description': desc, 'start_url': start, 'scope': start if start != './' else './', 'display': 'standalone',
        'background_color': '#ffffff', 'theme_color': col, 'lang': 'en',
        'icons': [{'src': ic + 'icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'}, {'src': ic + 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                  {'src': ic + 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, indent=1, ensure_ascii=False)

def pwa_head(key, man='manifest.webmanifest', ic='icons/'):
    n, sn, col, _ = APPS[key]
    return (f'<link rel="manifest" href="{man}"><meta name="theme-color" content="{col}"><meta name="application-name" content="{n}">'
            f'<link rel="apple-touch-icon" href="{ic}apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="{sn}"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">')

def pwa_files(pub, key, pages=None, shell_extra=()):
    """Writes the manifest(s), icons and service worker for an installable site."""
    pages = pages or {}
    idir = os.path.join(pub, 'icons'); os.makedirs(idir, exist_ok=True)
    for f in glob.glob(os.path.join(ROOT, 'shared', 'icons', key, '*.png')): shutil.copy(f, idir)
    open(os.path.join(pub, 'manifest.webmanifest'), 'w').write(_manifest(key, './'))
    for page, k in pages.items():
        d = os.path.join(idir, k); os.makedirs(d, exist_ok=True)
        for f in glob.glob(os.path.join(ROOT, 'shared', 'icons', k, '*.png')): shutil.copy(f, d)
        open(os.path.join(pub, k + '.webmanifest'), 'w').write(_manifest(k, './' + page))
    htmls = sorted(glob.glob(os.path.join(pub, '*.html')))
    shell = ['./'] + [os.path.basename(p) for p in htmls if not p.endswith('index.html')] + \
        ['fonts/' + os.path.basename(f) for f in sorted(glob.glob(os.path.join(ROOT, 'fonts', '*.woff2')))] + list(shell_extra)
    ver = hashlib.sha256(''.join(open(p, encoding='utf-8').read() for p in htmls).encode()).hexdigest()[:12]
    open(os.path.join(pub, 'sw.js'), 'w').write(_sw(key + '-' + ver, shell))

def pwa(pub, key, pages=None):
    # pages: {'inventory.html': 'inv'} for pages that install as a different app on the same site
    pages = pages or {}
    for page in glob.glob(os.path.join(pub, '*.html')):
        html = open(page, encoding='utf-8').read()
        if 'rel="manifest"' in html: continue
        k = pages.get(os.path.basename(page))
        head = pwa_head(k, k + '.webmanifest', 'icons/' + k + '/') if k else pwa_head(key)
        html = html.replace('</head>', head + '</head>', 1); open(page, 'w', encoding='utf-8').write(html)
    pwa_files(pub, key, pages)

def finish(pub, three=False, pdfjs=False, app=None, pages=None):
    if app: pwa(pub, app, pages)
    fd = os.path.join(pub, 'fonts'); os.makedirs(fd, exist_ok=True)
    for f in glob.glob(os.path.join(ROOT, 'fonts', '*')): shutil.copy(f, fd)
    if three or pdfjs:
        vd = os.path.join(pub, 'vendor'); os.makedirs(vd, exist_ok=True)
        if three:
            shutil.copy(os.path.join(ROOT, 'vendor', 'three.min.js'), vd); shutil.copy(os.path.join(ROOT, 'vendor', 'LICENSE-three.txt'), vd)
        if pdfjs:
            shutil.copytree(os.path.join(ROOT, 'vendor', 'pdfjs'), os.path.join(vd, 'pdfjs'), dirs_exist_ok=True)
    hashes = []
    for page in glob.glob(os.path.join(pub, '*.html')):
        html = open(page, encoding='utf-8').read()
        for attrs, body in re.findall(r'<script([^>]*)>(.*?)</script>', html, re.S):
            if 'src=' in attrs or 'application/ld+json' in attrs: continue
            hashes.append(_h(body))
    hashes += [_h(x) for x in EXTRA_SCRIPTS]
    csp = '; '.join([
        "default-src 'self'",
        "script-src 'self' " + ' '.join(dict.fromkeys(hashes)) + " https://accounts.google.com/gsi/client",
        "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob: " + API + " https://*.googleusercontent.com",
        "connect-src 'self' " + API + " https://accounts.google.com/gsi/ https://classroom.googleapis.com https://www.googleapis.com",
        "frame-src https://accounts.google.com/gsi/ https://accounts.google.com/o/oauth2/",
        "worker-src 'self' blob:",
        "media-src 'self' blob: data:",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self' https:",  # LMS deep-linking posts back to the school's LMS
    ])
    # No frame-ancestors: LMSs open the labs inside a frame.
    open(os.path.join(pub, '_headers'), 'w').write('/*\n  Content-Security-Policy: ' + csp + '\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: geolocation=(), microphone=(), payment=()\n')
    return len(hashes)
