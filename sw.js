const CACHE='australia-trip-v24';
const ASSETS=['./summer.png','./','./index.html','./manifest.webmanifest','./icon-32.png','./icon-180.png','./icon-192.png','./icon-512.png','./share.jpg','./maps/melbourne-free-tram-zone.pdf','./maps/melbourne-tram-network.pdf','./maps/victoria-train-network-sept-2026.pdf','./maps/free-tram-preview.png','./maps/sydney-ferries.pdf','./maps/sydney-light-rail.pdf','./maps/sydney-nye-north.pdf','./maps/sydney-nye-preview.png','./maps/sydney-trains-preview.png','./maps/sydney-trains.pdf'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('australia-trip-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url),root=new URL(self.registration.scope),index=new URL('index.html',root);
 if(r.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 if(r.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===index.pathname)){
  event.respondWith(fetch(r).then(async response=>{if(response.ok){const cache=await caches.open(CACHE);await cache.put(index.href,response.clone());}return response;}).catch(()=>caches.match(index.href)));
  return;
 }
 event.respondWith((async()=>{
  const cached=await caches.match(u.href);if(!cached)return fetch(r);
  const range=r.headers.get('range');
  if(range&&u.pathname.endsWith('.pdf')){
   const bytes=await cached.arrayBuffer(),m=/^bytes=(\d+)-(\d*)$/.exec(range);
   if(m){const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),bytes.byteLength-1):bytes.byteLength-1;if(start>end||start>=bytes.byteLength)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'application/pdf','Content-Range':'bytes '+start+'-'+end+'/'+bytes.byteLength,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});}
  }
  return cached;
 })());
});
