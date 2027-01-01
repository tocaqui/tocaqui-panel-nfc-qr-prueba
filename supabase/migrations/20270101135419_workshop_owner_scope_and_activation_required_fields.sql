set local lock_timeout='3s'; set local statement_timeout='15s';
create or replace function public.tocaqui_workshop_preserve_owner()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if old.owner_id is distinct from new.owner_id then
  raise exception 'No se puede modificar el propietario de este registro' using errcode='42501';
 end if;
 return new;
end $$;
revoke all on function public.tocaqui_workshop_preserve_owner() from public,anon,authenticated;
create trigger tocaqui_00_preserve_owner before update of owner_id on public.tocaqui_admin_qr_cards for each row execute function public.tocaqui_workshop_preserve_owner();
create trigger tocaqui_00_preserve_owner before update of owner_id on public.tocaqui_admin_qr_clients for each row execute function public.tocaqui_workshop_preserve_owner();
create trigger tocaqui_00_preserve_owner before update of owner_id on public.tocaqui_admin_qr_templates for each row execute function public.tocaqui_workshop_preserve_owner();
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
end $function$;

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
$function$;
