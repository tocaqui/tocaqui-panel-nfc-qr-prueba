/** TOCAQUI V78 · Segunda serie visual: 19 plantillas vivas compartidas por editor/página pública.
 * Maquetas: textos/galería/specialties de ejemplo SOLO con options.preview===true.
 * Publicación: nada se hace pasar por experiencia, servicio o reseña real sin configurar.
 */
import {PROFILE_CATEGORIES} from './profile-categories.mjs';
import {referenceTemplateFor} from './profession-series-v78.mjs';
import {sectorFor,sectorIcon,bookingTarget} from './sector-actions.mjs';
import {brandIcon} from './social-brand-v79.mjs';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanHex=s=>/^#[a-fA-F0-9]{6}$/.test(String(s||''))?String(s):'';
const safePhoto=s=>typeof s==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(png|jpg|webp)$/i.test(s)?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+s:'';
const safeLink=s=>/^https:\/\/[^\s<>"']+$/i.test(String(s||''))?String(s):'';
const logo='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const glyphs={
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.8 6.4-4M8.7 13.4l6.4 4"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h4v4h-4zm6 0v3m-6 3h4"/>',
 dots:'<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
 phone:'<path d="M6 2c-2 1-3 5 1 11 4 6 9 9 12 8l3-5-6-3-2 2-5-5 2-2-4-6Z"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 whatsapp:'<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.3-4.3A8 8 0 1 1 20 11.5Z"/><path d="M9 8c1 4 3.4 6.2 7 7l1-2-2-1-1 1-3-3 1-1-1-2-2 1Z"/>',
 booking:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18m-11 5h4"/>',
 website:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 6-5 12 0 18m0-18c5 6 5 12 0 18"/>',
 map:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 contact:'<rect x="3" y="4" width="16" height="17" rx="2"/><circle cx="10" cy="10" r="2"/><path d="M6 17c1-4 7-4 8 0M20 8h3m-2-2v4"/>',
 gallery:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m2 19 7-7 4 4 4-5 5 5"/>',
 services:'<path d="m12 2 10 5-10 5L2 7 12 2Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 spark:'<path d="m12 2 2 7 7 3-7 2-2 8-2-8-7-2 7-3 2-7Z"/>',
 star:'<path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/>',
 check:'<path d="m4 12 5 5 11-11"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
 facebook:'<path d="M14 21v-8h4l1-4h-5V7c0-1 1-2 2-2h3V2h-4c-4 0-5 2-5 5v2H7v4h3v8"/>',
 tiktok:'<path d="M14 3v12a5 5 0 1 1-4-5V7m4-4c2 3 4 4 7 4"/>',
 youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z"/>',
 linkedin:'<path d="M4 9v11M4 4v1m6 15V9m0 4c0-5 9-5 9 0v7"/>',
 camera:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7 9 3h6l1 4"/><circle cx="12" cy="14" r="4"/>',
 music:'<path d="M9 18V5l12-3v13M9 8l12-3M9 18c-4-2-8 3-5 5s7-1 5-5Zm12-3c-4-2-8 3-5 5s7-1 5-5Z"/>',
 activity:'<path d="M2 12h4l3-7 4 14 3-7h6"/>',
 book:'<path d="M12 5C8 3 5 3 2 4v16c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-6-1-10 1Zm0 0v16"/>',
 building:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h2m4 0h2m-8 5h2m4 0h2M9 21v-4h6v4"/>',
 shop:'<path d="m3 10 2-7h14l2 7-2 3H5l-2-3Zm2 3v8h14v-8m-10 8v-6h6v6"/>',
 scissors:'<circle cx="5" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><path d="M8 7 22 21M8 17 22 3"/>',
 sparkles:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z"/>',
 chef:'<path d="M5 15c-5-3-1-9 2-8 1-5 8-5 10 0 4-1 8 5 2 8v6H5v-6Zm0 1h14"/>',
 zap:'<path d="m13 2-9 11h7l-1 9 10-12h-7l0-8Z"/>',
 signal:'<path d="M4 9a5 5 0 0 1 0 6m4-9a9 9 0 0 1 0 12m4-15a13 13 0 0 1 0 18"/>',
 wrench:'<path d="M21 5a6 6 0 0 1-7 7L6 21l-3-3 9-8a6 6 0 0 1 7-7l-3 4 2 2 3-4Z"/>',
 heart:'<path d="M20 4a5 5 0 0 0-8 1 5 5 0 0 0-8-1C-1 9 7 16 12 21 17 16 25 9 20 4Z"/>',
 scale:'<path d="M12 2v20M4 7h16m-14 0-4 7h8L6 7Zm12 0-4 7h8l-4-7ZM7 22h10"/>',
 calculator:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M7 7h10M8 12h2m4 0h2M8 16h2m4 0h2"/>',
 home:'<path d="M2 12 12 3l10 9v9H2v-9Zm6 9v-8h8v8"/>'
};
const legacyIcon=(key,extra='')=>'<svg class="tqv78-icon '+extra+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(glyphs[key]||glyphs.spark)+'</svg>';
const official={person:'user-round',share:'share-2',qr:'qr-code',more:'ellipsis',dots:'ellipsis',phone:'phone',mail:'mail',booking:'calendar-days',website:'globe',map:'map-pin',contact:'contact',gallery:'images',services:'layers',spark:'sparkles',star:'star',check:'check',camera:'camera',music:'music',activity:'activity',book:'book-open',building:'building-2',shop:'store',scissors:'scissors',sparkles:'sparkles',chef:'chef-hat',zap:'zap',signal:'radio-tower',wrench:'wrench',heart:'heart-handshake',scale:'scale',calculator:'calculator',home:'house'};
const mask=(src,extra='')=>'<span aria-hidden="true" class="tqv78-icon tq-sector-icon '+extra+'" style="--tq-icon:url('+src+')"></span>';
const icon=(key,extra='')=>brandIcon(key,'tqv78-icon '+extra)||(official[key]?mask('/identidades/assets/icons/'+official[key]+'.svg',extra):legacyIcon(key,extra));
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
 const header='<header class="tqv78-head"><div class="tqv78-brand"><img src="'+logo+'" alt="TOCAQUI" width="200" height="58"></div><div class="tqv78-head-tools">'+
 [['share','Compartir perfil'],['qr','Mostrar QR'],['more','Más opciones']].map(([kind,label])=>'<button type="button" data-pro-action="'+kind+'" aria-label="'+label+'">'+icon(kind)+'</button>').join('')+'</div></header>';
 const hero='<section class="tqv78-hero"><div class="tqv78-identity"><div class="tqv78-avatar">'+avatar+'<i aria-hidden="true"></i></div><div class="tqv78-title"><p class="tqv78-kicker">'+E(t.category)+'</p><h1>'+E(name)+'</h1><p>'+E(title)+E(businessLabel)+'</p><span class="tqv78-subject">'+sectorGlyph+' Servicios profesionales</span></div></div><div class="tqv78-hero-art"><div class="tqv78-device"><img class="tqv78-mock-official" src="'+logo+'" alt="TOCAQUI" loading="lazy"></div><div class="tqv78-nfc"><img class="tqv78-mock-official" src="'+logo+'" alt="TOCAQUI" loading="lazy"></div></div></section>';
 const actions='<nav class="tqv78-actions" aria-label="Acciones de la tarjeta">'+navActions.map(([label,kind],i)=>'<button type="button" data-pro-action="'+E(kind)+'" class="tqv78-action '+(kind===t.action?'tqv78-action-special':'')+'">'+icon(actionIcon(kind))+'<span>'+E(label)+'</span></button>').join('')+'</nav>';
 const aboutCard='<section class="tqv78-panel tqv78-about"><div class="tqv78-about-text"><h2>'+icon('person')+' Sobre mí</h2><p>'+E(about||(preview?t.hero:'Contáctame para conocer mi experiencia y servicios.'))+'</p></div><div class="tqv78-about-visual">'+
 (galleryPaths[0]?'<img src="'+E(galleryPaths[0])+'" alt="Trabajo de '+E(name)+'" loading="lazy">':'<div class="tqv78-visual-symbol">'+sectorGlyph+'</div>')+'</div></section>';
 const serviceContent=serviceTitles.length?serviceTitles.map((s,i)=>'<article class="tqv78-service-card">'+(i===0?sectorGlyph:icon(i===1?'spark':i===2?'services':'check'))+'<strong>'+E(s)+'</strong></article>').join(''):
 '<p class="tqv78-empty">Consulta los servicios disponibles directamente con este profesional.</p>';
 const services='<section class="tqv78-panel" id="tqp-servicios"><h2>'+icon('services')+' '+E(t.section)+'</h2><div class="tqv78-services-grid">'+serviceContent+'</div></section>';
 const gallery=galleryVisible?'<section class="tqv78-panel tqv78-gallery-panel" id="tqp-galeria"><div class="tqv78-panel-title"><h2>'+icon('gallery')+' '+E(t.portfolioLabel)+'</h2><span>'+ (galleryPaths.length?'Fotografías reales':'Vista ilustrativa')+'</span></div><div class="tqv78-gallery-grid">'+
 (galleryPaths.length?galleryPaths.map((url,i)=>'<figure><img loading="lazy" src="'+E(url)+'" alt="'+E(galleryTitles[i]||'Trabajo '+(i+1))+'"><figcaption>'+E(galleryTitles[i]||'')+'</figcaption></figure>').join(''):
 t.portfolioTitles.map((text,i)=>'<div class="tqv78-gallery-demo">'+icon(i%2?t.icon:'gallery')+'<span>'+E(galleryTitles[i]||text)+'</span></div>').join(''))+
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
 const footer='<footer class="tqv78-footer"><img src="'+logo+'" alt="TOCAQUI" loading="lazy"><p>Toca y conecta</p></footer>'+
 '<button type="button" class="tqv78-final-cta" data-pro-action="'+E(t.action)+'">'+icon(actionIcon(t.action))+' '+E(mainCTA)+' →</button>';
 return '<article class="tqv78-card tqv78-look-'+E(t.look)+' tqv78-rubro-'+E(categoryId)+'" data-profession-profile data-preview="'+(preview?'1':'0')+'" data-rubro="'+E(categoryId)+'" style="'+accentStyle+'">'+
 (preview?'<div class="tqv78-demo-warning">DISEÑO DE REFERENCIA · '+E(t.name)+' · Datos ilustrativos, no publicados</div>':'')+
 '<div class="tqv78-glow"></div>'+header+hero+'<p class="tqv78-intro">'+E(intro||'Presentación profesional y servicios de contacto.')+'</p>'+actions+agendaSection+aboutCard+services+professionalDetails+gallery+specialtiesHTML+quickSection+hoursHTML+reviews+contact+footer+'<div class="tqp-toast" role="status" aria-live="polite" hidden></div>'+ '</article>';
}