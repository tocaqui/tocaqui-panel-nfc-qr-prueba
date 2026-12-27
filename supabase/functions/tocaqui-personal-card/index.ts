import {validateRequest} from './contract.mjs';
const headers={'Access-Control-Allow-Origin':'https://go.tocaqui.store','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type, apikey','Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({ok:false,error:'Método no permitido'},405);
 const origin=req.headers.get('origin');if(origin&&origin!=='https://go.tocaqui.store')return reply({ok:false,error:'Origen no autorizado'},403);
 try {
  const raw=await req.text();if(raw.length>340000)return reply({ok:false,error:'Archivo demasiado grande'},413);
  let v;try{v=validateRequest(JSON.parse(raw));}catch{return reply({ok:false,error:'Revisa los datos ingresados.'},400);}
  const base=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!base||!key)return reply({ok:false,error:'Servicio no disponible'},503);
  const r=await fetch(base+'/rest/v1/rpc/tocaqui_personal_card_action',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_action:v.action,p_tag:v.tag,p_secret:v.secret,p_payload:v.payload}),signal:AbortSignal.timeout(10000)});
  if(!r.ok)return reply({ok:false,error:'No se pudo completar la operación. Intenta de nuevo.'},503);
  const data=await r.json();return reply(data,data.ok?200:400);
 }catch{return reply({ok:false,error:'No se pudo conectar. Intenta nuevamente.'},503)}
});
