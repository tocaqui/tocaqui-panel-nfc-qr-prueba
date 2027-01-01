import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const base = Deno.env.get("SUPABASE_URL")!;
const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(base, secret, { auth: { persistSession: false, autoRefreshToken: false } });
const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "https://go.tocaqui.store", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Cache-Control": "no-store" };
const respond = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers });
async function sha256(s: string) { const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2,"0")).join(""); }
function randomToken() { const a=crypto.getRandomValues(new Uint8Array(32)); return [...a].map(x=>x.toString(16).padStart(2,"0")).join(""); }
Deno.serve(async req => {
 if (req.method === "OPTIONS") return new Response(null,{status:204,headers});
 if (req.method !== "POST") return respond({error:"Method not allowed"},405);
 try {
  const body=await req.json();
  if (body.action === "pair") {
   const code=String(body.code||"").trim();
   if (!/^[a-f0-9]{64}$/.test(code)) return respond({error:"Código de vinculación inválido"},400);
   const hash=await sha256(code);
   const credential=randomToken();
   const label=String(body.label||"Dispositivo TOCAQUI").slice(0,80).trim()||"Dispositivo TOCAQUI";
   const {data:paired,error:pairError}=await db.rpc("tocaqui_workshop_consume_pairing",{p_code_hash:hash,p_credential_hash:await sha256(credential),p_label:label});
   if(pairError)return respond({error:"No se pudo vincular el dispositivo"},503);
   if(!paired?.ok)return respond({error:paired?.error||"Código vencido o inválido"},403);
   return respond({ok:true,credential});
  }
  if (body.action === "activate") {
   const credential=String(body.credential||"");
   const pin=String(body.pin||"");
   const card=body.card;
   if (!/^[a-f0-9]{64}$/.test(credential)||!/^[0-9]{4}$/.test(pin)||!card||typeof card!=="object") return respond({error:"Solicitud inválida"},400);
   const {data,error}=await db.rpc("tocaqui_device_activate",{p_token:credential,p_pin:pin,p_card:card});
   if (error) return respond({error:error.message},403);
   if (!data?.ok) return respond({error:data?.error||"No autorizado"},403);
   return respond({ok:true,card:data.card});
  }
  if (body.action === "bulkActivate") {
   const credential=String(body.credential||"");
   const pin=String(body.pin||"");
   const cards=body.cards;
   if (!/^[a-f0-9]{64}$/.test(credential)||!/^[0-9]{4}$/.test(pin)||!Array.isArray(cards)||cards.length<1||cards.length>500) return respond({error:"Solicitud inválida"},400);
   const uniqueIds=new Set(cards.map((card:any)=>String(card?.id||"")));
   if(uniqueIds.size!==cards.length) return respond({error:"La selección contiene TAG duplicados"},400);
   const {data,error}=await db.rpc("tocaqui_device_activate_bulk",{p_token:credential,p_pin:pin,p_cards:cards});
   if (error) return respond({error:error.message},403);
   if (!data?.ok) return respond({error:data?.error||"No autorizado"},403);
   return respond({ok:true,...data});
  }
  return respond({error:"Acción desconocida"},400);
 } catch { return respond({error:"Solicitud no válida"},400); }
});