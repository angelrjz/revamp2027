const CACHE='transformacion-2026-v2.9.5';
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of clients){try{await client.navigate(client.url)}catch(_){}}})()));

function simplifyInterface(html){
  const css=`<style id="revamp-interface-cleanup">
    #today .card:has(#energyOut),#today .card:has(#steps),#today .card:has(#scores),#today .card:has(#weekMetrics),#today .card:has(#weekDays),#today .card:has(#weekAdvice),#today .card:has(#weekHistory){display:none!important;}
    .tab[data-page="progressPage"],#progressPage{display:none!important;}
    #recipesPage .card:has(#wmWeekGrid){display:none!important;}
  </style>`;
  if(!html.includes('revamp-interface-cleanup')) html=html.replace('</head>',css+'</head>');

  html=html.replace("const KEY='transformacion2026_v2', GOAL=1610, P_MIN=130, P_MAX=175;","const KEY='transformacion2026_v2', GOAL=1620, P_MIN=150, P_MAX=150;");
  html=html.replaceAll('de 1,610 kcal','de 1,620 kcal');
  html=html.replaceAll('1,610 kcal','1,620 kcal');
  html=html.replaceAll('de 130–150 g','de 150 g');
  html=html.replaceAll('150 g de papa (o 125 g arroz, 185 g pasta o 2 tortillas de maíz)','150 g de papa (o 120–130 g de arroz o 2 tortillas de maíz)');
  html=html.replaceAll('165 g de arroz','120–130 g de arroz');
  html=html.replaceAll('145 g de arroz o camote','120–130 g de arroz o 150 g de papa');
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

  const runtimeFix=`<script id="revamp-final-week-fix">\n(()=>{\n  try{\n    if(typeof WEEK_PLAN!=='undefined'){\n      WEEK_PLAN.splice(0,WEEK_PLAN.length,\n        {day:'Lunes',plan:'Push AM + Squash 19:00',routine:'Push'},\n        {day:'Martes',plan:'Recuperación · sin gym'},\n        {day:'Miércoles',plan:'Seminario 07:00–10:00 + RESET · sin 5K'},\n        {day:'Jueves',plan:'Leg AM + meal prep PM',routine:'Leg'},\n        {day:'Viernes',plan:'Pull AM + Métodos 19:00–22:00',routine:'Pull'},\n        {day:'Sábado',plan:'Descanso / recuperación'},\n        {day:'Domingo',plan:'Long run familiar'}\n      );\n    }\n    if(typeof SCHED_META!=='undefined'){\n      SCHED_META[1]={name:'Lunes',chips:['Push AM','Squash 19:00']};\n      SCHED_META[2]={name:'Martes',chips:['Recuperación','Entorno 19–22']};\n      SCHED_META[3]={name:'Miércoles',chips:['Seminario 07–10','Sin 5K','RESET obligatorio']};\n      SCHED_META[4]={name:'Jueves',chips:['Leg AM','Meal prep PM']};\n      SCHED_META[5]={name:'Viernes',chips:['Pull AM','Métodos 19–22']};\n      SCHED_META[6]={name:'Sábado',chips:['Descanso','Recuperación']};\n      SCHED_META[0]={name:'Domingo',chips:['Long run','Recuperación']};\n    }\n    if(typeof SCHEDULE!=='undefined'){\n      SCHEDULE[2]=[{t:'6:30',a:'Despertar. Levotiroxina + agua.'},{t:'7:30',a:'Café #1 + creatina + colágeno.'},{t:'8:00',a:'Desayuno · {desayuno} + omega-3.',meal:'desayuno'},{t:'9:00',a:'Oficina. Día de recuperación: sin gym y sin cardio formal.'},{t:'10:30',a:'Café #2 + agua.'},{t:'14:00',a:'Café #3 — último del día.'},{t:'17:00',a:'Comida · {comida}.',meal:'comida'},{t:'19:00',a:'Entorno hasta las 22:00.'},{t:'22:15',a:'Cena · {cena}.',meal:'cena'}];\n      SCHEDULE[3]=[{t:'5:45',a:'Despertar. Levotiroxina + agua.'},{t:'7:00',a:'Seminario hasta las 10:00. Sin 5K.'},{t:'10:15',a:'Desayuno · {desayuno} + omega-3.',meal:'desayuno'},{t:'14:00',a:'Café #3 — último del día.'},{t:'17:00',a:'Comida · {comida}.',meal:'comida'},{t:'19:00',a:'RESET / vapor obligatorio y recuperación.'},{t:'20:30',a:'Cena · {cena}.',meal:'cena'}];\n      SCHEDULE[4]=[{t:'5:45',a:'Despertar. Levotiroxina + agua.'},{t:'6:45',a:'Café #1 + creatina + colágeno.'},{t:'7:00',a:'Gym · Leg. Agua durante la sesión.'},{t:'8:15',a:'Desayuno · {desayuno} + omega-3.',meal:'desayuno'},{t:'9:00',a:'Oficina.'},{t:'14:00',a:'Café #3 — último del día.'},{t:'17:00',a:'Comida · {comida}.',meal:'comida'},{t:'18:30',a:'Meal prep para cerrar la semana.'},{t:'20:30',a:'Cena · {cena}.',meal:'cena'}];\n      SCHEDULE[5]=[{t:'5:45',a:'Despertar. Levotiroxina + agua.'},{t:'6:45',a:'Café #1 + creatina + colágeno.'},{t:'7:00',a:'Gym · Pull.'},{t:'8:15',a:'Desayuno · {desayuno} + omega-3.',meal:'desayuno'},{t:'9:00',a:'Oficina.'},{t:'14:00',a:'Café #3 — último del día.'},{t:'17:00',a:'Comida · {comida}.',meal:'comida'},{t:'19:00',a:'Métodos hasta las 22:00.'},{t:'22:15',a:'Cena · {cena}.',meal:'cena'}];\n      SCHEDULE[6]=[{t:'8:00',a:'Despertar tranquilo. Recuperación, sin entrenamiento obligatorio.'},{t:'9:00',a:'Desayuno · {desayuno}.',meal:'desayuno'},{t:'14:00',a:'Último café si lo deseas.'},{t:'17:00',a:'Comida · {comida}.',meal:'comida'},{t:'20:00',a:'Cena · {cena}.',meal:'cena'}];\n      SCHEDULE[1]=[{t:'5:45',a:'Despertar. Levotiroxina + agua.'},{t:'6:45',a:'Café #1 + creatina + colágeno.'},{t:'7:00',a:'Gym · Push.'},{t:'8:15',a:'Desayuno · {desayuno} + omega-3.',meal:'desayuno'},{t:'9:00',a:'Oficina.'},{t:'14:00',a:'Café #3 — último del día.'},{t:'17:00',a:'Comida · {comida}.',meal:'comida'},{t:'19:00',a:'Squash.'},{t:'20:30',a:'Cena · {cena}.',meal:'cena'}];\n    }\n    if(typeof renderTrainingWeek==='function') renderTrainingWeek();\n    if(typeof renderSchedule==='function' && document.getElementById('schedulePage')?.classList.contains('active')) renderSchedule();\n  }catch(e){console.error('revamp final week fix',e)}\n})();\n</script>`;
  if(!html.includes('revamp-final-week-fix')) html=html.replace('</body>',runtimeFix+'</body>');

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
        const headers=new Headers(r.headers);headers.delete('content-length');
        const transformed=new Response(html,{status:r.status,statusText:r.statusText,headers});
        caches.open(CACHE).then(c=>c.put(e.request,transformed.clone()));
        return transformed;
      }
    }
    const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
