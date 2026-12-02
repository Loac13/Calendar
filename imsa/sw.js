/* Independent IMSA LMP2 2027 edition, full V64 editing features. */
const VERSION='imsa-lmp2-2027-full-v65';
const ASSETS=['./','./index.html','./manifest.webmanifest','./v64.js','../v64.css','../vendor/html2canvas.js','../vendor/supabase.js','../icon-192.png','../icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('imsa-lmp2-')&&k!==VERSION).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||(!url.pathname.includes('/Calendar/imsa/')&&!url.pathname.includes('/Calendar/vendor/')&&!url.pathname.includes('/Calendar/v64.css')&&!url.pathname.includes('/Calendar/icon-')))return;event.respondWith(fetch(event.request).then(resp=>{if(resp.ok){const copy=resp.clone();caches.open(VERSION).then(c=>c.put(event.request,copy)).catch(()=>{});}return resp;}).catch(()=>caches.match(event.request)));});
