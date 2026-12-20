# Light Lab on Cloudflare: copies the page and its files into light/public, like the other labs.
# (Light Lab used to be served by GitHub Pages straight from the repository root.)
import os, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'light', 'public')
os.makedirs(PUB, exist_ok=True)
for f in ['index.html', 'about.html']:
    shutil.copy(os.path.join(ROOT, f), PUB)
sys.path.insert(0, os.path.join(ROOT, 'shared')); import sitekit
print('built light; csp hashes', sitekit.finish(PUB, pdfjs=True, app='light'))
# GitHub Pages still serves Light Lab from the repository root, so it gets the same app files there.
sitekit.pwa_files(ROOT, 'light')
