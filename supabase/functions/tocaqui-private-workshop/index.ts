import {createClient} from "npm:@supabase/supabase-js@2.57.0";
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":"https://go.tocaqui.store","Access-Control-Allow-Headers":"content-type,apikey,authorization","Access-Control-Allow-Methods":"POST,OPTIONS","Cache-Control":"no-store"};
const reply=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers});
const hash=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
const tables={cards:"tocaqui_admin_qr_cards",clients:"tocaqui_admin_qr_clients",templates:"tocaqui_admin_qr_templates"} as const;
const placesKeyCache=new Map<string,{key:string,expiresAt:number}>();

const googleRequest=async(url:string,accessToken:string,init:RequestInit={})=>{
 const res=await fetch(url,{...init,headers:{...(init.body?{"Content-Type":"application/json"}:{}),...(init.headers||{}),Authorization:"Bearer "+accessToken}});
 const text=await res.text();let data:any={};try{data=text?JSON.parse(text):{}}catch{data={raw:text}}
 if(!res.ok)throw new Error(data?.error?.message||data?.message||("Google Cloud HTTP "+res.status));
 return data;
};
const waitGoogleOperation=async(base:string,name:string,accessToken:string)=>{
 if(!name)return {};
 for(let i=0;i<30;i++){
  const out=await googleRequest(base+"/"+name,accessToken);
  if(out.done){if(out.error)throw new Error(out.error.message||"Google Cloud operation failed");return out.response||out;}
  await new Promise(r=>setTimeout(r,700));
 }
 throw new Error("Google Cloud aún está procesando la operación");
};
const enableGoogleService=async(projectId:string,service:string,accessToken:string)=>{
 const out=await googleRequest("https://serviceusage.googleapis.com/v1/projects/"+encodeURIComponent(projectId)+"/services/"+encodeURIComponent(service)+":enable",accessToken,{method:"POST",body:"{}"});
 if(out.name)await waitGoogleOperation("https://serviceusage.googleapis.com/v1",out.name,accessToken);
};
const validGoogleProject=(v:string)=>/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(v);
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({ok:false,error:"Method not allowed"},405);
 try{
 const body=await req.json();const action=String(body.action||"");
 if(action==="accountLogin"){
  // New browsers authenticate with the existing owner account, never a PIN alone.
  const jwt=(req.headers.get("Authorization")||"").match(/^Bearer ([^\s]+)$/i)?.[1]||"";
  if(!jwt||jwt.length>8192)return reply({ok:false,error:"Inicia sesión con tu cuenta TOCAQUI"},401);
  const {data:identity,error:identityError}=await db.auth.getUser(jwt);
  const user=identity?.user;
  if(identityError||!user||!user.email_confirmed_at||user.is_anonymous)return reply({ok:false,error:"Sesión de cuenta inválida"},401);
  // getUser() above validates the bearer with GoTrue. Read only the claims of that validated JWT.
  let claims:any;
  try{
   const segment=jwt.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
   claims=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(segment.padEnd(Math.ceil(segment.length/4)*4,"=")),c=>c.charCodeAt(0))));
  }catch{return reply({ok:false,error:"Sesión de cuenta inválida"},401);}
  if(claims.sub!==user.id||!(/^[0-9a-f-]{36}$/i.test(String(claims.session_id||"")))||!["aal1","aal2"].includes(claims.aal))return reply({ok:false,error:"Sesión de cuenta inválida"},401);
  const {data:assurance,error:assuranceError}=await db.rpc("tocaqui_workshop_account_assurance",{p_owner:user.id,p_session:claims.session_id,p_aal:claims.aal});
  if(assuranceError)return reply({ok:false,error:"No se pudo verificar la seguridad de la cuenta. Intenta nuevamente."},503);
  if(assurance!==true)return reply({ok:false,error:"Completa la verificación de tu cuenta e intenta nuevamente."},403);
  // Both records are existing workshop-owner markers; never accept an owner ID from the browser.
  const [pinRecord,deviceRecord]=await Promise.all([
   db.from("tocaqui_admin_qr_pins").select("owner_id").eq("owner_id",user.id).maybeSingle(),
   db.from("tocaqui_admin_authorized_devices").select("id").eq("owner_id",user.id).limit(1).maybeSingle()
  ]);
  if(pinRecord.error||deviceRecord.error)return reply({ok:false,error:"No se pudo verificar la cuenta. Intenta nuevamente."},503);
  if(!pinRecord.data||!deviceRecord.data)return reply({ok:false,error:"Esta cuenta no tiene acceso al taller"},403);
  const credential=token(),session=token();
  const expiresAt=new Date(Date.now()+8*60*60*1000).toISOString();
  const label=String(body.label||"Taller TOCAQUI").slice(0,60);
  const {data:device,error:deviceError}=await db.from("tocaqui_admin_authorized_devices").insert({
    owner_id:user.id,device_label:label,credential_hash:await hash(credential),last_used_at:new Date().toISOString()
  }).select("id").single();
  if(deviceError||!device)return reply({ok:false,error:"No se pudo abrir el acceso. Intenta nuevamente."},503);
  const {data:trusted,error:trustError}=await db.rpc("tocaqui_workshop_trust_device",{p_device:device.id,p_owner:user.id,p_session:claims.session_id,p_aal:claims.aal});
  if(trustError||trusted!==true){
    await db.from("tocaqui_admin_authorized_devices").delete().eq("id",device.id).eq("owner_id",user.id);
    return reply({ok:false,error:"No se pudo verificar este equipo. Ingresa nuevamente con tu cuenta."},trustError?503:403);
  }
  const {data:issued,error:sessionError}=await db.from("tocaqui_admin_device_sessions").insert({
   token_hash:await hash(session),device_id:device.id,owner_id:user.id,expires_at:expiresAt
  }).select("expires_at").single();
  if(sessionError||!issued){
   await db.from("tocaqui_admin_authorized_devices").delete().eq("id",device.id).eq("owner_id",user.id);
   return reply({ok:false,error:"No se pudo abrir la sesión. Intenta nuevamente."},503);
  }
  return reply({ok:true,session,credential,expiresIn:Math.max(0,Math.floor((Date.parse(issued.expires_at)-Date.now())/1000))});
 }
 if(action==="login"){
  const credential=String(body.credential||"");const pin=String(body.pin||"");
  if(!/^[a-f0-9]{64}$/.test(credential)||!/^[0-9]{4}$/.test(pin))return reply({ok:false,error:"Credencial o PIN inválido"},400);
  const session=token();const {data,error}=await db.rpc("tocaqui_device_login",{p_token:credential,p_pin:pin,p_session_hash:await hash(session)});
  if(error)return reply({ok:false,error:"No se pudo verificar el PIN"},403);
  if(!data?.ok)return reply({ok:false,error:data?.error||"Acceso rechazado"},403);
  return reply({ok:true,session,expiresIn:Number(data.expiresIn??28800)});
 }
 if(action==="resume"){
  const credential=String(body.credential||"");
  if(!/^[a-f0-9]{64}$/.test(credential))return reply({ok:false,error:"Credencial de equipo inválida"},400);
  const credentialHash=await hash(credential);
  const {data:device,error:deviceError}=await db.from("tocaqui_admin_authorized_devices")
   .select("id,owner_id,revoked_at").eq("credential_hash",credentialHash).is("revoked_at",null).maybeSingle();
  if(deviceError)return reply({ok:false,error:"No se pudo verificar el equipo. Intenta nuevamente."},503);
  if(!device)return reply({ok:false,error:"Equipo no autorizado o revocado"},403);
  const {data:trusted,error:trustError}=await db.rpc("tocaqui_workshop_device_assurance",{p_device:device.id,p_owner:device.owner_id});
  if(trustError)return reply({ok:false,error:"No se pudo verificar la seguridad del equipo"},503);
  if(trusted!==true)return reply({ok:false,error:"Verifica tu cuenta TOCAQUI nuevamente",code:"WORKSHOP_REAUTH_REQUIRED"},401);
  const session=token();
  const expiresAt=new Date(Date.now()+8*60*60*1000).toISOString();
  await db.from("tocaqui_admin_device_sessions").delete().eq("device_id",device.id).lt("expires_at",new Date().toISOString());
  const {data:issued,error:sessionError}=await db.from("tocaqui_admin_device_sessions").insert({
   token_hash:await hash(session),device_id:device.id,owner_id:device.owner_id,expires_at:expiresAt
  }).select("expires_at").single();
  if(sessionError||!issued)return reply({ok:false,error:"No se pudo abrir la sesión del equipo"},500);
  await db.from("tocaqui_admin_authorized_devices").update({last_used_at:new Date().toISOString()}).eq("id",device.id);

  let handoffCard:any=null;
  try{
    const cutoff=new Date(Date.now()-10*60*1000).toISOString();
    const {data:event}=await db.from("tocaqui_card_events")
      .select("card_id,occurred_at").eq("owner_id",device.owner_id).eq("event_type","activation_handoff")
      .gte("occurred_at",cutoff).order("occurred_at",{ascending:false}).limit(1).maybeSingle();
    if(event?.card_id){
      const {data:row}=await db.from("tocaqui_admin_qr_cards").select("id,data")
        .eq("owner_id",device.owner_id).eq("id",event.card_id).maybeSingle();
      if(row){
        const candidate={...row.data,id:row.id};
        if(candidate.status!=="active")handoffCard=candidate;
      }
    }
  }catch(e){console.error("resume handoff lookup failed",e)}

  return reply({ok:true,session,expiresIn:Math.max(0,Math.floor((Date.parse(issued.expires_at)-Date.now())/1000)),deviceId:device.id,ownerId:device.owner_id,handoffCard});
 }
 if(action==="claimActivationHandoffFast"){
  const session=String(body.session||"");
  if(!/^[a-f0-9]{64}$/.test(session))return reply({ok:false,error:"Acceso requerido"},401);
  const {data,error}=await db.rpc("tocaqui_device_claim_handoff_session",{p_session:session});
  if(error)return reply({ok:false,error:"No se pudo consultar la tarjeta detectada"},503);
  if(!data?.ok)return reply({ok:false,error:data?.error||"Sesión vencida"},401);
  return reply(data);
 }
 const session=String(body.session||"");
 if(!/^[a-f0-9]{64}$/.test(session))return reply({ok:false,error:"Acceso requerido"},401);
 const {data:auth,error:authError}=await db.rpc("tocaqui_workshop_session_assurance",{p_session:session});
 if(authError)return reply({ok:false,error:"No se pudo verificar la sesión"},503);
 if(!auth)return reply({ok:false,error:"Sesión vencida o dispositivo revocado. Verifica tu cuenta TOCAQUI nuevamente",code:"WORKSHOP_REAUTH_REQUIRED"},401);
 const owner=auth.owner_id;

 if(action==="markCardsExposed"||action==="patchCard"){
  const args=action==="markCardsExposed"?{p_owner:owner,p_ids:body.cardIds,p_reason:body.reason,p_request_id:body.requestId}:{p_owner:owner,p_card_id:body.cardId,p_expected_data:body.expected,p_patch:body.patch};
  const {data,error}=await db.rpc(action==="markCardsExposed"?"tocaqui_mark_cards_exposed_draft":"tocaqui_patch_card_draft",args);
  if(error)return reply({ok:false,error:error.message},400);
  return reply(data);
 }


 if(action==="listBatches"){
  const {data,error}=await db.from("tocaqui_batch_metadata").select("*").eq("owner_id",owner);
  if(error)return reply({ok:false,error:error.message},400);
  return reply({ok:true,batches:(data||[]).filter(m=>m.reservation_status!=="deleted").map(m=>({batchId:m.batch_id,name:m.name,description:m.description,notes:m.notes,archived:m.archived,revision:m.revision,reserved:m.reservation_status==="reserved",quantity:m.reserved_quantity,productType:m.product_type,createdAt:m.created_at}))});
 }
 if(action==="listBatchHistory"){
  const {data,error}=await db.from("tocaqui_batch_audit").select("id,operation,created_at").eq("owner_id",owner).eq("batch_id",String(body.batchId||"")).order("created_at",{ascending:false}).limit(100);
  if(error)return reply({ok:false,error:error.message},400);
  return reply({ok:true,history:(data||[]).map(m=>({id:m.id,operation:m.operation,createdAt:m.created_at}))});
 }
 if(["createBatchReservation","manageReservation","manageBatch"].includes(action)){
  const args=action==="createBatchReservation"?{p_owner:owner,p_name:body.name,p_product:body.productType,p_quantity:body.quantity,p_request_id:body.requestId}:{p_owner:owner,p_batch_id:body.batchId,p_operation:body.operation,p_expected_revision:body.expectedRevision,p_payload:body.payload||{},p_request_id:body.requestId};
  const fn=action==="createBatchReservation"?"tocaqui_create_reservation_draft":action==="manageReservation"?"tocaqui_manage_reservation_draft":"tocaqui_manage_batch_draft";
  const {data,error}=await db.rpc(fn,args);
  if(error)return reply({ok:false,error:error.message},400);
  return reply(data);
 }


 const readOwnerSecret=async(name:string)=>{
  const {data,error}=await db.from("tocaqui_admin_secrets").select("secret_value,updated_at").eq("owner_id",owner).eq("secret_name",name).maybeSingle();
  if(error)throw new Error("No se pudo leer la configuración segura");
  return data||null;
 };
 const writeOwnerSecret=async(name:string,value:string)=>{
  const {error}=await db.from("tocaqui_admin_secrets").upsert({owner_id:owner,secret_name:name,secret_value:value,updated_at:new Date().toISOString()},{onConflict:"owner_id,secret_name"});
  if(error)throw new Error("No se pudo guardar la configuración segura");
 };
 const getPlacesKey=async()=>{
  const cached=placesKeyCache.get(String(owner));
  if(cached&&cached.expiresAt>Date.now())return {key:cached.key,updatedAt:null};
  const row=await readOwnerSecret("google_places_api_key");
  const key=String(row?.secret_value||"").trim();
  if(!/^AIza[0-9A-Za-z_-]{20,}$/.test(key))throw new Error("Google Places todavía no está configurado en TOCAQUI");
  placesKeyCache.set(String(owner),{key,expiresAt:Date.now()+5*60*1000});
  return {key,updatedAt:row?.updated_at||null};
 };
 const googlePlacesFetch=async(url:string,key:string,init:RequestInit={})=>{
  const res=await fetch(url,{...init,headers:{...(init.body?{"Content-Type":"application/json"}:{}),"X-Goog-Api-Key":key,...(init.headers||{})}});
  const text=await res.text();let data:any={};try{data=text?JSON.parse(text):{}}catch{data={raw:text}}
  if(!res.ok)throw new Error(data?.error?.message||data?.message||("Google Places HTTP "+res.status));
  return data;
 };

 if(action==="googlePlacesStatus"){
  const [keyRow,projectRow,oauthRow]=await Promise.all([
   readOwnerSecret("google_places_api_key"),
   readOwnerSecret("google_cloud_project_id"),
   readOwnerSecret("google_cloud_oauth_client_id")
  ]);
  return reply({
   ok:true,
   configured:!!keyRow?.secret_value,
   updatedAt:keyRow?.updated_at||null,
   cloud:{
    projectId:String(projectRow?.secret_value||""),
    oauthClientId:String(oauthRow?.secret_value||""),
    configured:!!projectRow?.secret_value&&!!oauthRow?.secret_value
   }
  });
 }
 if(action==="googleCloudConfigSet"){
  const projectId=String(body.projectId||"").trim();
  const oauthClientId=String(body.oauthClientId||"").trim();
  if(!validGoogleProject(projectId))return reply({ok:false,error:"Google Cloud Project ID inválido"},400);
  if(!/^[0-9A-Za-z._-]{8,220}\.apps\.googleusercontent\.com$/.test(oauthClientId))return reply({ok:false,error:"OAuth Client ID inválido"},400);
  await Promise.all([
   writeOwnerSecret("google_cloud_project_id",projectId),
   writeOwnerSecret("google_cloud_oauth_client_id",oauthClientId)
  ]);
  return reply({ok:true,configured:true,projectId,oauthClientId});
 }
 if(action==="googlePlacesStoreKey"){
  const key=String(body.key||"").trim();
  if(!/^AIza[0-9A-Za-z_-]{20,}$/.test(key))return reply({ok:false,error:"Clave de Google Places inválida"},400);
  await writeOwnerSecret("google_places_api_key",key);
  return reply({ok:true,configured:true});
 }
 if(action==="placesAutocomplete"){
  const input=String(body.input||"").trim().slice(0,160);
  if(input.length<2)return reply({ok:true,suggestions:[]});
  const {key}=await getPlacesKey();
  const data=await googlePlacesFetch("https://places.googleapis.com/v1/places:autocomplete",key,{
   method:"POST",
   headers:{"X-Goog-FieldMask":"suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat"},
   body:JSON.stringify({input,languageCode:"es",regionCode:"CL",includedRegionCodes:["cl"],includeQueryPredictions:false})
  });
  const suggestions=(Array.isArray(data?.suggestions)?data.suggestions:[])
   .map((x:any)=>x?.placePrediction)
   .filter((x:any)=>x?.placeId)
   .slice(0,6)
   .map((p:any)=>({
    placeId:String(p.placeId||""),
    text:String(p.text?.text||""),
    mainText:String(p.structuredFormat?.mainText?.text||p.text?.text||""),
    secondaryText:String(p.structuredFormat?.secondaryText?.text||"")
   }));
  return reply({ok:true,suggestions});
 }
 if(action==="placesDetails"){
  const placeId=String(body.placeId||"").trim();
  if(!/^[A-Za-z0-9_-]{8,220}$/.test(placeId))return reply({ok:false,error:"Place ID inválido"},400);
  const {key}=await getPlacesKey();
  const data=await googlePlacesFetch("https://places.googleapis.com/v1/places/"+encodeURIComponent(placeId)+"?languageCode=es&regionCode=CL",key,{
   headers:{"X-Goog-FieldMask":"id,displayName,formattedAddress"}
  });
  return reply({ok:true,place:{
   placeId:String(data?.id||placeId),
   name:String(data?.displayName?.text||"Negocio"),
   address:String(data?.formattedAddress||"")
  }});
 }

 if(action==="googleCloudListKeys"){
  const accessToken=String(body.accessToken||"");const projectId=String(body.projectId||"").trim();
  if(!accessToken||!validGoogleProject(projectId))return reply({ok:false,error:"Datos de Google Cloud inválidos"},400);
  const data=await googleRequest("https://apikeys.googleapis.com/v2/projects/"+encodeURIComponent(projectId)+"/locations/global/keys?showDeleted=false",accessToken);
  return reply({ok:true,keys:Array.isArray(data.keys)?data.keys:[]});
 }
 if(action==="googleCloudCreateKey"){
  const accessToken=String(body.accessToken||"");const projectId=String(body.projectId||"").trim();
  if(!accessToken||!validGoogleProject(projectId))return reply({ok:false,error:"Datos de Google Cloud inválidos"},400);
  await enableGoogleService(projectId,"apikeys.googleapis.com",accessToken);
  await enableGoogleService(projectId,"maps-backend.googleapis.com",accessToken);
  await enableGoogleService(projectId,"places.googleapis.com",accessToken);
  const created=await googleRequest("https://apikeys.googleapis.com/v2/projects/"+encodeURIComponent(projectId)+"/locations/global/keys",accessToken,{
   method:"POST",
   body:JSON.stringify({
    displayName:"TOCAQUI Places "+new Date().toISOString().slice(0,10),
    restrictions:{
     apiTargets:[{service:"places.googleapis.com"}]
    }
   })
  });
  const resource=created.name?await waitGoogleOperation("https://apikeys.googleapis.com/v2",created.name,accessToken):created;
  const keyName=String(resource?.name||resource?.response?.name||"");
  if(!keyName)return reply({ok:false,error:"Google no devolvió el recurso de la clave"},502);
  const keyData=await googleRequest("https://apikeys.googleapis.com/v2/"+keyName+"/keyString",accessToken);
  const keyString=String(keyData.keyString||"");
  if(!/^AIza[0-9A-Za-z_-]{20,}$/.test(keyString))return reply({ok:false,error:"Google no devolvió una clave utilizable"},502);
  await writeOwnerSecret("google_places_api_key",keyString);
  const list=await googleRequest("https://apikeys.googleapis.com/v2/projects/"+encodeURIComponent(projectId)+"/locations/global/keys?showDeleted=false",accessToken);
  return reply({ok:true,keyName,configured:true,keys:Array.isArray(list.keys)?list.keys:[]});
 }
 if(action==="googleCloudKeyString"){
  const accessToken=String(body.accessToken||"");const keyName=String(body.keyName||"");
  if(!accessToken||!/^(projects\/[^/]+\/locations\/global\/keys\/[^/]+)$/.test(keyName))return reply({ok:false,error:"Clave de Google inválida"},400);
  const keyData=await googleRequest("https://apikeys.googleapis.com/v2/"+keyName+"/keyString",accessToken);
  const keyString=String(keyData.keyString||"");
  if(!/^AIza[0-9A-Za-z_-]{20,}$/.test(keyString))return reply({ok:false,error:"Google no devolvió una clave utilizable"},502);
  await writeOwnerSecret("google_places_api_key",keyString);
  return reply({ok:true,configured:true});
 }
 if(action==="setBatchDesign"){
  const assignments=body.assignments;
  if(!Array.isArray(assignments)||assignments.length<1||assignments.length>500||assignments.some((x:any)=>!x||typeof x.id!=="string"||!/^TAG-[A-Z0-9]{5,32}$/.test(x.id)||!(x.templateId===null||typeof x.templateId==="string")||!(x.expectedTemplateId===null||typeof x.expectedTemplateId==="string")))return reply({ok:false,error:"Distribución inválida"},400);
  const {data,error}=await db.rpc("tocaqui_set_batch_design",{p_owner:owner,p_assignments:assignments});
  if(error)return reply({ok:false,error:error.message||"No se pudo actualizar la distribución"},409);
  if(!data?.ok||!Array.isArray(data.cards))return reply({ok:false,error:"No se confirmó la distribución"},500);
  return reply(data);
 }
 if(action==="devices"){
  const {data,error}=await db.from("tocaqui_admin_authorized_devices")
   .select("id,device_label,created_at,last_used_at,revoked_at")
   .eq("owner_id",owner).order("created_at",{ascending:false});
  if(error)return reply({ok:false,error:"No se pudieron cargar los equipos"},500);
  return reply({ok:true,devices:data||[],currentDeviceId:auth.device_id});
 }
 if(action==="analytics"){
  const events:any[]=[];
  for(let start=0;start<100000;start+=1000){
   const {data,error}=await db.from("tocaqui_card_events")
    .select("card_id,event_type,occurred_at")
    .eq("owner_id",owner)
    .order("id",{ascending:true})
    .range(start,start+999);
   if(error)return reply({ok:false,error:"No se pudieron cargar los escaneos"},500);
   events.push(...(data||[]));
   if((data||[]).length<1000)break;
  }
  const {data:cardRows,error:cardsError}=await db.from("tocaqui_admin_qr_cards")
   .select("id,data").eq("owner_id",owner);
  if(cardsError)return reply({ok:false,error:"No se pudieron relacionar las tarjetas"},500);
  const cardMeta=new Map<string,any>((cardRows||[]).map((x:any)=>[x.id,x.data||{}]));
  const perCard:Record<string,number>={};
  const perClient:Record<string,number>={};
  const perBusiness:Record<string,number>={};
  const dailyScans:Record<string,number>={};
  let totalScans=0,totalActivations=0;
  for(const e of events){
   if(e.event_type==="scan"){
    totalScans++;
    const day=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(e.occurred_at));
    dailyScans[day]=(dailyScans[day]||0)+1;
    perCard[e.card_id]=(perCard[e.card_id]||0)+1;
    const meta=cardMeta.get(e.card_id)||{};
    const clientId=String(meta.clientId||"").trim();
    const business=String(meta.businessName||"").trim();
    if(clientId)perClient[clientId]=(perClient[clientId]||0)+1;
    if(business)perBusiness[business]=(perBusiness[business]||0)+1;
   }else if(e.event_type==="activation"){
    totalActivations++;
   }
  }
  return reply({ok:true,totalScans,totalActivations,perCard,perClient,perBusiness,dailyScans,updatedAt:new Date().toISOString()});
 }
 if(action==="markNfcProgramming"){
  const cardId=String(body.cardId||"");
  const nextStatus=String(body.status||"");
  if(!/^TAG-[A-Z0-9]{5,32}$/.test(cardId))return reply({ok:false,error:"Tarjeta inválida"},400);
  if(!["pending","programmed","verified"].includes(nextStatus))return reply({ok:false,error:"Estado NFC inválido"},400);
  const {data:row,error:lookupError}=await db.from("tocaqui_admin_qr_cards").select("id,data").eq("owner_id",owner).eq("id",cardId).maybeSingle();
  if(lookupError)return reply({ok:false,error:"No se pudo verificar la tarjeta"},500);
  if(!row)return reply({ok:false,error:"Tarjeta no encontrada"},404);
  const previous:any=row.data||{};
  const trackingCode=String(previous.trackingCode||cardId).trim();
  const canonicalUrl="https://go.tocaqui.store/t/?tag="+encodeURIComponent(trackingCode);
  const now=Date.now();
  const prevNfc=previous.nfcProgramming&&typeof previous.nfcProgramming==="object"?previous.nfcProgramming:{};
  const nfcProgramming=nextStatus==="pending"
    ? {status:"pending",canonicalUrl,programmedAt:null,verifiedAt:null,updatedAt:now}
    : nextStatus==="programmed"
      ? {status:"programmed",canonicalUrl,programmedAt:now,verifiedAt:null,updatedAt:now}
      : {status:"verified",canonicalUrl,programmedAt:prevNfc.programmedAt||now,verifiedAt:now,updatedAt:now};
  const history=Array.isArray(previous.history)?[...previous.history]:[];
  history.push({timestamp:now,type:"nfc_programming",description:nextStatus==="verified"?"NFC verificado en fabricación":nextStatus==="programmed"?"NFC marcado como grabado":"Estado de programación NFC reiniciado"});
  const next={...previous,nfcProgramming,canonicalUrl,history,updatedAt:now};
  const {data:saved,error:saveError}=await db.from("tocaqui_admin_qr_cards").update({data:next,updated_at:new Date().toISOString()}).eq("owner_id",owner).eq("id",cardId).select("id,data").maybeSingle();
  if(saveError||!saved)return reply({ok:false,error:"No se pudo guardar el estado NFC"},409);
  return reply({ok:true,card:{...saved.data,id:saved.id}});
 }
 if(action==="claimActivationHandoff"){
  const cutoff=new Date(Date.now()-10*60*1000).toISOString();
  const {data:event,error:eventError}=await db.from("tocaqui_card_events")
    .select("id,card_id,occurred_at").eq("owner_id",owner).eq("event_type","activation_handoff")
    .gte("occurred_at",cutoff).order("occurred_at",{ascending:false}).limit(1).maybeSingle();
  if(eventError)return reply({ok:false,error:"No se pudo consultar la tarjeta detectada"},500);
  if(!event)return reply({ok:true,card:null});
  const {data:row,error:cardError}=await db.from("tocaqui_admin_qr_cards").select("id,data")
    .eq("owner_id",owner).eq("id",event.card_id).maybeSingle();
  if(cardError)return reply({ok:false,error:"No se pudo cargar la tarjeta detectada"},500);
  if(!row)return reply({ok:true,card:null});
  const card={...row.data,id:row.id};
  if(card.status==="active"){
    await db.from("tocaqui_card_events").delete().eq("owner_id",owner).eq("event_type","activation_handoff").eq("card_id",event.card_id);
    return reply({ok:true,card:null});
  }
  return reply({ok:true,card,occurredAt:event.occurred_at,handoffId:event.id});
 }
 if(action==="resetCardScans"){
  const cardId=String(body.cardId||"");
  if(!/^TAG-[A-Z0-9]{5,32}$/.test(cardId))return reply({ok:false,error:"Tarjeta inválida"},400);
  const {data:card,error:cardError}=await db.from("tocaqui_admin_qr_cards").select("id,data").eq("owner_id",owner).eq("id",cardId).maybeSingle();
  if(cardError)return reply({ok:false,error:"No se pudo verificar la tarjeta"},500);
  if(!card)return reply({ok:false,error:"Tarjeta no encontrada"},404);
  const {count,error:countError}=await db.from("tocaqui_card_events").select("id",{count:"exact",head:true}).eq("owner_id",owner).eq("card_id",cardId).eq("event_type","scan");
  if(countError)return reply({ok:false,error:"No se pudo preparar el reinicio"},500);
  const {error:deleteError}=await db.from("tocaqui_card_events").delete().eq("owner_id",owner).eq("card_id",cardId).eq("event_type","scan");
  if(deleteError)return reply({ok:false,error:"No se pudieron reiniciar los escaneos"},500);
  return reply({ok:true,cardId,removed:Number(count||0)});
 }
 if(action==="createPairing"){
  const code=token();const now=new Date();const expires=new Date(now.getTime()+15*60*1000).toISOString();
  await db.from("tocaqui_admin_device_pairings").delete().eq("owner_id",owner).is("consumed_at",null).lt("expires_at",now.toISOString());
  const {data:created,error}=await db.rpc("tocaqui_workshop_create_pairing",{p_session:session,p_code_hash:await hash(code)});
  if(error)return reply({ok:false,error:"No se pudo generar el código de vinculación"},500);
  if(created!==true)return reply({ok:false,error:"Verifica tu cuenta TOCAQUI nuevamente"},401);
  return reply({ok:true,code,expiresAt:expires,pairingUrl:"https://go.tocaqui.store/?vincular="+code});
 }
 if(action==="revokeDevice"){
  const deviceId=String(body.deviceId||"");
  if(!/^[0-9a-f-]{36}$/i.test(deviceId))return reply({ok:false,error:"Equipo inválido"},400);
  if(deviceId===auth.device_id)return reply({ok:false,error:"No puedes revocar el equipo que estás usando ahora"},409);
  const {data,error}=await db.from("tocaqui_admin_authorized_devices").update({revoked_at:new Date().toISOString()})
   .eq("id",deviceId).eq("owner_id",owner).is("revoked_at",null).select("id").maybeSingle();
  if(error||!data)return reply({ok:false,error:"No se pudo revocar el equipo"},404);
  await db.from("tocaqui_admin_device_sessions").delete().eq("device_id",deviceId).eq("owner_id",owner);
  return reply({ok:true});
 }
 if(action==="logout"){await db.from("tocaqui_admin_device_sessions").delete().eq("token_hash",await hash(session));return reply({ok:true});}
 if(action==="listTemplatesLite"){
  let out:any[]=[];
  for(let start=0;start<100000;start+=500){
    const {data,error}=await db.from(tables.templates).select("id,data").eq("owner_id",owner).order("id").range(start,start+499);
    if(error)throw error;
    out.push(...(data||[]));
    if((data||[]).length<500)break;
  }
  const templates=out.map((x:any)=>{
    const d=x.data||{};
    const rawFront=String(d.frontBg||"");
    const frontBg=/^https:\/\//i.test(rawFront)&&rawFront.length<4096?rawFront:"";
    return {id:x.id,name:d.name||"",category:d.category||"",frontBg,defaultTheme:d.defaultTheme||"custom",qrBgStyle:d.qrBgStyle||"white-box"};
  });
  return reply({ok:true,templates});
 }
 if(action==="listCore" || action==="listTemplates"){
  const wanted=action==="listCore" ? [tables.cards,tables.clients] : [tables.templates];
  const results=await Promise.all(wanted.map(async table=>{
   let out:any[]=[];for(let start=0;start<100000;start+=500){const {data,error}=await db.from(table).select("id,data").eq("owner_id",owner).order("id").range(start,start+499);if(error)throw error;out.push(...(data||[]));if((data||[]).length<500)break;}return out.map(x=>({...x.data,id:x.id}));
  }));
  return action==="listCore" ? reply({ok:true,cards:results[0],clients:results[1]}) : reply({ok:true,templates:results[0]});
 }
 if(action==="list"){
  const results=await Promise.all(Object.values(tables).map(async table=>{
   let out:any[]=[];for(let start=0;start<100000;start+=500){const {data,error}=await db.from(table).select("id,data").eq("owner_id",owner).order("id").range(start,start+499);if(error)throw error;out.push(...(data||[]));if((data||[]).length<500)break;}return out.map(x=>({...x.data,id:x.id}));
  }));return reply({ok:true,cards:results[0],clients:results[1],templates:results[2]});
 }
 if(action==="saveOne"){
  const kind=String(body.kind||"") as keyof typeof tables;
  const item=body.item;
  if(!tables[kind]||!item||typeof item!=="object"||typeof item.id!=="string"||item.id.length>120)return reply({ok:false,error:"Datos inválidos"},400);
  const row={id:item.id,owner_id:owner,data:item};
  const {data,error}=await db.from(tables[kind]).upsert(row,{onConflict:"id"}).select("id,data").single();
  if(error||!data)return reply({ok:false,error:"No se pudo guardar"},409);
  return reply({ok:true,item:{...data.data,id:data.id}});
 }
 if(action==="save"){
  const kind=String(body.kind||"") as keyof typeof tables;const items=body.items;
  if(!tables[kind]||!Array.isArray(items)||items.length>500||items.some((x:any)=>!x||typeof x!=="object"||typeof x.id!=="string"||x.id.length>120))return reply({ok:false,error:"Datos inválidos"},400);
  const rows=items.map((x:any)=>({id:x.id,owner_id:owner,data:x}));
  if(rows.length){const {error}=await db.from(tables[kind]).upsert(rows,{onConflict:"id"});if(error)return reply({ok:false,error:"No se pudieron guardar los datos"},409);}
  return reply({ok:true,count:rows.length});
 }
 if(action==="activateCard"){
  const input=body.card;
  if(!input||typeof input!=="object"||typeof input.id!=="string"||input.id.length>120)return reply({ok:false,error:"Tarjeta inválida"},400);
  const {data:row,error:lookupError}=await db.from(tables.cards).select("id,data").eq("owner_id",owner).eq("id",input.id).maybeSingle();
  if(lookupError)return reply({ok:false,error:"No se pudo verificar la tarjeta"},503);
  if(!row)return reply({ok:false,error:"La tarjeta no pertenece a este TOCAQUI"},404);
  const previous:any=row.data||{};
  const url=String(input.dynamicUrl||"").trim();
  if(!/^https:\/\//i.test(url))return reply({ok:false,error:"El destino debe ser HTTPS"},400);
  const next:any={
   ...previous,
   ...input,
   id:row.id,
   trackingCode:previous.trackingCode||input.trackingCode,
   serialNumber:previous.serialNumber||input.serialNumber,
   batchId:previous.batchId||input.batchId||null,
   batchName:previous.batchName||input.batchName||null,
   productType:previous.productType||input.productType||null,
   designTemplateId:previous.designTemplateId||input.designTemplateId||null,
   status:"active",
   updatedAt:Date.now()
  };
  const history=Array.isArray(previous.history)?[...previous.history]:[];
  history.push({timestamp:Date.now(),type:"activation",description:"Tarjeta activada desde TOCAQUI Activador"});
  next.history=history;
  const {data:activated,error:activationError}=await db.rpc("tocaqui_device_activate_session",{p_session:session,p_card:next});
  if(activationError){
   console.error("activateCard rpc failed",activationError.message);
   return reply({ok:false,error:"No se pudo guardar la activación"},409);
  }
  if(!activated?.ok)return reply({ok:false,error:activated?.error||"No se pudo guardar la activación"},409);
  await db.from("tocaqui_card_events").delete().eq("owner_id",owner).eq("event_type","activation_handoff").eq("card_id",row.id);
  return reply({ok:true,card:activated.card});
 }
 if(action==="delete"){
  const kind=String(body.kind||"") as keyof typeof tables;const ids=body.ids;
  if(!tables[kind]||!Array.isArray(ids)||ids.length>500||ids.some((x:any)=>typeof x!=="string"||x.length>120))return reply({ok:false,error:"Solicitud inválida"},400);
  if(ids.length){const {error}=await db.from(tables[kind]).delete().eq("owner_id",owner).in("id",ids);if(error)return reply({ok:false,error:"No se pudo eliminar"},409);}
  return reply({ok:true});
 }
 if(action==="selectiveReset"){
  const choices=body.choices;
  if(!Array.isArray(choices)||!choices.length||choices.some((x:any)=>!['cards','clients','templates','events','feedback'].includes(x)))return reply({ok:false,error:'Selección inválida'},400);
  const {data,error}=await db.rpc('tocaqui_selective_reset',{p_owner:owner,p_choices:choices});
  if(error||!data?.ok)return reply({ok:false,error:'No se pudo completar el reinicio selectivo'},409);
  return reply(data);
 }
 if(action==="resetOperational"){
  const targets=[
   "tocaqui_admin_qr_feedback",
   "tocaqui_card_events",
   "tocaqui_admin_qr_cards",
   "tocaqui_admin_qr_clients",
   "tocaqui_admin_qr_templates"
  ];
  const counts:Record<string,number>={};
  for(const table of targets){
   const {count,error:countError}=await db.from(table).select("*",{count:"exact",head:true}).eq("owner_id",owner);
   if(countError)return reply({ok:false,error:"No se pudo preparar el reinicio"},500);
   counts[table]=Number(count||0);
  }
  for(const table of targets){
   const {error}=await db.from(table).delete().eq("owner_id",owner);
   if(error)return reply({ok:false,error:"No se pudo limpiar "+table},500);
  }
  for(const table of targets){
   const {count,error}=await db.from(table).select("*",{count:"exact",head:true}).eq("owner_id",owner);
   if(error||Number(count||0)!==0)return reply({ok:false,error:"El reinicio no quedó verificado en "+table},500);
  }
  return reply({ok:true,deleted:counts,preserved:{
   pin:true,authorizedDevices:true,deviceSessions:true,devicePairings:true
  }});
 }
 if(action==="changePin"){
  const current=String(body.currentPin||"");const next=String(body.newPin||"");
  if(!/^[0-9]{4}$/.test(current)||!/^[0-9]{4}$/.test(next))return reply({ok:false,error:"El PIN debe tener cuatro dígitos"},400);
  const {data,error}=await db.rpc("tocaqui_device_change_pin",{p_session_hash:await hash(session),p_current_pin:current,p_new_pin:next});
  if(error||!data?.ok)return reply({ok:false,error:data?.error||"No se pudo cambiar el PIN"},403);
  return reply({ok:true});
 }
 return reply({ok:false,error:"Acción no admitida"},400);
 }catch(e){return reply({ok:false,error:"Solicitud no válida"},400)}
});


