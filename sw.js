const C='wallet-v11';
const SHELL=['./','./index.html','./fb.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('wallet-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.searchParams.has('fresh'))return;
  const own=u.origin===location.origin&&!u.pathname.startsWith('/__/');
  const font=u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com';
  if(!own&&!font)return;
  e.respondWith(caches.open(C).then(async c=>{
    const key=own&&r.mode==='navigate'?'./index.html':r;
    const hit=await c.match(key,{ignoreSearch:own});
    const net=fetch(r).then(res=>{if(res.ok)c.put(key,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
