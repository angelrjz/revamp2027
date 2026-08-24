const CACHE='transformacion-2026-v2.9.1';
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

  /* Nutrición: objetivo indicado por el nutriólogo */
  html=html.replace("const KEY='transformacion2026_v2', GOAL=1610, P_MIN=130, P_MAX=175;","const KEY='transformacion2026_v2', GOAL=1620, P_MIN=150, P_MAX=150;");
  html=html.replaceAll('de 1,610 kcal','de 1,620 kcal');
  html=html.replaceAll('1,610 kcal','1,620 kcal');
  html=html.replaceAll('de 130–150 g','de 150 g');

  /* Equivalente de carbohidrato del plan: 150 g papa / 120–130 g arroz / 2 tortillas de maíz. */
  html=html.replaceAll('150 g de papa (o 125 g arroz, 185 g pasta o 2 tortillas de maíz)','150 g de papa (o 120–130 g de arroz o 2 tortillas de maíz)');
  html=html.replaceAll('165 g de arroz','120–130 g de arroz');
  html=html.replaceAll('145 g de arroz o camote','120–130 g de arroz o 150 g de papa');

  /* La hoja del nutriólogo marca por comida: 540 kcal · 50P · 49 hidratos · 16G. */
  const nutritionPatch=`\nconst NUTRI_MEAL_TARGET={k:540,p:50,ch:49,f:16};\nRECIPES.forEach(r=>{\n  if(!['desayuno','comida','cena'].includes(r.c))return;\n  const base={k:r.k,p:r.p,ch:r.ch,f:r.f};\n  const dp=NUTRI_MEAL_TARGET.p-base.p, dc=NUTRI_MEAL_TARGET.ch-base.ch, df=NUTRI_MEAL_TARGET.f-base.f;\n  const fmt=n=>(n>0?'+':'')+n;\n  r.baseMacros=base;\n  r.i=r.i+' Ajuste al plan del nutriólogo sobre esta receta base: proteína '+fmt(dp)+' g, hidratos '+fmt(dc)+' g, lípidos '+fmt(df)+' g. Objetivo final por porción: 540 kcal · 50 g proteína · 49 g hidratos · 16 g lípidos.';\n  r.k=540; r.p=50; r.ch=49; r.f=16;\n});\n`;
  if(!html.includes('NUTRI_MEAL_TARGET')) html=html.replace("const APP_VERSION=",nutritionPatch+"const APP_VERSION=");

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
