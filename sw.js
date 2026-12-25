// Selalu ambil versi terbaru dari server; salinan cache hanya dipakai saat offline.
const C='rkp-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const s=res.clone();caches.open(C).then(c=>c.put(r,s))}
    return res;
  }).catch(()=>caches.match(r).then(m=>m||Response.error())));
});
