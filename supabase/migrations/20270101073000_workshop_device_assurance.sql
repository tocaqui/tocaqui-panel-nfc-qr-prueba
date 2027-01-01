-- Candidate: deploy all coordinated Edge functions before enrolling MFA.
-- Existing accounts without a verified factor retain pairing, PIN and resume.
-- With verified MFA, trust is bounded to 30 days and the originating Auth session.
begin;
alter table public.tocaqui_admin_authorized_devices
  add column if not exists trust_session_id uuid,
  add column if not exists trust_expires_at timestamptz;
alter table public.tocaqui_admin_device_pairings
  add column if not exists source_device_id uuid,
  add column if not exists source_session_hash text;

create or replace function public.tocaqui_workshop_has_mfa(p_owner uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.mfa_factors f where f.user_id=p_owner
   and f.status::text='verified' and f.factor_type::text='totp');
$$;

create or replace function public.tocaqui_workshop_device_assurance(p_device uuid,p_owner uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from public.tocaqui_admin_authorized_devices d
  where d.id=p_device and d.owner_id=p_owner and d.revoked_at is null
   and ((not public.tocaqui_workshop_has_mfa(p_owner) and d.trust_session_id is null) or (
    d.trust_expires_at>now() and exists(
      select 1 from auth.sessions s join auth.mfa_factors f on f.id=s.factor_id and f.user_id=s.user_id
      where s.id=d.trust_session_id and s.user_id=p_owner and s.aal::text='aal2'
      and (s.not_after is null or s.not_after>now())
      and f.status::text='verified' and f.factor_type::text='totp'
    )
   ))
 );
$$;

-- Only the verified accountLogin Edge function may issue fresh trust.
-- AAL1 never issues MFA trust. A client cannot choose the expiry.
create or replace function public.tocaqui_workshop_trust_device(p_device uuid,p_owner uuid,p_session uuid,p_aal text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.tocaqui_workshop_account_assurance(p_owner,p_session,p_aal) then return false; end if;
 if not public.tocaqui_workshop_has_mfa(p_owner) then
  return public.tocaqui_workshop_device_assurance(p_device,p_owner);
 end if;
 update public.tocaqui_admin_authorized_devices d set trust_session_id=s.id,
  trust_expires_at=least(now()+interval '30 days', coalesce(s.not_after,'infinity'::timestamptz))
 from auth.sessions s join auth.mfa_factors f on f.id=s.factor_id and f.user_id=s.user_id
 where d.id=p_device and d.owner_id=p_owner and d.revoked_at is null
 and s.id=p_session and s.user_id=p_owner and s.aal::text='aal2' and p_aal='aal2'
 and f.status::text='verified' and f.factor_type::text='totp'
 and (s.not_after is null or s.not_after>now());
 return found;
end $$;

create or replace function public.tocaqui_workshop_session_assurance(p_session text)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('owner_id',s.owner_id,'device_id',s.device_id,'expires_at',s.expires_at)
 from public.tocaqui_admin_device_sessions s
 where p_session~'^[a-f0-9]{64}$'
 and s.token_hash=encode(extensions.digest(p_session,'sha256'),'hex') and s.expires_at>now()
 and public.tocaqui_workshop_device_assurance(s.device_id,s.owner_id)
 limit 1;
$$;

-- Even an old Edge handler cannot mint a new workshop session from stale device trust.
create or replace function public.tocaqui_workshop_session_guard()
returns trigger language plpgsql security definer set search_path='' as $$
declare trust_until timestamptz;
begin
 if not public.tocaqui_workshop_device_assurance(new.device_id,new.owner_id) then
   raise exception 'Verifica tu cuenta TOCAQUI nuevamente' using errcode='42501';
 end if;
 if public.tocaqui_workshop_has_mfa(new.owner_id) then
   select trust_expires_at into trust_until from public.tocaqui_admin_authorized_devices
   where id=new.device_id and owner_id=new.owner_id;
   new.expires_at=least(new.expires_at,trust_until,now()+interval '8 hours');
 end if;
 return new;
end $$;
drop trigger if exists tocaqui_workshop_session_guard on public.tocaqui_admin_device_sessions;
create trigger tocaqui_workshop_session_guard before insert or update of expires_at,device_id,owner_id
on public.tocaqui_admin_device_sessions for each row execute function public.tocaqui_workshop_session_guard();

-- Pairing is still a single-use, 15-minute code; a linked device inherits, never extends,
-- the current trusted source session. Only legacy accounts without MFA accept old codes.
create or replace function public.tocaqui_workshop_create_pairing(p_session text,p_code_hash text)
returns boolean language plpgsql security definer set search_path='' as $$
declare a jsonb;
begin
 if coalesce(p_code_hash,'') !~ '^[a-f0-9]{64}$' then return false; end if;
 a:=public.tocaqui_workshop_session_assurance(p_session);
 if a is null then return false; end if;
 insert into public.tocaqui_admin_device_pairings(owner_id,code_hash,expires_at,source_device_id,source_session_hash)
 values((a->>'owner_id')::uuid,p_code_hash,now()+interval '15 minutes',(a->>'device_id')::uuid,encode(extensions.digest(p_session,'sha256'),'hex'));
 return true;
end $$;

create or replace function public.tocaqui_workshop_consume_pairing(p_code_hash text,p_credential_hash text,p_label text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.tocaqui_admin_device_pairings%rowtype;
 d public.tocaqui_admin_authorized_devices%rowtype;
 new_id uuid;
begin
 if coalesce(p_code_hash,'') !~ '^[a-f0-9]{64}$' or coalesce(p_credential_hash,'') !~ '^[a-f0-9]{64}$' then
   return jsonb_build_object('ok',false,'error','Código inválido');
 end if;
 select * into p from public.tocaqui_admin_device_pairings where code_hash=p_code_hash for update;
 if not found or p.consumed_at is not null or p.expires_at is null or p.expires_at<=now() then
   return jsonb_build_object('ok',false,'error','Código vencido o ya utilizado');
 end if;
 if p.source_device_id is not null then
   select * into d from public.tocaqui_admin_authorized_devices where id=p.source_device_id and owner_id=p.owner_id and revoked_at is null for update;
   if not found or not public.tocaqui_workshop_device_assurance(d.id,p.owner_id)
      or not exists(select 1 from public.tocaqui_admin_device_sessions s where s.token_hash=p.source_session_hash
        and s.device_id=d.id and s.owner_id=p.owner_id and s.expires_at>now()) then
     return jsonb_build_object('ok',false,'error','Genera un nuevo código desde una sesión autorizada');
   end if;
 elsif public.tocaqui_workshop_has_mfa(p.owner_id) then
   return jsonb_build_object('ok',false,'error','Genera un nuevo código después de verificar tu cuenta');
 end if;
 insert into public.tocaqui_admin_authorized_devices(owner_id,device_label,credential_hash,trust_session_id,trust_expires_at)
 values(p.owner_id,left(coalesce(nullif(trim(p_label),''),'Dispositivo TOCAQUI'),80),p_credential_hash,d.trust_session_id,d.trust_expires_at)
 returning id into new_id;
 update public.tocaqui_admin_device_pairings set consumed_at=now() where id=p.id;
 return jsonb_build_object('ok',true,'deviceId',new_id);
end $$;

revoke all on function public.tocaqui_workshop_has_mfa(uuid),
 public.tocaqui_workshop_device_assurance(uuid,uuid),
 public.tocaqui_workshop_trust_device(uuid,uuid,uuid,text),
 public.tocaqui_workshop_session_assurance(text),
 public.tocaqui_workshop_session_guard(),
 public.tocaqui_workshop_create_pairing(text,text),
 public.tocaqui_workshop_consume_pairing(text,text,text) from public,anon,authenticated;
grant execute on function public.tocaqui_workshop_has_mfa(uuid),
 public.tocaqui_workshop_device_assurance(uuid,uuid),
 public.tocaqui_workshop_trust_device(uuid,uuid,uuid,text),
 public.tocaqui_workshop_session_assurance(text),
 public.tocaqui_workshop_create_pairing(text,text),
 public.tocaqui_workshop_consume_pairing(text,text,text) to service_role;

-- Preserve existing production RPC behavior, only add assurance to the authorization guard.
CREATE OR REPLACE FUNCTION public.tocaqui_device_activate(p_token text, p_pin text, p_card jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare d public.tocaqui_admin_authorized_devices%rowtype; p public.tocaqui_admin_qr_pins%rowtype; card_id text; old_data jsonb; new_data jsonb;
begin
 if current_setting('request.jwt.claim.role',true) <> 'service_role' then raise exception 'Unauthorized'; end if;
 if length(coalesce(p_token,''))<40 or p_pin !~ '^[0-9]{4}$' or jsonb_typeof(p_card)<>'object' then raise exception 'Invalid request'; end if;
 select * into d from public.tocaqui_admin_authorized_devices where credential_hash=encode(extensions.digest(p_token,'sha256'),'hex') and revoked_at is null for update;
 if not found then raise exception 'Device not authorized'; end if;
 if not public.tocaqui_workshop_device_assurance(d.id,d.owner_id) then return jsonb_build_object('ok',false,'error','Verifica tu cuenta TOCAQUI nuevamente'); end if;
 select * into p from public.tocaqui_admin_qr_pins where owner_id=d.owner_id for update;
 if not found or (p.locked_until is not null and p.locked_until>now()) then return jsonb_build_object('ok',false,'error','PIN invalid or locked'); end if;
 if p.pin_hash<>extensions.crypt(p_pin,p.pin_hash) then
  update public.tocaqui_admin_qr_pins set failures=failures+1,unlocked_until=null,locked_until=case when failures+1>=5 then now()+interval '5 minutes' else null end where owner_id=d.owner_id;
  return jsonb_build_object('ok',false,'error','PIN invalid or locked');
 end if;
 card_id=p_card->>'id';
 if card_id is null or card_id !~ '^TAG-[A-Z0-9]{5,32}$' then raise exception 'Invalid card ID'; end if;
 if p_card->>'status' is distinct from 'active' or coalesce(p_card->>'functionType','') not in ('google_review','review_gate','custom_url') then raise exception 'Invalid card configuration'; end if;
 if coalesce(p_card->>'dynamicUrl','') !~ '^https://' or length(p_card->>'dynamicUrl')>2048 then raise exception 'Invalid destination'; end if;
 if p_card->>'functionType' in ('google_review','review_gate') and (p_card->>'placeId' is null or length(p_card->>'placeId')<8) then raise exception 'Place ID required'; end if;
 perform pg_catalog.set_config('tocaqui.device_activation_verified','yes',true);
   perform pg_catalog.set_config('tocaqui.device_activation_owner',d.owner_id::text,true);
   select data into old_data from public.tocaqui_admin_qr_cards where id=card_id and owner_id=d.owner_id for update;
 if old_data is not null then
  new_data=old_data || jsonb_build_object('status','active','clientId',p_card->'clientId','businessName',p_card->'businessName','businessAddress',p_card->'businessAddress','placeId',p_card->'placeId','functionType',p_card->'functionType','dynamicUrl',p_card->'dynamicUrl','updatedAt',p_card->'updatedAt','history',p_card->'history');
  update public.tocaqui_admin_qr_cards set data=new_data where id=card_id and owner_id=d.owner_id;
 else
  new_data=p_card;
  insert into public.tocaqui_admin_qr_cards(id,owner_id,data) values(card_id,d.owner_id,new_data);
 end if;
 perform pg_catalog.set_config('tocaqui.device_activation_verified','',true);
   perform pg_catalog.set_config('tocaqui.device_activation_owner','',true);
   update public.tocaqui_admin_qr_pins set failures=0,locked_until=null,unlocked_until=null where owner_id=d.owner_id;
 update public.tocaqui_admin_authorized_devices set last_used_at=now() where id=d.id;
 return jsonb_build_object('ok',true,'card',new_data);
end $function$
;

CREATE OR REPLACE FUNCTION public.tocaqui_device_activate_bulk(p_token text, p_pin text, p_cards jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  d public.tocaqui_admin_authorized_devices%rowtype;
  p public.tocaqui_admin_qr_pins%rowtype;
  item jsonb;
  card_id text;
  old_data jsonb;
  new_data jsonb;
  successes jsonb := '[]'::jsonb;
  failures jsonb := '[]'::jsonb;
  success_count integer := 0;
  failure_count integer := 0;
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'Unauthorized';
  end if;

  if p_token !~ '^[a-f0-9]{64}$'
     or p_pin !~ '^[0-9]{4}$'
     or jsonb_typeof(p_cards) <> 'array'
     or jsonb_array_length(p_cards) < 1
     or jsonb_array_length(p_cards) > 500 then
    return jsonb_build_object('ok', false, 'error', 'Solicitud inválida');
  end if;

  select * into d
  from public.tocaqui_admin_authorized_devices
  where credential_hash = encode(extensions.digest(p_token,'sha256'),'hex')
    and revoked_at is null
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Device not authorized');
  end if;
  if not public.tocaqui_workshop_device_assurance(d.id,d.owner_id) then return jsonb_build_object('ok',false,'error','Verifica tu cuenta TOCAQUI nuevamente'); end if;

  select * into p
  from public.tocaqui_admin_qr_pins
  where owner_id = d.owner_id
  for update;

  if not found or (p.locked_until is not null and p.locked_until > now()) then
    return jsonb_build_object('ok', false, 'error', 'PIN invalid or locked');
  end if;

  if p.pin_hash <> extensions.crypt(p_pin, p.pin_hash) then
    update public.tocaqui_admin_qr_pins
       set failures = failures + 1,
           unlocked_until = null,
           locked_until = case when failures + 1 >= 5 then now() + interval '5 minutes' else null end
     where owner_id = d.owner_id;
    return jsonb_build_object('ok', false, 'error', 'PIN invalid or locked');
  end if;

  perform pg_catalog.set_config('tocaqui.device_activation_verified','yes',true);
  perform pg_catalog.set_config('tocaqui.device_activation_owner',d.owner_id::text,true);

  for item in select value from jsonb_array_elements(p_cards)
  loop
    card_id := item->>'id';

    if card_id is null or card_id !~ '^TAG-[A-Z0-9]{5,32}$' then
      failures := failures || jsonb_build_array(jsonb_build_object('id',coalesce(card_id,''),'error','Invalid card ID'));
      failure_count := failure_count + 1;
      continue;
    end if;

    if item->>'status' is distinct from 'active'
       or coalesce(item->>'functionType','') not in ('google_review','review_gate','custom_url') then
      failures := failures || jsonb_build_array(jsonb_build_object('id',card_id,'error','Invalid card configuration'));
      failure_count := failure_count + 1;
      continue;
    end if;

    if coalesce(item->>'dynamicUrl','') !~ '^https://' or length(item->>'dynamicUrl') > 2048 then
      failures := failures || jsonb_build_array(jsonb_build_object('id',card_id,'error','Invalid destination'));
      failure_count := failure_count + 1;
      continue;
    end if;

    if item->>'functionType' in ('google_review','review_gate')
       and (item->>'placeId' is null or length(item->>'placeId') < 8) then
      failures := failures || jsonb_build_array(jsonb_build_object('id',card_id,'error','Place ID required'));
      failure_count := failure_count + 1;
      continue;
    end if;

    select data into old_data
    from public.tocaqui_admin_qr_cards
    where id = card_id and owner_id = d.owner_id
    for update;

    if old_data is null then
      failures := failures || jsonb_build_array(jsonb_build_object('id',card_id,'error','Card not found'));
      failure_count := failure_count + 1;
      continue;
    end if;

    new_data := old_data || jsonb_build_object(
      'status','active',
      'clientId',item->'clientId',
      'businessName',item->'businessName',
      'businessAddress',item->'businessAddress',
      'placeId',item->'placeId',
      'functionType',item->'functionType',
      'dynamicUrl',item->'dynamicUrl',
      'updatedAt',item->'updatedAt',
      'history',item->'history'
    );

    update public.tocaqui_admin_qr_cards
       set data = new_data
     where id = card_id and owner_id = d.owner_id;

    successes := successes || jsonb_build_array(jsonb_build_object('id',card_id,'card',new_data));
    success_count := success_count + 1;
  end loop;

  perform pg_catalog.set_config('tocaqui.device_activation_verified','',true);
  perform pg_catalog.set_config('tocaqui.device_activation_owner','',true);

  update public.tocaqui_admin_qr_pins
     set failures=0, locked_until=null, unlocked_until=null
   where owner_id=d.owner_id;

  update public.tocaqui_admin_authorized_devices
     set last_used_at=now()
   where id=d.id;

  return jsonb_build_object(
    'ok', true,
    'requested', jsonb_array_length(p_cards),
    'successCount', success_count,
    'failureCount', failure_count,
    'successes', successes,
    'failures', failures
  );
end
$function$
;

CREATE OR REPLACE FUNCTION public.tocaqui_device_activate_session(p_session text, p_card jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  s public.tocaqui_admin_device_sessions%rowtype;
  d public.tocaqui_admin_authorized_devices%rowtype;
  card_id text;
  old_data jsonb;
  new_data jsonb;
  attempt jsonb;
  receipt jsonb;
  event_time bigint;
begin
  if current_setting('role', true) IS DISTINCT FROM 'service_role'
     or coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
                 nullif(current_setting('request.jwt.claim.role', true), '')) IS DISTINCT FROM 'service_role' then
    raise exception 'Unauthorized';
  end if;

  if coalesce(p_session,'') !~ '^[a-f0-9]{64}$'
     or jsonb_typeof(p_card) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'error', 'Solicitud inválida');
  end if;

  select * into s
  from public.tocaqui_admin_device_sessions
  where token_hash = encode(extensions.digest(p_session,'sha256'),'hex')
    and expires_at > now()
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Sesión del Activador vencida');
  end if;

  select * into d
  from public.tocaqui_admin_authorized_devices
  where id = s.device_id
    and owner_id = s.owner_id
    and revoked_at is null
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Activador no autorizado');
  end if;
  if not public.tocaqui_workshop_device_assurance(d.id,d.owner_id) then return jsonb_build_object('ok',false,'error','Verifica tu cuenta TOCAQUI nuevamente'); end if;

  card_id := p_card->>'id';
  if card_id is null or card_id !~ '^TAG-[A-Z0-9]{5,32}$' then
    return jsonb_build_object('ok', false, 'error', 'Tarjeta inválida');
  end if;

  if p_card->>'status' is distinct from 'active'
     or coalesce(p_card->>'functionType','') not in ('google_review','review_gate','custom_url') then
    return jsonb_build_object('ok', false, 'error', 'Configuración de tarjeta inválida');
  end if;

  if coalesce(p_card->>'dynamicUrl','') !~ '^https://'
     or length(p_card->>'dynamicUrl') > 2048 then
    return jsonb_build_object('ok', false, 'error', 'Destino inválido');
  end if;

  if p_card->>'functionType' in ('google_review','review_gate')
     and (p_card->>'placeId' is null or length(p_card->>'placeId') < 8) then
    return jsonb_build_object('ok', false, 'error', 'Place ID requerido');
  end if;

  select data into old_data
  from public.tocaqui_admin_qr_cards
  where id = card_id and owner_id = s.owner_id
  for update;

  if old_data is null then
    return jsonb_build_object('ok', false, 'error', 'Tarjeta no encontrada');
  end if;

  -- The existing row lock serializes all calls before any writes.
  -- Legacy clients may activate pending cards, but never overwrite an active card.
  attempt := p_card->'_activationAttempt';
  if attempt is not null and jsonb_typeof(attempt) <> 'null' then
    if jsonb_typeof(attempt) <> 'object'
       or coalesce(attempt->>'requestId','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or old_data->>'trackingCode' is distinct from card_id
       or attempt->>'qrTag' is distinct from card_id
       or attempt->>'nfcTag' is distinct from card_id
       or coalesce(attempt->>'nfcMethod','') not in ('manual','web_nfc') then
      return jsonb_build_object('ok',false,'error','Verificación física no coincide con la tarjeta');
    end if;
  end if;
  if old_data->>'status' = 'active' then
    if attempt->>'requestId' is not null
       and old_data#>>'{activationReceipt,requestId}' = attempt->>'requestId'
       and old_data->>'dynamicUrl' is not distinct from p_card->>'dynamicUrl'
       and old_data->>'functionType' is not distinct from p_card->>'functionType'
       and old_data->>'destinationType' is not distinct from p_card->>'destinationType'
       and old_data->>'clientId' is not distinct from p_card->>'clientId'
       and old_data->>'businessName' is not distinct from p_card->>'businessName'
       and old_data->>'businessAddress' is not distinct from p_card->>'businessAddress'
       and old_data->>'placeId' is not distinct from p_card->>'placeId'
       and old_data#>>'{activationReceipt,nfcMethod}' = attempt->>'nfcMethod' then
      return jsonb_build_object('ok',true,'card',old_data);
    end if;
    return jsonb_build_object('ok',false,'error','La tarjeta ya está activa. No se sobrescribió.');
  end if;
  if old_data->>'status' is distinct from 'pending' then
    return jsonb_build_object('ok',false,'error','La tarjeta no está pendiente de activación');
  end if;
  event_time := floor(extract(epoch from clock_timestamp())*1000)::bigint;
  if attempt->>'requestId' is not null then
    receipt := jsonb_build_object('requestId',attempt->>'requestId','qrTag',card_id,'nfcTag',card_id,
      'nfcMethod',attempt->>'nfcMethod','confirmedAt',event_time);
  end if;
  new_data := old_data || jsonb_build_object(
    'status','active',
    'clientId',p_card->'clientId',
    'businessName',p_card->'businessName',
    'businessAddress',p_card->'businessAddress',
    'placeId',p_card->'placeId',
    'functionType',p_card->'functionType',
    'destinationType',p_card->'destinationType',
    'dynamicUrl',p_card->'dynamicUrl',
    'updatedAt',event_time,
    'activationReceipt',receipt,
    'history',(case when jsonb_typeof(old_data->'history')='array' then old_data->'history' else '[]'::jsonb end)
       || jsonb_build_array(jsonb_build_object('timestamp',event_time,'type','activation','description','Tarjeta activada desde TOCAQUI Activador'))
  );

  perform pg_catalog.set_config('tocaqui.device_activation_verified','yes',true);
  perform pg_catalog.set_config('tocaqui.device_activation_owner',s.owner_id::text,true);

  update public.tocaqui_admin_qr_cards
  set data = new_data,
      updated_at = now()
  where id = card_id and owner_id = s.owner_id;

  perform pg_catalog.set_config('tocaqui.device_activation_verified','',true);
  perform pg_catalog.set_config('tocaqui.device_activation_owner','',true);

  update public.tocaqui_admin_authorized_devices
  set last_used_at = now()
  where id = d.id;

  return jsonb_build_object('ok', true, 'card', new_data);
end
$function$
;

CREATE OR REPLACE FUNCTION public.tocaqui_device_change_pin(p_session_hash text, p_current_pin text, p_new_pin text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.tocaqui_admin_device_sessions%rowtype;p public.tocaqui_admin_qr_pins%rowtype;
begin
if current_setting('request.jwt.claim.role',true)<>'service_role' then raise exception 'Unauthorized';end if;
if p_session_hash !~ '^[a-f0-9]{64}$' or p_current_pin !~ '^[0-9]{4}$' or p_new_pin !~ '^[0-9]{4}$' then return jsonb_build_object('ok',false);end if;
select * into s from public.tocaqui_admin_device_sessions where token_hash=p_session_hash and expires_at>now();
if not found or not public.tocaqui_workshop_device_assurance(s.device_id,s.owner_id) then return jsonb_build_object('ok',false);end if;
select * into p from public.tocaqui_admin_qr_pins where owner_id=s.owner_id for update;
if not found or (p.locked_until is not null and p.locked_until>now()) then return jsonb_build_object('ok',false,'error','PIN bloqueado');end if;
if p.pin_hash<>extensions.crypt(p_current_pin,p.pin_hash) then
 update public.tocaqui_admin_qr_pins set failures=failures+1,locked_until=case when failures+1>=5 then now()+interval '5 minutes' else null end where owner_id=s.owner_id;
 return jsonb_build_object('ok',false,'error','PIN actual incorrecto');
end if;
update public.tocaqui_admin_qr_pins set pin_hash=extensions.crypt(p_new_pin,extensions.gen_salt('bf')),failures=0,locked_until=null,unlocked_until=null where owner_id=s.owner_id;
delete from public.tocaqui_admin_device_sessions where owner_id=s.owner_id and token_hash<>p_session_hash;
return jsonb_build_object('ok',true);
end $function$
;

CREATE OR REPLACE FUNCTION public.tocaqui_device_claim_handoff_session(p_session text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_owner uuid;
  v_card_id text;
  v_card jsonb;
  v_occurred timestamptz;
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'Unauthorized';
  end if;

  if p_session !~ '^[a-f0-9]{64}$' then
    return jsonb_build_object('ok', false, 'error', 'Sesión inválida');
  end if;

  select s.owner_id into v_owner
  from public.tocaqui_admin_device_sessions s
  join public.tocaqui_admin_authorized_devices d
    on d.id=s.device_id and d.owner_id=s.owner_id
  where s.token_hash=encode(extensions.digest(p_session,'sha256'),'hex')
    and s.expires_at>now()
    and d.revoked_at is null and public.tocaqui_workshop_device_assurance(d.id,s.owner_id)
  limit 1;

  if v_owner is null then
    return jsonb_build_object('ok', false, 'error', 'Sesión vencida o dispositivo revocado');
  end if;

  select e.card_id, e.occurred_at, (c.data || jsonb_build_object('id',c.id))
    into v_card_id, v_occurred, v_card
  from public.tocaqui_card_events e
  join public.tocaqui_admin_qr_cards c
    on c.id=e.card_id and c.owner_id=e.owner_id
  where e.owner_id=v_owner
    and e.event_type='activation_handoff'
    and e.occurred_at>=now()-interval '10 minutes'
  order by e.occurred_at desc
  limit 1;

  if v_card_id is null then
    return jsonb_build_object('ok', true, 'card', null);
  end if;

  if coalesce(v_card->>'status','pending')='active' then
    delete from public.tocaqui_card_events
    where owner_id=v_owner and event_type='activation_handoff' and card_id=v_card_id;
    return jsonb_build_object('ok', true, 'card', null);
  end if;

  return jsonb_build_object('ok', true, 'card', v_card, 'occurredAt', v_occurred);
end
$function$
;

CREATE OR REPLACE FUNCTION public.tocaqui_device_login(p_token text, p_pin text, p_session_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare d public.tocaqui_admin_authorized_devices%rowtype; p public.tocaqui_admin_qr_pins%rowtype; v_expires timestamptz;
begin
 if current_setting('request.jwt.claim.role',true)<>'service_role' then raise exception 'Unauthorized'; end if;
 if p_token !~ '^[a-f0-9]{64}$' or p_pin !~ '^[0-9]{4}$' or p_session_hash !~ '^[a-f0-9]{64}$' then return jsonb_build_object('ok',false); end if;
 select * into d from public.tocaqui_admin_authorized_devices where credential_hash=encode(extensions.digest(p_token,'sha256'),'hex') and revoked_at is null for update;
 if not found then return jsonb_build_object('ok',false,'error','Dispositivo no autorizado'); end if;
 if not public.tocaqui_workshop_device_assurance(d.id,d.owner_id) then return jsonb_build_object('ok',false,'error','Verifica tu cuenta TOCAQUI nuevamente'); end if;
 select * into p from public.tocaqui_admin_qr_pins where owner_id=d.owner_id for update;
 if not found or (p.locked_until is not null and p.locked_until>now()) then return jsonb_build_object('ok',false,'error','PIN bloqueado temporalmente'); end if;
 if p.pin_hash<>extensions.crypt(p_pin,p.pin_hash) then
 update public.tocaqui_admin_qr_pins set failures=failures+1,locked_until=case when failures+1>=5 then now()+interval '5 minutes' else null end where owner_id=d.owner_id;
 return jsonb_build_object('ok',false,'error','PIN incorrecto');
 end if;
 update public.tocaqui_admin_qr_pins set failures=0,locked_until=null where owner_id=d.owner_id;
 insert into public.tocaqui_admin_device_sessions(token_hash,device_id,owner_id,expires_at) values(p_session_hash,d.id,d.owner_id,now()+interval '8 hours') returning expires_at into v_expires;
 update public.tocaqui_admin_authorized_devices set last_used_at=now() where id=d.id;
 return jsonb_build_object('ok',true,'expiresIn',greatest(0,floor(extract(epoch from v_expires-now()))));
end $function$
;

CREATE OR REPLACE FUNCTION public.tocaqui_personal_card_action(p_action text, p_tag text, p_secret text DEFAULT ''::text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
   where s.token_hash=encode(extensions.digest(p_secret,'sha256'),'hex') and s.expires_at>now() and d.revoked_at is null and public.tocaqui_workshop_device_assurance(d.id,s.owner_id);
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
    when c.data->>'status' is distinct from 'pending' or exists(select 1 from public.tocaqui_batch_metadata b where b.owner_id=c.owner_id and b.batch_id=c.data->>'batchId' and (b.archived or b.reservation_status in ('reserved','deleted'))) then 'unavailable'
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
       and (b.archived or b.reservation_status in ('reserved','deleted') or coalesce(b.product_type,'pvc-horizontal') not in ('pvc-horizontal','pvc-vertical')))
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
   or (not coalesce(v_ready,false) and exists(select 1 from public.tocaqui_batch_metadata b where b.owner_id=c.owner_id and b.batch_id=c.data->>'batchId'
       and (b.archived or b.reservation_status in ('reserved','deleted'))))
 then return jsonb_build_object('ok',false,'error','Tarjeta no disponible'); end if;
 if p_action in ('claim','login','recover') then
   v_pass:=p_payload->>'password';
   if coalesce(length(v_pass),0)<12 or octet_length(v_pass)>64 then return jsonb_build_object('ok',false,'error','Usa una contraseña de al menos 12 caracteres'); end if;
   if p_action='claim' then
     if a.state is distinct from 'prepared' or a.claim_expires<=now()
        or coalesce(p_secret,'')!~'^[a-f0-9]{24}$' or a.claim_hash is distinct from encode(extensions.digest(p_secret,'sha256'),'hex')
        or c.data->>'status' is distinct from 'pending'
     then return jsonb_build_object('ok',false,'error','Código incorrecto, vencido o ya utilizado'); end if;
   elsif p_action='login' then
     if a.state is distinct from 'claimed' then return jsonb_build_object('ok',false,'error','No se pudo iniciar sesión'); end if;
   if a.attempt_window>now()-interval '15 minutes' and a.attempts>=12 then
     return jsonb_build_object('ok',false,'error','Demasiados intentos. Espera 15 minutos'); end if;
   update catalog_internal.personal_card_claims set attempts=case when a.attempt_window<now()-interval '15 minutes' then 1 else a.attempts+1 end,
      attempt_window=case when a.attempt_window<now()-interval '15 minutes' then now() else a.attempt_window end where tag=p_tag;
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
$function$
;

revoke all on function public.tocaqui_device_activate(text,text,jsonb),
 public.tocaqui_device_activate_bulk(text,text,jsonb),
 public.tocaqui_device_activate_session(text,jsonb),
 public.tocaqui_device_change_pin(text,text,text),
 public.tocaqui_device_claim_handoff_session(text),
 public.tocaqui_device_login(text,text,text),
 public.tocaqui_personal_card_action(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.tocaqui_device_activate(text,text,jsonb),
 public.tocaqui_device_activate_bulk(text,text,jsonb),
 public.tocaqui_device_activate_session(text,jsonb),
 public.tocaqui_device_change_pin(text,text,text),
 public.tocaqui_device_claim_handoff_session(text),
 public.tocaqui_device_login(text,text,text),
 public.tocaqui_personal_card_action(text,text,text,jsonb) to service_role;
-- BEGIN OWNER SCOPED SAVE
-- Make writes atomic and bind owner to the live workshop session, not caller input.
create or replace function public.tocaqui_workshop_save_owned(p_session text,p_kind text,p_items jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a jsonb; v_owner uuid; v_table text; v_count integer; v_saved jsonb;
begin
 a:=public.tocaqui_workshop_session_assurance(p_session);
 if a is null then return jsonb_build_object('ok',false,'error','Sesión vencida'); end if;
 v_owner:=(a->>'owner_id')::uuid;
 v_table:=case p_kind when 'cards' then 'tocaqui_admin_qr_cards'
  when 'clients' then 'tocaqui_admin_qr_clients'
  when 'templates' then 'tocaqui_admin_qr_templates' end;
 if v_table is null or jsonb_typeof(p_items) is distinct from 'array' then
  return jsonb_build_object('ok',false,'error','Datos inválidos'); end if;
 if jsonb_array_length(p_items)>500 or exists(
   select 1 from jsonb_array_elements(p_items) x
   where jsonb_typeof(x) is distinct from 'object'
   or jsonb_typeof(x->'id') is distinct from 'string'
   or length(x->>'id')>120
 ) then return jsonb_build_object('ok',false,'error','Datos inválidos'); end if;
 begin
  execute format(
   'with saved as (
      insert into public.%I as target(id,owner_id,data)
      select x->>''id'', $1, x from jsonb_array_elements($2) x
      on conflict(id) do update set data=excluded.data
      where target.owner_id=excluded.owner_id
      returning data
    ) select count(*)::integer,coalesce(jsonb_agg(data),''[]''::jsonb) from saved',v_table)
  into v_count,v_saved using v_owner,p_items;
  if v_count<>jsonb_array_length(p_items) then
   raise exception 'No se pudo guardar' using errcode='42501';
  end if;
 exception when insufficient_privilege or unique_violation or cardinality_violation or check_violation then
  return jsonb_build_object('ok',false,'error','No se pudo guardar');
 end;
 return jsonb_build_object('ok',true,'count',v_count,'item',case when v_count=1 then v_saved->0 else null end);
end $$;
revoke all on function public.tocaqui_workshop_save_owned(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.tocaqui_workshop_save_owned(text,text,jsonb) to service_role;
-- END OWNER SCOPED SAVE

commit;
