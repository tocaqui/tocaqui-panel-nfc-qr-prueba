/** TOCAQUI V77 · 10 fichas profesionales interactivas: mismo HTML en preview y público.
 * Los ejemplos gráficos NUNCA se guardan como datos del cliente.
 */
import {professionForCategory} from './profession-templates-v77.mjs';
import {templateForCategory} from './profession-series-v78.mjs';
import {openProfileBooking} from './profile-booking.mjs?v=3';
import {brandIcon,SOCIAL_BRANDS} from './social-brand-v79.mjs';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const URL_OK=x=>typeof x==='string'&&/^https:\/\/[^\s<>"']+$/i.test(x)?x:'';
const contactDigits=x=>String(x||'').replace(/\D/g,'');
const WA=x=>{const n=contactDigits(x);return n.length>=8&&n.length<=15?'https://wa.me/'+n:''};
const photo=x=>typeof x==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/i.test(x)?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+x:'';
const logo='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const path={
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.5-4.1m-6.5 7 6.5 4"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zm6 1v3m-6 2h4m2 0v1"/>',
 dots:'<circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 contact:'<rect x="3" y="4" width="15" height="17" rx="2"/><circle cx="10" cy="10" r="2"/><path d="M6 17c.7-2 2-3 4-3s3.3 1 4 3M20 7v6m-3-3h6"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 phone:'<path d="M5 3c-2 2-2 5 1 9s6 7 10 9c2 1 4-1 5-3l-5-3-2 2c-3-1-5-3-6-6l2-2-3-5-2-1Z"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 whatsapp:'<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.3-4.3A8 8 0 1 1 20 11.5Z"/><path d="M9 8c1 4 3.4 6.2 7 7l1-2-2-1-1 1-3-3 1-1-1-2-2 1Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5M17 3v5M3 11h18m-12 4h6"/>',
 website:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 6-5 12 0 18m0-18c5 6 5 12 0 18"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1"/>',
 linkedin:'<path d="M4 9v11M4 4v1m6 15V9m0 4c0-5 9-5 9 0v7"/>',
 star:'<path d="m12 2 3.1 6.5 7.1 1.1-5.1 5 1.3 7-6.4-3.4-6.4 3.4 1.3-7-5.1-5 7.1-1.1Z"/>',
 shield:'<path d="M12 2 21 6v7c0 5-4 8-9 10-5-2-9-5-9-10V6Z"/><path d="m8 12 3 3 5-5"/>',
 spark:'<path d="m12 2 2 7 7 3-7 2-2 8-2-8-7-2 7-3 2-7Z"/>',
 tooth:'<path d="M12 4c-3-3-9-1-9 5 0 4 3 10 5 11 3 1 2-6 4-6s1 7 4 6c2-1 5-7 5-11 0-6-6-8-9-5Z"/>',
 heart:'<path d="M20 4a5 5 0 0 0-8 1 5 5 0 0 0-8-1C-1 9 7 16 12 21 17 16 25 9 20 4Z"/><path d="M3 12h5l2-3 3 6 2-3h6"/>',
 chef:'<path d="M5 15c-4-1-3-7 1-7 1-5 8-5 10-2 5-1 7 5 3 8v7H5v-6Zm0 1h14"/>',
 helmet:'<path d="M4 17h16v-2c0-5-3-8-8-8S4 10 4 15v2ZM2 17h20m-8-10v6M10 7v6"/>',
 wrench:'<path d="M21 5a6 6 0 0 1-7 7L6 21l-3-3 9-8a6 6 0 0 1 7-7l-3 4 2 2 3-4Z"/>',
 car:'<rect x="3" y="9" width="18" height="10" rx="2"/><path d="m5 9 2-5h10l2 5M7 19v2m10-2v2M6 13h3m6 0h3"/>',
 gear:'<path d="M10 2h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1 1-3Z"/><circle cx="12" cy="12" r="3"/>',
 store:'<path d="M3 10 5 3h14l2 7-2 3H5l-2-3Zm2 3v8h14v-8M9 21v-6h6v6"/>',
 building:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-4h6v4M8 7h2m4 0h2M8 11h2m4 0h2"/>',
 briefcase:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M2 13h20M10 12v3h4v-3"/>',
 gallery:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 18 6-6 5 4 3-3 4 4"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7 12 2Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>'
};
const ico=(name,extra='')=>'<svg class="tqp-icon '+extra+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(path[name]||path.layers)+'</svg>';
function getIconForService(cat,index){
 const overrides={dental:['tooth','spark','tooth','heart'],medicina:['heart','shield','calendar','person'],chef:['chef','calendar','store','chef'],ingenieria:['helmet','gear','layers','shield'],mecanica:['gear','wrench','car','gear'],chofer:['car','pin','car','layers'],tecnico:['wrench','gear','helmet','phone'],emprendimiento:['store','layers','spark','car'],empresa:['building','briefcase','layers','contact'],independiente:['briefcase','calendar','layers','contact']};
 return (overrides[cat]||[])[index]||'spark';
}
export function professionProfileMarkup(info,categoryId,options={}){
 const t=professionForCategory(categoryId);
 if(!t)return '';
 const preview=options.preview===true,content=info?.presentationContent||info?.presentation_content||{};
 const name=String(info?.name||info?.display_name||'').trim()||(preview?'Nombre del profesional':'Profesional');
 const title=String(info?.headline||'').trim()||(preview?t.hero:t.tag);
 const intro=String(content.professionIntro||info?.intro||'').trim()||(preview?t.intro:'');
 const about=String(content.professionAbout||info?.intro||'').trim()||(preview?t.intro:'');
 const photoUrl=photo(info?.portraitPath||info?.portrait_path),pictures=Array.isArray(info?.galleryPaths||info?.gallery_paths)?(info.galleryPaths||info.gallery_paths).map(photo).filter(Boolean).slice(0,6):[];
 const phone=String(info?.phone||''),email=String(info?.email||''),wa=WA(info?.whatsapp||phone),address=String(info?.address||'').trim();
 const website=URL_OK(info?.website),booking=URL_OK(info?.bookingUrl||info?.booking_url);
 const socials=info?.socials||info?.social_links||{};
 const configuredServices=Array.isArray(content.professionServices)?content.professionServices.map(x=>String(x||'').trim()).filter(Boolean).slice(0,4):[];
 const services=configuredServices.length?configuredServices:(preview?t.services:[]);
 const hours=String(content.professionHours||info?.details?.hours||info?.detail_fields?.hours||'').trim()||(preview?t.hours:'');
 const saturday=String(content.professionSaturday||'').trim();
 const review=String(content.professionReviewQuote||'').trim(),reviewName=String(content.professionReviewAuthor||'').trim();
 const rating=Number(content.professionReviewScore);
 const accent=/^#[a-f0-9]{6}$/i.test(info?.accent||info?.accent_color||'')?(info.accent||info.accent_color):t.accent;
 const baseStyle='--tqp-accent:'+accent+';--tqp-secondary:'+t.secondary+';--tqp-category:'+categoryId+';';
 const quick=t.quick.map(([label,kind],i)=>({label:(content.professionQuickLabels?.[i]||label),kind})).filter(x=>String(x.label||'').trim());
 const previewMarker=preview?'<div class="tqp-preview-label">VISTA PREVIA · '+E(t.name)+' · Los datos de ejemplo no se publican</div>':'';
 const mediaMarkup=photoUrl?'<img class="tqp-avatar-photo" src="'+E(photoUrl)+'" alt="Foto de '+E(name)+'" decoding="async">':'<span class="tqp-avatar-placeholder">'+E(name.charAt(0).toUpperCase())+'</span>';
 const iconName=t.icon;
 const h=E;
 const company=String(info?.company||'').trim();
 const actionIcon=kind=>kind==='booking'?'calendar':kind==='website'?'website':kind==='whatsapp'?'whatsapp':kind==='map'?'pin':kind==='vcard'?'contact':kind==='gallery'?'gallery':kind==='share'?'share':kind==='phone'?'phone':kind==='mail'?'mail':'layers';
 const action=(kind,label,cls,arrow=false)=>'<button type="button" class="'+cls+'" data-pro-action="'+E(kind)+'">'+(brandIcon(cls.includes('tqp-primary-wa')?'whatsapp':kind,'tqp-icon')||ico(actionIcon(kind)))+'<span>'+E(label)+'</span>'+(arrow?'<span class="tqp-action-arrow" aria-hidden="true">→</span>':'')+'</button>';
 const ready={booking:!!(booking||wa),website:!!website,whatsapp:!!wa,map:!!address,vcard:true,gallery:!!pictures.length,services:!!services.length,contact:!!(phone||email||address),phone:!!phone,mail:!!email,share:true};
 const firstKind=t.quick[0][1],firstLabel=String(content.professionQuickLabels?.[0]||t.quick[0][0]).trim();
 const primaryKind=preview?firstKind:ready[firstKind]?firstKind:wa?'whatsapp':phone?'phone':email?'mail':website?'website':'';
 const primaryLabel=primaryKind===firstKind?(primaryKind==='booking'&&!booking&&!preview?'Consultar disponibilidad · WhatsApp':firstLabel):primaryKind==='whatsapp'?'Contactar por WhatsApp':primaryKind==='phone'?'Llamar':primaryKind==='mail'?'Enviar correo':'Ver sitio web';
 const primaryViaWhatsapp=primaryKind==='whatsapp'||(primaryKind==='booking'&&!booking&&!preview);
 const firstCTA=primaryKind?action(primaryKind,primaryLabel,'tqp-primary'+(primaryViaWhatsapp?' tqp-primary-wa':''),true):'';
 const whatsapp=(preview||wa)&&!primaryViaWhatsapp?action('whatsapp','WhatsApp','tqp-whatsapp',true):'';
 const contactAction=action('vcard','Guardar contacto','tqp-secondary-btn');
 const mapAction=(preview||address)?action('map','Ubicación','tqp-secondary-btn'):'';
 const socialKeys=[['instagram',URL_OK(socials.instagram)],['facebook',URL_OK(socials.facebook)],['tiktok',URL_OK(socials.tiktok)],['linkedin',URL_OK(socials.linkedin)],['youtube',URL_OK(socials.youtube)],['spotify',URL_OK(socials.spotify)],['x',URL_OK(socials.x)],['website',website]];
 const socialHtml=socialKeys.filter(([kind,val])=>!!val&&kind!==primaryKind).map(([kind])=>'<button type="button" title="'+h(SOCIAL_BRANDS[kind]||'Sitio web')+'" aria-label="'+h(SOCIAL_BRANDS[kind]||'Sitio web')+'" data-pro-action="'+kind+'" class="tqp-social-btn">'+(brandIcon(kind,'tqp-icon')||ico(kind))+'</button>').join('');
 const descSection=about&&about!==intro?'<section class="tqp-panel tqp-about"><h2>'+ico('person')+' Sobre mí</h2><p>'+h(about)+'</p></section>':'';
 const servicesPanel=services.length?'<section class="tqp-panel" id="tqp-servicios"><h2>'+ico(iconName)+' Especialidades / Servicios</h2><div class="tqp-service-grid">'+services.map((x,i)=>'<div class="tqp-service">'+ico(getIconForService(categoryId,i))+'<span>'+h(x)+'</span></div>').join('')+'</div></section>':'';
 const hoursPanel=hours||saturday?'<section class="tqp-panel tqp-hours"><h2>'+ico('calendar')+' Horarios</h2><div>'+h(hours||'Con agenda previa')+'</div>'+(saturday?'<div>'+ico('calendar')+' '+h(saturday)+'</div>':'')+'</section>':'';
 const reviewMarkup=review?'<section class="tqp-panel tqp-review"><h2>'+ico('star')+' Opiniones de clientes</h2><div class="tqp-review-main">'+(rating>=1&&rating<=5?'<strong class="tqp-rating">★ '+h(rating.toFixed(1).replace('.',','))+' / 5</strong>':'')+'<blockquote>“'+h(review)+'”'+(reviewName?'<cite>'+h(reviewName)+'</cite>':'')+'</blockquote></div></section>':'';
 const displayed=new Set([primaryKind,'vcard',...(whatsapp?['whatsapp']:[]),...(mapAction?['map']:[]),...(socialHtml?['website']:[]),'phone','mail','contact','gallery','services']);
 const quickLinks=quick.filter(x=>ready[x.kind]&&!displayed.has(x.kind));
 const quickHTML=quickLinks.length?'<section class="tqp-panel tqp-quick"><h2>'+ico('spark')+' Accesos rápidos</h2><div class="tqp-quick-grid">'+quickLinks.map(x=>action(x.kind,x.label,'tqp-quick-link',true)).join('')+'</div></section>':'';
 const gall=pictures.length?'<section class="tqp-panel tqp-gallery" id="tqp-galeria"><h2>'+ico('gallery')+' Galería</h2><div>'+pictures.map(p=>'<img loading="lazy" src="'+h(p)+'" alt="Trabajo profesional de '+h(name)+'">').join('')+'</div></section>':'';
 const contact=phone||email||address?'<section class="tqp-panel tqp-last-contact"><h2>'+ico('contact')+' Contacto</h2><div>'+
 (phone?action('phone',phone,'tqp-contact-row',true):'')+
 (email?action('mail',email,'tqp-contact-row',true):'')+
 (address?'<span>'+ico('pin')+' '+h(address)+'</span>':'')+'</div></section>':'';
 const hero='<section class="tqp-hero"><div class="tqp-hero-person">'+
 '<div class="tqp-avatar">'+mediaMarkup+'</div>'+
 '<div class="tqp-identity"><span class="tqp-tag">'+ico(t.icon)+' '+h(t.tag)+'</span><h1>'+h(name)+'</h1><p class="tqp-headline">'+h(title)+'</p>'+
 (company?'<p class="tqp-company">'+h(company)+'</p>':'')+'</div></div></section>';
 return '<article class="tqp-card tqp-v90 tqp-rubro-'+categoryId+'" style="'+baseStyle+'" data-profession-profile data-rubro="'+h(categoryId)+'" data-preview="'+(preview?'1':'0')+'">'+
 previewMarker+'<div class="tqp-wave-top"></div>'+
 '<header class="tqp-head"><div class="tqp-brand"><img src="'+logo+'" alt="TOCAQUI" loading="eager"></div>'+
 '<div class="tqp-head-tools"><button type="button" data-pro-action="share" aria-label="Compartir perfil">'+ico('share')+'</button>'+
 '<button type="button" data-pro-action="qr" aria-label="Mostrar QR">'+ico('qr')+'</button>'+
 '<button type="button" data-pro-action="more" aria-label="Más opciones" aria-expanded="false">'+ico('dots')+'</button></div></header>'+
 hero+(intro?'<p class="tqp-intro">'+h(intro)+'</p>':'')+
 '<div class="tqp-command">'+
 (firstCTA||whatsapp?'<div class="tqp-primary-actions'+(!whatsapp||!firstCTA?' tqp-one-action':'')+'">'+firstCTA+whatsapp+'</div>':'')+
 '<div class="tqp-secondary-actions'+(!mapAction?' tqp-one-action':'')+'">'+contactAction+mapAction+'</div>'+
 (socialHtml?'<div class="tqp-social-actions" aria-label="Redes sociales">'+socialHtml+'</div>':'')+'</div>'+
 '<div class="tqp-sections">'+descSection+servicesPanel+hoursPanel+reviewMarkup+quickHTML+gall+contact+'</div>'+
 '<footer class="tqp-footer"><img src="'+logo+'" alt="TOCAQUI" loading="lazy"><p>Perfil digital profesional</p></footer>'+
 '<div class="tqp-toast" role="status" aria-live="polite" hidden></div></article>';
}

export function attachProfessionActions(container,info,categoryId,profileVcard,slug){
 const root=container.querySelector('[data-profession-profile]');if(!root||root.dataset.preview==='1')return;
 const t=templateForCategory(categoryId);if(!t)return;
 const phone=String(info?.phone||''),email=String(info?.email||''),wa=WA(info?.whatsapp||phone);
 const website=URL_OK(info?.website),booking=URL_OK(info?.bookingUrl||info?.booking_url);
 const socials=info?.socials||info?.social_links||{};
 const address=String(info?.address||'').trim();
 const msg=title=>'Hola, quisiera consultar por '+title+' de '+(info?.name||info?.display_name||'su servicio')+'.';
 const toast=s=>{const el=root.querySelector('.tqp-toast');if(!el)return;el.textContent=s;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{el.hidden=true},3000)};
 const open=href=>{if(href)window.open(href,'_blank','noopener,noreferrer');else toast('Este enlace todavía no está configurado.')};
 const waOpen=title=>open(wa?wa+'?text='+encodeURIComponent(msg(title)):'');
 const copy=async s=>{try{await navigator.clipboard.writeText(s);toast('Enlace copiado')}catch{toast('No se pudo copiar el enlace; usa Compartir') }};
 const share=async()=>{if(navigator.share)try{await navigator.share({title:info.name||'TOCAQUI',url:location.href});return}catch(e){if(e?.name==='AbortError')return}await copy(location.href)};
 const vcard=()=>{
  const blob=new Blob([profileVcard(info)],{type:'text/vcard;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='contacto-'+slug+'.vcf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
 };
 function qrModal(){
  if(typeof window.QRCore!=='function'){toast('QR no disponible, usa Compartir');return}
  try{
   const qr=new window.QRCore(0,0);qr.addData(location.href);qr.make();const size=qr.getModuleCount(),pad=4,cells=['<rect width="'+(size+pad*2)+'" height="'+(size+pad*2)+'" fill="white"/>'];
   for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.isDark(y,x))cells.push('<rect x="'+(x+pad)+'" y="'+(y+pad)+'" width="1" height="1" fill="#031329"/>');
   const el=document.createElement('dialog');el.className='tqp-dialog';el.innerHTML='<div><button type="button" data-pro-close aria-label="Cerrar">×</button><h2>Mi código QR</h2><svg xmlns="http://www.w3.org/2000/svg" role="img" shape-rendering="crispEdges" viewBox="0 0 '+(size+pad*2)+' '+(size+pad*2)+'">'+cells.join('')+'</svg><p>Este QR abre el mismo perfil profesional.</p></div>';
   root.append(el);el.querySelector('[data-pro-close]').addEventListener('click',()=>el.close());el.addEventListener('close',()=>el.remove());el.showModal();
  }catch{toast('No se pudo generar el QR')}
 }
 root.addEventListener('click',async e=>{
  const target=e.target.closest('[data-pro-action]');if(!target){if(root.classList.contains('tqp-v90')){root.querySelector('.tqp-menu')?.remove();root.querySelector('[data-pro-action=more]')?.setAttribute('aria-expanded','false')}return;}
  const action=target.dataset.proAction;
  if(action!=='more'&&root.classList.contains('tqp-v90')){root.querySelector('.tqp-menu')?.remove();root.querySelector('[data-pro-action=more]')?.setAttribute('aria-expanded','false')}
  if(action==='booking'){if(!openProfileBooking(info,categoryId))booking?open(booking):waOpen('consultar disponibilidad para '+t.name);}
  else if(action==='whatsapp')waOpen('los servicios');
  else if(action==='website')website?open(website):waOpen('el catálogo o portafolio');
  else if(action==='map')address?open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)):toast('La ubicación aún no está configurada');
  else if(action==='vcard')vcard();
  else if(action==='phone')phone?location.href='tel:'+phone.replace(/[^+\d]/g,''):toast('Teléfono no configurado');
  else if(action==='mail')email?location.href='mailto:'+encodeURIComponent(email):toast('Correo no configurado');
  else if(action==='instagram')open(URL_OK(socials.instagram));
  else if(action==='linkedin')open(URL_OK(socials.linkedin));
  else if(['facebook','tiktok','youtube','spotify','x'].includes(action))open(URL_OK(socials[action]));
  else if(action==='share')await share();
  else if(action==='qr')qrModal();
  else if(action==='gallery'){
   if(root.querySelector('#tqp-galeria'))root.querySelector('#tqp-galeria').scrollIntoView({behavior:'smooth'});
   else toast('La galería se habilitará cuando el profesional publique fotografías');
  }
  else if(action==='services')root.querySelector('#tqp-servicios')?.scrollIntoView({behavior:'smooth'});
  else if(action==='contact')root.querySelector('.tqp-last-contact, .tqv78-contact')?.scrollIntoView({behavior:'smooth'});
  else if(action==='more'){
   const previous=root.querySelector('.tqp-menu');if(previous){previous.remove();target.setAttribute('aria-expanded','false');return}
   const menu=document.createElement('div');menu.className='tqp-menu';
   const compact=root.classList.contains('tqp-v90');
   menu.innerHTML=compact?[
    ...(root.querySelector('.tqp-last-contact')?['<button type="button" data-pro-action="contact">Contacto</button>']:[]),
    ...(root.querySelector('#tqp-servicios')?['<button type="button" data-pro-action="services">Servicios</button>']:[]),
    ...(root.querySelector('#tqp-galeria')?['<button type="button" data-pro-action="gallery">Galería</button>']:[]),
    '<button type="button" data-pro-action="share">Compartir perfil</button>','<button type="button" data-pro-action="qr">Mi código QR</button>'].join(''):
    '<button type="button" data-pro-action="contact">Contacto</button><button type="button" data-pro-action="services">Servicios</button><button type="button" data-pro-action="share">Compartir perfil</button>';
   root.querySelector('.tqp-head, .tqv78-head')?.append(menu);target.setAttribute('aria-expanded','true');
  }
 });
}