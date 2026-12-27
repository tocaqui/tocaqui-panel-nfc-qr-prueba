-- Private self-service credentials and profile snapshots for the existing workshop TAG.
create table if not exists catalog_internal.personal_card_claims (
  tag text primary key,
  owner_id uuid not null,
  state text not null check (state in ('prepared','claimed','revoked')),
  claim_hash text,
  claim_expires timestamptz,
  password_hash text,
  recovery_hash text,
  session_hash text,
  session_expires timestamptz,
  draft jsonb,
  published jsonb,
  attempt_window timestamptz not null default now(),
  attempts integer not null default 0,
  issued_at timestamptz not null default now(),
  claimed_at timestamptz,
  first_published_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint personal_card_tag_format check (tag ~ '^TAG-[A-Z0-9]{5,32}$')
);
alter table catalog_internal.personal_card_claims enable row level security;
revoke all on catalog_internal.personal_card_claims from public, anon, authenticated;
grant select,insert,update on catalog_internal.personal_card_claims to service_role;

create or replace function public.tocaqui_personal_card_action(p_action text,p_tag text,p_secret text default '',p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $fn$
declare
 c public.tocaqui_admin_qr_cards%rowtype;
 a catalog_internal.personal_card_claims%rowtype;
 v_owner uuid; v_code text; v_session text; v_recovery text; v_pass text;
 v_dest text; v_ready boolean; v_now bigint; v_data jsonb; v_admin boolean;
begin
 if coalesce(current_setting('request.jwt.claim.role',true),'') != 'service_role'
    and coalesce(auth.role(),'') != 'service_role' then raise exception 'Unauthorized'; end if;
 if coalesce(p_tag,'') !~ '^TAG-[A-Z0-9]{5,32}$' or p_action not in
 ('status','public','adminStatus','prepare','revoke','claim','login','recover','session','save','publish','pause','logout','recovery')
 then return jsonb_build_object('ok',false,'error','Solicitud inválida'); end if;
 v_dest:='https://go.tocaqui.store/mi-tarjeta/perfil.html?tag='||p_tag;
 v_admin:=p_action in ('adminStatus','prepare','revoke');
 if v_admin then
   if coalesce(p_secret,'')!~'^[a-f0-9]{64}$' then return jsonb_build_object('ok',false,'error','Vuelve a ingresar al taller'); end if;
   select s.owner_id into v_owner from public.tocaqui_admin_device_sessions s
   join public.tocaqui_admin_authorized_devices d on d.id=s.device_id and d.owner_id=s.owner_id
   where s.token_hash=encode(extensions.digest(p_secret,'sha256'),'hex') and s.expires_at>now() and d.revoked_at is null;
   if v_owner is null then return jsonb_build_object('ok',false,'error','Sesión del taller vencida'); end if;
 end if;
 -- Lock order: card first and claim row second for every mutation. Public reads never take locks.
 if p_action in ('status','public','adminStatus') then
   select * into c from public.tocaqui_admin_qr_cards where id=p_tag;
   select * into a from catalog_internal.personal_card_claims where tag=p_tag;
 else
   select * into c from public.tocaqui_admin_qr_cards where id=p_tag for update;
   select * into a from catalog_internal.personal_card_claims where tag=p_tag for update;
 end if;
 if c.id is null or (v_admin and c.owner_id is distinct from v_owner)
    or (a.tag is not null and a.owner_id is distinct from c.owner_id)
 then return jsonb_build_object('ok',false,'error','Tarjeta no disponible'); end if;
 v_ready:=c.data->>'status'='active' and c.data->>'dynamicUrl'=v_dest and c.data->>'destinationType'='personal_profile';
 if p_action='public' then
   if v_ready and a.state='claimed' and a.published is not null then return jsonb_build_object('ok',true,'profile',a.published); end if;
   return jsonb_build_object('ok',true,'profile',null);
 end if;
 if p_action='status' then
   return jsonb_build_object('ok',true,'state',case
    when v_ready and a.state='claimed' then 'claimed'
    when c.data->>'status' is distinct from 'pending' then 'unavailable'
    when a.state='prepared' and a.claim_expires>now() then 'prepared'
    when a.state='prepared' then 'expired'
    when a.state='claimed' and a.first_published_at is null then 'claimed'
    else 'unavailable' end);
 end if;
 if p_action='adminStatus' then
   return jsonb_build_object('ok',true,'state',coalesce(a.state,'none'),'expires',a.claim_expires,'claimedAt',a.claimed_at,'published',v_ready and a.published is not null);
 end if;
 if p_action in ('prepare','revoke') then
   if c.data->>'status' is distinct from 'pending' or c.data->>'trackingCode' is distinct from p_tag
     or coalesce(c.data->>'productType','pvc-horizontal') not in ('pvc-horizontal','pvc-vertical')
     or exists(select 1 from public.tocaqui_batch_metadata b where b.owner_id=c.owner_id and b.batch_id=c.data->>'batchId'
       and (b.archived or b.reservation_status in ('reserved','deleted')))
   then return jsonb_build_object('ok',false,'error','Solo tarjetas PVC emitidas, pendientes y no archivadas'); end if;
   if p_action='revoke' then
     if a.state is distinct from 'prepared' then return jsonb_build_object('ok',false,'error','No hay código pendiente para anular'); end if;
     update catalog_internal.personal_card_claims set state='revoked',claim_hash=null,claim_expires=null,updated_at=now() where tag=p_tag;
     return jsonb_build_object('ok',true,'state','revoked');
   end if;
   if p_payload->>'verified' is distinct from 'true' then return jsonb_build_object('ok',false,'error','Verifica el QR y NFC físicos'); end if;
   if a.state='claimed' then return jsonb_build_object('ok',false,'error','Esta tarjeta ya tiene propietario'); end if;
   v_code:=encode(extensions.gen_random_bytes(12),'hex');
   insert into catalog_internal.personal_card_claims(tag,owner_id,state,claim_hash,claim_expires)
   values(p_tag,c.owner_id,'prepared',encode(extensions.digest(v_code,'sha256'),'hex'),now()+interval '90 days')
   on conflict(tag) do update set state='prepared',claim_hash=excluded.claim_hash,claim_expires=excluded.claim_expires,
     attempts=0,attempt_window=now(),issued_at=now(),updated_at=now()
   where personal_card_claims.owner_id=excluded.owner_id and personal_card_claims.state<>'claimed';
   if not found then return jsonb_build_object('ok',false,'error','No se pudo preparar esta tarjeta'); end if;
   return jsonb_build_object('ok',true,'state','prepared','code',v_code,'expires',now()+interval '90 days');
 end if;
 -- A manually reassigned, released, suspended or archived TAG must not expose an earlier customer's data.
 if a.tag is null or a.state='revoked' or (not coalesce(v_ready,false) and (c.data->>'status' is distinct from 'pending' or a.first_published_at is not null))
   or exists(select 1 from public.tocaqui_batch_metadata b where b.owner_id=c.owner_id and b.batch_id=c.data->>'batchId'
       and (b.archived or b.reservation_status in ('reserved','deleted')))
 then return jsonb_build_object('ok',false,'error','Tarjeta no disponible'); end if;
 if p_action in ('claim','login','recover') then
   v_pass:=p_payload->>'password';
   if coalesce(length(v_pass),0)<12 or octet_length(v_pass)>64 then return jsonb_build_object('ok',false,'error','Usa una contraseña de al menos 12 caracteres'); end if;
   if a.attempt_window>now()-interval '15 minutes' and a.attempts>=12 then
     return jsonb_build_object('ok',false,'error','Demasiados intentos. Espera 15 minutos'); end if;
   update catalog_internal.personal_card_claims set attempts=case when a.attempt_window<now()-interval '15 minutes' then 1 else a.attempts+1 end,
      attempt_window=case when a.attempt_window<now()-interval '15 minutes' then now() else a.attempt_window end where tag=p_tag;
   if p_action='claim' then
     if a.state is distinct from 'prepared' or a.claim_expires<=now()
        or coalesce(p_secret,'')!~'^[a-f0-9]{24}$' or a.claim_hash is distinct from encode(extensions.digest(p_secret,'sha256'),'hex')
        or c.data->>'status' is distinct from 'pending'
     then return jsonb_build_object('ok',false,'error','Código incorrecto, vencido o ya utilizado'); end if;
   elsif p_action='login' then
     if a.state is distinct from 'claimed' or a.password_hash is null or a.password_hash is distinct from extensions.crypt(v_pass,a.password_hash) then
       return jsonb_build_object('ok',false,'error','No se pudo iniciar sesión'); end if;
   elsif a.state is distinct from 'claimed' or coalesce(p_secret,'')!~'^[a-f0-9]{32}$'
     or a.recovery_hash is distinct from encode(extensions.digest(p_secret,'sha256'),'hex') then
     return jsonb_build_object('ok',false,'error','Código de recuperación inválido'); end if;
   v_session:=encode(extensions.gen_random_bytes(32),'hex');
   if p_action in ('claim','recover') then
     v_recovery:=encode(extensions.gen_random_bytes(16),'hex');
     update catalog_internal.personal_card_claims set state='claimed',claim_hash=null,claim_expires=null,
       password_hash=extensions.crypt(v_pass,extensions.gen_salt('bf',10)),recovery_hash=encode(extensions.digest(v_recovery,'sha256'),'hex'),
       session_hash=encode(extensions.digest(v_session,'sha256'),'hex'),session_expires=now()+interval '30 days',
       attempts=0,attempt_window=now(),claimed_at=coalesce(claimed_at,now()),updated_at=now() where tag=p_tag;
   else
     update catalog_internal.personal_card_claims set session_hash=encode(extensions.digest(v_session,'sha256'),'hex'),
       session_expires=now()+interval '30 days',attempts=0,attempt_window=now(),updated_at=now() where tag=p_tag;
   end if;
   return jsonb_build_object('ok',true,'session',v_session,'recovery',v_recovery,'draft',a.draft,'published',v_ready and a.published is not null);
 end if;
 if a.state is distinct from 'claimed' or coalesce(p_secret,'')!~'^[a-f0-9]{64}$'
   or a.session_expires is null or a.session_expires<=now()
   or a.session_hash is distinct from encode(extensions.digest(p_secret,'sha256'),'hex')
 then return jsonb_build_object('ok',false,'error','Vuelve a iniciar sesión'); end if;
 if p_action='session' then return jsonb_build_object('ok',true,'draft',a.draft,'published',v_ready and a.published is not null); end if;
 if p_action='logout' then
   update catalog_internal.personal_card_claims set session_hash=null,session_expires=null where tag=p_tag;
   return jsonb_build_object('ok',true);
 end if;
 if p_action='recovery' then
   v_recovery:=encode(extensions.gen_random_bytes(16),'hex');
   update catalog_internal.personal_card_claims set recovery_hash=encode(extensions.digest(v_recovery,'sha256'),'hex'),updated_at=now() where tag=p_tag;
   return jsonb_build_object('ok',true,'recovery',v_recovery);
 end if;
 if p_action='save' then
   if jsonb_typeof(p_payload) is distinct from 'object' or octet_length(p_payload::text)>330000
     or coalesce(length(p_payload->>'name'),0)<2 or coalesce(length(p_payload->>'headline'),0)<2
     or p_payload->>'presentationVariant' is distinct from 'profession-v77'
     or coalesce(p_payload->>'category','') not in ('fotografia','musica','entrenamiento','educacion','empresa','comercio','barberia','belleza','chef','restaurante','electricidad','telecomunicaciones','gasfiteria','arquitectura','psicologia','abogacia','contabilidad','inmobiliaria','medicina')
   then return jsonb_build_object('ok',false,'error','Completa el perfil antes de guardar'); end if;
   update catalog_internal.personal_card_claims set draft=p_payload,updated_at=now() where tag=p_tag;
   return jsonb_build_object('ok',true,'draft',p_payload,'published',v_ready and a.published is not null);
 end if;
 if p_action='pause' then
   update catalog_internal.personal_card_claims set published=null,updated_at=now() where tag=p_tag;
   return jsonb_build_object('ok',true,'published',false);
 end if;
 if p_action='publish' then
   if a.draft is null or p_payload->>'consent' is distinct from 'true' then return jsonb_build_object('ok',false,'error','Guarda el perfil y acepta su publicación'); end if;
   if not coalesce(v_ready,false) then
     if c.data->>'status' is distinct from 'pending' or c.data->>'trackingCode' is distinct from p_tag then
       return jsonb_build_object('ok',false,'error','No se modificó la tarjeta'); end if;
     v_now:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
     v_data:=c.data||jsonb_build_object('status','active','functionType','custom_url','destinationType','personal_profile',
        'dynamicUrl',v_dest,'businessName',a.draft->>'name','updatedAt',v_now,
        'activationReceipt',jsonb_build_object('requestId',gen_random_uuid(),'qrTag',p_tag,'nfcTag',p_tag,'nfcMethod','manual','confirmedAt',v_now,'mode','customer_claim'),
        'history',(case when jsonb_typeof(c.data->'history')='array' then c.data->'history' else '[]'::jsonb end)
        ||jsonb_build_array(jsonb_build_object('timestamp',v_now,'type','activation','description','Activación personal por código privado')));
     perform pg_catalog.set_config('tocaqui.device_activation_verified','yes',true);
     perform pg_catalog.set_config('tocaqui.device_activation_owner',c.owner_id::text,true);
     update public.tocaqui_admin_qr_cards set data=v_data,updated_at=now() where id=p_tag and owner_id=c.owner_id;
     perform pg_catalog.set_config('tocaqui.device_activation_verified','',true);
     perform pg_catalog.set_config('tocaqui.device_activation_owner','',true);
   end if;
   update catalog_internal.personal_card_claims set published=draft,first_published_at=coalesce(first_published_at,now()),updated_at=now() where tag=p_tag;
   return jsonb_build_object('ok',true,'published',true,'url',v_dest);
 end if;
 return jsonb_build_object('ok',false,'error','Solicitud inválida');
end
$fn$;
revoke all on function public.tocaqui_personal_card_action(text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.tocaqui_personal_card_action(text,text,text,jsonb) to service_role;
