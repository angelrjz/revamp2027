const CACHE='transformacion-2026-v2.7.0';
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

function cleanTodayDashboard(html){
  const headings=['Déficit energético','Actividad y recuperación','Cierre del día','Tu semana','Días de esta semana','Lectura semanal','Historial semana a semana'];
  for(const heading of headings){
    const escaped=heading.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const pattern=new RegExp('<div class="card">(?:(?!<div class="card">)[\\s\\S])*?<h2(?:[^>]*)>'+escaped+'<\\/h2>[\\s\\S]*?<\\/div>(?=\\s*<div class="card">|\\s*<\\/main>)','g');
    html=html.replace(pattern,'');
  }
  return html;
}

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const isDocument=e.request.mode==='navigate'||e.request.destination==='document';
  e.respondWith(fetch(e.request).then(async r=>{
    if(isDocument&&r.ok){
      const type=r.headers.get('content-type')||'';
      if(type.includes('text/html')){
        const html=cleanTodayDashboard(await r.text());
        const headers=new Headers(r.headers);
        headers.delete('content-length');
        const transformed=new Response(html,{status:r.status,statusText:r.statusText,headers});
        caches.open(CACHE).then(c=>c.put(e.request,transformed.clone()));
        return transformed;
      }
    }
    const copy=r.clone();
    caches.open(CACHE).then(c=>c.put(e.request,copy));
    return r;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
