const CACHE='transformacion-2026-v2.8.0';
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

function simplifyInterface(html){
  const css=`<style id="revamp-interface-cleanup">
    #today .card:has(#energyOut),#today .card:has(#steps),#today .card:has(#scores),#today .card:has(#weekMetrics),#today .card:has(#weekDays),#today .card:has(#weekAdvice),#today .card:has(#weekHistory){display:none!important;}
    .tab[data-page="progressPage"],#progressPage{display:none!important;}
    #recipesPage .card:has(#wmWeekGrid){display:none!important;}
  </style>`;
  if(!html.includes('revamp-interface-cleanup')) html=html.replace('</head>',css+'</head>');

  /* Rutina V3: seis funciones de brazos acordadas */
  html=html.replace("{id:'pull-supinated-curl',name:'Curl de bíceps supino con mancuerna',sets:3,reps:'6–9',muscle:'Bíceps',purpose:'Tensión principal',cue:'Codos quietos y fase negativa de 2–3 segundos.'}","{id:'pull-low-cable-curl',name:'Curl en polea baja',sets:3,reps:'8–12',muscle:'Bíceps',purpose:'Movimiento base',cue:'Codos quietos, supina fuerte y controla la fase negativa.',legacy:['Curl de bíceps supino con mancuerna']}");
  html=html.replace("{id:'pull-preacher-curl',name:'Curl bíceps bayesian o predicador (dropset)',sets:3,reps:'8 + 8',muscle:'Bíceps',purpose:'Aislamiento',cue:'Rango completo y controla el regreso antes de reducir la carga.',progress:'quality'}","{id:'pull-preacher-curl',name:'Curl predicador',sets:3,reps:'8–12',muscle:'Bíceps',purpose:'Estiramiento',cue:'Apoya completamente el brazo, usa rango completo y controla el regreso.',legacy:['Curl bíceps bayesian o predicador (dropset)']}");
  html=html.replace("{id:'pull-reverse-fly',name:'Posterior con pec fly reverse'","{id:'pull-rope-hammer-curl',name:'Curl martillo con soga',sets:2,reps:'10–12',muscle:'Braquial / antebrazo',purpose:'Braquial y braquiorradial',cue:'Agarre neutro, codos pegados y abre ligeramente la soga al final.'},\n  {id:'pull-reverse-fly',name:'Posterior con pec fly reverse'");
  html=html.replace("{id:'push-triceps-extension',name:'Extensión de tríceps con barra corta',sets:3,reps:'6–9'","{id:'push-close-grip-bench',name:'Press cerrado en banca',sets:2,reps:'6–10',muscle:'Tríceps',purpose:'Movimiento pesado',cue:'Agarre cerrado cómodo, codos controlados y empuja sin perder posición.'},\n  {id:'push-triceps-extension',name:'Extensión de tríceps con barra corta',sets:2,reps:'10–15'");
  html=html.replace("{id:'push-french-press',name:'Press francés con barra Z (dropset)',sets:2,reps:'8 + 8',muscle:'Tríceps',purpose:'Aislamiento'","{id:'push-french-press',name:'Press francés con barra Z (dropset)',sets:2,reps:'8 + 8',muscle:'Tríceps',purpose:'Porción larga'");
  html=html.replace("purpose:'Extensión de codo',cue:'Codos quietos y extensión completa sin usar el torso.'","purpose:'Aislamiento',cue:'Codos quietos y extensión completa sin usar el torso.'");
  return html;
}

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const isDocument=e.request.mode==='navigate'||e.request.destination==='document';
  e.respondWith(fetch(e.request).then(async r=>{
    if(isDocument&&r.ok){
      const type=r.headers.get('content-type')||'';
      if(type.includes('text/html')){
        const html=simplifyInterface(await r.text());
        const headers=new Headers(r.headers); headers.delete('content-length');
        const transformed=new Response(html,{status:r.status,statusText:r.statusText,headers});
        caches.open(CACHE).then(c=>c.put(e.request,transformed.clone()));
        return transformed;
      }
    }
    const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return r;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
