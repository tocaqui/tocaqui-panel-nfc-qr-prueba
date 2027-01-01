import {createClient} from "npm:@supabase/supabase-js@2.57.0";

const db=createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  {auth:{persistSession:false,autoRefreshToken:false}}
);
const ALLOWED="https://go.tocaqui.store";
const cors={
  "Content-Type":"application/json",
  "Access-Control-Allow-Origin":ALLOWED,
  "Access-Control-Allow-Headers":"content-type,apikey,authorization",
  "Access-Control-Allow-Methods":"POST,OPTIONS",
  "Cache-Control":"no-store"
};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
const hex=(bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
const randomToken=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const sha256=async(value:string)=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))));
const uuid=(value:unknown)=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value);
const clean=(value:unknown,max=180)=>String(value??"").trim().slice(0,max);
const validEmail=(value:string)=>!value||(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)&&value.length<=180);
const validPhone=(value:string)=>!value||/^\+?[0-9]{8,15}$/.test(value.replace(/[\s()-]/g,""));
const localDay=(timezone:string)=>{
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:timezone||"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const get=(t:string)=>parts.find(p=>p.type===t)?.value||"";
  return get("year")+"-"+get("month")+"-"+get("day");
};
const requireAdmin=async(session:string)=>{
  if(!/^[a-f0-9]{64}$/.test(session))throw new Error("SESSION");
  const {data,error}=await db.rpc("tocaqui_workshop_session_assurance",{p_session:session});
  if(error||!data)throw new Error("SESSION");
  return {ownerId:data.owner_id as string,deviceId:data.device_id as string};
};
const ownedProgram=async(ownerId:string,programId:string)=>{
  if(!uuid(programId))throw new Error("PROGRAM");
  const {data,error}=await db.from("tocaqui_loyalty_programs").select("*")
    .eq("id",programId).eq("merchant_id",ownerId).maybeSingle();
  if(error||!data)throw new Error("PROGRAM");
  return data;
};
const balanceFor=async(programId:string,enrollmentId:string)=>{
  const {data,error}=await db.from("tocaqui_loyalty_point_ledger").select("delta")
    .eq("program_id",programId).eq("enrollment_id",enrollmentId);
  if(error)throw error;
  return (data||[]).reduce((sum,row)=>sum+Number(row.delta||0),0);
};
const audit=async(ownerId:string,programId:string|null,deviceId:string|null,action:string,targetId:string|null,metadata:Record<string,unknown>={})=>{
  await db.from("tocaqui_loyalty_audit_events").insert({
    merchant_id:ownerId,program_id:programId,actor_device_id:deviceId,action,target_id:targetId,metadata
  });
};

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  if(req.method!=="POST")return reply({ok:false,error:"Método no permitido"},405);
  try{
    const body=await req.json();
    const action=clean(body?.action,60);

    if(action==="publicCard"){
      const token=clean(body?.token,128).toLowerCase();
      if(!/^[a-f0-9]{64}$/.test(token))return reply({ok:false,error:"Tarjeta inválida"},400);
      const digest=await sha256(token);
      const {data:card,error:cardError}=await db.from("tocaqui_loyalty_cards").select("*").eq("token_digest",digest).maybeSingle();
      if(cardError||!card||!card.enrollment_id||!["assigned","paused"].includes(card.state))return reply({ok:false,error:"Tarjeta no disponible"},404);
      const [{data:enrollment},{data:program},{data:rewards},{data:wallet}]=await Promise.all([
        db.from("tocaqui_loyalty_enrollments").select("*").eq("id",card.enrollment_id).maybeSingle(),
        db.from("tocaqui_loyalty_programs").select("*").eq("id",card.program_id).maybeSingle(),
        db.from("tocaqui_loyalty_rewards").select("id,name,description,cost_points,active").eq("program_id",card.program_id).eq("active",true).order("cost_points"),
        db.from("tocaqui_loyalty_wallet_passes").select("provider,status,last_error").eq("enrollment_id",card.enrollment_id)
      ]);
      if(!enrollment||!program)return reply({ok:false,error:"Tarjeta no disponible"},404);
      const {data:member}=await db.from("tocaqui_loyalty_members").select("id,display_name").eq("id",enrollment.member_id).maybeSingle();
      const [{count:visits},balance]=await Promise.all([
        db.from("tocaqui_loyalty_visits").select("id",{count:"exact",head:true}).eq("program_id",program.id).eq("enrollment_id",enrollment.id).eq("status","verified"),
        balanceFor(program.id,enrollment.id)
      ]);
      return reply({ok:true,card:{
        cardNumber:enrollment.card_number,
        state:card.state,
        enrollmentStatus:enrollment.status,
        memberName:member?.display_name||"Cliente",
        program:{id:program.id,name:program.name,mode:program.mode,pointsPerVisit:program.points_per_visit,stampsRequired:program.stamps_required,active:program.active,config:program.config||{}},
        balance,visits:Number(visits||0),rewards:rewards||[],wallet:wallet||[]
      }});
    }

    if(action==="claimPurchase"){
const code=clean(body.code,64).toLowerCase(),token=clean(body.token,64).toLowerCase();
if(!/^[a-f0-9]{32}$/.test(code)||!/^[a-f0-9]{64}$/.test(token))return reply({ok:false,error:"Código inválido"},400);
const {data,error}=await db.rpc("tocaqui_loyalty_claim_purchase",{p_digest:await sha256(code),p_card_digest:await sha256(token)});
if(error)return reply({ok:false,error:"Código vencido, utilizado, de otro comercio o visita ya registrada hoy"},409);
return reply({ok:true,purchase:data});
}
if(action==="requestPurchase"||action==="myRequests"){
const token=clean(body.token,128).toLowerCase();
if(!/^[a-f0-9]{64}$/.test(token))return reply({ok:false,error:"Tarjeta inválida"},400);
const digest=await sha256(token);
const {data:card}=await db.from("tocaqui_loyalty_cards").select("program_id").eq("token_digest",digest).eq("state","assigned").maybeSingle();
if(!card)return reply({ok:false,error:"Tarjeta no disponible"},404);
if(action==="myRequests"){
const {data,error}=await db.rpc("tocaqui_loyalty_list_requests",{p_program:card.program_id,p_digest:digest});if(error)throw error;return reply({ok:true,requests:data});
}
const folio=clean(body.folio,40).toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/^0+(?=\d)/,""),amount=Number(body.amount);
if(!folio||!Number.isSafeInteger(amount)||amount<1||amount>100000000)return reply({ok:false,error:"Datos de compra inválidos"},400);
const {data,error}=await db.rpc("tocaqui_loyalty_request_purchase",{p_digest:digest,p_folio:folio,p_amount:amount});
if(error)return reply({ok:false,error:"Boleta duplicada, solicitud pendiente o tarjeta no disponible"},409);
return reply({ok:true,id:data});
}
const session=clean(body?.session,128);
    const auth=await requireAdmin(session);
    const ownerId=auth.ownerId,deviceId=auth.deviceId;

    if(action==="issuePurchase"){
const program=await ownedProgram(ownerId,clean(body.programId,60));
if(!program.active)return reply({ok:false,error:"Programa pausado"},409);
const code=randomToken().slice(0,32);
const {error}=await db.rpc("tocaqui_loyalty_issue_purchase",{p_program:program.id,p_digest:await sha256(code)});
if(error)throw error;
return reply({ok:true,code,expiresIn:300});
}
if(action==="listRequests"||action==="decideRequest"){
const program=await ownedProgram(ownerId,clean(body.programId,60));
if(action==="listRequests"){const {data,error}=await db.rpc("tocaqui_loyalty_list_requests",{p_program:program.id});if(error)throw error;return reply({ok:true,requests:data});}
if(!uuid(body.requestId)||typeof body.approve!=="boolean")return reply({ok:false,error:"Solicitud inválida"},400);
const {data,error}=await db.rpc("tocaqui_loyalty_decide_request",{p_program:program.id,p_request:body.requestId,p_approve:body.approve,p_actor:deviceId});
if(error)return reply({ok:false,error:"Solicitud ya procesada, programa pausado o visita registrada hoy"},409);
return reply({ok:true,result:data});
}
if(action==="overview"){
      const {data:programs,error}=await db.from("tocaqui_loyalty_programs").select("*").eq("merchant_id",ownerId).order("created_at",{ascending:false});
      if(error)throw error;
      const enriched=[];
      for(const p of programs||[]){
        const [{count:members},{count:visits},{count:rewards},{count:cards}]=await Promise.all([
          db.from("tocaqui_loyalty_enrollments").select("id",{count:"exact",head:true}).eq("program_id",p.id),
          db.from("tocaqui_loyalty_visits").select("id",{count:"exact",head:true}).eq("program_id",p.id).eq("status","verified"),
          db.from("tocaqui_loyalty_rewards").select("id",{count:"exact",head:true}).eq("program_id",p.id).eq("active",true),
          db.from("tocaqui_loyalty_cards").select("id",{count:"exact",head:true}).eq("program_id",p.id).neq("state","revoked")
        ]);
        enriched.push({...p,stats:{members:Number(members||0),visits:Number(visits||0),rewards:Number(rewards||0),cards:Number(cards||0)}});
      }
      return reply({ok:true,programs:enriched});
    }

    if(action==="createProgram"){
      const name=clean(body?.name,120);
      const mode=body?.mode==="points"?"points":"stamps";
      const pointsPerVisit=Math.max(1,Math.min(100000,Number(body?.pointsPerVisit)||1));
      const stampsRequired=Math.max(1,Math.min(1000,Number(body?.stampsRequired)||10));
      if(name.length<2)return reply({ok:false,error:"Nombre de programa inválido"},400);
      const {data,error}=await db.from("tocaqui_loyalty_programs").insert({
        merchant_id:ownerId,name,mode,points_per_visit:pointsPerVisit,stamps_required:stampsRequired,
        timezone:"America/Santiago",active:true,config:{}
      }).select("*").single();
      if(error)throw error;
      await audit(ownerId,data.id,deviceId,"program.created",data.id,{mode});
      return reply({ok:true,program:data});
    }

    if(action==="updateProgram"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const patch:any={updated_at:new Date().toISOString()};
      if(typeof body?.name==="string"&&clean(body.name,120).length>=2)patch.name=clean(body.name,120);
      if(body?.mode==="points"||body?.mode==="stamps")patch.mode=body.mode;
      if(Number.isFinite(Number(body?.pointsPerVisit)))patch.points_per_visit=Math.max(1,Math.min(100000,Number(body.pointsPerVisit)));
      if(Number.isFinite(Number(body?.stampsRequired)))patch.stamps_required=Math.max(1,Math.min(1000,Number(body.stampsRequired)));
      if(typeof body?.active==="boolean")patch.active=body.active;
      const {data,error}=await db.from("tocaqui_loyalty_programs").update(patch).eq("id",program.id).eq("merchant_id",ownerId).select("*").single();
      if(error)throw error;
      await audit(ownerId,program.id,deviceId,"program.updated",program.id,patch);
      return reply({ok:true,program:data});
    }

    if(action==="createReward"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const name=clean(body?.name,120),description=clean(body?.description,500);
      const cost=Math.max(1,Math.min(1000000,Number(body?.costPoints)||0));
      if(name.length<2||!cost)return reply({ok:false,error:"Recompensa inválida"},400);
      const {data,error}=await db.from("tocaqui_loyalty_rewards").insert({program_id:program.id,name,description,cost_points:cost,active:true}).select("*").single();
      if(error)throw error;
      await audit(ownerId,program.id,deviceId,"reward.created",data.id,{cost});
      return reply({ok:true,reward:data});
    }

    if(action==="setRewardStatus"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const rewardId=clean(body?.rewardId,60);
      if(!uuid(rewardId))return reply({ok:false,error:"Recompensa inválida"},400);
      const {data,error}=await db.from("tocaqui_loyalty_rewards").update({active:body?.active===true,updated_at:new Date().toISOString()})
        .eq("id",rewardId).eq("program_id",program.id).select("*").maybeSingle();
      if(error||!data)return reply({ok:false,error:"Recompensa no encontrada"},404);
      return reply({ok:true,reward:data});
    }

    if(action==="listTags"){
      const [{data:tags,error:tErr},{data:linked,error:lErr}]=await Promise.all([
        db.from("tocaqui_admin_qr_cards").select("id,data").eq("owner_id",ownerId).order("id").limit(500),
        db.from("tocaqui_loyalty_cards").select("source_tag_id").not("source_tag_id","is",null)
      ]);
      if(tErr||lErr)throw tErr||lErr;
      const used=new Set((linked||[]).map(x=>x.source_tag_id));
      return reply({ok:true,tags:(tags||[]).map(row=>({
        id:row.id,status:row.data?.status||"pending",businessName:row.data?.businessName||"",batchId:row.data?.batchId||"",linked:used.has(row.id)
      }))});
    }

    if(action==="enroll"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const name=clean(body?.name,120),email=clean(body?.email,180).toLowerCase(),phone=clean(body?.phone,30).replace(/[\s()-]/g,"");
      if(name.length<2||!validEmail(email)||!validPhone(phone))return reply({ok:false,error:"Datos del cliente inválidos"},400);
      let member:any=null;
      if(email){
        const {data}=await db.from("tocaqui_loyalty_members").select("*").eq("merchant_id",ownerId).ilike("email",email).maybeSingle();
        member=data;
      }
      if(!member){
        const {data,error}=await db.from("tocaqui_loyalty_members").insert({
          merchant_id:ownerId,display_name:name,email:email||null,phone:phone||null,consent_at:new Date().toISOString()
        }).select("*").single();
        if(error)throw error;member=data;
      }
      const {data:existing}=await db.from("tocaqui_loyalty_enrollments").select("*").eq("program_id",program.id).eq("member_id",member.id).maybeSingle();
      if(existing)return reply({ok:false,error:"El cliente ya está inscrito en este programa"},409);

      const cardNumber="TQL-"+randomToken().slice(0,8).toUpperCase();
      const {data:enrollment,error:eErr}=await db.from("tocaqui_loyalty_enrollments").insert({
        program_id:program.id,member_id:member.id,card_number:cardNumber,status:"active"
      }).select("*").single();
      if(eErr)throw eErr;

      const publicToken=randomToken();
      const sourceTagId=clean(body?.sourceTagId,120)||null;
      let tagRow:any=null;
      if(sourceTagId){
        const {data,error}=await db.from("tocaqui_admin_qr_cards").select("id,data").eq("id",sourceTagId).eq("owner_id",ownerId).maybeSingle();
        if(error||!data)return reply({ok:false,error:"TAG no pertenece a este comercio"},400);
        const {data:already}=await db.from("tocaqui_loyalty_cards").select("id").eq("source_tag_id",sourceTagId).maybeSingle();
        if(already)return reply({ok:false,error:"Ese TAG ya está vinculado a Loyalty"},409);
        tagRow=data;
      }
      const {data:card,error:cErr}=await db.from("tocaqui_loyalty_cards").insert({
        program_id:program.id,source_tag_id:sourceTagId,batch_reference:tagRow?.data?.batchId||null,
        serial:"LY-"+randomToken().slice(0,16).toUpperCase(),token_digest:await sha256(publicToken),
        enrollment_id:enrollment.id,state:"assigned"
      }).select("*").single();
      if(cErr)throw cErr;
      await db.from("tocaqui_loyalty_wallet_passes").insert([
        {program_id:program.id,enrollment_id:enrollment.id,provider:"web",status:"ready"},
        {program_id:program.id,enrollment_id:enrollment.id,provider:"apple",status:"pending"},
        {program_id:program.id,enrollment_id:enrollment.id,provider:"google",status:"pending"}
      ]);
      const publicUrl="https://go.tocaqui.store/loyalty/?c="+publicToken;
      if(tagRow){
        const next={...(tagRow.data||{}),status:"active",functionType:"custom_url",dynamicUrl:publicUrl,
          loyaltyProgramId:program.id,loyaltyEnrollmentId:enrollment.id,loyaltyCardId:card.id,updatedAt:Date.now()};
        const {error}=await db.from("tocaqui_admin_qr_cards").update({data:next,updated_at:new Date().toISOString()})
          .eq("id",sourceTagId).eq("owner_id",ownerId);
        if(error)throw error;
      }
      await audit(ownerId,program.id,deviceId,"enrollment.created",enrollment.id,{sourceTagId,cardId:card.id});
      return reply({ok:true,member,enrollment,card,publicToken,publicUrl});
    }

    if(action==="rotateCardToken"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const cardId=clean(body?.cardId,60);
      if(!uuid(cardId))return reply({ok:false,error:"Tarjeta inválida"},400);
      const {data:card}=await db.from("tocaqui_loyalty_cards").select("*").eq("id",cardId).eq("program_id",program.id).maybeSingle();
      if(!card)return reply({ok:false,error:"Tarjeta no encontrada"},404);
      const token=randomToken(),publicUrl="https://go.tocaqui.store/loyalty/?c="+token;
      const {error}=await db.from("tocaqui_loyalty_cards").update({token_digest:await sha256(token),updated_at:new Date().toISOString()}).eq("id",card.id);
      if(error)throw error;
      if(card.source_tag_id){
        const {data:tag}=await db.from("tocaqui_admin_qr_cards").select("data").eq("id",card.source_tag_id).eq("owner_id",ownerId).maybeSingle();
        if(tag){
          const next={...(tag.data||{}),dynamicUrl:publicUrl,updatedAt:Date.now()};
          await db.from("tocaqui_admin_qr_cards").update({data:next,updated_at:new Date().toISOString()}).eq("id",card.source_tag_id).eq("owner_id",ownerId);
        }
      }
      await audit(ownerId,program.id,deviceId,"card.token_rotated",card.id,{});
      return reply({ok:true,publicToken:token,publicUrl});
    }

    if(action==="programDetail"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const [{data:enrollments},{data:rewards},{data:cards},{data:members},{data:ledger},{data:wallet},{data:visits}]=await Promise.all([
        db.from("tocaqui_loyalty_enrollments").select("*").eq("program_id",program.id).order("created_at",{ascending:false}),
        db.from("tocaqui_loyalty_rewards").select("*").eq("program_id",program.id).order("cost_points"),
        db.from("tocaqui_loyalty_cards").select("*").eq("program_id",program.id),
        db.from("tocaqui_loyalty_members").select("id,display_name,email,phone").eq("merchant_id",ownerId),
        db.from("tocaqui_loyalty_point_ledger").select("enrollment_id,delta").eq("program_id",program.id),
        db.from("tocaqui_loyalty_wallet_passes").select("enrollment_id,provider,status").eq("program_id",program.id),
        db.from("tocaqui_loyalty_visits").select("enrollment_id,id,created_at").eq("program_id",program.id).eq("status","verified")
      ]);
      const byMember=new Map((members||[]).map(m=>[m.id,m]));
      const byCard=new Map((cards||[]).filter(c=>c.enrollment_id).map(c=>[c.enrollment_id,c]));
      const balances=new Map<string,number>();
      for(const row of ledger||[])balances.set(row.enrollment_id,(balances.get(row.enrollment_id)||0)+Number(row.delta||0));
      const visitCount=new Map<string,number>();
      for(const row of visits||[])visitCount.set(row.enrollment_id,(visitCount.get(row.enrollment_id)||0)+1);
      const walletMap=new Map<string,any[]>();
      for(const row of wallet||[]){if(!walletMap.has(row.enrollment_id))walletMap.set(row.enrollment_id,[]);walletMap.get(row.enrollment_id)!.push(row);}
      return reply({ok:true,program,rewards:rewards||[],enrollments:(enrollments||[]).map(e=>({
        ...e,member:byMember.get(e.member_id)||null,card:byCard.get(e.id)||null,balance:balances.get(e.id)||0,
        visits:visitCount.get(e.id)||0,wallet:walletMap.get(e.id)||[]
      }))});
    }

    if(action==="recordVisit"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const enrollmentId=clean(body?.enrollmentId,60);
      if(!uuid(enrollmentId))return reply({ok:false,error:"Inscripción inválida"},400);
      const {data:enrollment}=await db.from("tocaqui_loyalty_enrollments").select("id,status").eq("id",enrollmentId).eq("program_id",program.id).maybeSingle();
      if(!enrollment||enrollment.status!=="active")return reply({ok:false,error:"Tarjeta no disponible"},409);
      let {data:station}=await db.from("tocaqui_loyalty_stations").select("*").eq("program_id",program.id).eq("device_id",deviceId).maybeSingle();
      if(!station){
        const {data,error}=await db.from("tocaqui_loyalty_stations").insert({
          program_id:program.id,device_id:deviceId,label:"Dispositivo TOCAQUI",token_digest:await sha256("station:"+program.id+":"+deviceId),active:true
        }).select("*").single();
        if(error)throw error;station=data;
      }
      const key=clean(body?.key,128)||("visit-"+crypto.randomUUID());
      const {data,error}=await db.rpc("tocaqui_loyalty_record_visit",{
        p_program:program.id,p_enrollment:enrollment.id,p_station:station.id,p_day:localDay(program.timezone),
        p_key:key,p_actor:deviceId
      });
      if(error)throw error;
      return reply({ok:true,visit:data?.[0]||null});
    }

    if(action==="redeem"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const enrollmentId=clean(body?.enrollmentId,60),rewardId=clean(body?.rewardId,60);
      if(!uuid(enrollmentId)||!uuid(rewardId))return reply({ok:false,error:"Datos de canje inválidos"},400);
      const key=clean(body?.key,128)||("redeem-"+crypto.randomUUID());
      const {data,error}=await db.rpc("tocaqui_loyalty_redeem_reward",{
        p_program:program.id,p_enrollment:enrollmentId,p_reward:rewardId,p_key:key,p_actor:deviceId
      });
      if(error){
        if(String(error.message||"").includes("Insufficient"))return reply({ok:false,error:"Saldo insuficiente"},409);
        throw error;
      }
      return reply({ok:true,redemption:data?.[0]||null});
    }

    if(action==="setEnrollmentStatus"){
      const program=await ownedProgram(ownerId,clean(body?.programId,60));
      const enrollmentId=clean(body?.enrollmentId,60);
      const status=["active","paused","revoked"].includes(body?.status)?body.status:null;
      if(!uuid(enrollmentId)||!status)return reply({ok:false,error:"Estado inválido"},400);
      const {data,error}=await db.from("tocaqui_loyalty_enrollments").update({status,updated_at:new Date().toISOString()})
        .eq("id",enrollmentId).eq("program_id",program.id).select("*").maybeSingle();
      if(error||!data)return reply({ok:false,error:"Inscripción no encontrada"},404);
      const cardState=status==="active"?"assigned":status;
      await db.from("tocaqui_loyalty_cards").update({state:cardState,updated_at:new Date().toISOString()})
        .eq("enrollment_id",enrollmentId).eq("program_id",program.id);
      await audit(ownerId,program.id,deviceId,"enrollment.status",enrollmentId,{status});
      return reply({ok:true,enrollment:data});
    }

    return reply({ok:false,error:"Acción no admitida"},400);
  }catch(error){
    const message=String((error as any)?.message||error||"");
    if(message==="SESSION")return reply({ok:false,error:"Sesión vencida o dispositivo no autorizado"},401);
    if(message==="PROGRAM")return reply({ok:false,error:"Programa no disponible"},404);
    console.error("tocaqui-loyalty",error);
    return reply({ok:false,error:"No se pudo completar la operación"},400);
  }
});