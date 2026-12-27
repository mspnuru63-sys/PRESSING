// La copie sur l'appareil s'ouvre en premier ; la mise à jour se fait en arrière-plan quand internet répond
const C='pressing-v11',PLUS=['manifest.json','apple-touch-icon.png','icon-180.png','icon-192.png','icon-512.png'];
// Une réponse redirigée ne peut pas ouvrir une page : on la recopie
const net=async x=>x.redirected?new Response(await x.blob(),{status:x.status,headers:x.headers}):x;
const garde=async(cle,req)=>{const x=await net(await fetch(req,{cache:'no-cache'}));if(x.ok)await(await caches.open(C)).put(cle,x.clone());else if(cle==='./')throw new Error(x.status);return x};
self.addEventListener('install',e=>{e.waitUntil((async()=>{await garde('./','./');await Promise.allSettled(PLUS.map(u=>garde(u,u)));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pressing-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin)||r.url.includes('licence.json')||r.url.includes('?v='))return;
  const page=r.mode==='navigate',cle=page?'./':r;
  const maj=fetch(r.url,{cache:'no-cache'}).then(net).then(async x=>{if(x.ok)await(await caches.open(C)).put(cle,x.clone());return x});
  e.respondWith(caches.match(cle,{cacheName:C}).then(x=>x||maj));
  e.waitUntil(maj.catch(()=>{}))});