// Keeps the app working offline: serve from cache, refresh in the background.
const C='kitchen-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./icon-180.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok&&(r.type==='basic'||r.type==='cors'))c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
