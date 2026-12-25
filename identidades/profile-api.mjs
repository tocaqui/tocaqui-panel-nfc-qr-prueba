/** TOCAQUI V71 · Perfiles por persona. Adaptador del preview aislado. */
import {PROFILE_CATEGORIES,PROFILE_THEMES} from './profile-categories.mjs';
import {isExtendedProfessionCategory} from './profession-series-v78.mjs';
const allowedFields=['client_id','slug','category_id','display_name','headline','company','intro','email','phone','whatsapp','website','address','booking_url','social_links','detail_fields','theme_id','accent_color','portrait_path','gallery_paths','status','presentation_variant','presentation_content'];
const socialNames=['instagram','facebook','tiktok','youtube','linkedin','x','whatsapp','spotify'];
const isUuid=x=>/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(String(x||''));
const isHttps=x=>!x||/^https:\/\/[^\s<>]+$/i.test(x);
const requireText=(v,n=500)=>String(v??'').trim().slice(0,n);
const validPath=(path,owner)=>!path||typeof path==='string'&&path.startsWith(owner+'/')&&!path.includes('..')&&path.length<=300;
const invalid=(msg)=>{throw Error(msg)};
const PUBLIC_BUCKET='tocaqui-profile-showcase';
export function createProfileApi({rest,insert,patch,signed,getSession,BASE,KEY,BUCKET}){
 const getProfile=async id=>{
  if(!isUuid(id))invalid('Perfil inválido');
  const rows=await rest('tocaqui_preview_profile_sites?select=*&id=eq.'+encodeURIComponent(id)+'&limit=1');
  if(rows.length!==1)invalid('Perfil inexistente o sin acceso');
  return rows[0];
 };
 const validate=async (payload,current=null)=>{
  if(!payload||typeof payload!=='object'||Array.isArray(payload))invalid('Datos inválidos');
  const result={};for(const key of allowedFields)if(Object.prototype.hasOwnProperty.call(payload,key))result[key]=payload[key];
  const category=result.category_id||current?.category_id||'emprendimiento';
  if(!PROFILE_CATEGORIES.some(c=>c.id===category))invalid('Categoría no disponible');
  if(result.slug!==undefined&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(result.slug))||result.slug&&result.slug.length>64)invalid('URL corta inválida');
  if(result.display_name!==undefined&&String(result.display_name).trim().length<2)invalid('Nombre obligatorio');
  for(const key of ['website','booking_url'])if(result[key]!==undefined&&!isHttps(result[key]))invalid('Los enlaces deben usar HTTPS');
  if(result.theme_id&&!PROFILE_THEMES[result.theme_id])invalid('Tema visual no disponible');
  if(result.accent_color&&!/^#[0-9a-f]{6}$/i.test(result.accent_color))invalid('Color inválido');
  if(result.status&&!['draft','published','paused'].includes(result.status))invalid('Estado inválido');
  if(result.presentation_variant&&!['standard','tocaqui-founder','profession-v77'].includes(result.presentation_variant))invalid('Plantilla de presentación inválida');
  if((result.presentation_variant||current?.presentation_variant)==='profession-v77'&&!isExtendedProfessionCategory(category))invalid('El rubro no tiene plantilla profesional vinculada');
  if(result.presentation_content!==undefined){
   const pc=result.presentation_content;
   if(!pc||typeof pc!=='object'||Array.isArray(pc))invalid('Información de presentación no válida');
   const textKeys=['eyebrow','heroTag','heroText','aboutTitle','aboutText','businessName','businessText','bankInfo','nfcText','footerText','projectsText'];
   const filtered={};
   for(const k of textKeys)if(k in pc)filtered[k]=requireText(pc[k],k==='aboutText'||k==='projectsText'?1200:420);
   if('businessLink'in pc){
    if(pc.businessLink&&!isHttps(pc.businessLink))invalid('El enlace del negocio requiere HTTPS');
    filtered.businessLink=requireText(pc.businessLink,600);
   }
   for(const key of ['businessHighlights','services']){
    if(key in pc){
     const limit=key==='services'?4:3;
     if(!Array.isArray(pc[key])||pc[key].length>limit)invalid('Máximo '+limit+' elementos en '+key);
     filtered[key]=pc[key].map(x=>requireText(x,90));
    }
   }
   if('projects'in pc){
    if(!Array.isArray(pc.projects)||pc.projects.length>3)invalid('Máximo tres proyectos');
    filtered.projects=pc.projects.map(p=>{
     if(!p||typeof p!=='object'||Array.isArray(p)||p.url&&!isHttps(p.url))invalid('Datos de proyecto incorrectos');
     return {title:requireText(p.title,100),subtitle:requireText(p.subtitle,210),url:requireText(p.url,600)};
    });
   }
   
   if('tqModules'in pc){
    const m=pc.tqModules;
    if(!m||typeof m!=='object'||Array.isArray(m))invalid('Configuración V89 incorrecta');
    const modules={};
    for(const key of ['booking','share','portfolio','leads','analytics','wallet']){
      if(m[key]!==undefined&&typeof m[key]!=='boolean')invalid('Interruptor de módulo inválido: '+key);
      modules[key]=m[key]===true;
    }
    const walletUrl=requireText(m.walletUrl||'',600);
    if(walletUrl){
      if(!isHttps(walletUrl))invalid('Wallet requiere enlace HTTPS');
      const wallet=new URL(walletUrl);
      if(!(/\.pkpass$/.test(wallet.pathname)||wallet.hostname==='pay.google.com'&&wallet.pathname.startsWith('/gp/v/save/')||wallet.hostname==='wallet.google.com'&&wallet.pathname.startsWith('/save/')))
         invalid('Introduce un pase Wallet válido firmado por el proveedor');
    }
    modules.walletUrl=walletUrl;
    modules.portfolioTitle=requireText(m.portfolioTitle||'Portafolio',65);
    filtered.tqModules=modules;
   }
   const professionTextKeys=['professionIntro','professionAbout','professionHours','professionSaturday','professionReviewQuote','professionReviewAuthor','professionReviewScore','professionTag','professionAvailability','professionPrimaryCta'];
   for(const key of professionTextKeys)if(key in pc){
    const max=key==='professionAbout'||key==='professionIntro'?1100:key==='professionReviewQuote'?650:180;
    const value=requireText(pc[key],max);
    if(key==='professionReviewScore'&&value&&(isNaN(Number(value))||Number(value)<1||Number(value)>5))invalid('Calificación fuera de rango');
    filtered[key]=value;
   }
   for(const [key,max,len] of [['professionServices',4,110],['professionQuickLabels',3,75],['professionSpecialties',4,110],['professionGalleryTitles',6,100]]){
    if(key in pc){
     if(!Array.isArray(pc[key])||pc[key].length>max)invalid('Contenido de rubro excede el límite: '+key);
     filtered[key]=pc[key].map(x=>requireText(x,len));
    }
   }
if('banks'in pc){
    if(!Array.isArray(pc.banks)||pc.banks.length>3)invalid('Máximo tres bancos');
    filtered.banks=pc.banks.map(b=>{
     if(!b||typeof b!=='object'||Array.isArray(b))invalid('Banco incorrecto');
     const number=requireText(b.accountNumber,34);
     if(number&&!/^[0-9][0-9 -]{2,33}$/.test(number))invalid('Número de cuenta incorrecto');
     const last4=requireText(b.last4,4)||number.replace(/\D/g,'').slice(-4);
     return {name:requireText(b.name,80),accountType:requireText(b.accountType,80),
      last4:last4.replace(/\D/g,''),accountNumber:number,holder:requireText(b.holder,120),
      rut:requireText(b.rut,20),email:requireText(b.email,180)};
    });
   }
   if(JSON.stringify(filtered).length>18000)invalid('Perfil demasiado extenso');
   result.presentation_content=filtered;
  }
  if(result.social_links!==undefined){
   if(!result.social_links||Array.isArray(result.social_links)||typeof result.social_links!=='object')invalid('Redes sociales inválidas');
   const soc={};for(const [k,v] of Object.entries(result.social_links)){
    if(!socialNames.includes(k))continue;
    const url=requireText(v,550);if(url&&!isHttps(url))invalid('La red social '+k+' requiere HTTPS');soc[k]=url;
   }result.social_links=soc;
  }
  if(result.detail_fields!==undefined){
   if(!result.detail_fields||Array.isArray(result.detail_fields)||typeof result.detail_fields!=='object')invalid('Campos de rubro inválidos');
   const cat=PROFILE_CATEGORIES.find(c=>c.id===category),valid=new Set(cat.fields.map(f=>f.id)),details={};
   for(const [key,val] of Object.entries(result.detail_fields))if(valid.has(key))details[key]=requireText(val,450);
   result.detail_fields=details;
  }
  if(result.gallery_paths!==undefined){
   if(!Array.isArray(result.gallery_paths)||result.gallery_paths.length>6||result.gallery_paths.some(x=>!validPath(x,getSession().user.id)))invalid('Galería inválida');
  }
  if(result.portrait_path!==undefined&&!validPath(result.portrait_path,getSession().user.id))invalid('Fotografía no válida');
  if(result.client_id){
   const owners=await rest('tocaqui_preview_clients?select=id&id=eq.'+encodeURIComponent(result.client_id)+'&limit=1');
   if(owners.length!==1)invalid('Cliente no encontrado en tu cuenta');
  }
  if(result.status==='published'){
   const name=result.display_name||current?.display_name;
   if(!name||!String(name).trim())invalid('Completa el nombre antes de publicar');
  }
  for(const key of ['display_name','headline','company','intro','email','phone','whatsapp','address'])if(result[key]!==undefined)result[key]=requireText(result[key],key==='intro'?1100:240);
  return result;
 };
 const upload=async ({profileId,body,type})=>{
  const profile=await getProfile(profileId);
  const formats={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  if(type==='private')formats['application/pdf']='pdf';
  const mime=body?.mime,encoded=body?.base64;
  if(!formats[mime]||typeof encoded!=='string'||!encoded||encoded.length>3_100_000)invalid('Adjunta un archivo JPG, PNG, WebP'+(type==='private'?' o PDF':''));
  let bytes;try{bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))}catch{invalid('Archivo no válido')}
  const limit=type==='private'?2_097_152:512_000;
  if(bytes.length<100||bytes.length>limit)invalid('El archivo supera el límite permitido: '+(type==='private'?'2 MB':'500 KB'));
  if(type==='private'){
   const existing=await rest('tocaqui_preview_profile_files?select=id&profile_id=eq.'+encodeURIComponent(profile.id));
   if(existing.length>=8)invalid('Máximo 8 documentos por perfil. Conserva solo los necesarios.');
  }
  const session=getSession(),bucket=type==='private'?BUCKET:PUBLIC_BUCKET;
  const path=session.user.id+'/'+(type==='private'?'profile-documents/':'')+profile.id+'/'+crypto.randomUUID()+'.'+formats[mime];
  const response=await fetch(BASE+'/storage/v1/object/'+bucket+'/'+path,{
   method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+session.access_token,'Content-Type':mime},body:bytes
  });
  if(!response.ok)invalid('Storage rechazó el archivo ('+response.status+').');
  if(type==='public')return {ok:true,path,url:BASE+'/storage/v1/object/public/'+bucket+'/'+path,size:bytes.length};
  try{
   const label=requireText(body.label||'Documento',110);
   if(label.length<2)invalid('Indica el título del documento');
   const row=await insert('tocaqui_preview_profile_files',{owner_id:session.user.id,profile_id:profile.id,label,
    mime_type:mime,file_size:bytes.length,private_storage_path:path});
   if(!row?.id)invalid('La referencia del documento no se guardó');
   return {ok:true,file:{id:row.id,label:row.label,size:row.file_size,mime:row.mime_type}};
  }catch(err){
   await fetch(BASE+'/storage/v1/object/'+bucket+'/'+path,{
    method:'DELETE',headers:{apikey:KEY,Authorization:'Bearer '+session.access_token}
   }).catch(()=>{});
   throw err;
  }
 };
 return async function profileApi({p,method,body,q}){
  const parts=p.split('/').filter(Boolean),id=parts[2],leaf=parts[3],leafId=parts[4];
  if(p==='/api/profile-sites'&&method==='GET'){
   const limit=Math.min(100,Math.max(10,Number(q?.get('limit'))||40)),offset=Math.max(0,Number(q?.get('offset'))||0);
   const profiles=await rest('tocaqui_preview_profile_sites?select=*&order=updated_at.desc&limit='+limit+'&offset='+offset);
   return {profiles,hasMore:profiles.length===limit,nextOffset:offset+profiles.length};
  }
  if(p==='/api/profile-sites'&&method==='POST'){
   const data=await validate(body);
   const row=await insert('tocaqui_preview_profile_sites',{...data,owner_id:getSession().user.id,status:'draft'});
   return {profile:row};
  }
  if(!id||!isUuid(id))invalid('Perfil inválido');
  if(parts.length===3&&method==='GET')return {profile:await getProfile(id)};
  if(parts.length===3&&method==='PATCH'){
   const current=await getProfile(id),data=await validate(body,current);
   if(!Object.keys(data).length)invalid('Sin cambios');
   if(data.status==='published')data.published_at=current.published_at||new Date().toISOString();
   data.updated_at=new Date().toISOString();
   const saved=await patch('tocaqui_preview_profile_sites','id=eq.'+encodeURIComponent(id),data);
   const row=saved[0],oldPaths=[current.portrait_path,...(current.gallery_paths||[])].filter(Boolean);
   const keep=new Set([row.portrait_path,...(row.gallery_paths||[])]);
   const session=getSession();
   for(const path of oldPaths){
    if(keep.has(path)||!validPath(path,session.user.id))continue;
    await fetch(BASE+'/storage/v1/object/'+PUBLIC_BUCKET+'/'+path,{
     method:'DELETE',headers:{apikey:KEY,Authorization:'Bearer '+session.access_token}
    }).catch(()=>{});
   }
   return {profile:row};
  }
  if(leaf==='insights'&&method==='GET'){
   await getProfile(id); // Confirma propietario, sin acceso público a leads.
   const sess=getSession();
   const response=await fetch(BASE+'/rest/v1/rpc/tq_v89_profile_insights',{
    method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+sess.access_token,'Content-Type':'application/json'},
    body:JSON.stringify({p_profile_id:id})
   });
   if(!response.ok)invalid('No fue posible cargar estadísticas privadas');
   return {insights:await response.json()};
  }
  if(leaf==='media'&&method==='POST')return upload({profileId:id,body,type:'public'});
  if(leaf==='files'&&parts.length===4&&method==='GET'){
   await getProfile(id);
   const files=await rest('tocaqui_preview_profile_files?select=id,label,mime_type,file_size,created_at&profile_id=eq.'+encodeURIComponent(id)+'&order=created_at.desc');
   return {files};
  }
  if(leaf==='files'&&parts.length===4&&method==='POST')return upload({profileId:id,body,type:'private'});
  if(leaf==='files'&&leafId&&method==='GET'){
   await getProfile(id);
   if(!isUuid(leafId))invalid('Archivo inválido');
   const list=await rest('tocaqui_preview_profile_files?select=private_storage_path&profile_id=eq.'+encodeURIComponent(id)+'&id=eq.'+encodeURIComponent(leafId)+'&limit=1');
   if(list.length!==1)invalid('Archivo no disponible');
   return {url:await signed(list[0].private_storage_path)};
  }
  invalid('Operación de perfil no disponible');
 };
}
