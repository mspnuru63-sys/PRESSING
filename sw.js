// Garde l'application sur l'appareil : copie locale sans internet, mises à jour quand le réseau répond
const C='pressing-v7',PLUS=['manifest.json','apple-touch-icon.png','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(async c=>{await c.add('./');await Promise.allSettled(PLUS.map(u=>c.add(u)));await self.skipWaiting()}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pressing-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
  const key=r.mode==='navigate'?'./':r;
  const net=fetch(r).then(async x=>{if(x.ok)await(await caches.open(C)).put(key,x.clone());return x});
  const slow=new Promise((_,ko)=>setTimeout(ko,3000));
  e.respondWith(Promise.race([net,slow]).catch(async()=>(await caches.match(key))||net));
  e.waitUntil(net.catch(()=>{}))});
