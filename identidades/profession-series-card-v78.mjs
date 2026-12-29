/** TOCAQUI V78 · Segunda serie visual: 19 plantillas vivas compartidas por editor/página pública.
 * Maquetas: textos/galería/specialties de ejemplo SOLO con options.preview===true.
 * Publicación: nada se hace pasar por experiencia, servicio o reseña real sin configurar.
 */
import {PROFILE_CATEGORIES} from './profile-categories.mjs';
import {referenceTemplateFor} from './profession-series-v78.mjs';
import {sectorFor,sectorIcon,bookingTarget} from './sector-actions.mjs';
import {brandIcon} from './social-brand-v79.mjs';
import {originalMask,originalIcon} from './profile-icon-v92.mjs';
import {editorialFor} from './editorial-v94.mjs?v=editorial96';
import {designFor,sectorPrimary} from './sector-design-v96.mjs?v=editorial96';
import {BARBER_DEMO_SERVICES} from './barber-demo-v93.mjs';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanHex=s=>/^#[a-fA-F0-9]{6}$/.test(String(s||''))?String(s):'';
const safePhoto=s=>typeof s==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(png|jpg|webp)$/i.test(s)?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+s:'';
const safeLink=s=>/^https:\/\/[^\s<>"']+$/i.test(String(s||''))?String(s):'';
const logo='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const profileLogo='/branding-v3/perfil-logo.svg';
const mask=(src,extra='')=>originalMask(src,'tqv78-icon '+extra);
const icon=(key,extra='')=>originalIcon(key,'tqv78-icon '+extra);
const strip=x=>String(x||'').trim();
const validList=(s,max)=>Array.isArray(s)?s.map(strip).filter(Boolean).slice(0,max):[];
const actionIcon=x=>({booking:'booking',whatsapp:'whatsapp',website:'website',gallery:'gallery',map:'map',services:'services',share:'share',vcard:'contact'}[x]||x);
export function referenceSeriesMarkup(info,categoryId,options={}){
 const t=referenceTemplateFor(categoryId);if(!t)return '';
 const preview=options.preview===true,sector=sectorFor(categoryId);const sectorGlyph=sector?mask(sectorIcon(categoryId)):icon(t.icon);
 const c=info?.presentationContent||info?.presentation_content||{};
 const name=strip(info?.name||info?.display_name)||(preview?'Nombre del profesional':'Profesional');
 const title=strip(info?.headline)||(preview?t.category:t.name);
 const company=strip(info?.company),businessLabel=company?' · '+company:'';
 const intro=strip(c.professionIntro||info?.intro)||(preview?t.hero:'');
 const about=strip(c.professionAbout||info?.intro)||(preview?t.hero:'');
 const accent=cleanHex(info?.accent||info?.accent_color)||t.accent;
 const phone=strip(info?.phone),email=strip(info?.email),whatsapp=/^\+?[0-9 ().-]{8,24}$/.test(strip(info?.whatsapp||phone))&&strip(info?.whatsapp||phone).replace(/\D/g,'').length>=8?strip(info?.whatsapp||phone):'';
 const web=safeLink(info?.website),booking=safeLink(info?.bookingUrl||info?.booking_url),address=strip(info?.address);
 const portrait=safePhoto(info?.portraitPath||info?.portrait_path);
 const galleryPaths=Array.isArray(info?.galleryPaths||info?.gallery_paths)?(info.galleryPaths||info.gallery_paths).map(safePhoto).filter(Boolean).slice(0,6):[];
 const serviceTitles=validList(c.professionServices,4);if(preview&&!serviceTitles.length)serviceTitles.push(...(sector?.services||t.services));
 const specialties=validList(c.professionSpecialties,4);if(preview&&!specialties.length)specialties.push(...t.specialties);
 const galleryTitles=validList(c.professionGalleryTitles,6);
 const galleryVisible=preview||galleryPaths.length>0;
 const hours=strip(c.professionHours||(info?.details||{}).hours)||(preview?'Consulta la disponibilidad antes de reservar.':'');
 const review=strip(c.professionReviewQuote),reviewName=strip(c.professionReviewAuthor),reviewScore=Number(c.professionReviewScore);
 const mainCTA=strip(c.professionPrimaryCta)||(t.cta);const agendaLabel=sector?.label||'Consultar disponibilidad';const agendaReady=!!booking;const agendaAction=preview||agendaReady||whatsapp;
 const quick=t.quick.map(([label,kind],i)=>({label:strip(c.professionQuickLabels?.[i])||label,kind}));
 const accentStyle='--tqv78-accent:'+accent+';--tqv78-second:'+t.secondary+';';
 const social=info?.socials||info?.social_links||{};
 const socials=[['WhatsApp','whatsapp',!!whatsapp,''],['Llamar','phone',!!phone,''],['Correo','mail',!!email,''],
 ['Instagram','instagram',!!safeLink(social.instagram),safeLink(social.instagram)],['Facebook','facebook',!!safeLink(social.facebook),safeLink(social.facebook)],
 ['TikTok','tiktok',!!safeLink(social.tiktok),safeLink(social.tiktok)],['LinkedIn','linkedin',!!safeLink(social.linkedin),safeLink(social.linkedin)],['YouTube','youtube',!!safeLink(social.youtube),safeLink(social.youtube)],
 ['Spotify','spotify',!!safeLink(social.spotify),safeLink(social.spotify)],['X','x',!!safeLink(social.x),safeLink(social.x)]];
 const navActions=[['WhatsApp','whatsapp',!!whatsapp],['Llamar','phone',!!phone],['Correo','mail',!!email],[t.action==='booking'&&!preview&&!agendaReady?'Consultar disponibilidad':mainCTA,t.action,t.action==='booking'?agendaAction:t.action==='website'?!!web:!!whatsapp],['Ubicación','map',!!address],['Compartir perfil','share',true]].filter(x=>preview||x[2]);
 const avatar=portrait?'<img src="'+E(portrait)+'" alt="Fotografía de '+E(name)+'" loading="eager">':'<span class="tqv78-initial">'+E(name.charAt(0).toUpperCase())+'</span>';
 const header='<header class="tqv78-head"><div class="tqv78-brand"><img src="'+profileLogo+'" alt="TOCAQUI Perfil" width="200" height="58"></div><div class="tqv78-head-tools">'+
 [['share','Compartir perfil'],['qr','Mostrar QR'],['more','Más opciones']].map(([kind,label])=>'<button type="button" data-pro-action="'+kind+'" aria-label="'+label+'">'+icon(kind)+'</button>').join('')+'</div></header>';
 const hero='<section class="tqv78-hero"><div class="tqv78-identity"><div class="tqv78-avatar">'+avatar+'</div><div class="tqv78-title"><p class="tqv78-kicker">'+E(t.category)+'</p><h1>'+E(name)+'</h1><p>'+E(title)+E(businessLabel)+'</p><span class="tqv78-subject">'+sectorGlyph+' Servicios profesionales</span></div></div><div class="tqv78-hero-art"><div class="tqv78-device"><img class="tqv78-mock-official" src="'+logo+'" alt="TOCAQUI" loading="lazy"></div><div class="tqv78-nfc"><img class="tqv78-mock-official" src="'+logo+'" alt="TOCAQUI" loading="lazy"></div></div></section>';
 const actions='<nav class="tqv78-actions" aria-label="Acciones de la tarjeta">'+navActions.map(([label,kind],i)=>'<button type="button" data-pro-action="'+E(kind)+'" class="tqv78-action '+(kind===t.action?'tqv78-action-special':'')+'">'+icon(actionIcon(kind))+'<span>'+E(label)+'</span></button>').join('')+'</nav>';
 const aboutCard='<section class="tqv78-panel tqv78-about"><div class="tqv78-about-text"><h2>'+icon('person')+' Sobre mí</h2><p>'+E(about||(preview?t.hero:'Contáctame para conocer mi experiencia y servicios.'))+'</p></div><div class="tqv78-about-visual">'+
 (galleryPaths[0]?'<img src="'+E(galleryPaths[0])+'" alt="Trabajo de '+E(name)+'" loading="lazy">':'<div class="tqv78-visual-symbol">'+sectorGlyph+'</div>')+'</div></section>';
 const serviceContent=serviceTitles.length?serviceTitles.map((s,i)=>'<article class="tqv78-service-card">'+(i===0?sectorGlyph:icon(i===1?'spark':i===2?'services':'check'))+'<strong>'+E(s)+'</strong></article>').join(''):
 '<p class="tqv78-empty">Consulta los servicios disponibles directamente con este profesional.</p>';
 const services='<section class="tqv78-panel" id="tqp-servicios"><h2>'+icon('services')+' '+E(t.section)+'</h2><div class="tqv78-services-grid">'+serviceContent+'</div></section>';
 const gallery=galleryVisible?'<section class="tqv78-panel tqv78-gallery-panel" id="tqp-galeria"><div class="tqv78-panel-title"><h2>'+icon('gallery')+' '+E(t.portfolioLabel)+'</h2><span>'+ (galleryPaths.length?'Fotografías reales':'Vista ilustrativa')+'</span></div><div class="tqv78-gallery-grid">'+
 (galleryPaths.length?galleryPaths.map((url,i)=>'<figure><img loading="lazy" src="'+E(url)+'" alt="'+E(galleryTitles[i]||'Trabajo '+(i+1))+'"><figcaption>'+E(galleryTitles[i]||'')+'</figcaption></figure>').join(''):
 t.portfolioTitles.map((text,i)=>'<div class="tqv78-gallery-demo">'+(i%2?sectorGlyph:icon('gallery'))+'<span>'+E(galleryTitles[i]||text)+'</span></div>').join(''))+
 '</div></section>':'';
 const specialtiesHTML=specialties.length?'<section class="tqv78-panel tqv78-specialty"><h2>'+icon('spark')+' '+E(t.specialtiesLabel)+'</h2><div>'+specialties.map(s=>'<span>'+icon('check')+' '+E(s)+'</span>').join('')+'</div></section>':'';
 const hoursHTML=hours?'<div class="tqv78-hours">'+icon('booking')+' '+E(hours)+'</div>':'';
 const quickItems=t.quick.map(([name,kind],i)=>({label:kind==='booking'&&!preview&&!agendaReady?'Consultar disponibilidad':strip(c.professionQuickLabels?.[i])||name,kind})).filter(x=>preview||({booking:agendaAction,website:!!web,whatsapp:!!whatsapp,map:!!address,gallery:galleryPaths.length>0,services:serviceTitles.length>0}[x.kind]));
 const quickSection='<section class="tqv78-panel tqv78-quick-panel"><h2>'+icon('spark')+' Accesos rápidos</h2><div class="tqv78-quick-grid">'+quickItems.map(({label,kind},i)=>
 '<button type="button" data-pro-action="'+E(kind)+'" class="'+(i===0?'featured':'')+'">'+icon(actionIcon(kind))+'<strong>'+E(label)+'</strong></button>').join('')+'</div></section>';

 const agendaSection=agendaAction?'<section class="tq-sector-agenda"><div class="tq-sector-agenda-icon">'+icon('booking')+'</div><div><h2>'+E(agendaLabel)+'</h2><p>'+E(preview||bookingTarget(booking)?'Selecciona servicio, profesional y horario.':booking?'Consulta la agenda publicada por el profesional.':'Consulta los horarios directamente con el profesional.')+'</p></div><button type="button" data-pro-action="booking">'+E(preview||agendaReady?'Ver agenda':'Consultar')+' <span aria-hidden="true">›</span></button></section>':'';
 const reviews=review?'<section class="tqv78-panel tqv78-review"><h2>'+icon('star')+' Opiniones de clientes</h2><div class="tqv78-review-content">'+(reviewScore>=1&&reviewScore<=5?'<strong>★ '+E(String(reviewScore))+' / 5</strong>':'')+'<blockquote>“'+E(review)+'”'+(reviewName?'<cite>'+E(reviewName)+'</cite>':'')+'</blockquote></div></section>':
 (preview?'<section class="tqv78-panel tqv78-review tqv78-empty-review"><h2>'+icon('star')+' Opiniones de clientes</h2><p>Agrega una reseña real, autorizada y verificable para mostrarla aquí.</p></section>':'');
 const detailValues=info?.details||info?.detail_fields||{};
 const categoryFields=(PROFILE_CATEGORIES.find(x=>x.id===categoryId)?.fields||[]).filter(x=>x.id!=='hours');
 const detailRows=categoryFields.filter(x=>preview||strip(detailValues[x.id])).map(x=>'<div class="tq-sector-detail"><span>'+E(x.label)+'</span><strong>'+E(strip(detailValues[x.id])||'Por configurar')+'</strong></div>').join('');
 const professionalDetails=detailRows?'<section class="tqv78-panel tq-sector-details"><h2>'+icon('contact')+' Información profesional</h2>'+detailRows+'</section>':'';
 const contactItems=[phone?'<button type="button" data-pro-action="phone">'+icon('phone')+' '+E(phone)+'</button>':'',email?'<button type="button" data-pro-action="mail">'+icon('mail')+' '+E(email)+'</button>':'',address?'<button type="button" data-pro-action="map">'+icon('map')+' '+E(address)+'</button>':''].filter(Boolean);
 const contact='<div class="tqv78-bottom-grid"><section class="tqv78-panel tqv78-contact"><h2>'+icon('contact')+' Contacto directo</h2>'+ (contactItems.length?contactItems.join(''):'<p>Información de contacto disponible al configurar la ficha.</p>')+'</section>'+
 '<section class="tqv78-panel tqv78-social"><h2>'+icon('share')+' Redes y plataformas</h2><div class="tqv78-social-buttons">'+socials.filter(x=>preview||x[2]).map(([label,kind,active,href])=>href?'<a href="'+E(href)+'" target="_blank" rel="noopener noreferrer" title="'+E(label)+'" aria-label="'+E(label)+'">'+(brandIcon(kind,'tqv78-icon')||icon(kind))+'</a>':'<button type="button" title="'+E(label)+'" aria-label="'+E(label)+'" class="'+(!active?'tqv78-disabled':'')+'" '+(!active?'disabled':'data-pro-action="'+kind+'"')+'>'+(brandIcon(kind,'tqv78-icon')||icon(kind))+'</button>').join('')+'</div>'+
 '<button type="button" data-pro-action="vcard" class="tqv78-save">'+icon('contact')+' Guardar contacto (vCard)</button></section></div>';
 const footer='<footer class="tqv78-footer"><img src="'+profileLogo+'" alt="TOCAQUI Perfil" loading="lazy"><p>Toca y conecta</p></footer>'+
 '<button type="button" class="tqv78-final-cta" data-pro-action="'+E(t.action)+'">'+icon(actionIcon(t.action))+' '+E(mainCTA)+' →</button>';
 // Professional identities share the profile and native TOCAQUI reservation system.
 const ed=editorialFor(categoryId);
 if(ed){
  const demo=preview&&options.demo===true,target=bookingTarget(booking),nativeAgenda=!!target&&!target.professional?.invalid;
  const displayName=demo?ed.name:name,displayTitle=demo?ed.title:title,displayCompany=demo?ed.company:company;
  const displayPortrait=demo?'<img src="/identidades/assets/demo/'+categoryId+'-editorial.jpg" alt="Retrato ilustrativo" loading="eager">':avatar;
  const lead=demo?ed.intro:intro,ownServices=demo?ed.services:serviceTitles.map(name=>({name}));
  const d=designFor(categoryId),scene='/identidades/assets/sector/'+categoryId+'-cover.jpg';
  const contactKind=whatsapp?'whatsapp':email?'mail':phone?'phone':'';
  const showAgenda=preview||nativeAgenda;
  const main=sectorPrimary(categoryId,{demo,preview,native:nativeAgenda,contact:contactKind,gallery:galleryPaths.length>0,web:!!web,spotify:!!safeLink(social.spotify),youtube:!!safeLink(social.youtube),services:ownServices.length>0});
  const primaryKind=main?.kind||'',primaryLabel=main?.label||(primaryKind==='booking'?ed.cta:'');
  const bookLabel=d.primary==='booking'?d.primaryLabel:ed.cta;
  const action=(kind,label,cls='',subject='')=>'<button type="button" class="'+cls+'" data-pro-action="'+kind+'"'+(subject?' data-pro-subject="'+E(subject)+'"':'')+'>'+icon(kind==='catalog'?'shop':kind==='inquiry-demo'?'mail':kind)+'<span>'+E(label)+'</span><span aria-hidden="true">›</span></button>';
  const leadAction=main&&primaryKind!=='booking'?'<div class="tq-rich-main">'+action(primaryKind,primaryLabel,'tq-ed-primary',main.subject)+'</div>':'';
  const agenda=showAgenda?'<section class="tq-sector-agenda tq-ed-agenda" aria-label="Agenda TOCAQUI">'+action('booking',bookLabel,'tq-ed-primary'+(main&&primaryKind!=='booking'?' tq-rich-booking-secondary':''))+'<p class="tq-ed-agenda-note">'+E(demo?'Agenda TOCAQUI · ejemplo sin reserva real':nativeAgenda?'Selecciona servicio, profesional y horario.':'Vincula la agenda de TOCAQUI para habilitar reservas.')+'</p></section>':'';
  let quick=[];
  if(primaryKind!=='services'&&(ownServices.length||nativeAgenda))quick.push(['services',d.secondary]);
  if(primaryKind!=='gallery'&&galleryPaths.length)quick.push(['gallery',d.layout==='portfolio'?'Ver trabajos':'Ver galería']);
  if(address)quick.push(['map',d.layout==='care'?'Cómo llegar':'Ubicación']);
  if(web&&primaryKind!=='website'&&primaryKind!=='catalog')quick.push(['website',d.layout==='executive'?'Sitio de la empresa':'Sitio web']);
  if(d.layout==='stage'&&safeLink(social.youtube)&&primaryKind!=='youtube')quick.push(['youtube','Ver videos']);
  const secondary=quick.length?'<div class="tq-rich-quick" aria-label="Acciones del rubro">'+quick.slice(0,3).map(([kind,label])=>action(kind,label,'tq-rich-quick-button')).join('')+'</div>':'';
  const previewChannel=({stage:'spotify',executive:'linkedin',technical:'phone',care:'phone',academy:'mail',market:'instagram',portfolio:'instagram',tasting:'instagram',program:'instagram',studio:'instagram'})[d.layout];
  const visible=socials.filter(x=>x[1]!==primaryKind&&(x[2]||preview&&['whatsapp',previewChannel].includes(x[1])));
  const contactLink=([label,kind,active,href])=>href?'<a href="'+E(href)+'" target="_blank" rel="noopener noreferrer" class="tq-ed-contact-action" aria-label="'+E(label)+'">'+icon(kind)+'<span>'+E(label)+'</span></a>':'<button type="button" class="tq-ed-contact-action" aria-label="'+E(label)+'" '+(active?'data-pro-action="'+kind+'"':'disabled')+'>'+icon(kind)+'<span>'+E(label)+'</span></button>';
  const contactNav='<nav class="tq-ed-contact tqv78-contact" aria-label="Contacto y redes">'+visible.map(contactLink).join('')+contactLink(['Guardar contacto','vcard',true,''])+'</nav>';
  const cover='<div class="tq-rich-cover"><img src="'+E(scene)+'" alt="Ambientación referencial del rubro" loading="eager"><span>Imagen referencial del rubro</span></div>';
  const galleryBlock=galleryPaths.length?gallery.replace(E(t.portfolioLabel),E(d.layout==='portfolio'?d.primaryLabel.replace(/^Ver /,''):t.portfolioLabel)):demo&&d.primary==='gallery'?'<section id="tqp-galeria" class="tq-rich-showcase"><h2>'+E(d.primaryLabel.replace(/^Ver /,''))+'</h2><div class="tq-rich-project-grid">'+({fotografia:['Retrato editorial','Fotografía de producto'],arquitectura:['Residencia contemporánea','Diseño interior'],inmobiliaria:['Vista panorámica','Interior residencial'],chef:['Menú Nikkei','Cena privada']}[categoryId]||['Muestra del rubro']).map((label,i)=>'<figure><img src="/identidades/assets/demo/'+categoryId+'-work-'+(i+1)+'.jpg" alt="'+E(label)+' · imagen ilustrativa" loading="lazy"><figcaption>'+E(label)+'</figcaption></figure>').join('')+'</div><p class="tq-ed-muted">Portafolio ilustrativo · no corresponde a trabajos ni propiedades reales.</p></section>':'';
  const rows=ownServices.map(s=>'<article class="tq-ed-service"><div><strong>'+E(s.name)+'</strong>'+(s.description||s.duration?'<small>'+E(s.description||s.duration+' min')+'</small>':'')+'</div>'+(s.price!=null?'<b>'+E(new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'}).format(s.price))+'</b>':demo?'<b>Consultar</b>':'')+'</article>').join('');
  const list='<section class="tq-ed-section tq-rich-services" id="tqp-servicios"><div class="tq-rich-section-heading">'+icon(d.icon)+'<div><p>ESPECIALIDADES</p><h2>'+E(d.section)+'</h2></div></div><div data-editorial-services-list>'+ (rows||'<p class="tq-ed-muted">Consulta los servicios disponibles con el profesional.</p>')+'</div>'+(demo?'<p class="tq-ed-muted">Valores ilustrativos, no constituyen una oferta.</p>':'')+'</section>';
  return '<article class="tqv78-card tqv78-rubro-'+E(categoryId)+' tq-editorial" data-editorial-template data-sector-layout="'+E(d.layout)+'" data-sector-primary="'+E(primaryKind)+'" data-sector-primary-label="'+E(primaryLabel)+'" data-profession-profile data-preview="'+(preview?'1':'0')+'" data-rubro="'+E(categoryId)+'">'+(preview?'<div class="tqv78-demo-warning">'+E(demo?'Perfil de muestra · Datos ilustrativos, no publicados':'Vista previa privada')+'</div>':'')+header+
   '<p class="tq-ed-kicker">'+sectorGlyph+' '+E(ed.group)+'</p>'+cover+'<section class="tq-ed-hero"><div class="tqv78-avatar tq-ed-avatar">'+displayPortrait+'</div><div class="tq-ed-identity">'+(displayCompany?'<p class="tq-ed-company">'+E(displayCompany)+'</p>':'')+'<h1>'+E(displayName)+'</h1><p class="tq-ed-role">'+E(displayTitle)+'</p></div></section>'+
   (lead?'<p class="tq-ed-intro">'+E(lead)+'</p>':'')+'<div class="tq-rich-actions">'+leadAction+agenda+secondary+'</div>'+
   (['care','executive'].includes(d.layout)&&!demo?professionalDetails+hoursHTML:'')+
   (['portfolio','tasting'].includes(d.layout)?galleryBlock:'')+list+
   (['portfolio','tasting'].includes(d.layout)?'':galleryBlock)+
   (!demo&&about&&about!==intro?'<section class="tq-ed-section"><h2>Sobre mí</h2><p class="tq-ed-muted">'+E(about)+'</p></section>':'')+(!demo?specialtiesHTML+(['care','executive'].includes(d.layout)?'':professionalDetails+hoursHTML):'')+(review?reviews:'')+contactNav+
   '<footer class="tq-ed-footer"><img src="'+profileLogo+'" alt="TOCAQUI Perfil" loading="lazy"><span>tocaqui.store</span></footer><div class="tqp-toast" role="status" aria-live="polite" hidden></div></article>';
 }
 // Barbería has a dedicated editorial skin without a separate data model or booking flow.
 if(categoryId==='barberia'){
  const demo=preview&&options.demo===true;
  const displayName=demo?'Martín Rojas':name,displayTitle=demo?'Barbero profesional · Especialista en degradados':title;
  const displayPortrait=demo&&!portrait?'<img src="/identidades/assets/demo/barbero-1.jpg" alt="Retrato ilustrativo del barbero" loading="eager">':avatar;
  const detailsAddress=demo?'Santiago, Chile':address;
  const introText=demo?'Cortes de precisión, asesoría de estilo y cuidado de barba.':intro;
  const aboutText=demo?'':(about&&about!==intro?about:'');
  const ownServices=demo?BARBER_DEMO_SERVICES:serviceTitles.map(name=>({name}));
  const fmtPrice=v=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'}).format(v);
  const serviceRows=ownServices.map((svc,i)=>'<article class="tq-barber-service"><span class="tq-barber-service-icon">'+icon(i===2?'spark':'scissors')+'</span><div class="tq-barber-service-name"><strong>'+E(svc.name)+'</strong>'+(svc.duration?'<small>'+E(svc.duration)+' min</small>':'')+'</div>'+(svc.price!=null?'<strong class="tq-barber-price">'+E(fmtPrice(svc.price))+'</strong>':'')+'</article>').join('');
  const barberTarget=bookingTarget(booking),barberNative=!!barberTarget&&!barberTarget.professional?.invalid;
  const bookingLabel=demo||preview||barberNative?'Reservar hora':'Consultar disponibilidad';
  const barberAgenda=(preview||barberNative)?'<section class="tq-sector-agenda tq-barber-agenda" aria-label="Agenda"><button type="button" class="tq-barber-book" data-pro-action="booking">'+icon('booking')+'<span>'+E(bookingLabel)+'</span><span class="tq-barber-chevron" aria-hidden="true">›</span></button><p class="tq-barber-agenda-note">'+E(demo?'Elige servicio, profesional y horario · ejemplo':barberNative?'Selecciona servicio, profesional y horario.':'Vincula la agenda de TOCAQUI para habilitar reservas.')+ '</p></section>':(whatsapp||email||phone)?'<div class="tq-barber-contact-primary"><button type="button" class="tq-barber-book" data-pro-action="'+(whatsapp?'whatsapp':email?'mail':'phone')+'">'+icon(whatsapp?'whatsapp':email?'mail':'phone')+'<span>Consultar disponibilidad</span><span class="tq-barber-chevron" aria-hidden="true">›</span></button></div>':'';
  const socialButton=([label,kind,active,href],compact=false)=>{
   const cls=compact?'tq-barber-social-icon':'tq-barber-contact-action';
   const content=icon(kind)+(compact?'':'<span>'+E(label)+'</span>');
   if(href)return '<a class="'+cls+'" href="'+E(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+E(label)+'" title="'+E(label)+'">'+content+'</a>';
   return '<button type="button" class="'+cls+'" aria-label="'+E(label)+'" title="'+E(label)+'" '+(active?'data-pro-action="'+E(kind)+'"':'disabled')+'>'+content+'</button>';
  };
  const primaryContacts=socials.filter(x=>['whatsapp','instagram','phone','mail'].includes(x[1])&&(x[2]||(preview&&['whatsapp','instagram'].includes(x[1]))));
  const remaining=socials.filter(x=>!['whatsapp','instagram','phone','mail'].includes(x[1])&&(x[2]||preview));
  const contactBar='<nav class="tq-barber-contact tqv78-contact" aria-label="Contacto directo">'+primaryContacts.map(x=>socialButton(x)).join('')+(web?'<button class="tq-barber-contact-action" type="button" data-pro-action="website">'+icon('website')+'<span>Sitio web</span></button>':'')+'</nav>';
  const barServices='<section class="tq-barber-section" id="tqp-servicios"><h2>'+icon('scissors')+' Servicios</h2><div data-barber-services-list class="tq-barber-services">'+(serviceRows||'<p class="tq-barber-muted">Consulta los servicios disponibles con el profesional.</p>')+'</div>'+(demo?'<p class="tq-barber-smallnote">Precios ilustrativos, no constituyen una oferta.</p>':'')+'</section>';
  const barDetails=!demo&&professionalDetails?professionalDetails:'';
  return '<article class="tqv78-card tqv78-rubro-barberia tq-barber" data-barber-template data-sector-layout="studio" data-sector-primary="'+(preview||barberNative?'booking':whatsapp?'whatsapp':email?'mail':phone?'phone':'')+'" data-sector-primary-label="'+E(bookingLabel)+'" data-profession-profile data-preview="'+(preview?'1':'0')+'" data-rubro="barberia">'+
   (preview?'<div class="tqv78-demo-warning">BARBERÍA · '+(demo?'Datos ilustrativos, no publicados':'Vista previa privada')+'</div>':'')+header+'<div class="tq-rich-cover"><img src="/identidades/assets/sector/barberia-cover.jpg" alt="Ambientación referencial del rubro"><span>Imagen referencial del rubro</span></div>'+
   '<section class="tq-barber-hero"><div class="tqv78-avatar tq-barber-avatar">'+displayPortrait+'</div><p class="tq-barber-kicker">Barbería · Profesional</p><h1>'+E(displayName)+'</h1><p class="tq-barber-headline">'+E(displayTitle)+'</p>'+(!demo&&company?'<p class="tq-barber-company">'+E(company)+'</p>':'')+
   (detailsAddress?'<button type="button" class="tq-barber-location" data-pro-action="map">'+icon('map')+'<span>'+E(detailsAddress)+'</span></button>':'')+'</section>'+
   barberAgenda+'<div class="tq-rich-quick"><button type="button" class="tq-rich-quick-button" data-pro-action="services">'+icon('scissors')+'<span>Ver cortes y estilos</span><span aria-hidden="true">›</span></button>'+(galleryPaths.length?'<button type="button" class="tq-rich-quick-button" data-pro-action="gallery">'+icon('gallery')+'<span>Ver galería</span><span aria-hidden="true">›</span></button>':'')+'</div>'+contactBar+(introText?'<p class="tq-barber-intro">'+E(introText)+'</p>':'')+
   barServices+(aboutText?'<section class="tq-barber-section"><h2>'+icon('person')+' Sobre mí</h2><p class="tq-barber-muted">'+E(aboutText)+'</p></section>':'')+
   (galleryPaths.length?gallery:'')+(!demo?specialtiesHTML:'')+barDetails+(!demo?hoursHTML:'')+(review?reviews:'')+
   '<section class="tq-barber-end"><div class="tq-barber-other-socials">'+remaining.map(x=>socialButton(x,true)).join('')+'</div><button type="button" class="tq-barber-vcard" data-pro-action="vcard">'+icon('contact')+' Guardar contacto</button></section>'+
   '<footer class="tq-barber-footer"><img src="'+profileLogo+'" alt="TOCAQUI Perfil" loading="lazy"><span>tocaqui.store</span></footer><div class="tqp-toast" role="status" aria-live="polite" hidden></div></article>';
 }
 return '<article class="tqv78-card tqv78-look-'+E(t.look)+' tqv78-rubro-'+E(categoryId)+'" data-profession-profile data-preview="'+(preview?'1':'0')+'" data-rubro="'+E(categoryId)+'" style="'+accentStyle+'">'+
 (preview?'<div class="tqv78-demo-warning">DISEÑO DE REFERENCIA · '+E(t.name)+' · Datos ilustrativos, no publicados</div>':'')+
 '<div class="tqv78-glow"></div>'+header+hero+'<p class="tqv78-intro">'+E(intro||'Presentación profesional y servicios de contacto.')+'</p>'+actions+agendaSection+aboutCard+services+professionalDetails+gallery+specialtiesHTML+quickSection+hoursHTML+reviews+contact+footer+'<div class="tqp-toast" role="status" aria-live="polite" hidden></div>'+ '</article>';
}