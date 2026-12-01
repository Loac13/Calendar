/* Standalone IMSA LMP2 calendar cache, independent from the multi-series app. */
const VERSION='imsa-lmp2-2027-original-format-v2';
const ASSETS=['./','./index.html','./manifest.webmanifest','../icon-192.png','../icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('imsa-lmp2-')&&k!==VERSION).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||(!url.pathname.includes('/Calendar/imsa/')&&!url.pathname.includes('/Calendar/icon-')))return;event.respondWith(fetch(event.request).then(resp=>{if(resp.ok){const copy=resp.clone();caches.open(VERSION).then(c=>c.put(event.request,copy)).catch(()=>{});}return resp;}).catch(()=>caches.match(event.request)));});
