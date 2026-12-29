/** TOCAQUI V83 · Diseño del fundador derivado de la referencia facilitada por el propietario.
 * Componente verdadero HTML/CSS: foto dinámica, enlaces reales, botones, QR, vCard y diálogos.
 * No cambia el estado de publicación ni sobrescribe fotografías o datos guardados.
 */
import {brandIcon} from './social-brand-v79.mjs';
import {storeHomeUrl} from './store-links.mjs';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const web=s=>typeof s==='string'&&/^https:\/\/[^\s<>"']+$/i.test(s)?s:'';
const phone=s=>String(s||'').replace(/[^+0-9]/g,'');
const portrait=p=>typeof p==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(png|webp|jpg)$/i.test(p)?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+p:'';
const DEFAULT_PORTRAIT='';
const logo='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const symbols={
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.5 6.4-4M8.7 13.5l6.4 4"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h4v4h-4zm6 0v3m-6 3h4m2 0v1"/>',
 more:'<circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>',
 phone:'<path d="M5 3c-2 2-2 5 1 9s6 7 10 9c2 1 4-1 5-3l-5-3-2 2c-3-1-5-3-6-6l2-2-3-5-2-1Z"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 contact:'<rect x="3" y="4" width="16" height="17" rx="2"/><circle cx="10" cy="10" r="2"/><path d="M6 17c.7-4 7.3-4 8 0M20 8h3m-1.5-1.5v3"/>',
 nfc:'<rect x="3" y="6" width="14" height="12" rx="3"/><path d="M19 8c2 2 2 6 0 8M22 5c3 4 3 10 0 14"/>',
 contactless:'<path d="M6 10a3 3 0 0 1 0 4M10 7a7 7 0 0 1 0 10M14 4a11 11 0 0 1 0 16"/>',
 rocket:'<path d="M4 15 9 8c4-5 8-5 12-5 0 4 0 8-5 12l-7 5-2-5-3 0Zm7 2-4 4M4 20l-2 2m11-12 1 1"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 download:'<path d="M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3"/>',
 map:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.4 0l3-3a5 5 0 1 0-7-7L11 5m2 6a5 5 0 0 0-7.4 0l-3 3a5 5 0 1 0 7 7l2.4-2.4"/>',
 bank:'<path d="m2 9 10-6 10 6v2H2V9ZM4 13v7m5-7v7m6-7v7m5-7v7M2 21h20"/>',
 pdf:'<path d="M6 2h9l5 5v15H6V2Zm9 0v5h5"/><path d="M9 16h7m-7 3h5"/>',
 chart:'<rect x="3" y="13" width="4" height="8"/><rect x="10" y="9" width="4" height="12"/><rect x="17" y="3" width="4" height="18"/>',
 cart:'<path d="M3 3h2l3 13h11l3-9H6m3 14a1 1 0 0 0 2 0m7 0a1 1 0 0 0 2 0"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>'
};
const ico=(id,cls='')=>'<svg class="tq83-i '+E(cls)+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(symbols[id]||symbols.layers)+'</svg>';
const logoOriginal='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const brand=(decorative=false)=>'<img class="tq84-brand-img" src="'+(decorative?logoOriginal:'/branding-v3/perfil-logo.svg')+'" alt="'+(decorative?'':'TOCAQUI · Perfil Digital Profesional')+'" width="320" height="78" decoding="async" '+(decorative?'loading="lazy" fetchpriority="low"':'fetchpriority="auto"')+'>';
const bankLogo=b=>{const x=String(b.name||'').toLowerCase();return x.includes('falabella')?'/identidades/assets/banks/banco-falabella.svg':x.includes('santander')?'/identidades/assets/banks/santander.svg':x.includes('mercado')?'/identidades/assets/banks/mercado-pago.svg':''};
const projectConfig=[
 {title:'ControlaLocal',subtitle:'POS y gestión comercial',icon:'chart',url:'https://controlalocal-web.pages.dev/',thumbnail:'/identidades/assets/projects/controlalocal-v88.svg',thumbAlt:'Ilustración de panel comercial',cta:'Ver sitio'},
 {title:'Market',subtitle:'Catálogo y ventas por WhatsApp',icon:'cart',url:'https://controlalocal-market-preview.dev-pymes.workers.dev/market-preview-official/',thumbnail:'/identidades/assets/projects/market-v88.svg',thumbAlt:'Ilustración de catálogo digital',cta:'Ver demo',isDemo:true},
 {title:'TOCAQUI',subtitle:'Tarjetas y perfiles NFC y QR',icon:'nfc',url:'',thumbnail:'/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg',thumbAlt:'Logo oficial de TOCAQUI',cta:'Ver tienda'}
];
export function founderV83Markup(info={},options={}){
 const c=info.presentationContent||info.presentation_content||{},preview=options.preview===true;
 const name=String(info.name||info.display_name||'Tu nombre').replace(/\bCesario\s+/i,'').trim();
 const headline='Fundador · TOCAQUI';
 const avatar=portrait(info.portraitPath||info.portrait_path)||(preview?portrait(DEFAULT_PORTRAIT):'');
 const projects=Array.isArray(c.projects)?c.projects.slice(0,3):[];
 const banks=Array.isArray(c.banks)?c.banks.slice(0,3):[];
 const socialLinks=Object.entries(info.socials||info.social_links||{}).filter(([,link])=>web(link));
 const about='Comparte tu contacto, proyectos y servicios de forma rápida, profesional y productiva, con tecnología NFC y QR.';
 const action=(key,label,ic,extra='')=>'<button type="button" class="tq83-action tq83-action-'+key+' '+extra+(key==='contact'?' tq88-contact-primary':'')+'" data-founder-action="'+key+'" aria-label="'+E(label)+(key==='contact'?' · Descargar vCard':'')+'">'+
 '<span class="tq85-action-left">'+(key==='whatsapp'?brandIcon('whatsapp','tq83-action-logo'):ico(ic))+(key==='contact'?'<span class="tq88-contact-label"><strong>'+E(label)+'</strong><small>Un toque · vCard</small></span>':'<strong>'+E(label)+'</strong>')+'</span><span class="tq85-chevron" aria-hidden="true">›</span></button>';
 const normalizeProjectName=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const projectMatch=p=>projects.find(x=>{const a=normalizeProjectName(x?.title),b=normalizeProjectName(p.title);return a&&(a===b||a.startsWith(b)||b.startsWith(a))})||{};
 const projectHref=(p,i)=>web(projectMatch(p).url||p.url)||(i===2?storeHomeUrl():'');
 const pCards=projectConfig.map((p,i)=>{
  const configured=projectMatch(p),href=projectHref(p,i);
  const content='<img class="tq88-project-image" src="'+E(p.thumbnail)+'" alt="'+E(p.thumbAlt)+'" width="76" height="50" loading="lazy" decoding="async" fetchpriority="low">'+
   '<span class="tq88-project-copy"><strong>'+E(p.title)+'</strong><small>'+E(configured.subtitle||p.subtitle)+'</small></span>'+
   '<span class="tq88-project-link" aria-hidden="true">'+E(p.cta)+' ↗</span>';
  return href?'<a class="tq88-mini-project" href="'+E(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+E(p.title)+' · '+E(p.cta)+(p.isDemo&&!configured.url?' de demostración':'')+'">'+content+'</a>':
   '<button class="tq88-mini-project" type="button" data-founder-action="projects">'+content+'</button>';
 }).join('');
 const bankCards=banks.length?banks.map((b,i)=>'<button type="button" class="tq83-bank" data-founder-action="bank" data-bank="'+i+'">'+
  (bankLogo(b)?'<img src="'+bankLogo(b)+'" alt="" loading="lazy">':ico('bank'))+
  '<span><strong>'+E(b.name||'Banco')+'</strong><small>'+E(b.accountType||'Cuenta')+' ·••••'+E(String(b.last4||'').slice(-4))+'</small></span><span class="tq83-bank-copy">Copiar</span></button>').join(''):
  '<p>Los datos bancarios se solicitan directamente por WhatsApp para proteger la información.</p><button type="button" class="tq83-dialog-btn" data-founder-action="whatsapp">Solicitar datos por WhatsApp</button>';
 const socialButtons=socialLinks.length?socialLinks.map(([key,url])=>'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+(brandIcon(key)||ico('link'))+
 '<span>'+E(key.charAt(0).toUpperCase()+key.slice(1))+'</span></a>').join(''):'<p>Los enlaces de redes sociales aparecerán aquí cuando estén configurados.</p>';
 const aboutExtra='<div class="tq83-sr-preserved" id="negocio" aria-hidden="true"></div>';
 return '<article class="tqf-page tqf-v83 tqf-v84 tqf-v85" data-founder-profile data-preview="'+(preview?'1':'0')+'">'+
 '<div class="tq83-background-fx" aria-hidden="true"></div>'+
 (preview?'<div class="tq83-preview-flag">VISTA PREVIA · TOCAQUI · Acciones disponibles únicamente con datos configurados</div>':'')+
 '<header class="tqf-header tq85-header">'+
  '<a href="#sobre-mi" class="tq85-header-logo" aria-label="TOCAQUI · Perfil Digital Profesional">'+brand()+'</a>'+
  '<nav class="tq85-top-actions" aria-label="Acciones de la tarjeta">'+
   '<button type="button" data-founder-action="share" aria-label="Compartir">'+ico('share')+'</button>'+
   '<button type="button" data-founder-action="quick" aria-label="Mostrar código QR">'+ico('qr')+'</button>'+
   '<button type="button" data-founder-action="more" aria-label="Más opciones">'+ico('more')+'</button>'+
  '</nav></header>'+
 '<section class="tq85-identity" id="sobre-mi" aria-labelledby="tq85-name">'+
  '<div class="tq85-avatar"><span class="tq85-avatar-photo">'+(avatar?'<img src="'+E(avatar)+'" alt="Fotografía de '+E(name)+'" loading="eager" decoding="async" fetchpriority="high" width="158" height="158">':'<span class="tq85-initial">'+E(name[0]||'A')+'</span>')+'</span>'+
   '<span class="tq85-verified" aria-label="Ficha personal">'+ico('check')+'</span></div>'+
  '<h1 id="tq85-name">'+E(name)+'</h1>'+
  '<p class="tq85-role">'+E(headline)+'</p>'+
  '<button type="button" class="tq85-connect" data-founder-action="quick">'+ico('nfc')+' <span>Toca y conecta</span></button>'+
 '</section>'+
 '<section class="tq85-promise"><h2>Una sola tarjeta, <span>todas tus conexiones</span></h2>'+
  '<p>'+E(about)+'</p></section>'+
 '<div class="tq85-product" role="img" aria-label="Presentación de teléfono digital y tarjeta NFC TOCAQUI">'+
  '<div class="tq85-stage" aria-hidden="true"></div>'+
  '<div class="tq85-phone" aria-hidden="true"><div class="tq85-notch"></div><div class="tq85-phone-screen">'+
   brand(true)+'<span class="tq85-phone-avatar">'+ico('contact')+'</span>'+
   '<span class="tq85-phone-bars"><i></i><i></i><i></i></span>'+
   '<span class="tq85-phone-qr">'+ico('qr')+'</span></div></div>'+
  '<div class="tq85-nfc-card" aria-hidden="true">'+brand(true)+'<span class="tq85-nfc-mark">'+ico('nfc')+'</span></div>'+
 '</div>'+
 '<nav class="tq83-actions tq85-actions" id="contacto" aria-label="Acciones de contacto">'+
  action('whatsapp','WhatsApp','phone')+
  action('phone','Llamar','phone')+
  action('contact','Guardar contacto','contact')+
  action('email','Correo','mail')+
 '</nav>'+
 '<div class="tq85-feature-grid">'+
  '<button type="button" id="servicios" class="tq85-feature tq85-feature-solutions" data-founder-action="business" aria-label="Ver mis soluciones">'+
   '<span class="tq85-feature-title">'+ico('layers')+' <strong>Mis Soluciones</strong></span>'+
   '<span class="tq85-feature-copy">Tarjetas digitales, perfiles profesionales y experiencias de contacto NFC y QR.</span>'+
   '<span class="tq85-feature-art">'+ico('contact')+'</span>'+
   '<span class="tq85-feature-arrow" aria-hidden="true">›</span></button>'+
  '<button type="button" id="proyectos" class="tq85-feature tq85-feature-projects" data-founder-action="projects" aria-label="Ver mis proyectos">'+
   '<span class="tq85-feature-title">'+ico('rocket')+' <strong>Mis Proyectos</strong></span>'+
   '<span class="tq85-feature-copy">Conoce las iniciativas, desarrollos y alianzas productivas en las que estoy trabajando.</span>'+
   '<span class="tq85-feature-art">'+ico('rocket')+'</span>'+
   '<span class="tq85-feature-arrow" aria-hidden="true">›</span></button>'+
 '</div>'+
 '<section class="tq88-project-strip" aria-labelledby="tq88-project-heading"><h3 id="tq88-project-heading">Explora mis proyectos</h3><div class="tq88-project-links">'+pCards+'</div></section>'+
 '<nav class="tq85-utility-bar" aria-label="Más opciones de mi tarjeta">'+
  '<button type="button" data-founder-action="contact">'+ico('download')+'<strong>vCard</strong><small>Mi tarjeta de contacto</small></button>'+
  '<a href="'+E(storeHomeUrl())+'" rel="noopener noreferrer" target="_blank">'+ico('layers')+'<strong>Catálogo</strong><small>Servicios y soluciones</small></a>'+
  '<button type="button" data-v83-action="location">'+ico('map')+'<strong>Ubicación</strong><small>TOCAQUI</small></button>'+
  '<button type="button" data-v83-action="links">'+ico('link')+'<strong>Enlaces</strong><small>Recursos y redes</small></button>'+
 '</nav>'+
 '<div class="tq85-other"><button type="button" data-v83-action="bank">'+ico('bank')+' Datos bancarios y transferencias</button></div>'+
 aboutExtra+
 '<footer class="tq83-footer">Tecnología NFC y QR · Identidad digital profesional</footer>'+
 '<dialog class="tq83-modal" data-v83-dialog="bank" id="transferencias"><div class="tq83-modal-inner"><div class="tq83-modal-head"><h3>Datos bancarios</h3><button type="button" data-v83-close aria-label="Cerrar">×</button></div><div class="tq83-banks">'+bankCards+'</div></div></dialog>'+
 '<dialog class="tq83-modal" data-v83-dialog="links"><div class="tq83-modal-inner"><div class="tq83-modal-head"><h3>Enlaces útiles</h3><button type="button" data-v83-close aria-label="Cerrar">×</button></div><div class="tq83-social-links">'+socialButtons+
 '</div><div class="tq83-links-bottom"><button type="button" data-founder-action="share">'+ico('share')+' Compartir perfil</button><button type="button" data-founder-action="quick">'+ico('qr')+' Ver mi QR</button></div></div></dialog>'+
 '<dialog class="tqf-dialog tq83-project-dialog"><div class="tqf-dialog-box"><div class="tqf-dialog-head"><strong>Mis proyectos</strong><button type="button" data-founder-action="close" aria-label="Cerrar">×</button></div>'+
 '<div class="tqf-project-modal">'+projectConfig.map((p,i)=>{const c=projectMatch(p);const href=projectHref(p,i);return '<div><span class="tqf-project-emblem"><img src="'+E(p.thumbnail)+'" alt="" width="76" height="50" loading="lazy" decoding="async"></span><strong>'+E(p.title)+'</strong><p>'+E(c.subtitle||p.subtitle)+'</p>'+(href?'<a href="'+E(href)+'" target="_blank" rel="noopener noreferrer">Abrir proyecto ↗</a>':'<button type="button" data-founder-action="whatsapp">Consultar</button>')+'</div>'}).join('')+'</div></div></dialog>'+
 '<div class="tqf-toast" role="status" aria-live="polite" hidden></div>'+
 '</article>';
}
export function attachFounderV83Actions(container,info={}){
 const root=container.querySelector('.tqf-v83');if(!root||root.dataset.preview==='1')return;
 const notice=msg=>{const n=root.querySelector('.tqf-toast');if(!n)return;n.textContent=msg;n.hidden=false;clearTimeout(notice.t);notice.t=setTimeout(()=>n.hidden=true,3500)};
 root.addEventListener('click',e=>{
  const close=e.target.closest('[data-v83-close]');if(close){close.closest('dialog')?.close();return}
  const target=e.target.closest('[data-v83-action]');if(!target)return;
  const key=target.dataset.v83Action;
  if(key==='bank'||key==='links'){const modal=root.querySelector('[data-v83-dialog="'+key+'"]');if(modal&&!modal.open)modal.showModal();return}
  if(key==='location'){const a=String(info.address||'').trim();if(a)window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a),'_blank','noopener,noreferrer');else notice('Ubicación todavía no configurada');}
 });
 for(const d of root.querySelectorAll('.tq83-modal'))d.addEventListener('click',e=>{if(e.target===d)d.close()});
}
