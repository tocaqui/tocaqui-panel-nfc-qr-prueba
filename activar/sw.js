const CACHE='tocaqui-activador-2027.01.01.activador-structure-4';
const STATIC=['./','./manifest.webmanifest','./branding-v3/activador-180.png','./branding-v3/activador-192.png','./branding-v3/activador-512.png','./branding-v3/activador-logo.svg','./activation-safety.js','./dashboard.js','./dashboard.css','../tocaqui-night-grid.css?v=2','./workflow-night.css?v=1','./workflow-structure.css?v=1','./assets/icons.css','./assets/google.png','./assets/instagram.png','./assets/whatsapp.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(STATIC)).catch(()=>{}));self.skipWaiting();
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tocaqui-activador-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();
});
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin||(!url.pathname.startsWith('/activar/')&&url.pathname!=='/tocaqui-night-grid.css'))return;
  const navigation=req.mode==='navigate'||url.pathname==='/activar/'||url.pathname==='/activar/index.html';
  if(navigation){
    event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(cache=>cache.put('./',copy)).catch(()=>{})}return res}).catch(()=>caches.match('./')));return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const hit=await cache.match(req,{ignoreSearch:!/(?:workflow-night|workflow-structure|tocaqui-night-grid)\.css$/.test(url.pathname)});if(hit)return hit;
    const res=await fetch(req);if(res.ok)cache.put(req,res.clone()).catch(()=>{});return res;
  }));
});
