import {productShortDescription,productDetailUrl,storeHomeUrl} from './store-links.mjs';
import {brandIcon} from './social-brand-v79.mjs';
/** TOCAQUI V72 · Tarjeta personal del fundador. Réplica funcional de la referencia aprobada. */
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const safeHttps=s=>/^https:\/\/[^\s<>"']+$/i.test(String(s||''))?String(s):'';
const safeEmail=s=>/^[^@<>"\s]+@[^@<>"\s]+\.[a-z]{2,}$/i.test(String(s||''))?String(s):'';
const digits=s=>String(s||'').replace(/\D/g,'');
const wa=s=>{const n=digits(s);return n.length>=8&&n.length<=15?'https://wa.me/'+n:''};
const tel=s=>String(s||'').replace(/[^+\d]/g,'');
const imgPath=p=>typeof p==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(webp|jpg|png)$/i.test(p)
 ?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+p:'';
const logo='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg';
const profileLogo='/branding-v3/perfil-logo.svg';
const IC={
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.8 10.7 6.4-4.4M8.8 13.4l6.4 4.3"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3v-3ZM20 14v3m-6 3h3m3 0v1"/>',
 dots:'<circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>',
 whatsapp:'<path d="M20 11.7a8 8 0 0 1-11.7 7.1L4 20l1.2-4.3A8 8 0 1 1 20 11.7Z"/><path d="M9 8.6c.2 3.1 3.3 6.1 6.4 6.4l1.1-1.4-2-1.2-.9 1c-1.3-.7-2.3-1.7-3-3l1-1-1.2-2L9 8.6Z"/>',
 contact:'<rect x="2.5" y="4" width="15" height="17" rx="2"/><circle cx="10" cy="10" r="2"/><path d="M6 17c.7-2 2-3 4-3s3.3 1 4 3M20 7v6m-3-3h6"/>',
 phone:'<path d="M6.5 2.8c-2.2.1-4 2-4 4.3C2.5 14.4 9.6 21.5 16.9 21.5c2.2 0 4.1-1.8 4.3-4l-4.7-2.6-2.2 2.1c-3.1-1.4-5.8-4.1-7.2-7.2l2.1-2.2-2.7-4.8Z"/>',
 mail:'<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
 bank:'<path d="m2 9 10-6 10 6v2H2V9Zm2 3v7m5-7v7m6-7v7m5-7v7M2 21h20"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 shop:'<path d="M3 9 5 3h14l2 6-2 3H5L3 9Zm2 3v9h14v-9M9 21v-6h6v6"/>',
 nfc:'<rect x="7" y="2" width="11" height="20" rx="2"/><path d="M11 18h3M19 7c2 1.5 2 8 0 10M22 4c3 3.5 3 13 0 16"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 settings:'<path d="M10 2h4l.7 2.4 2 1.2 2.5-.5 2 3.5-1.8 1.8v2.4l1.8 1.8-2 3.5-2.5-.5-2 1.2L14 21h-4l-.7-2.4-2-1.2-2.5.5-2-3.5 1.8-1.8v-2.4L2.8 8.4l2-3.5 2.5.5 2-1.2L10 2Z"/><circle cx="12" cy="11.5" r="2.7"/>',
 image:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m2 19 7-7 4 4 4-5 5 5"/>',
 laptop:'<rect x="4" y="3" width="16" height="13" rx="1.5"/><path d="M2 20h20l-2-4H4l-2 4Z"/>',
 palette:'<path d="M12 2a10 10 0 1 0 0 20c2 0 3-1 3-3s-1-3 1-3h2a4 4 0 0 0 4-4A10 10 0 0 0 12 2Z"/><circle cx="7" cy="12" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 signal:'<path d="M5 9a4 4 0 0 1 0 6M9 6a8 8 0 0 1 0 12M13 3a12 12 0 0 1 0 18"/>',
 external:'<path d="M14 3h7v7m-10 3L21 3M19 14v6H4V5h7"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const icon=(name,extra='')=>'<svg class="tqf-icon '+extra+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(IC[name]||IC.layers)+'</svg>';
const tt=(key,def,data)=>String(data?.[key]||def);
function action(iconName,label,actionClass,args=''){
 return '<button type="button" class="tqf-action '+(actionClass==='transfer'?'tqf-action-transfer':'')+'" data-founder-action="'+E(actionClass)+'" '+args+'>'+icon(iconName)+'<span>'+E(label)+'</span></button>';
}
function linkCell(label,value,target,kind){
 return '<a href="'+E(target)+'" class="tqf-contact-row" '+(target.startsWith('https://')?'target="_blank" rel="noopener noreferrer"':'')+'>'+(brandIcon(kind,'tqf-icon')||icon(kind))+'<span><strong>'+E(label)+'</strong><small>'+E(value)+'</small></span>'+icon('external','tqf-small')+'</a>';
}
const previewPhone=()=>'<div class="tqf-device"><div class="tqf-device-notch"></div><div class="tqf-device-inner"><img class="tqf-official-device-brand" src="'+logo+'" alt="TOCAQUI" loading="lazy"></div></div>';
const productCard=()=>'<div class="tqf-product-card"><img class="tqf-official-card-brand" src="'+logo+'" alt="TOCAQUI" loading="lazy"></div>';
export function founderProfileMarkup(info,options={}){
 const content=info?.presentationContent||info?.presentation_content||{},name=info?.name||info?.display_name||'Tu nombre';
 const nameParts=name.split(/\s+/);const initials=(nameParts[0]?.[0]||'A')+(nameParts[nameParts.length>1?1:0]?.[0]||'G');
 const role=info?.headline||'Fundador · TOCAQUI',phone=info?.phone||'',email=safeEmail(info?.email),whatsapp=wa(info?.whatsapp||phone);
 const photo=imgPath(info?.portraitPath||info?.portrait_path),biz=tt('businessName','TOCAQUI',content);
 const about=tt('aboutText',info?.intro||'Soy fundador de TOCAQUI.',content);
 const business=tt('businessText','Más que una tarjeta. Una conexión que perdura.',content);
 const businessUrl=safeHttps(content.businessLink||info?.website);
 const services=Array.isArray(content.services)?content.services.slice(0,4):['Chips NFC programables','Códigos QR personalizados','Perfiles digitales profesionales','Personalización de diseño'];
 const highlights=Array.isArray(content.businessHighlights)?content.businessHighlights.slice(0,3):['Tarjetas NFC inteligentes','Código QR integrado','Perfiles digitales personalizados'];
 const banks=Array.isArray(content.banks)?content.banks.slice(0,3):[];
 const projects=Array.isArray(content.projects)?content.projects.slice(0,3):[];
 const socials=Object.entries(info?.socials||info?.social_links||{}).filter(([,v])=>safeHttps(v));
 const path=''; // The actual public slug is not needed for appearance.
 const headerButtons='<div class="tqf-head-actions">'+
  '<button type="button" title="Compartir perfil" data-founder-action="share">'+icon('share')+'</button>'+
  '<button type="button" title="Ir a mis tarjetas y enlaces" data-founder-action="quick">'+icon('qr')+'</button>'+
  '<button type="button" title="Más opciones" data-founder-action="more">'+icon('dots')+'</button></div>';
 const text=tt('heroText','Las mejores conexiones comienzan aquí. Te comparto mi presentación digital, mis proyectos y mis datos de contacto.',content);
 const bankLogos={mercado:'/identidades/assets/banks/mercado-pago.svg',falabella:'/identidades/assets/banks/banco-falabella.svg',santander:'/identidades/assets/banks/santander.svg'},projectSymbols=['laptop','nfc','layers'];
 const bankLogo=b=>{
  const n=String(b?.name||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const key=n.includes('mercado pago')?'mercado':n.includes('falabella')?'falabella':n.includes('santander')?'santander':'';
  const src=bankLogos[key];
  return src?'<img src="'+src+'" alt="Logo de '+E(b.name)+'" width="44" height="44" loading="lazy" decoding="async">':icon('bank');
 };
 let buttons=action('whatsapp','WhatsApp','whatsapp')+action('contact','Guardar contacto','contact')+action('phone','Llamar','phone')+
 action('mail','Correo','email')+action('share','Compartir perfil','share')+action('bank','Transferencias','transfer');
 const founder='<div class="tqf-page" data-founder-profile data-preview="'+(options.preview?'1':'0')+'"><div class="tqf-waves tqf-waves-top"></div>'+
 '<header class="tqf-header"><div class="tqf-brand"><img src="'+profileLogo+'" alt="TOCAQUI Perfil" loading="eager"></div>'+headerButtons+'</header>'+
 '<section class="tqf-hero"><div class="tqf-hero-intro"><div class="tqf-avatar-ring">'+(photo?'<img src="'+E(photo)+'" alt="Perfil de '+E(name)+'" loading="eager">':'<span>'+E(initials.toUpperCase())+'</span>')+'<i class="tqf-online">'+icon('check')+'</i></div>'+
 '<div class="tqf-person"><h1>'+E(name)+'</h1><div class="tqf-role">'+E(role)+'</div><div class="tqf-connect-pill">'+icon('signal')+' '+E(tt('heroTag','Toca y conecta',content))+'</div></div></div>'+
 '<div class="tqf-mockup-hero">'+previewPhone()+productCard()+'</div></section>'+
 '<p class="tqf-hero-lead">'+E(text)+'</p>'+
 '<nav class="tqf-action-grid" aria-label="Acciones rápidas">'+buttons+'</nav>'+
 '<div class="tqf-dual"><section class="tqf-panel tqf-about" id="sobre-mi"><h2>'+icon('person')+' '+E(tt('aboutTitle','Sobre mí',content))+'</h2><p>'+E(about)+'</p>'+
 '<div class="tqf-graphic-small">'+productCard()+'<span class="tqf-graphic-glow"></span></div></section>'+
 '<section class="tqf-panel tqf-business" id="negocio"><h2>'+icon('shop')+' Mi negocio · '+E(biz)+'</h2><p>'+E(business)+'</p><div class="tqf-highlights">'+highlights.map((x,i)=>'<div>'+icon(['nfc','qr','layers'][i]||'layers')+'<strong>'+E(x)+'</strong></div>').join('')+'</div>'+
 '<button class="tqf-gradient-btn" type="button" data-founder-action="business">Conocer mi negocio '+icon('arrow')+'</button>'+'</section></div>'+
 '<section class="tqf-panel tqf-service" id="servicios"><h2>'+icon('settings')+' Servicios</h2><div class="tqf-service-list">'+services.map((x,i)=>'<div class="tqf-service-tile">'+icon(['signal','qr','laptop','palette'][i])+'<strong>'+E(x)+'</strong></div>').join('')+'</div></section>'+
 '<section class="tqf-panel tqf-projects" id="proyectos"><div><h2>'+icon('image')+' Proyectos</h2><p>'+E(tt('projectsText','Conoce algunos de los proyectos en los que estoy trabajando y las soluciones que desarrollo para negocios y profesionales.',content))+'</p></div>'+
 '<div class="tqf-project-thumb-list">'+projects.map((x,i)=>'<div class="tqf-project-thumb tqf-project-thumb-'+i+'">'+icon(projectSymbols[i]||'layers')+'<small>'+E(x.title||'TOCAQUI')+'</small></div>').join('')+'</div>'+
 '<button type="button" class="tqf-outline-btn" data-founder-action="projects">Ver proyectos '+icon('arrow')+'</button></section>'+
 '<section class="tqf-panel tqf-banking" id="transferencias"><div class="tqf-panel-heading"><h2>'+icon('bank')+' Transferencias bancarias</h2><p>ⓘ '+E(tt('bankInfo','Datos completos disponibles por WhatsApp',content))+'</p></div>'+
 '<div class="tqf-bank-grid">'+banks.map((b,i)=>'<button type="button" class="tqf-bank-card" data-founder-action="bank" data-bank="'+i+'" title="'+(b.accountNumber?'Copiar datos de transferencia':'Solicitar datos completos por WhatsApp')+'"><span class="tqf-bank-logo tqf-bank-logo-'+i+'">'+bankLogo(b)+'</span><span class="tqf-bank-text"><strong>'+E(b.name)+'</strong><small>'+E(b.accountType||'Cuenta')+'</small><b>•••••'+E(String(b.last4||'').slice(-4))+'</b></span>'+icon('copy','tqf-bank-copy')+'</button>').join('')+'</div></section>'+
 '<div class="tqf-dual tqf-lower"><section class="tqf-panel tqf-contact" id="contacto"><h2>'+icon('phone')+' Contacto</h2><div class="tqf-contact-stack">'+
 (whatsapp?linkCell('WhatsApp',phone,whatsapp,'whatsapp'):'')+
 (phone?linkCell('Teléfono',phone,'tel:'+tel(phone),'phone'):'')+
 (email?linkCell('Correo',email,'mailto:'+email,'mail'):'')+
 socials.map(([id,url])=>linkCell(id[0].toUpperCase()+id.slice(1),'Visitar perfil',safeHttps(url),id)).join('')+
 '</div></section><section class="tqf-panel tqf-nfc" id="tarjeta-nfc"><h2>'+icon('signal')+' Mi tarjeta NFC</h2><p>'+E(tt('nfcText','Guarda mi contacto en tu teléfono o comparte mi tarjeta digital con quien quieras.',content))+'</p>'+
 '<div class="tqf-nfc-actions"><button type="button" class="tqf-gradient-btn" data-founder-action="contact">'+icon('download')+' Guardar vCard</button><button type="button" class="tqf-outline-btn" data-founder-action="share">'+icon('share')+' Compartir tarjeta</button></div>'+
 '<div class="tqf-mini-phone">'+previewPhone()+'</div></section></div>'+
 '<footer class="tqf-footer"><div class="tqf-waves tqf-waves-bottom"></div><img src="'+profileLogo+'" alt="TOCAQUI Perfil" loading="lazy"><p><span></span>'+E(tt('footerText','Toca y conecta',content))+'<span></span></p></footer>'+
 '<button type="button" class="tqf-final-wa" data-founder-action="whatsapp">'+icon('whatsapp')+' Contáctame por WhatsApp '+icon('arrow')+'</button>'+
 '<div class="tqf-toast" role="status" aria-live="polite" hidden></div>'+
 '<dialog class="tqf-dialog"><div class="tqf-dialog-box"><div class="tqf-dialog-head"><strong>Mis proyectos</strong><button data-founder-action="close" type="button" aria-label="Cerrar">×</button></div><div class="tqf-project-modal">'+projects.map((p,i)=>'<div><span class="tqf-project-emblem">'+icon(projectSymbols[i]||'layers')+'</span><strong>'+E(p.title||'Proyecto')+'</strong><p>'+E(p.subtitle||'')+'</p>'+(safeHttps(p.url)?'<a href="'+E(p.url)+'" target="_blank" rel="noopener noreferrer">Abrir proyecto ↗</a>':'<button type="button" data-founder-action="whatsapp">Consultar por WhatsApp ↗</button>')+'</div>').join('')+'</div></div></dialog>'+
 '</div>';
 return founder;
}
export function attachFounderActions(container,info,profileVcard,slug){
 const root=container.querySelector('[data-founder-profile]');if(!root||root.dataset.preview==='1')return;
 const c=info.presentationContent||info.presentation_content||{},banks=Array.isArray(c.banks)?c.banks:[];
 const whatsapp=wa(info.whatsapp||info.phone);
 const showToast=message=>{const t=root.querySelector('.tqf-toast');if(!t)return;t.textContent=message;t.hidden=false;clearTimeout(showToast.timeout);showToast.timeout=setTimeout(()=>{t.hidden=true},3500)};
 const openWA=(message='')=>{
  if(!whatsapp){showToast('WhatsApp todavía no configurado');return}
  const href=whatsapp+(message?'?text='+encodeURIComponent(message):'');window.open(href,'_blank','noopener,noreferrer');
 };
 const copy=async text=>{
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);showToast('Copiado al portapapeles');return}catch{}}
  const target=document.createElement('textarea');target.value=text;target.style.position='fixed';target.style.opacity='0';document.body.append(target);target.select();let worked=false;
  try{worked=document.execCommand('copy')}catch{}target.remove();
  showToast(worked?'Copiado al portapapeles':'Selecciona el texto para copiar: '+text);
 };
 const share=async()=>{
  const shareEnabled=c?.tqModules?.share===true;
  const validSlug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug||''));
  const url=shareEnabled&&validSlug&&location.pathname.startsWith('/p/')?location.origin+'/compartir/'+encodeURIComponent(slug):location.href;
  if(navigator.share)try{await navigator.share({title:info.name||'TOCAQUI',text:'Te comparto mi tarjeta de presentación digital',url});return}catch(e){if(e?.name==='AbortError')return}
  await copy(url);
 };
 const showQR=()=>{
  const QR=window.QRCore;
  if(typeof QR!=='function'){showToast('El generador QR no está disponible');return}
  try{
   const q=new QR(0,0);q.addData(location.href);q.make();
   const n=q.getModuleCount(),pad=4,rects=['<rect width="'+(n+pad*2)+'" height="'+(n+pad*2)+'" fill="#fff"/>'];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))rects.push('<rect x="'+(x+pad)+'" y="'+(y+pad)+'" width="1" height="1" fill="#031327"/>');
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+pad*2)+' '+(n+pad*2)+'" role="img" aria-label="Código QR de mi perfil" shape-rendering="crispEdges">'+rects.join('')+'</svg>';
   const popup=document.createElement('dialog');popup.className='tqf-dialog tqf-qr-dialog';
   popup.innerHTML='<div class="tqf-dialog-box"><div class="tqf-dialog-head"><strong>Mi código QR</strong><button type="button" data-qr-close aria-label="Cerrar">×</button></div>'+
    '<p>Escanea este código para abrir exactamente esta presentación digital.</p><div class="tqf-qr-canvas">'+svg+'</div>'+
    '<button type="button" class="tqf-gradient-btn" data-qr-copy>Copiar enlace</button></div>';
   root.append(popup);
   popup.querySelector('[data-qr-close]').addEventListener('click',()=>popup.close());
   popup.querySelector('[data-qr-copy]').addEventListener('click',()=>copy(location.href));
   popup.addEventListener('close',()=>popup.remove());
   popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
   popup.showModal();
  }catch{showToast('No se pudo generar el QR. Utiliza Compartir perfil.')}
 };
 const download=()=>{
  const card=profileVcard(info),blob=new Blob([card],{type:'text/vcard;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='TOCAQUI-'+(slug||'contacto')+'.vcf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  showToast('Contacto listo para guardar en tu teléfono');
 };
 root.addEventListener('click',async event=>{
  const btn=event.target.closest('[data-founder-action]');if(!btn)return;const action=btn.dataset.founderAction;
  if(action==='share')await share();
  else if(action==='contact')download();
  else if(action==='whatsapp')openWA();
  else if(action==='phone'){if(info.phone)window.location.href='tel:'+tel(info.phone);else showToast('Teléfono no configurado')}
  else if(action==='email'){if(safeEmail(info.email))window.location.href='mailto:'+info.email;else showToast('Correo no configurado')}
  else if(action==='transfer'){document.getElementById('transferencias')?.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(action==='bank'){
   const bank=banks[Number(btn.dataset.bank)]||banks[0];
   if(!bank){openWA('Hola, quisiera solicitar tus datos de transferencia');return}
   if(bank.accountNumber&&bank.accountNumber.trim()){
    const message=[bank.name,bank.accountType,'Cuenta: '+bank.accountNumber,bank.holder||'',bank.rut||'',bank.email||''].filter(Boolean).join('\n');
    await copy(message);
   }else openWA('Hola, ¿me puedes enviar los datos completos de transferencia de '+bank.name+'?');
  }else if(action==='business'){
   const popup=document.createElement('dialog');
   popup.className='tqf-dialog tqf-biz-dialog';
   popup.setAttribute('aria-labelledby','tqf-biz-title');
   popup.setAttribute('aria-describedby','tqf-biz-intro');
   const items=(Array.isArray(c.businessHighlights)?c.businessHighlights:[]).filter(x=>typeof x==='string'&&x.trim()).slice(0,3);
   const services=(Array.isArray(c.services)?c.services:[]).filter(x=>typeof x==='string'&&x.trim()).slice(0,4);
   const businessName=String(c.businessName||info.company||'TOCAQUI');
   const features=items.map((x,i)=>'<a class="tqf-biz-feature" href="'+productDetailUrl(x)+'">'+icon(['nfc','qr','layers'][i]||'layers')+
     '<span>'+E(x)+'</span><small class="tqf-biz-description">'+E(productShortDescription(x))+'</small><b>Ver producto ↗</b></a>').join('');
   const serviceIcons=['signal','qr','laptop','palette'];
   const serviceList=services.map((x,i)=>'<a class="tqf-biz-service" href="'+productDetailUrl(x)+'">'+icon(serviceIcons[i]||'layers')+
     '<span><strong>'+E(x)+'</strong><small>'+E(productShortDescription(x))+'</small></span><b aria-hidden="true">↗</b></a>').join('');
   popup.innerHTML='<div class="tqf-biz-shell">'+
    '<div class="tqf-biz-top">'+
      '<div class="tqf-biz-brand"><img src="'+logo+'" alt="'+E(businessName)+'" width="164" height="52">'+
        '<span>TECNOLOGÍA NFC · QR · PERFILES DIGITALES</span></div>'+
      '<button type="button" class="tqf-biz-close" data-biz-close aria-label="Cerrar presentación del negocio">×</button>'+
    '</div>'+
    '<div class="tqf-biz-content">'+
      '<p class="tqf-biz-eyebrow">CONOCE MI NEGOCIO</p>'+
      '<h2 id="tqf-biz-title">'+E(businessName)+'</h2>'+
      '<p id="tqf-biz-intro" class="tqf-biz-intro">'+E(c.businessText||'Más que una tarjeta. Una conexión que perdura.')+'</p>'+
      (features?'<section class="tqf-biz-section" aria-label="Soluciones principales">'+
         '<h3>Soluciones principales</h3><div class="tqf-biz-features">'+features+'</div></section>':'')+
      (services?'<details class="tqf-biz-details"><summary>Ver servicios disponibles <span>'+services.length+' servicios</span></summary>'+
        '<div class="tqf-biz-services">'+serviceList+'</div></details>':'')+
    '</div>'+
    '<div class="tqf-biz-actions">'+
      '<a class="tqf-biz-primary" href="'+storeHomeUrl()+'">'+icon('shop')+' Visitar tienda de '+E(businessName)+'</a>'+
      '<button type="button" class="tqf-biz-secondary" data-biz-whatsapp>'+icon('whatsapp')+' Consultar por WhatsApp</button>'+
    '</div></div>';
   root.append(popup);
   popup.querySelector('[data-biz-close]').addEventListener('click',()=>popup.close());
   popup.querySelector('[data-biz-whatsapp]').addEventListener('click',()=>openWA('Hola, quisiera conocer más sobre '+businessName));
   popup.addEventListener('close',()=>{popup.remove();btn.focus({preventScroll:true})},{once:true});
   popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
   popup.showModal();
  }
  else if(action==='projects')root.querySelector('.tqf-dialog')?.showModal();
  else if(action==='close')root.querySelector('.tqf-dialog')?.close();
  else if(action==='quick')showQR();
  else if(action==='more'){const menu=root.querySelector('.tqf-overflow');if(menu)menu.remove();
   else{const el=document.createElement('div');el.className='tqf-overflow';el.innerHTML='<a href="#sobre-mi">Sobre mí</a><a href="#negocio">Mi negocio</a><a href="#servicios">Servicios</a><a href="#proyectos">Proyectos</a><a href="#transferencias">Transferencias</a><a href="#contacto">Contacto</a>';root.querySelector('.tqf-header')?.append(el)}
  }
 });
 root.querySelector('.tqf-dialog')?.addEventListener('click',e=>{if(e.target.tagName==='DIALOG')e.target.close()});
}
