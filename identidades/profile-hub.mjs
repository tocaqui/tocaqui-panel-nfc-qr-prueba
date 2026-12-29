import {FOUNDER_PROFILE,FOUNDER_EDITOR,isFounderArchive} from './founder-route.mjs?v=1';
import {identityConfirm} from './identity-confirm.mjs';
/** TOCAQUI V71 · centro de perfiles: un módulo, no un segundo panel. */
import {PROFILE_CATEGORIES,PROFILE_THEMES,categoryFor,themeFor} from './profile-categories.mjs';
import {publicProfileMarkup,escapeProfile as esc} from './profile-public-core.mjs?v=brand-v3-2';
import {optimizeProfileImage,fileBase64,normalizePublicSlug} from './profile-media.mjs';
import {PROFESSION_TEMPLATES} from './profession-templates-v77.mjs';
import {templateForCategory,referenceTemplateFor,isExtendedProfessionCategory,ALL_PROFESSION_TEMPLATES} from './profession-series-v78.mjs';
import {TQ89_MODULES,moduleSettings} from './profile-modules-v89.mjs?v=editorial96';
import {profileCompleteness,moduleRecommendations,nameListRecommendations} from './profile-readiness-v89.mjs';
const names={draft:'Borrador',published:'Publicado',paused:'Pausado'};
const socialLabels={instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',youtube:'YouTube',linkedin:'LinkedIn',spotify:'Spotify'};
const initial=()=>({presentation_variant:'profession-v77',presentation_content:{},category_id:'emprendimiento',slug:'',display_name:'',headline:'',company:'',intro:'',email:'',phone:'',whatsapp:'',website:'',booking_url:'',address:'',social_links:{},detail_fields:{},theme_id:'midnight',accent_color:'#3B82F6',gallery_paths:[],portrait_path:'',status:'draft',client_id:''});
const publicPath=p=>isFounderArchive(p)?FOUNDER_PROFILE:location.origin+'/perfil/?slug='+encodeURIComponent(p.slug);
const field=(label,name,value='',opts={})=>'<label class="tqph-field '+(opts.wide?'wide':'')+'">'+esc(label)+(opts.note?'<small class="tqph-optional">'+esc(opts.note)+'</small>':'')+
 (opts.textarea?'<textarea name="'+esc(name)+'" maxlength="'+(opts.max||1100)+'" placeholder="'+esc(opts.placeholder||'')+'">'+esc(value)+'</textarea>':
 '<input name="'+esc(name)+'" type="'+(opts.type||'text')+'" maxlength="'+(opts.max||240)+'" placeholder="'+esc(opts.placeholder||'')+'" value="'+esc(value)+'" '+(opts.required?'required':'')+'>')+'</label>';
export async function mountProfileHub({root,api}){
 const hub=new ProfileHub(root,api);await hub.load();
}
class ProfileHub{
 constructor(root,api){
  this.root=root;this.api=api;this.list=[];this.selected=null;this.draft=null;this.tab='datos';this.search='';this.catFilter='';
  this.busy=false;this.message='';this.messageError=false;this.files=[];this.clients=[];this.insights=null;this.hasMore=false;this.nextOffset=0;
  if(!root.__tqProfileEvents){
   root.addEventListener('click',e=>{if(!e.target.closest?.('[data-profile-hub]'))return;
    e.stopImmediatePropagation();root.__tqProfileHub?.click(e).catch(err=>root.__tqProfileHub?.feedback(err.message,true));},true);
   root.addEventListener('submit',e=>{if(!e.target.closest?.('[data-profile-hub]'))return;
    e.preventDefault();e.stopImmediatePropagation();root.__tqProfileHub?.save().catch(err=>root.__tqProfileHub?.feedback(err.message,true));},true);
   root.addEventListener('input',e=>{if(!e.target.closest?.('[data-profile-hub]'))return;
    root.__tqProfileHub?.input(e);},true);
   root.addEventListener('change',e=>{if(!e.target.closest?.('[data-profile-hub]'))return;
    root.__tqProfileHub?.change(e);},true);
   root.__tqProfileEvents=true;
  }
  root.__tqProfileHub=this;
 }
 feedback(message,error=false){this.message=message;this.messageError=error;const el=this.root.querySelector('#tqph-notice');if(el){el.textContent=message;el.className='tqph-notice'+(error?' error':'');el.hidden=!message;}}
 async load(){const [result,clients]=await Promise.all([this.api('/api/profile-sites?limit=40&offset=0'),this.api('/api/clients?limit=100')]);this.list=result.profiles||[];this.clients=clients.items||[];this.hasMore=!!result.hasMore;this.nextOffset=result.nextOffset||this.list.length;this.render()}
 get value(){return {...(this.selected||initial()),...(this.draft||{})}}
 stash(){
  const form=this.root.querySelector('#tqph-form');
  if(!form)return;
  const fd=new FormData(form),p=this.value;
  for(const [k,v] of fd.entries()){
   if(k.startsWith('details_')){p.detail_fields={...(p.detail_fields||{}),[k.slice(8)]:String(v)}}
   else if(k.startsWith('social_')){p.social_links={...(p.social_links||{}),[k.slice(7)]:String(v)}}
   else if(k.startsWith('profession_')){
    const pc={...(p.presentation_content||{})},suffix=k.slice(11),text=String(v);
    const service=suffix.match(/^service_(\d+)$/),quick=suffix.match(/^quick_(\d+)$/),specialty=suffix.match(/^specialty_(\d+)$/),gallery=suffix.match(/^gallery_(\d+)$/);
    if(service){const list=Array.isArray(pc.professionServices)?[...pc.professionServices]:[];list[Number(service[1])]=text;pc.professionServices=list}
    else if(quick){const list=Array.isArray(pc.professionQuickLabels)?[...pc.professionQuickLabels]:[];list[Number(quick[1])]=text;pc.professionQuickLabels=list}
    else if(specialty){const list=Array.isArray(pc.professionSpecialties)?[...pc.professionSpecialties]:[];list[Number(specialty[1])]=text;pc.professionSpecialties=list}
    else if(gallery){const list=Array.isArray(pc.professionGalleryTitles)?[...pc.professionGalleryTitles]:[];list[Number(gallery[1])]=text;pc.professionGalleryTitles=list}
    else{
     const mapping={intro:'professionIntro',about:'professionAbout',hours:'professionHours',saturday:'professionSaturday',reviewQuote:'professionReviewQuote',reviewAuthor:'professionReviewAuthor',reviewScore:'professionReviewScore',cta:'professionPrimaryCta'};
     if(mapping[suffix])pc[mapping[suffix]]=text;
    }
    p.presentation_content=pc;
   }
   else if(k.startsWith('tq89_')){
    const config={...(p.presentation_content?.tqModules||{})},part=k.slice(5);
    if(part==='walletUrl'||part==='portfolioTitle')config[part]=String(v);
    else if(Object.prototype.hasOwnProperty.call(TQ89_MODULES,part))config[part]=String(v)==='true';
    p.presentation_content={...(p.presentation_content||{}),tqModules:config};
   }
   else if(k.startsWith('founder_')){
    const content={...(p.presentation_content||{})},suffix=k.slice(8),value=String(v);
    const bank=suffix.match(/^bank_(\d+)_(\w+)$/),project=suffix.match(/^project_(\d+)_(\w+)$/);
    const item=suffix.match(/^(service|highlight)_(\d+)$/);
    if(bank){const records=Array.isArray(content.banks)?content.banks.map(x=>({...x})):[];records[Number(bank[1])]={...(records[Number(bank[1])]||{}),[bank[2]]:value};content.banks=records}
    else if(project){const records=Array.isArray(content.projects)?content.projects.map(x=>({...x})):[];records[Number(project[1])]={...(records[Number(project[1])]||{}),[project[2]]:value};content.projects=records}
    else if(item){const key=item[1]==='service'?'services':'businessHighlights',records=Array.isArray(content[key])?[...content[key]]:[];records[Number(item[2])]=value;content[key]=records}
    else content[suffix]=value;
    p.presentation_content=content;
   }
   else p[k]=String(v);
  }
  this.draft=p;
 }
 cat(){return categoryFor(this.value.category_id)}
 display(){const r=this.value;return {name:r.display_name,headline:r.headline,company:r.company,intro:r.intro,email:r.email,phone:r.phone,whatsapp:r.whatsapp,website:r.website,address:r.address,bookingUrl:r.booking_url,
  socials:r.social_links,details:r.detail_fields,themeId:r.theme_id,accent:r.accent_color,portraitPath:r.portrait_path,galleryPaths:r.gallery_paths,presentationVariant:r.presentation_variant,presentationContent:r.presentation_content}}
 render(){this.root.innerHTML='<div class="tqph" data-profile-hub>'+
  '<div class="tqph-head"><div><img class="tq-identity-brand" src="/branding-v3/perfil-logo.svg" alt="TOCAQUI Perfil" width="160" height="51"><span class="tqph-kicker">IDENTIDAD DIGITAL</span><h2 class="tqph-title">Tarjetas de presentación</h2><p class="tqph-muted">Perfiles independientes por persona o rubro · Privacidad controlada · Diseño responsive</p></div>'+
  '<div class="tqph-toolbar"><button class="tqph-btn" type="button" data-ph="home">Todos los perfiles</button><button class="tqph-btn primary" type="button" data-ph="new">+ Crear perfil</button></div></div>'+
  '<div id="tqph-notice" '+(this.message?'':'hidden')+' class="tqph-notice'+(this.messageError?' error':'')+'">'+esc(this.message)+'</div>'+
  (this.selected?this.editor():this.dashboard())+'</div>';
  if(this.selected)this.preview();
 }
 dashboard(){
  const active=this.list.filter(x=>x.status==='published').length;
  const drafts=this.list.filter(x=>x.status!=='published').length;
  const shown=this.list.filter(p=>(!this.catFilter||p.category_id===this.catFilter)&&
   (!this.search||[p.display_name,p.slug,p.company,categoryFor(p.category_id).label].join(' ').toLowerCase().includes(this.search)));
  const rows=shown.map(p=>'<div class="tqph-profile-row"><div class="tqph-profile-icon">'+esc(p.display_name?.[0]||'T')+'</div>'+
   '<div class="tqph-profile-meta"><strong>'+esc(p.display_name)+'</strong><small>'+esc(categoryFor(p.category_id).label)+' · '+esc(p.slug)+'</small></div>'+
   '<span class="tqph-state '+esc(p.status)+'">'+esc(names[p.status]||p.status)+'</span><div class="tqph-row-actions">'+
   '<button class="tqph-btn" type="button" data-ph="edit" data-id="'+esc(p.id)+'">'+(isFounderArchive(p)?'Contactos e historial':'Editar')+'</button>'+
   (p.status==='published'?'<a class="tqph-btn" href="'+esc(publicPath(p))+'" target="_blank" rel="noopener">Abrir perfil</a>':'')+'</div></div>').join('');
  const cats=PROFILE_CATEGORIES.map(c=>'<button class="tqph-category" type="button" data-ph="choose" data-cat="'+esc(c.id)+'"><span class="tqph-kicker">'+esc(c.group)+'</span><strong>'+esc(c.label)+'</strong><span>'+esc(c.title)+' · '+esc(c.cta)+'</span></button>').join('');
  return '<div class="tqph-stats"><div class="tqph-stat"><span class="tqph-muted">Perfiles cargados</span><strong>'+this.list.length+'</strong></div><div class="tqph-stat"><span class="tqph-muted">Publicados</span><strong>'+active+'</strong></div><div class="tqph-stat"><span class="tqph-muted">Borradores / pausados</span><strong>'+drafts+'</strong></div></div>'+
  '<section class="tqph-panel"><div class="tqph-section">Directorio de perfiles</div><div class="tqph-filters">'+
  '<input data-ph-search placeholder="Buscar cliente, perfil o profesión" aria-label="Buscar perfiles" value="'+esc(this.search)+'">'+
  '<select data-ph-filter aria-label="Filtrar por categoría"><option value="">Todas las categorías</option>'+PROFILE_CATEGORIES.map(c=>'<option value="'+c.id+'" '+(this.catFilter===c.id?'selected':'')+'>'+esc(c.label)+'</option>').join('')+'</select></div>'+
  '<div class="tqph-list" id="tqph-list">'+(rows||'<div class="tqph-empty">Aún no hay perfiles para este filtro. Selecciona un rubro para comenzar.</div>')+'</div>'+ (this.hasMore?'<button type="button" class="tqph-btn" style="margin-top:14px" data-ph="more">Cargar siguientes 40 perfiles</button>':'')+'</section>'+
  '<section class="tqph-panel"><h3 class="tqph-section">26 categorías profesionales · 19 diseños nuevos + 7 previos</h3><p class="tqph-muted">Cada plantilla adapta sus campos y botón principal al tipo de servicio.</p><div class="tqph-category-list">'+cats+'</div></section>';
 }
 editor(){
  const p=this.value,c=this.cat(),saved=!!p.id;
  if(isFounderArchive(p))return '<section class="tqph-panel"><h3 class="tqph-section">Mi perfil oficial</h3><p class="tqph-muted">El perfil público y sus datos se administran en tu editor oficial. Aquí se conservan los contactos y estadísticas del perfil anterior, sin crear una segunda presentación.</p><div class="tqph-toolbar"><a class="tqph-btn primary" href="'+FOUNDER_EDITOR+'" target="_blank" rel="noopener">Editar mi presentación ↗</a><a class="tqph-btn" href="'+FOUNDER_PROFILE+'" target="_blank" rel="noopener">Abrir perfil</a></div>'+this.insightsForm(p)+'</section>';
  const founder=p.presentation_variant==='tocaqui-founder';
  const profession=p.presentation_variant==='profession-v77'&&isExtendedProfessionCategory(p.category_id);
  const tabs=(founder?[['datos','01 · Datos y rubro'],['presentacion','02 · Mi presentación'],['diseno','03 · Apariencia'],['archivos','04 · Fotografías y documentos']]:profession?[['datos','01 · Datos y rubro'],['profesion','02 · Secciones profesionales'],['diseno','03 · Apariencia'],['archivos','04 · Fotografías y documentos']]:[['datos','01 · Datos y rubro'],['diseno','02 · Apariencia'],['archivos','03 · Fotografías y documentos']]).concat([['modulos','Funciones opcionales'],...(saved?[['metricas','Estadísticas privadas']]:[])]).map(([tab,label])=>'<button class="'+(this.tab===tab?'active':'')+'" type="button" data-ph="tab" data-tab="'+tab+'">'+label+'</button>').join('');
  return '<div class="tqph-toolbar"><span class="tqph-state '+esc(p.status)+'">'+esc(names[p.status]||'Borrador')+'</span>'+
  (saved?'<span class="tqph-muted">/p/'+esc(p.slug)+'</span>':'<span class="tqph-muted">Primero guarda el perfil antes de adjuntar fotografías.</span>')+
  (saved&&p.status==='published'?'<a class="tqph-btn" href="'+esc(publicPath(p))+'" target="_blank" rel="noopener">Abrir perfil público</a>':'')+
  (saved?'<button type="button" class="tqph-btn '+(p.status==='published'?'danger':'')+'" data-ph="toggle">'+(p.status==='published'?'Pausar publicación':'Publicar perfil')+'</button>':'')+'</div>'+
  this.readinessPanel(p)+
  '<div class="tqph-editor"><section class="tqph-panel"><div class="tqph-tabs">'+tabs+'</div>'+
  '<form id="tqph-form" class="tqph-fields">'+(this.tab==='datos'?this.dataForm(p,c):this.tab==='diseno'?this.designForm(p,c):this.tab==='presentacion'?this.founderForm(p):this.tab==='profesion'?this.professionForm(p):this.tab==='modulos'?this.modulesForm(p):this.tab==='metricas'?this.insightsForm(p):this.filesForm(p,saved))+
  (!['archivos','metricas'].includes(this.tab)?'<div class="tqph-toolbar"><button type="submit" class="tqph-btn primary" '+(this.busy?'disabled':'')+'>'+(saved?'Guardar cambios':'Crear perfil en Supabase')+'</button><span class="tqph-optional">La publicación es un paso separado.</span></div>':'')+'</form></section>'+
  '<aside class="tqph-preview-sticky"><div id="tqph-preview"></div><p class="tqph-muted" style="text-align:center;margin:10px 0">Vista previa con la misma estructura de la presentación pública.</p></aside></div>';
 }
 dataForm(p,c){
  return '<h3 class="tqph-section">Identificación del perfil</h3><div class="tqph-grid">'+
  field('Nombre profesional / comercial','display_name',p.display_name,{required:true,max:110})+
  field('Enlace personalizado','slug',p.slug,{max:64,placeholder:'nombre-apellido'})+
  '<label class="tqph-field">Cliente vinculado<select name="client_id"><option value="">Sin cliente asignado</option>'+this.clients.map(x=>'<option value="'+esc(x.id)+'" '+(p.client_id===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>'+
  '<label class="tqph-field">Categoría<select name="category_id" id="tqph-category">'+PROFILE_CATEGORIES.map(x=>'<option value="'+x.id+'" '+(c.id===x.id?'selected':'')+'>'+esc(x.label)+'</option>').join('')+'</select></label>'+
  field('Cargo / especialidad','headline',p.headline,{max:140,placeholder:c.title})+
  field('Empresa / establecimiento','company',p.company)+
  field('Descripción profesional','intro',p.intro,{wide:true,textarea:true,max:1100,placeholder:'Tu experiencia, especialidad y propuesta de valor'})+'</div>'+
  '<h3 class="tqph-section">Contacto y llamadas a la acción</h3><div class="tqph-grid">'+
  field('Correo','email',p.email,{type:'email'})+field('Teléfono','phone',p.phone,{type:'tel'})+
  field('WhatsApp con código de país','whatsapp',p.whatsapp,{placeholder:'+569...'} )+
  field('Sitio web / catálogo','website',p.website,{type:'url',placeholder:'https://...'})+
  field('Agenda o reservas HTTPS','booking_url',p.booking_url,{type:'url',placeholder:'https://catalogos.tocaqui.store/preview/index.html?negocio=tu-local',note:'Usa el enlace oficial del catálogo con Agenda de citas publicada para abrir el calendario aquí. Para una tarjeta personal, copia el enlace individual desde Agenda de citas → Configuración → Equipo del negocio. Las cinco plantillas editoriales nuevas usan exclusivamente la agenda de TOCAQUI.'})+
  field('Ubicación de atención','address',p.address,{wide:true})+'</div>'+
  '<h3 class="tqph-section">Información particular de '+esc(c.label)+'</h3><div class="tqph-grid">'+c.fields.map(x=>field(x.label,'details_'+x.id,p.detail_fields?.[x.id]||'',{placeholder:x.placeholder})).join('')+'</div>'+
  '<h3 class="tqph-section">Redes sociales (enlaces HTTPS)</h3><div class="tqph-grid">'+Object.entries(socialLabels).map(([id,label])=>field(label,'social_'+id,p.social_links?.[id]||'',{type:'url',placeholder:'https://...'})).join('')+'</div>';
 }
 designForm(p,c){
  return '<h3 class="tqph-section">Escoge una identidad visual</h3><p class="tqph-muted">Ocho estilos profesionales. Conservan el diseño aprobado de TOCAQUI en el panel sin cambiar el diseño físico de las tarjetas NFC.</p>'+
  '<div class="tqph-themes">'+Object.entries(PROFILE_THEMES).map(([id,t])=>
   '<button type="button" class="tqph-theme '+(p.theme_id===id?'selected':'')+'" data-ph="theme" data-theme="'+id+'"><span class="tqph-swatch" style="background:'+t.bg+';border-color:'+t.accent+'"></span>'+esc(t.name)+'</button>').join('')+'</div>'+
  '<div class="tqph-grid">'+field('Color de acento HEX','accent_color',p.accent_color||themeFor(p.theme_id||c.theme).accent,{placeholder:'#3B82F6'})+'</div>'+
  '<div class="tqph-notice">La vista de la derecha muestra el resultado. Puedes guardar y ajustar colores sin afectar la tarjeta física, el QR ni el NFC.</div>';
 }
 filesForm(p,saved){
  if(!saved)return '<div class="tqph-notice">Para asociar fotos y documentos a la persona correcta, guarda primero su perfil en la pestaña Datos y rubro.</div>';
  const imageHelp='<p class="tqph-muted">JPG, PNG y WebP se reducen automáticamente a WebP, con resolución máxima de 1250 px y peso objetivo inferior a 350 KB.</p>';
  const photoUrl=p.portrait_path?'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+p.portrait_path:'';
  return '<h3 class="tqph-section">Fotografía de presentación</h3><div class="tqph-upload">'+imageHelp+
  (photoUrl?'<img class="tqph-photo-mini" src="'+esc(photoUrl)+'" alt="Fotografía actual"><button type="button" class="tqph-btn danger" data-ph="remove-photo">Quitar fotografía pública</button>':'')+
  '<label class="tqph-field">Subir imagen pública<input type="file" accept="image/jpeg,image/png,image/webp" id="tqph-photo"></label>'+
  '<button type="button" class="tqph-btn" data-ph="upload-photo">Optimizar y guardar fotografía</button></div>'+
  '<h3 class="tqph-section">Galería de trabajos (máximo 6)</h3><div class="tqph-upload">'+imageHelp+
  '<label class="tqph-field">Nueva imagen de galería<input type="file" accept="image/jpeg,image/png,image/webp" id="tqph-gallery-file" '+((p.gallery_paths||[]).length>=6?'disabled':'')+'></label>'+
  '<button type="button" class="tqph-btn" data-ph="upload-gallery" '+((p.gallery_paths||[]).length>=6?'disabled':'')+'>Optimizar y agregar a galería ('+(p.gallery_paths||[]).length+'/6)</button>'+((p.gallery_paths||[]).length?'<div class="tqph-file-list">'+p.gallery_paths.map(x=>'<div class="tqph-file-row"><span>'+esc(x.split('/').at(-1))+'</span><button type="button" class="tqph-btn danger" data-ph="remove-gallery" data-path="'+esc(x)+'">Quitar</button></div>').join('')+'</div>':'')+'</div>'+
  '<h3 class="tqph-section">Documentos privados de este perfil</h3><div class="tqph-upload"><p class="tqph-muted">Se almacenan en una carpeta privada por cliente. Nunca aparecen en el sitio público. Imágenes optimizadas y PDF máximo 2 MB.</p>'+
  field('Nombre del documento','document_label','',{placeholder:'Certificado, título, acreditación'})+
  '<label class="tqph-field">Archivo<input type="file" id="tqph-document" accept="image/jpeg,image/png,image/webp,application/pdf"></label>'+
  '<button class="tqph-btn" data-ph="upload-document" type="button">Guardar documento privado</button></div>'+
  '<div id="tqph-files" class="tqph-file-list">'+(this.files.length?this.files.map(f=>'<div class="tqph-file-row"><span>'+esc(f.label)+' · '+Math.ceil(f.file_size/1024)+' KB</span><button type="button" class="tqph-btn" data-ph="open-document" data-file="'+esc(f.id)+'">Abrir</button></div>').join(''):'<span class="tqph-muted">No hay documentos privados en esta ficha.</span>')+'</div>';
 }
 preview(){
  const target=this.root.querySelector('#tqph-preview');if(!target)return;
  const c=this.cat();target.innerHTML=publicProfileMarkup(this.display(),c.id,{preview:true});
 }
 async click(e){
  const el=e.target.closest('[data-ph]');if(!el)return;
  e.preventDefault();
  if(this.busy)return;
  const action=el.dataset.ph;
  if(action==='home'){this.selected=null;this.draft=null;this.message='';this.render();return}
  if(action==='new'){this.selected=initial();this.draft=null;this.tab='datos';this.render();return}
  if(action==='more'){const page=await this.api('/api/profile-sites?limit=40&offset='+this.nextOffset);this.list=[...this.list,...(page.profiles||[])];this.hasMore=!!page.hasMore;this.nextOffset=page.nextOffset||this.list.length;this.render();return}
  if(action==='choose'){
   const id=el.dataset.cat,t=templateForCategory(id),cat=categoryFor(id);
   this.selected={...initial(),category_id:id,presentation_variant:t?'profession-v77':'standard',presentation_content:{},theme_id:cat.theme,accent_color:t?t.accent:' #3B82F6'.trim()};
   this.draft=null;this.tab='datos';this.render();return;
  }
  if(action==='edit'){
   const record=this.list.find(x=>x.id===el.dataset.id);if(!record)throw Error('Perfil no encontrado');
   this.selected=record;this.draft=null;this.tab='datos';this.files=[];if(isFounderArchive(record)){this.insights=null;await this.loadInsights()}this.render();return;
  }
  if(action==='tab'){
   this.stash();this.tab=el.dataset.tab;
   if(this.tab==='archivos'&&this.value.id){const data=await this.api('/api/profile-sites/'+this.value.id+'/files');this.files=data.files||[]}
   if(this.tab==='metricas'&&this.value.id)await this.loadInsights();
   this.render();return;
  }
  if(action==='theme'){
   this.stash();this.draft={...this.value,theme_id:el.dataset.theme,accent_color:PROFILE_THEMES[el.dataset.theme].accent};this.render();return;
  }
  if(action==='toggle'){await this.toggle();return}
  if(action==='refresh-insights'){await this.loadInsights();this.render();return}
  if(action==='apply-recommended-modules'){
   this.stash();const current=this.value,rec=moduleRecommendations(this.cat());
   const previous=current.presentation_content?.tqModules||{},enabled=Object.fromEntries(Object.entries(rec).filter(([,on])=>on));
   this.draft={...current,presentation_content:{...(current.presentation_content||{}),tqModules:{...previous,...enabled}}};
   this.render();this.feedback('Recomendaciones aplicadas al borrador. Revisa las opciones y guarda cuando estés conforme.');return;
  }
  if(action==='remove-photo'||action==='remove-gallery'){await this.removePublicMedia(action,el.dataset.path);return}
  if(['upload-photo','upload-gallery','upload-document'].includes(action)){await this.upload(action);return}
  if(action==='open-document'){await this.openFile(el.dataset.file);return}
 }
 input(e){
  if(e.target.matches('[data-ph-search]')){this.search=e.target.value.toLowerCase().trim();this.refreshList();return}
  if(this.selected){this.stash();this.preview()}
 }
 change(e){
  if(e.target.matches('[data-ph-filter]')){this.catFilter=e.target.value;this.refreshList();return}
  if(e.target.id==='tqph-category'){
   this.stash();const cat=categoryFor(e.target.value),t=templateForCategory(cat.id);
   const preserveFounder=this.value.presentation_variant==='tocaqui-founder';
   this.draft={...this.value,category_id:cat.id,theme_id:cat.theme,accent_color:t?t.accent:themeFor(cat.theme).accent,detail_fields:{},
    presentation_variant:preserveFounder?'tocaqui-founder':(t?'profession-v77':'standard'),
    presentation_content:preserveFounder?this.value.presentation_content:{}};
   if(this.tab==='profesion'&&!t)this.tab='datos';
   this.render();return;
  }
  if(this.selected){this.stash();this.preview()}
 }
 refreshList(){
  if(this.selected)return;
  const rows=this.list.filter(p=>(!this.catFilter||p.category_id===this.catFilter)&&
   (!this.search||[p.display_name,p.slug,p.company,categoryFor(p.category_id).label].join(' ').toLowerCase().includes(this.search)));
  const root=this.root.querySelector('#tqph-list');if(!root)return;
  root.innerHTML=rows.map(p=>'<div class="tqph-profile-row"><div class="tqph-profile-icon">'+esc(p.display_name?.[0]||'T')+'</div><div class="tqph-profile-meta"><strong>'+esc(p.display_name)+'</strong><small>'+esc(categoryFor(p.category_id).label)+' · '+esc(p.slug)+'</small></div><span class="tqph-state '+esc(p.status)+'">'+esc(names[p.status]||p.status)+'</span><div class="tqph-row-actions"><button class="tqph-btn" type="button" data-ph="edit" data-id="'+esc(p.id)+'">'+(isFounderArchive(p)?'Contactos e historial':'Editar')+'</button>'+(p.status==='published'?'<a class="tqph-btn" href="'+esc(publicPath(p))+'" target="_blank" rel="noopener">Abrir perfil</a>':'')+'</div></div>').join('')||'<div class="tqph-empty">Sin coincidencias.</div>';
 }
 professionForm(p){
  const t=templateForCategory(p.category_id);
  if(!t)return '<div class="tqph-notice">Selecciona un rubro para habilitar su diseño profesional.</div>';
  const v=p.presentation_content||{},services=Array.isArray(v.professionServices)?v.professionServices:[],quick=Array.isArray(v.professionQuickLabels)?v.professionQuickLabels:[];
  const helper='<div class="tqph-notice">Plantilla '+esc(t.name)+' anclada al rubro. La vista previa se actualiza mientras editas. Los ejemplos solo sirven de guía y no se guardan automáticamente como servicios o reseñas reales.</div>';
  const series=referenceTemplateFor(p.category_id),specialties=Array.isArray(v.professionSpecialties)?v.professionSpecialties:[],captions=Array.isArray(v.professionGalleryTitles)?v.professionGalleryTitles:[];
  return helper+
   '<h3 class="tqph-section">Presentación de '+esc(t.name)+'</h3><div class="tqph-grid">'+
   field('Introducción debajo de tu nombre','profession_intro',v.professionIntro||'',{wide:true,textarea:true,max:1100,placeholder:t.intro})+
   field('Sobre mí / nuestra empresa','profession_about',v.professionAbout||'',{wide:true,textarea:true,max:1100,placeholder:'Describe tu experiencia y por qué deberían contactarte'})+'</div>'+
   '<h3 class="tqph-section">Cuatro servicios del rubro</h3><p class="tqph-muted">Estos nombres reemplazan las cuatro tarjetas centrales de la plantilla.</p><div class="tqph-grid">'+
   t.services.map((x,i)=>field('Servicio '+(i+1),'profession_service_'+i,services[i]||'',{placeholder:x,max:110})).join('')+'</div>'+
   (series?'<h3 class="tqph-section">'+esc(series.specialtiesLabel)+'</h3><p class="tqph-muted">Edita las cuatro especialidades reales. Se ven en la vista previa. Si están vacías, no aparecen en el perfil público.</p><div class="tqph-grid">'+
    series.specialties.map((label,i)=>field('Especialidad '+(i+1),'profession_specialty_'+i,specialties[i]||'',{placeholder:label,max:110})).join('')+'</div>'+
    '<h3 class="tqph-section">'+esc(series.portfolioLabel)+'</h3><p class="tqph-muted">Carga hasta seis fotos reales en Fotografías y documentos. Estos títulos acompañan sus fotos, en el mismo orden de carga.</p><div class="tqph-grid">'+
    series.portfolioTitles.map((label,i)=>field('Descripción de foto '+(i+1),'profession_gallery_'+i,captions[i]||'',{placeholder:label,max:100})).join('')+'</div>'+
    field('Botón comercial principal','profession_cta',v.professionPrimaryCta||'',{placeholder:series.cta,max:90}):'')+
   '<h3 class="tqph-section">Horarios de atención</h3><div class="tqph-grid">'+
   field('Días y horario de semana','profession_hours',v.professionHours||'',{placeholder:t.hours,max:180})+
   field('Sábados / adicional','profession_saturday',v.professionSaturday||'',{placeholder:'Ej.: Sábado 9:00–13:00',max:180})+'</div>'+
   '<h3 class="tqph-section">Reseña real, opcional</h3><p class="tqph-muted">No se publica una puntuación ni una reseña inventada. Déjala vacía hasta contar con una opinión auténtica del cliente.</p><div class="tqph-grid">'+
   field('Texto de la reseña','profession_reviewQuote',v.professionReviewQuote||'',{wide:true,textarea:true,max:650,placeholder:'Opinión real autorizada para publicar'})+
   field('Nombre / atribución','profession_reviewAuthor',v.professionReviewAuthor||'',{max:180,placeholder:'Nombre autorizado'})+
   field('Calificación del cliente (1 a 5)','profession_reviewScore',v.professionReviewScore||'',{placeholder:'Opcional',max:4})+'</div>'+
   '<h3 class="tqph-section">Accesos rápidos por profesión</h3><p class="tqph-muted">Cada botón usa el enlace de agenda, la web, ubicación, WhatsApp o galería que configures en Datos y Fotografías. Sin enlaces falsos.</p><div class="tqph-grid">'+
   t.quick.map(([label],i)=>field('Acceso '+(i+1),'profession_quick_'+i,quick[i]||'',{placeholder:label,max:75})).join('')+
   '</div>';
 }
 readinessPanel(p){
  const info=profileCompleteness(p),pending=info.checks.filter(x=>!x.ok);
  return '<section class="tq89-readiness" aria-label="Indicador de perfil completo">'+
   '<div class="tq89-readiness-head"><strong>Perfil completo</strong><span>'+info.percent+' %</span></div>'+
   '<div class="tq89-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+info.percent+'" aria-label="Completitud de datos"><span style="width:'+info.percent+'%"></span></div>'+
   '<p>'+(pending.length?'Pendiente: '+pending.map(x=>esc(x.label)).join(' · '):'Información básica completa. Verifica los enlaces, NFC y QR antes de publicar.')+'</p></section>';
 }
 modulesForm(p){
  const m=moduleSettings(p.presentation_content||{}),recommended=moduleRecommendations(this.cat());
  return '<h3 class="tqph-section">Módulos opcionales de la tarjeta</h3>'+
   '<p class="tq89-admin-hint">Activa solo los recursos adecuados para esta persona o rubro. No cambian el QR, NFC ni las funciones anteriores.</p>'+ 
   '<div class="tq89-recommendation"><span>Recomendado: '+esc(nameListRecommendations(recommended))+'</span><button type="button" class="tqph-btn" data-ph="apply-recommended-modules">Aplicar sugeridas</button><small>No se activarán ni guardarán sin pulsar el botón y guardar cambios.</small></div>'+
   '<div class="tq89-admin">'+Object.entries(TQ89_MODULES).map(([key,meta])=>
     '<label class="tq89-admin-row"><input type="hidden" name="tq89_'+key+'" value="false">'+
     '<input type="checkbox" name="tq89_'+key+'" value="true" '+(m[key]?'checked':'')+'>'+
     '<span><strong>'+esc(meta.label)+'</strong><small>'+esc(meta.help)+'</small></span></label>').join('')+'</div>'+
   '<div class="tqph-grid">'+
    field('Enlace de agenda HTTPS','booking_url',p.booking_url||'',{type:'url',max:600,placeholder:'https://catalogos.tocaqui.store/preview/index.html?negocio=tu-local',note:'Vincula el negocio o pega el enlace individual copiado desde Equipo; activa la disponibilidad desde el Panel del local.'})+
    field('Título del portafolio','tq89_portfolioTitle',m.portfolioTitle,{max:65})+
    field('Enlace del pase Wallet firmado','tq89_walletUrl',m.walletUrl||'',{type:'url',max:600,placeholder:'https://.../contacto.pkpass',note:'No se generan pases automáticamente. Requiere Apple/Google Wallet emitido por un proveedor autorizado.'})+
   '</div><p class="tq89-admin-hint">El portafolio utiliza las fotos cargadas en Fotografías y documentos. Los visitantes solo pueden dejar datos cuando tú activas Intercambiar contacto y publicas la ficha.</p>';
 }
 async loadInsights(){
   if(!this.value.id)return;
   try{const r=await this.api('/api/profile-sites/'+this.value.id+'/insights');this.insights=r.insights||{}}
   catch(err){this.insights={error:err.message||'Estadísticas no disponibles'}}
 }
 insightsForm(p){
  const a=this.insights||{},actions=a.actions30||{},leads=Array.isArray(a.leads)?a.leads:[];
  return '<h3 class="tqph-section">Estadísticas privadas del perfil</h3>'+
   '<p class="tq89-admin-hint">Datos reales agregados. Las visitas NFC se distinguen solamente cuando el enlace contiene ?via=nfc. No se guardan direcciones IP ni identificadores de personas visitantes.</p>'+
   (a.error?'<p class="tqph-notice error">'+esc(a.error)+'</p>':'')+
   '<div class="tq89-stats">'+
   [['Visitas · 7 días',a.views7],['Visitas · 30 días',a.views30],['Contactos · 30 días',a.leads30]].map(([n,v])=>
     '<div class="tq89-stat"><strong>'+Number(v||0)+'</strong><span>'+esc(n)+'</span></div>').join('')+'</div>'+
   '<h4 class="tqph-section">Acciones del último mes</h4>'+
   '<p class="tq89-admin-hint">'+Object.entries(actions).map(([k,v])=>esc(k)+': '+Number(v||0)).join(' · ')+'</p>'+
   '<h4 class="tqph-section">Contactos recibidos (máximo 30 recientes)</h4>'+
   (leads.map(l=>'<div class="tq89-lead-row"><strong>'+esc(l.name||'')+'</strong>'+
     '<small>'+esc(l.email||'')+' · '+esc(l.phone||'')+' · '+esc(l.at||'')+'</small>'+
     (l.note?'<p>'+esc(l.note)+'</p>':'')+'</div>').join('')||'<p class="tq89-admin-hint">Aún no hay contactos registrados.</p>')+
   '<button type="button" class="tqph-btn" data-ph="refresh-insights">Actualizar estadísticas</button>';
 }
 founderForm(p){
  const v=p.presentation_content||{},banks=Array.isArray(v.banks)?v.banks:[],projects=Array.isArray(v.projects)?v.projects:[];
  return '<div class="tqph-notice">Este editor conserva el diseño de la imagen aprobada. Los datos que escribas aparecen en la vista previa y se publican solo al activar el perfil.</div>'+ 
   '<h3 class="tqph-section">Encabezado y presentación</h3><div class="tqph-grid">'+
   field('Texto bajo logo','founder_eyebrow',v.eyebrow,{max:150})+
   field('Lema NFC','founder_heroTag',v.heroTag,{max:100})+
   field('Texto de bienvenida','founder_heroText',v.heroText,{wide:true,textarea:true,max:450})+
   field('Título de Sobre mí','founder_aboutTitle',v.aboutTitle,{max:100})+
   field('Descripción Sobre mí','founder_aboutText',v.aboutText,{wide:true,textarea:true,max:1200})+'</div>'+ 
   '<h3 class="tqph-section">Mi negocio y servicios</h3><div class="tqph-grid">'+
   field('Nombre del negocio','founder_businessName',v.businessName,{max:90})+
   field('Sitio del negocio HTTPS','founder_businessLink',v.businessLink,{type:'url',max:600})+
   field('Descripción de mi negocio','founder_businessText',v.businessText,{wide:true,textarea:true,max:420})+
   (v.businessHighlights||[]).slice(0,3).map((x,i)=>field('Beneficio '+(i+1),'founder_highlight_'+i,x,{max:90})).join('')+
   (v.services||[]).slice(0,4).map((x,i)=>field('Servicio '+(i+1),'founder_service_'+i,x,{max:90})).join('')+'</div>'+ 
   '<h3 class="tqph-section">Proyectos</h3><div class="tqph-grid">'+field('Introducción de proyectos','founder_projectsText',v.projectsText,{wide:true,textarea:true,max:1200})+
   projects.slice(0,3).map((x,i)=>field('Proyecto '+(i+1),'founder_project_'+i+'_title',x.title,{max:100})+field('URL del proyecto '+(i+1),'founder_project_'+i+'_url',x.url,{type:'url',max:600})+field('Descripción de proyecto '+(i+1),'founder_project_'+i+'_subtitle',x.subtitle,{wide:true,max:210})).join('')+'</div>'+ 
   '<h3 class="tqph-section">Transferencias bancarias</h3><div class="tqph-notice">La imagen muestra solo los últimos 4 dígitos. No se inventan cuentas. Si no ingresas el número completo, el botón solicitará los datos por WhatsApp. Revisa cada dato antes de publicar.</div>'+ 
   '<div class="tqph-grid">'+field('Mensaje sobre transferencias','founder_bankInfo',v.bankInfo,{wide:true,max:420})+
   banks.slice(0,3).map((b,i)=>field('Banco '+(i+1),'founder_bank_'+i+'_name',b.name,{max:80})+
    field('Tipo de cuenta '+(i+1),'founder_bank_'+i+'_accountType',b.accountType,{max:80})+
    field('Últimos 4 dígitos '+(i+1),'founder_bank_'+i+'_last4',b.last4,{max:4})+
    field('Número completo de cuenta '+(i+1),'founder_bank_'+i+'_accountNumber',b.accountNumber,{max:34,note:'Opcional. La copia funcionará al completar este dato.'})+
    field('Titular '+(i+1),'founder_bank_'+i+'_holder',b.holder,{max:120})+
    field('RUT titular '+(i+1),'founder_bank_'+i+'_rut',b.rut,{max:20})+
    field('Correo de transferencia '+(i+1),'founder_bank_'+i+'_email',b.email,{max:180})).join('')+'</div>'+ 
   '<h3 class="tqph-section">Tarjeta NFC y pie de página</h3><div class="tqph-grid">'+
    field('Texto de tarjeta NFC','founder_nfcText',v.nfcText,{wide:true,textarea:true,max:420})+
    field('Lema final','founder_footerText',v.footerText,{max:90})+'</div>';
 }
 async save(){
  if(!this.selected||this.busy)return;
  this.stash();
  const p=this.value;
  const data={client_id:p.client_id||null,category_id:p.category_id,slug:normalizePublicSlug(p.slug||p.display_name),display_name:p.display_name,headline:p.headline||'',company:p.company||'',intro:p.intro||'',email:p.email||'',phone:p.phone||'',whatsapp:p.whatsapp||'',website:p.website||'',address:p.address||'',booking_url:p.booking_url||'',social_links:p.social_links||{},detail_fields:p.detail_fields||{},theme_id:p.theme_id,accent_color:p.accent_color||themeFor(p.theme_id).accent,presentation_variant:p.presentation_variant||'standard',presentation_content:p.presentation_content||{}};
  if(data.slug.length<4)throw Error('El enlace necesita al menos 4 caracteres');
  if(!data.display_name?.trim())throw Error('Indica el nombre del profesional');
  this.busy=true;this.feedback('Guardando en Supabase...');
  try{
   const res=await this.api('/api/profile-sites'+(p.id?'/'+p.id:''),{method:p.id?'PATCH':'POST',body:data});
   const item=res.profile;
   this.list=[item,...this.list.filter(x=>x.id!==item.id)];
   this.selected=item;this.draft=null;this.render();this.feedback('Perfil guardado correctamente. Puedes seguir editando o publicarlo.');
  }finally{this.busy=false}
 }
 async toggle(){
  if(!this.selected?.id)return;
  this.stash();
  const p=this.value,action=p.status==='published'?'paused':'published';
  if(action==='published'&&!(await identityConfirm('¿Publicar '+p.display_name+'? Los datos, enlaces y fotos de esta ficha serán accesibles desde su dirección pública.')))return;
  if(this.draft&&p.id)await this.save();
  this.busy=true;
  try{
   const result=await this.api('/api/profile-sites/'+p.id,{method:'PATCH',body:{status:action}});
   const item=result.profile;this.list=[item,...this.list.filter(x=>x.id!==item.id)];
   this.selected=item;this.draft=null;this.render();this.feedback(action==='published'?'Perfil publicado. Ya puedes abrir y compartir su enlace.':'Perfil pausado; la URL pública deja de mostrar sus datos.');
  }finally{this.busy=false}
 }
 async upload(action){
  const p=this.value;if(!p?.id)throw Error('Guarda primero el perfil');
  const photo=action==='upload-photo',gallery=action==='upload-gallery',doc=action==='upload-document';
  const input=this.root.querySelector(photo?'#tqph-photo':gallery?'#tqph-gallery-file':'#tqph-document');
  const file=input?.files?.[0];if(!file)throw Error('Selecciona un archivo');
  let blob,mime,originalBytes=file.size;
  if(file.type.startsWith('image/')){
   const optimized=await optimizeProfileImage(file,{maxBytes:doc?380000:350000,maxSide:1250});
   blob=optimized.blob;mime=optimized.mime;
  }else if(doc&&file.type==='application/pdf'&&file.size<=2_097_152){blob=file;mime=file.type}
  else throw Error('Archivo no permitido o demasiado grande (PDF máximo 2 MB)');
  if(this.draft?.id)await this.save();
  this.busy=true;this.feedback('Subiendo '+Math.ceil(blob.size/1024)+' KB (original '+Math.ceil(originalBytes/1024)+' KB)...');
  try{
   const data={mime,base64:await fileBase64(blob)};
   if(doc)data.label=this.root.querySelector('[name=document_label]')?.value?.trim()||file.name;
   const url='/api/profile-sites/'+p.id+(doc?'/files':'/media');
   const res=await this.api(url,{method:'POST',body:data});
   if(doc){const result=await this.api('/api/profile-sites/'+p.id+'/files');this.files=result.files||[]}
   else{
    const row=photo?{portrait_path:res.path}:{gallery_paths:[...(p.gallery_paths||[]),res.path].slice(0,6)};
    const update=await this.api('/api/profile-sites/'+p.id,{method:'PATCH',body:row});
    this.selected=update.profile;this.list=[update.profile,...this.list.filter(x=>x.id!==p.id)];this.draft=null;
   }
   this.render();this.feedback('Archivo guardado: '+Math.ceil(blob.size/1024)+' KB. Reducción '+Math.max(0,Math.round((1-blob.size/originalBytes)*100))+'%.');
  }finally{this.busy=false}
 }
 async removePublicMedia(action,path){
  if(!this.selected?.id)return;
  if(!(await identityConfirm('¿Quitar esta imagen de la presentación pública?')))return;
  this.stash();if(this.draft?.id)await this.save();
  const p=this.value;
  const body=action==='remove-photo'?{portrait_path:''}:{gallery_paths:(p.gallery_paths||[]).filter(x=>x!==path)};
  const response=await this.api('/api/profile-sites/'+p.id,{method:'PATCH',body});
  this.selected=response.profile;this.draft=null;this.list=[response.profile,...this.list.filter(x=>x.id!==p.id)];
  this.render();this.feedback('Imagen quitada del perfil; almacenamiento anterior liberado cuando Storage lo confirme.');
 }
 async openFile(id){
  const popup=window.open('about:blank','_blank');if(popup)popup.opener=null;
  try{
   const r=await this.api('/api/profile-sites/'+this.value.id+'/files/'+id);
   if(!r?.url||!r.url.startsWith('https://'))throw Error('No fue posible abrir el archivo');
   if(popup)popup.location.replace(r.url);else location.assign(r.url);
  }catch(err){popup?.close();throw err}
 }
}
