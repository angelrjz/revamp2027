const CACHE='transformacion-2026-v2.9.4';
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

  /* Plan del nutriólogo: 1620 kcal · 150P · 48G · 147C */
  html=html.replace("const KEY='transformacion2026_v2', GOAL=1610, P_MIN=130, P_MAX=175;","const KEY='transformacion2026_v2', GOAL=1620, P_MIN=150, P_MAX=150;");
  html=html.replaceAll('de 1,610 kcal','de 1,620 kcal');
  html=html.replaceAll('1,610 kcal','1,620 kcal');
  html=html.replaceAll('de 130–150 g','de 150 g');

  /* Equivalentes diarios del plan. */
  html=html.replaceAll('150 g de papa (o 125 g arroz, 185 g pasta o 2 tortillas de maíz)','150 g de papa (o 120–130 g de arroz o 2 tortillas de maíz)');
  html=html.replaceAll('165 g de arroz','120–130 g de arroz');
  html=html.replaceAll('145 g de arroz o camote','120–130 g de arroz o 150 g de papa');

  /* Proteína pesada ya guisada/cocida. */
  html=html.replaceAll('180 g de pollo','180 g de pollo ya guisado');
  html=html.replaceAll('180 g pollo','180 g pollo ya guisado');
  html=html.replaceAll('180 g de pescado cocido','180 g de pescado ya guisado');
  html=html.replaceAll('180 g pescado cocido','180 g pescado ya guisado');
  html=html.replaceAll('180 g de pescado','180 g de pescado ya guisado');
  html=html.replaceAll('180 g pescado','180 g pescado ya guisado');
  html=html.replaceAll('180 g de bistec','180 g de bistec ya guisado');
  html=html.replaceAll('180 g bistec','180 g bistec ya guisado');
  html=html.replaceAll('180 g de carne','180 g de carne ya guisada');
  html=html.replaceAll('180 g carne','180 g carne ya guisada');

  const nutritionPatch=`\nconst NUTRI_MEAL_TARGET={k:540,p:50,ch:49,f:16};\nconst NUTRI_EQUIV={verduras:1,cerealesSinGrasa:3,aoaMuyBajo:6,grasasSinProteina:2};\nRECIPES.forEach(r=>{\n  if(!['desayuno','comida','cena'].includes(r.c))return;\n  r.k=540; r.p=50; r.ch=49; r.f=16;\n  r.nutriEquiv='1 verdura · 3 cereales sin grasa · 6 AOA muy bajos en grasa · 2 grasas sin proteína';\n  if(['comida','cena'].includes(r.c)) r.i=r.i+' Pesos de pollo, pescado, bistec o carne: siempre ya guisados/cocidos al momento de servir.';\n});\n`;
  if(!html.includes('NUTRI_EQUIV')) html=html.replace("const APP_VERSION=",nutritionPatch+"const APP_VERSION=");

  /* Semana operativa final. */
  const schedulePatch=`\nconst REVAMP_WEEK_FINAL={\n  lunes:{gym:'PUSH temprano → directo al trabajo',desayuno:'08:00 post-gym',comida:'17:00',extra:'19:00 Squash'},\n  martes:{gym:'Recuperación · sin gym',desayuno:'08:00',comida:'17:00',extra:'Maestría 19:00–22:00 · proteger piernas tras domingo + squash'},\n  miércoles:{gym:'Sin 5K · recuperación',desayuno:'10:15 post-clase',comida:'17:00',extra:'Seminario 07:00–10:00 · Reset/vapor'},\n  jueves:{gym:'LOWER temprano → directo al trabajo',desayuno:'08:00 post-gym',comida:'17:00',extra:'Meal prep por la tarde'},\n  viernes:{gym:'PULL temprano → directo al trabajo',desayuno:'08:00 post-gym',comida:'17:00',extra:'Maestría 19:00–22:00'},\n  sábado:{gym:'Descanso / recuperación',desayuno:'09:00',comida:'17:00',extra:'Sin entrenamiento obligatorio'},\n  domingo:{gym:'Long run',desayuno:'Post-run',comida:'17:00',extra:'Recuperación y preparación de semana'}\n};\nconst GAP_OPTIONS='Entre desayuno y comida: Coca-Cola Zero/Light como opción sin calorías relevantes; pepino libre como volumen; jícama en porción moderada. Mantener agua como hidratación principal.';\n`;
  if(!html.includes('REVAMP_WEEK_FINAL')) html=html.replace("const APP_VERSION=",schedulePatch+"const APP_VERSION=");

  /* Reemplazos de texto heredados. */
  html=html.replaceAll("Martes · Lower A + caminata","Martes · Recuperación · sin gym");
  html=html.replaceAll("Martes · Lower A","Martes · Recuperación · sin gym");
  html=html.replaceAll("Martes · Leg","Martes · Recuperación · sin gym");
  html=html.replaceAll("Martes · LEG","Martes · Recuperación · sin gym");
  html=html.replaceAll("Miércoles · 5K","Miércoles · Seminario 07:00–10:00 · sin 5K");
  html=html.replaceAll("Jueves · Descanso","Jueves · Lower · gym AM + meal prep PM");
  html=html.replaceAll("Viernes · Upper","Viernes · Pull · gym AM");
  html=html.replaceAll("Sábado · Lower B","Sábado · Descanso / recuperación");
  html=html.replaceAll("Lunes · Upper","Lunes · Push · gym AM + squash PM");

  /* Corrección robusta del calendario dinámico: martes siempre es recuperación. */
  const domScheduleFix=`<script id="revamp-week-dom-fix">\n(()=>{\n  const fixTuesday=()=>{\n    document.querySelectorAll('.day-plan').forEach(card=>{\n      const title=(card.querySelector('b')?.textContent||'').trim().toLowerCase();\n      if(title.startsWith('mar')||title.includes('martes')){\n        const spans=card.querySelectorAll('span');\n        if(spans.length){\n          spans[0].textContent='Recuperación · sin gym';\n          for(let i=1;i<spans.length;i++){\n            if(/leg|lower|pierna|gym/i.test(spans[i].textContent||'')) spans[i].textContent='';\n          }\n        }\n      }\n    });\n  };\n  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fixTuesday); else fixTuesday();\n  const observer=new MutationObserver(fixTuesday);\n  observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true});\n  setTimeout(fixTuesday,50);\n  setTimeout(fixTuesday,500);\n})();\n</script>`;
  if(!html.includes('revamp-week-dom-fix')) html=html.replace('</body>',domScheduleFix+'</body>');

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
