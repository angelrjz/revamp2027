const CACHE='transformacion-2026-v2.7.1';
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

function simplifyInterface(html){
  const css=`<style id="revamp-interface-cleanup">
    /* HOY: mantener solo balance, selector/comidas y respaldo */
    #today .card:has(#energyOut),
    #today .card:has(#steps),
    #today .card:has(#scores),
    #today .card:has(#weekMetrics),
    #today .card:has(#weekDays),
    #today .card:has(#weekAdvice),
    #today .card:has(#weekHistory){display:none!important;}

    /* PROGRESO: eliminar la ventana completa de navegación */
    .tab[data-page="progressPage"],
    #progressPage{display:none!important;}

    /* RECETAS: eliminar la primera sección Menú de la semana */
    #recipesPage .card:has(#wmWeekGrid){display:none!important;}
  </style>`;
  return html.includes('revamp-interface-cleanup')?html:html.replace('</head>',css+'</head>');
}

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const isDocument=e.request.mode==='navigate'||e.request.destination==='document';
  e.respondWith(fetch(e.request).then(async r=>{
    if(isDocument&&r.ok){
      const type=r.headers.get('content-type')||'';
      if(type.includes('text/html')){
        const html=simplifyInterface(await r.text());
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
