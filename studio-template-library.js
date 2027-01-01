/* Read-only library navigation. It never mutates a template, artwork or TAG. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TocaquiTemplateLibrary=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const FORMATS=Object.freeze({
  'pvc-horizontal':{group:'pvc',label:'PVC horizontal',search:'tarjeta pvc 85.6 x 54 mm horizontal',shape:'landscape'},
  'pvc-vertical':{group:'pvc',label:'PVC vertical',search:'tarjeta pvc 54 x 85.6 mm vertical',shape:'portrait'},
  '10x15':{group:'signs',label:'Letrero 10 × 15',search:'stand letrero 10x15 cm',shape:'portrait'},
  'plaque-8x8':{group:'plaques',label:'Placa 8 × 8',search:'placa adhesiva 8x8 cm cuadrada',shape:'square'},
  'plaque-10x10':{group:'plaques',label:'Placa 10 × 10',search:'placa adhesiva 10x10 cm cuadrada',shape:'square'},
  'plaque-12x12':{group:'plaques',label:'Placa 12 × 12',search:'placa adhesiva 12x12 cm cuadrada',shape:'square'},
  'magnet-horizontal':{group:'magnets',label:'Imán 6 × 4',search:'iman magnetico horizontal 6x4 cm',shape:'landscape'},
  'magnet-square':{group:'magnets',label:'Imán 5 × 5',search:'iman magnetico cuadrado 5x5 cm',shape:'square'}
 });
 const GROUPS=Object.freeze([
  ['all','Todas','grid'],['pvc','Tarjetas PVC','card'],['signs','Letreros','sign'],['plaques','Placas','square'],['magnets','Imanes','magnet'],['custom','Personalizados','square'],['other','Otros','folder']
 ]);
 const THEMES=Object.freeze([
  ['reviews','Google / Reseñas',/\b(google|resen[a-z]*|review[a-z]*|opinion(?:es)?|valoracion[a-z]*|calificacion[a-z]*)\b/],
  ['catalog','Menús / Catálogos',/\b(catalogo[a-z]*|cartas?|menus?|sushi|restaurantes?|gastronomi[a-z]*|comidas?|burgers?|hamburguesas?)\b/],
  ['profile','Presentación / Contacto',/\b(tarjeta personal|presentacion|contacto|identidad|vcard|perfil|profesional[a-z]*)\b/],
  ['reservations','Agenda / Reservas',/\b(agenda[a-z]*|cita[a-z]*|reserva[a-z]*|barber[a-z]*|estetica|peluquer[a-z]*)\b/],
  ['social','Redes sociales',/\b(insta(?:gram)?[0-9]*|facebook[0-9]*|tiktok[0-9]*|whatsapp[0-9]*|youtube[0-9]*|social[a-z]*|segu[ií]r)\b/],
  ['wifi','Wi-Fi',/\b(wifi|wi fi|internet|red invitados)\b/],
  ['payment','Pagos',/\b(pago[a-z]*|paga|cobro[a-z]*|propina[a-z]*|mercado pago|transferencia[a-z]*)\b/],
  ['loyalty','Fidelización',/\b(loyalty|fidelizacion|puntos|sellos|beneficio[a-z]*)\b/],
  ['other','Sin clasificar',null]
 ]);
 function normalize(x){return String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/×/g,'x').replace(/(\d)\s*x\s*(\d)/g,'$1x$2').replace(/\bwi[\s-]*fi\b/g,'wifi').replace(/[^a-z0-9.]+/g,' ').trim()}
 const formatFor=t=>{
  if(Object.hasOwn(FORMATS,t?.category))return FORMATS[t.category];
  const F=typeof module==='object'&&module.exports?require('./studio-custom-formats.js'):globalThis.TocaquiCustomFormats;
  const f=F?.parse(t?.category);
  return f?{group:'custom',label:F.label(f.id),search:F.label(f.id)+' personalizado',shape:f.widthMm===f.heightMm?'square':f.widthMm>f.heightMm?'landscape':'portrait'}:{group:'other',label:'Otro formato',search:String(t?.category||''),shape:'square'};
 };
 const groupFor=t=>formatFor(t).group;
 const themeFor=t=>{const n=normalize(t?.name);return THEMES.find(([,label,re])=>re?.test(n))?.[0]||'other'};
 const themeLabel=t=>THEMES.find(([id])=>id===themeFor(t))?.[1]||'Sin clasificar';
 const stamp=t=>{const raw=t?.updatedAt??t?.createdAt;return typeof raw==='number'&&Number.isFinite(raw)?raw:Number.isFinite(Date.parse(raw))?Date.parse(raw):0};
 function matchTemplates(rows,{group='all',format='all',theme='all',search='',order='recent',savedId=''}={}){
  const tokens=normalize(search).split(/\s+/).filter(Boolean);
  return (rows||[]).map((item,index)=>({item,index})).filter(({item:t})=>{
   if(group!=='all'&&groupFor(t)!==group)return false;
   if(format!=='all'&&t.category!==format)return false;
   if(theme!=='all'&&themeFor(t)!==theme)return false;
   const f=formatFor(t),haystack=normalize([t.name,t.category,f.label,f.search,themeLabel(t),themeFor(t)==='catalog'?'menu menus carta cartas catalogo catalogos':''].join(' '));
   return tokens.every(x=>haystack.includes(x));
  }).sort((a,b)=>order==='name'?String(a.item.name||'').localeCompare(String(b.item.name||''),'es',{sensitivity:'base',numeric:true})||a.index-b.index:
   Number(b.item.id===savedId)-Number(a.item.id===savedId)||stamp(b.item)-stamp(a.item)||a.index-b.index).map(x=>x.item);
 }
 function pageOf(rows,page=1,size=8){const total=rows.length,pages=Math.max(1,Math.ceil(total/size)),current=Math.max(1,Math.min(pages,Number(page)||1));return {items:rows.slice((current-1)*size,current*size),page:current,pages,total,start:total?(current-1)*size+1:0,end:Math.min(current*size,total)}}
 return Object.freeze({FORMATS,GROUPS,THEMES,normalize,formatFor,groupFor,themeFor,themeLabel,matchTemplates,pageOf});
});
