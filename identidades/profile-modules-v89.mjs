import {openProfileBooking} from './profile-booking.mjs?v=editorial95';
import {profileInteraction} from './identity-data.mjs';
/** TOCAQUI V89 · módulos comerciales reutilizables para cualquier rubro.
 * No redefine el diseño principal ni fabrica enlaces. Todo desactivado por defecto.
 */
const E=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const https=v=>typeof v==='string'&&/^https:\/\/[a-z0-9.-]+(?:[:][0-9]{2,5})?(?:[/?#][^\s<>"']*)?$/i.test(v)?v:'';
const PHOTO='https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/';
const photo=p=>typeof p==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(?:webp|jpg|png)$/i.test(p)?PHOTO+p:'';
const shape={booking:false,share:false,portfolio:false,leads:false,analytics:false,wallet:false};
export const TQ89_MODULES=Object.freeze({
 booking:{label:'Agendar reunión',help:'Visible solo si existe un enlace de reservas HTTPS'},
 share:{label:'Vista previa al compartir',help:'Enlace enriquecido con título, descripción y fotografía del perfil publicado'},
 portfolio:{label:'Portafolio visual',help:'Hasta 6 fotos reales de la galería del perfil'},
 leads:{label:'Intercambiar contacto',help:'Formulario voluntario con consentimiento; registro privado'},
 analytics:{label:'Estadísticas privadas',help:'Cuenta visitas y acciones de forma agregada, sin identificar visitantes'},
 wallet:{label:'Guardar en Wallet',help:'Requiere URL de pase Apple/Google emitido y firmado externamente'}
});
export const moduleSettings=c=>{
 const raw=c?.tqModules&&typeof c.tqModules==='object'&&!Array.isArray(c.tqModules)?c.tqModules:{};
 return {...Object.fromEntries(Object.keys(shape).map(key=>[key,raw[key]===true])),
  walletUrl:https(raw.walletUrl||''),portfolioTitle:String(raw.portfolioTitle||'Portafolio').slice(0,65)};
};
const svg=(path)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
const icons={
 booking:svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h8"/>'),
 share:svg('<circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5m-8 8 8 4"/>'),
 portfolio:svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>'),
 leads:svg('<circle cx="8" cy="8" r="3"/><path d="M2 21v-2a6 6 0 0 1 12 0v2m3-10v8m-4-4h8"/>'),
 wallet:svg('<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-7 5h4"/>')
};
export const walletLink=url=>{
 const v=https(url);if(!v)return '';
 const match=v.match(/^https:\/\/([^/?#]+)(\/[^?#]*)(?:[?#].*)?$/i);
 if(!match)return '';
 const host=match[1].toLowerCase(),pathname=match[2];
 return /\.pkpass$/i.test(pathname)||host==='pay.google.com'&&pathname.startsWith('/gp/v/save/')||host==='wallet.google.com'&&pathname.startsWith('/save/')?v:'';
};
export const shareHref=(slug,base='')=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug||''))?String(base||'')+'/perfil/?slug='+encodeURIComponent(slug):'';
export function optionalModulesMarkup(info={},options={}){
 const content=info.presentationContent||info.presentation_content||{},m=moduleSettings(content);
 const on=Object.keys(shape).some(key=>m[key]);if(!on)return '';
 const preview=options.preview===true,slug=String(info.slug||options.slug||'');
 const gallery=Array.isArray(info.galleryPaths||info.gallery_paths)?(info.galleryPaths||info.gallery_paths).slice(0,6):[];
 const booking=https(info.bookingUrl||info.booking_url);
 const pf=m.portfolio?gallery.map((p,i)=>{const src=photo(p);if(!src)return '';const title=(content.professionGalleryTitles||content.tq89PortfolioCaptions||[])[i]||'Trabajo '+(i+1);
  return '<figure class="tq89-item"><img src="'+E(src)+'" loading="lazy" decoding="async" width="400" height="310" alt="'+E(title)+'"><figcaption>'+E(title)+'</figcaption></figure>';
 }).join(''):'';
 const wallet=m.wallet?walletLink(m.walletUrl):'';
 const opts=[
  m.booking&&booking?'<a class="tq89-action" data-tq89-act="booking" href="'+E(booking)+'" target="_blank" rel="noopener noreferrer">'+icons.booking+'<span>Agendar reunión<small>Consulta mi disponibilidad</small></span></a>':'',
  m.leads?'<button class="tq89-action" type="button" data-tq89-act="leads">'+icons.leads+'<span>Intercambiar contacto<small>Déjame tus datos voluntariamente</small></span></button>':'',
  m.portfolio&&pf?'<a class="tq89-action" href="#tq89-portfolio" data-tq89-act="portfolio">'+icons.portfolio+'<span>Ver portafolio<small>Experiencia y trabajos</small></span></a>':'',
  m.share?'<button class="tq89-action" type="button" data-tq89-act="share">'+icons.share+'<span>Compartir mi ficha<small>Enlace con vista previa</small></span></button>':'',
  wallet?'<a class="tq89-action" href="'+E(wallet)+'" target="_blank" rel="noopener noreferrer" data-tq89-act="wallet">'+icons.wallet+'<span>Guardar en Wallet<small>Pase oficial disponible</small></span></a>':''
 ].filter(Boolean).join('');
 const leadForm=m.leads?'<dialog class="tq89-lead-dialog" data-tq89-dialog><form data-tq89-form method="dialog" novalidate>'+
 '<div class="tq89-dialog-head"><h3>Intercambiemos contacto</h3><button type="button" data-tq89-close aria-label="Cerrar">×</button></div>'+
 '<p>Si quieres que te contacte, comparte tus datos. Es opcional y solo los verá el propietario de esta ficha.</p>'+
 '<label>Nombre<input name="contact_name" type="text" maxlength="110" minlength="2" autocomplete="name" required></label>'+
 '<label>Correo electrónico<input name="contact_email" type="email" maxlength="180" autocomplete="email"></label>'+
 '<label>Teléfono<input name="contact_phone" type="tel" maxlength="30" autocomplete="tel"></label>'+
 '<label>Motivo del contacto (opcional)<textarea name="contact_note" maxlength="600" rows="2"></textarea></label>'+
 '<label class="tq89-consent"><input name="contact_consent" type="checkbox" required> Autorizo que esta persona me contacte usando los datos que proporciono.</label>'+
 '<label class="tq89-hp" aria-hidden="true" tabindex="-1">Dejar vacío<input name="website" tabindex="-1" autocomplete="off"></label>'+
 '<button type="submit" class="tq89-send">Enviar mis datos</button><p class="tq89-response" data-tq89-message role="status" aria-live="polite"></p></form></dialog>':'';
 const analyticsOnly=!opts&&!pf&&!leadForm;
 return '<section class="tq89-modules"'+(analyticsOnly?' hidden':'')+' data-tq89 data-tq89-preview="'+(preview?'1':'0')+'" data-tq89-slug="'+E(slug)+'">'+
 (analyticsOnly?'':'<div class="tq89-heading"><h2>Conectemos</h2><p>Elige cómo quieres seguir en contacto.</p></div>')+
 (opts?'<div class="tq89-actions">'+opts+'</div>':'')+ 
 '<p class="tq89-toast" data-tq89-toast role="status" aria-live="polite"></p>'+ 
 (m.portfolio&&pf?'<section id="tq89-portfolio" class="tq89-portfolio"><h3>'+E(m.portfolioTitle)+'</h3><div class="tq89-gallery">'+pf+'</div></section>':'')+
 (m.analytics?'<p class="tq89-privacy">Las visitas y acciones pueden contarse sin identificar a los visitantes. Los contactos enviados se guardan de forma privada.</p>':'')+
 '<p class="tq89-notice" data-tq89-message role="status" aria-live="polite"></p>'+
 leadForm+'</section>';
}
export const addOptionalModules=(html,info,options={})=>{
 const content=info.presentationContent||info.presentation_content||{};
 const native=html.includes('data-editorial-template')||html.includes('data-barber-template');
 const extra=optionalModulesMarkup(native?{...info,presentationContent:{...content,tqModules:{...content.tqModules,booking:false}}}:info,options);if(!extra)return html;
 if(html.includes('<nav class="tq85-utility-bar"'))return html.replace('<nav class="tq85-utility-bar"',extra+'<nav class="tq85-utility-bar"');
 if(html.includes('<div class="tqpp-footer"'))return html.replace('<div class="tqpp-footer"',extra+'<div class="tqpp-footer"');
 const pos=html.lastIndexOf('</article>');return pos<0?html:html.slice(0,pos)+extra+html.slice(pos);
};
const notify=(root,message)=>{const dialog=root.querySelector('[data-tq89-dialog]');const x=(dialog?.open?dialog.querySelector('[data-tq89-message]'):null)||root.querySelector('[data-tq89-toast]');if(x)x.textContent=message};
const source=()=>{
 const q=new URLSearchParams(typeof location==='undefined'?'':location.search);
 return ['nfc','qr'].includes(q.get('via'))?q.get('via'):'web';
};
export function attachOptionalModules(container,info={},slug,options={}){
 const root=container.querySelector('[data-tq89]');if(!root||root.dataset.tq89Bound)return;
 root.dataset.tq89Bound='1';
 const m=moduleSettings(info.presentationContent||info.presentation_content||{});
 const demo=options.demo===true||root.dataset.tq89Preview==='1';
 const event=(type)=>{if(!m.analytics||demo||!slug)return;
   profileInteraction({method:'POST',keepalive:true,
     headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'event',slug,event:type,source:source()})}).catch(()=>{});
 };
 if(!demo)event('view');
 container.addEventListener('click',e=>{
  const old=e.target.closest('[data-founder-action], [data-pro-action], #tqpp-save-contact');if(old&&m.analytics){
   const action=old.dataset.founderAction||old.dataset.proAction||(old.id==='tqpp-save-contact'?'contact':'');
   if(action==='contact')event('vcard');
   if(action==='share')event('share');
   if(action==='projects')event('project');
  }
 },{capture:true});
 root.addEventListener('click',async e=>{
  if(e.target.matches('[data-tq89-dialog]')){e.target.close();return}
  if(e.target.closest('[data-tq89-close]')){root.querySelector('[data-tq89-dialog]')?.close();return}
  const element=e.target.closest('[data-tq89-act]');if(!element)return;
  const action=element.dataset.tq89Act;
  if(action==='leads'){e.preventDefault();root.querySelector('[data-tq89-dialog]')?.showModal();event('lead_start');return}
  if(action==='share'){
    e.preventDefault();
    if(demo){notify(root,'Vista de revisión: la vista previa enriquecida se activa al publicar la ficha.');return}
    const url=shareHref(slug,location.origin);if(!url)return;
    event('share');try{if(navigator.share){await navigator.share({title:(info.name||info.display_name||'Perfil')+' · TOCAQUI',url});return}}catch(err){if(err?.name==='AbortError')return}
    try{await navigator.clipboard.writeText(url);notify(root,'Enlace listo para compartir')}catch{notify(root,'Enlace: '+url)}return;
  }
  if(action==='booking'&&!demo&&openProfileBooking(info,root.querySelector('[data-rubro]')?.dataset.rubro||'')){e.preventDefault();event(action);return}
  if(['booking','portfolio','wallet'].includes(action))event(action);
 });
 root.querySelector('[data-tq89-form]')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  if(demo){notify(root,'Vista previa: el envío se habilita cuando esta ficha esté publicada.');return}
  const f=new FormData(form);const data={action:'lead',slug,name:String(f.get('contact_name')||'').trim(),
   email:String(f.get('contact_email')||'').trim(),phone:String(f.get('contact_phone')||'').trim(),
   note:String(f.get('contact_note')||'').trim(),website:String(f.get('website')||'').trim(),
   consent:f.get('contact_consent')==='on'};
  if(!data.consent||data.name.length<2||(!data.email&&!data.phone)){notify(root,'Indica tu nombre, una forma de contacto y acepta la autorización.');return}
  const submit=form.querySelector('[type="submit"]');submit.disabled=true;notify(root,'Enviando contacto…');
  try{const r=await profileInteraction({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const json=await r.json();if(!r.ok||!json.ok)throw Error(json.error||'No se pudo guardar');
    notify(root,'¡Gracias! Tus datos se enviaron al propietario de esta ficha.');form.reset();submit.textContent='Contacto enviado'; 
  }catch(err){notify(root,err.message||'No se pudo guardar.');submit.disabled=false}
 });
}
