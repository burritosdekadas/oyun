const AD='dekadas-1',D=['./','manifest.webmanifest','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(AD).then(c=>c.addAll(D)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith('http'))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type=='opaque'){const k=r.clone();e.waitUntil(caches.open(AD).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:e.request.mode=='navigate'}).then(r=>r||(e.request.mode=='navigate'?caches.match('./'):Response.error()))))});
