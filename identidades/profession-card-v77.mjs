import {bookingTarget} from './sector-actions.mjs';
/** TOCAQUI V77 · 10 fichas profesionales interactivas: mismo HTML en preview y público.
 * Los ejemplos gráficos NUNCA se guardan como datos del cliente.
 */
import {professionForCategory} from './profession-templates-v77.mjs';
import {templateForCategory} from './profession-series-v78.mjs';
import {openProfileBooking} from './profile-booking.mjs?v=editorial96';
import {brandIcon,SOCIAL_BRANDS} from './social-brand-v79.mjs';
import {originalIcon} from './profile-icon-v92.mjs';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const URL_OK=x=>typeof x==='string'&&/^https:\/\/[^\s<>"']+$/i.test(x)?x:'';
const contactDigits=x=>String(x||'').replace(/\D/g,'');
const WA=x=>{const n=contactDigits(x);return n.length>=8&&n.length<=15?'https://wa.me/'+n:''};
const photo=x=>typeof x==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/i.test(x)?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+x:'';
const logo='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const ico=(name,extra='')=>originalIcon(name,'tqp-icon '+extra);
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
  if(action==='booking'){if(!openProfileBooking(info,categoryId)){if((root.hasAttribute('data-editorial-template')||root.hasAttribute('data-barber-template')))toast('La agenda de TOCAQUI no está vinculada.');else booking?open(booking):waOpen('consultar disponibilidad para '+t.name);}}
  else if(action==='whatsapp')waOpen(target.dataset.proSubject||'los servicios');
  else if(action==='catalog'){const c=bookingTarget(booking);if(c&&!c.professional?.invalid){const u=new URL('https://catalogos.tocaqui.store/preview/index.html');u.searchParams.set('negocio',c.slug);location.assign(u.href)}else toast('Catálogo no vinculado');}
  else if(action==='website')website?open(website):waOpen('el catálogo o portafolio');
  else if(action==='map')address?open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)):toast('La ubicación aún no está configurada');
  else if(action==='vcard')vcard();
  else if(action==='phone')phone?location.href='tel:'+phone.replace(/[^+\d]/g,''):toast('Teléfono no configurado');
  else if(action==='mail')email?location.href='mailto:'+encodeURIComponent(email)+(target.dataset.proSubject?'?subject='+encodeURIComponent(target.dataset.proSubject):''):toast('Correo no configurado');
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