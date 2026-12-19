# Finishing touches for a site built into <lab>/public: copies the self-hosted fonts and libraries,
# and writes Cloudflare's _headers with a strict Content-Security-Policy built from the pages' own inline scripts.
import base64, glob, hashlib, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = 'https://lightlab-api.mchstheatre.com'
# Inline scripts some pages write into print windows they open (those windows inherit this policy).
EXTRA_SCRIPTS = ['addEventListener("load",()=>setTimeout(()=>print(),600))', 'addEventListener("load",()=>setTimeout(()=>print(),700))']

def _h(js):
    return "'sha256-" + base64.b64encode(hashlib.sha256(js.encode('utf-8')).digest()).decode() + "'"

def finish(pub, three=False, pdfjs=False):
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
