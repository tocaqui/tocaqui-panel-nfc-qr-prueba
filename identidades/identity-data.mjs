/* Adapter for the restored original profile service. No administrative key is exposed. */
import {createProfileApi} from './profile-api.mjs';
export const BASE='https://rbqfnhlbohhxkriozaqq.supabase.co';
export const KEY='sb_publishable_-IzQMrJd4FgSbJcu1W06LA_gJZCUaqU';
export const slugOK=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length>=4&&s.length<=64;
const responseJson=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json'}});
export async function getPublishedProfile(slug,fetcher=fetch){
 if(!slugOK(slug))return null;
 const r=await fetcher(BASE+'/rest/v1/tocaqui_preview_public_profiles?select=category_id,public_data,slug&slug=eq.'+encodeURIComponent(slug)+'&limit=1',{headers:{apikey:KEY,Accept:'application/json'},cache:'no-store'});
 if(!r.ok)throw Error('Servicio de perfiles temporalmente no disponible');
 const data=await r.json();if(!Array.isArray(data)||data.length!==1)return null;
 const row=data[0];return {categoryId:row.category_id,slug:row.slug,data:row.public_data};
}
export async function profileInteraction(init,fetcher=fetch){
 let data;try{data=JSON.parse(init.body||'{}')}catch{return responseJson({ok:false},400)}
 if(!slugOK(data.slug))return responseJson({ok:false},400);
 let rpc,payload;
 if(data.action==='event'){
  if(!['view','share','vcard','booking','portfolio','wallet','lead_start','project'].includes(data.event))return responseJson({ok:false},400);
  rpc='tq_v89_record_profile_event';payload={p_slug:data.slug,p_event:data.event,p_source:['nfc','qr'].includes(data.source)?data.source:'web'};
 }else if(data.action==='lead'){
  const name=String(data.name||''),email=String(data.email||''),phone=String(data.phone||''),note=String(data.note||'');
  if(name.length<2||name.length>110||email.length>180||phone.length>30||note.length>600||data.consent!==true||String(data.website||'')!=='')return responseJson({ok:false,error:'Revisa tus datos y consentimiento'},400);
  rpc='tq_v89_submit_contact';payload={p_slug:data.slug,p_name:name,p_email:email,p_phone:phone,p_note:note,p_consent:true,p_website:''};
 }else return responseJson({ok:false},400);
 try{
  const r=await fetcher(BASE+'/rest/v1/rpc/'+rpc,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),keepalive:!!init.keepalive});
  if(!r.ok)return responseJson({ok:false,error:'Servicio temporalmente no disponible'},503);
  return (await r.json())===true?responseJson({ok:true}):responseJson({ok:false,error:'No se pudo registrar'},409);
 }catch{return responseJson({ok:false,error:'No se pudo conectar'},503)}
}
export function oldProfileClient(supabase){
 return supabase.createClient(BASE,KEY,{auth:{storageKey:'tocaqui-identidades-v90-session',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
}
export async function profileAdminAdapter(client){
 let current=null;
 const verify=async()=>{
  const {data,error}=await client.auth.getSession();
  if(error||!data.session)throw Error('Verifica tu cuenta de perfiles');
  current=data.session;return current;
 };
 const {data:user,error}=await client.auth.getUser();
 if(error||!user.user)throw Error('Verifica tu cuenta de perfiles');
 await verify();
 const fetchRest=async(path,init={})=>{
  const token=(await verify()).access_token;
  const headers={apikey:KEY,Authorization:'Bearer '+token,Accept:'application/json',...(init.body?{'Content-Type':'application/json',Prefer:'return=representation'}:{})};
  const r=await fetch(BASE+'/rest/v1/'+path,{...init,headers,cache:'no-store'});
  if(!r.ok){let message='No se pudo completar la operación de perfiles ('+r.status+').';try{const d=await r.json();if(d.code==='23505')message='Este enlace ya existe. Elige otro identificador.'}catch{}throw Error(message)}
  return r.status===204?[]:await r.json();
 };
 const BUCKET='tocaqui-preview-private';
 const profileApi=createProfileApi({BASE,KEY,BUCKET,getSession:()=>current,
  rest:path=>fetchRest(path),
  insert:async(table,body)=>(await fetchRest(table,{method:'POST',body:JSON.stringify(body)}))[0],
  patch:(table,where,body)=>fetchRest(table+'?'+where,{method:'PATCH',body:JSON.stringify(body)}),
  signed:async(path)=>{const {data,error}=await client.storage.from(BUCKET).createSignedUrl(path,120);if(error||!data?.signedUrl)throw Error('No se pudo abrir el documento');return data.signedUrl}
 });
 return async(path,options={})=>{
  await verify();
  const url=new URL(path,'https://identity.local'),method=options.method||'GET';
  // Only the original client's RLS-protected identities; never mix GP/NFC workshop customers.
  if(url.pathname==='/api/clients'&&method==='GET'){
   const rows=await fetchRest('tocaqui_preview_clients?select=id,name&limit=100');
   return {items:rows};
  }
  if(!url.pathname.startsWith('/api/profile-sites'))throw Error('Ruta de identidad no permitida');
  return profileApi({p:url.pathname,method,body:options.body,q:url.searchParams});
 };
}
