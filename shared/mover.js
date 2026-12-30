// Every lab's Worker. On the lab's own address it just serves the site. On the old mchstheatre.com
// address it moves people to the new one:
//  - pages: a small page that checks this browser for saved work (local storage and saved PDFs).
//    Nothing saved → straight on to the same page at the new address. Something saved → one click
//    copies it to the new address (in a new tab, so the new site saves it as its own) and then goes on.
//  - /sw.js: a service worker that clears the old offline copy and removes itself.
//  - anything else (pictures, icons, files): a permanent redirect to the same path at the new address.
// Vars (wrangler.toml): NEW_HOST, OLD_HOST, LAB, and optionally ALIAS_HOSTS (also redirected, like www).

const page = (title, body, nonce) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:light-dark(#f4f6f1,#151a13);color:light-dark(#1d2419,#e9eee5)}
main{max-width:34em;margin:24px;padding:28px 30px;border-radius:14px;background:light-dark(#fff,#20271d);box-shadow:0 2px 14px rgba(0,0,0,.12)}h1{margin:0 0 .4em;font-size:1.45em;line-height:1.2}p{margin:.6em 0}
.new{font-weight:700;color:light-dark(#3f5a2d,#a9c98f);overflow-wrap:anywhere}.row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}button,a.btn{font:inherit;font-weight:600;padding:11px 18px;border-radius:9px;border:2px solid #557340;cursor:pointer;text-decoration:none;min-height:44px;box-sizing:border-box}
button.pri{background:#557340;color:#fff}button:not(.pri),a.btn{background:transparent;color:inherit}button:focus-visible,a:focus-visible{outline:3px solid #9FB0EA;outline-offset:2px}.note{font-size:.9em;opacity:.8}.err{color:light-dark(#a8432a,#f0a08a);font-weight:600}[hidden]{display:none!important}</style></head>
<body><main>${body}</main></body></html>`;

function moverPage(env, origin, nonce, force) {
  const N = JSON.stringify(origin(env.NEW_HOST)), lab = env.LAB || 'This lab';
  return page(`${lab} has moved`, `<h1 id="h">${lab} has moved</h1>
<p>${lab} is now at <span class="new">${env.NEW_HOST}</span>. Same lab, same account, new address.</p>
<div id="ask" hidden><p>This browser has work saved from the old address (shows, settings or saved files). Move it over so it’s there at the new address too. It takes a second.</p>
<div class="row"><button class="pri" id="go">Move my work and continue</button><button id="skip">Skip it and go to the new address</button></div>
<p class="note">A new tab opens for a moment while your work is copied. If you skip, your work stays in this browser; come back to <b>${env.OLD_HOST}/move</b> any time to move it.</p></div>
<p id="msg" role="status" aria-live="polite">Taking you there…</p>
<script nonce="${nonce}">(async()=>{const NEW=${N},FORCE=${force ? 1 : 0},dest=NEW+(FORCE?'/':location.pathname+location.search+location.hash),$=s=>document.getElementById(s),say=(t,e)=>{const m=$('msg');m.hidden=false;m.textContent=t;m.className=e?'err':''};
const SKIPK=['lpw.api','lpw.moved','lpw.moveSkip'];
try{const r=await navigator.serviceWorker?.getRegistrations();if(r)for(const x of r)await x.unregister();if(self.caches)for(const k of await caches.keys())await caches.delete(k)}catch(e){}
let ls={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!SKIPK.includes(k))ls[k]=localStorage.getItem(k)}}catch(e){}
const go=()=>location.replace(dest);
let moved=null;try{moved=localStorage.getItem('lpw.moved')||localStorage.getItem('lpw.moveSkip')}catch(e){}
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function readDbs(){const out=[];let names=['lpw-pdf'];try{if(indexedDB.databases)names=(await indexedDB.databases()).map(d=>d.name).filter(Boolean)}catch(e){}
 for(const name of names){try{const db=await new Promise((ok,no)=>{const r=indexedDB.open(name);r.onupgradeneeded=e=>{e.target.transaction.abort()};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const stores=[];for(const sn of db.objectStoreNames){const st=db.transaction(sn).objectStore(sn);const [keys,vals]=await Promise.all([req(st.getAllKeys()),req(st.getAll())]);if(keys.length)stores.push({name:sn,keyPath:st.keyPath,autoIncrement:st.autoIncrement,keys,vals})}
  const v=db.version;db.close();if(stores.length)out.push({name,version:v,stores})}catch(e){}}return out}
if(moved&&!FORCE)return go();
const dbs=await readDbs();
if(!Object.keys(ls).length&&!dbs.length){if(FORCE){say('There’s nothing saved in this browser from the old address. ');const a=document.createElement('a');a.href=NEW;a.textContent='Go to the new address';$('msg').append(a);return}return go()}
$('ask').hidden=false;$('msg').hidden=true;$('go').focus();
$('skip').onclick=()=>{try{localStorage.setItem('lpw.moveSkip',String(Date.now()))}catch(e){}go()};
let w=null,tm=null;
addEventListener('message',e=>{if(e.origin!==NEW||!w||e.source!==w)return;const d=e.data||{};
 if(d.t==='ready'){w.postMessage({t:'data',ls,dbs},NEW);return}
 if(d.t==='done'){clearTimeout(tm);try{localStorage.setItem('lpw.moved',String(Date.now()))}catch(x){}try{w.close()}catch(x){}say('Moved. Taking you to the new address…');setTimeout(go,400);return}
 if(d.t==='fail'){clearTimeout(tm);try{w.close()}catch(x){}$('go').disabled=false;say('Your work couldn’t be copied: '+(d.why||'unknown problem')+'. Try again, or skip for now.',1)}});
$('go').onclick=()=>{say('Copying your work…');$('go').disabled=true;w=window.open(NEW+'/__move','tl-move');
 if(!w){$('go').disabled=false;say('Your browser blocked the new tab. Allow pop-ups for this page, then try again.',1);return}
 tm=setTimeout(()=>{$('go').disabled=false;say('That took too long. Check your internet connection and try again.',1)},30000)};
})()</script>`, nonce);
}

function receiverPage(env, origin, nonce) {
  const O = JSON.stringify(origin(env.OLD_HOST));
  return page('Moving your work', `<h1>Moving your work…</h1><p id="msg" role="status">This tab closes by itself in a moment.</p>
<script nonce="${nonce}">(()=>{const OLD=${O},msg=t=>{document.getElementById('msg').textContent=t};
if(!window.opener){location.replace('/');return}
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const when=x=>{if(!x||typeof x!=='object')return 0;for(const k of['updated','saved','mod','modified','at','ts','t']){const v=x[k];if(typeof v==='number')return v;if(typeof v==='string'&&!isNaN(Date.parse(v)))return Date.parse(v)}return 0};
const isLib=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length>0&&Object.values(o).every(v=>v&&typeof v==='object');
function mergeLS(k,ov){const cur=localStorage.getItem(k);if(cur===null){localStorage.setItem(k,ov);return 1}if(cur===ov)return 0;
 let a,b;try{a=JSON.parse(cur);b=JSON.parse(ov)}catch(e){return 0}
 if(Array.isArray(a)&&Array.isArray(b)){const seen=new Set(a.map(x=>JSON.stringify(x))),add=b.filter(x=>!seen.has(JSON.stringify(x)));if(!add.length)return 0;localStorage.setItem(k,JSON.stringify(a.concat(add)));return 1}
 if(isLib(a)&&isLib(b)){let ch=0;for(const id in b){if(!(id in a)||when(b[id])>when(a[id])){a[id]=b[id];ch=1}}if(ch)localStorage.setItem(k,JSON.stringify(a));return ch}
 return 0}
async function putDb(d){let db=await new Promise((ok,no)=>{const r=indexedDB.open(d.name);r.onupgradeneeded=e=>{const x=r.result;if(e.oldVersion===0)e.target.transaction.abort()};r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)});
 if(!db){db=await new Promise((ok,no)=>{const r=indexedDB.open(d.name,d.version);r.onupgradeneeded=()=>{for(const s of d.stores)if(!r.result.objectStoreNames.contains(s.name))r.result.createObjectStore(s.name,s.keyPath===null?{autoIncrement:s.autoIncrement}:{keyPath:s.keyPath,autoIncrement:s.autoIncrement})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 let n=0;for(const s of d.stores){if(!db.objectStoreNames.contains(s.name))continue;const tx=db.transaction(s.name,'readwrite'),st=tx.objectStore(s.name);
  for(let i=0;i<s.keys.length;i++){const have=await req(st.getKey(s.keys[i]));if(have===undefined){st.keyPath===null?st.put(s.vals[i],s.keys[i]):st.put(s.vals[i]);n++}}
  await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
 db.close();return n}
addEventListener('message',async e=>{if(e.origin!==OLD||e.source!==window.opener)return;const d=e.data||{};if(d.t!=='data')return;
 try{let n=0;for(const k in d.ls||{})n+=mergeLS(k,d.ls[k]);for(const db of d.dbs||[])n+=await putDb(db);e.source.postMessage({t:'done',n},OLD);msg('Done.')}
 catch(x){e.source.postMessage({t:'fail',why:String(x&&x.message||x)},OLD);msg('Something went wrong. Go back to the other tab.')}});
window.opener.postMessage({t:'ready'},OLD)})()</script>`, nonce);
}

const KILL_SW = `self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())await caches.delete(k);await self.registration.unregister();for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url)})()));`;

const html = (body, nonce) => new Response(body, { headers: {
  'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store',
  'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
  'referrer-policy': 'strict-origin-when-cross-origin', 'x-content-type-options': 'nosniff' } });

export default {
  async fetch(req, env) {
    // (Host is the address the visitor asked for; it matches the URL in production, and local testing relies on it.)
    const u = new URL(req.url), hh = (req.headers.get('host') || u.host).toLowerCase(), host = hh.split(':')[0], scheme = env.SCHEME || 'https';
    const origin = h => `${scheme}://${h}`;
    const aliases = String(env.ALIAS_HOSTS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const to = () => Response.redirect(origin(env.NEW_HOST) + u.pathname + u.search, 301);
    if (aliases.includes(host) || aliases.includes(hh)) return to();
    const isOld = !!env.OLD_HOST && [hh, host].includes(env.OLD_HOST.toLowerCase());
    const nonce = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
    if (!isOld) {
      if (u.pathname === '/__move' && env.OLD_HOST) { const n = nonce(); return html(receiverPage(env, origin, n), n); }
      return env.ASSETS.fetch(req);
    }
    if (u.pathname === '/sw.js') return new Response(KILL_SW, { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' } });
    const dest = req.headers.get('sec-fetch-dest'), accept = req.headers.get('accept') || '';
    const doc = req.method === 'GET' && (dest ? dest === 'document' : accept.includes('text/html'));
    if (u.pathname === '/move' || doc) { const n = nonce(); return html(moverPage(env, origin, n, u.pathname === '/move'), n); }
    return to();
  }
};
