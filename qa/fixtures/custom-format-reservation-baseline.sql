CREATE OR REPLACE FUNCTION public.tocaqui_create_reservation_draft(p_owner uuid, p_name text, p_product text, p_quantity integer, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare m public.tocaqui_batch_metadata%rowtype; prior public.tocaqui_batch_audit%rowtype; req jsonb; result jsonb;
begin
 if current_user<>'service_role' then raise exception 'Unauthorized'; end if;
 if p_owner is null or p_request_id is null or length(btrim(coalesce(p_name,''))) not between 1 and 80
   or coalesce(p_product,'') not in ('pvc-horizontal','pvc-vertical','10x15','magnet-horizontal','magnet-square','plaque-8x8','plaque-10x10','plaque-12x12') or p_quantity is null or p_quantity not between 1 and 500 then raise exception 'Solicitud inválida'; end if;
 req:=jsonb_build_object('operation','createReservation','name',btrim(p_name),'productType',p_product,'quantity',p_quantity);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text||':request:'||p_request_id::text,0));
 select * into prior from public.tocaqui_batch_audit where owner_id=p_owner and request_id=p_request_id;
 if found then if prior.request<>req then raise exception 'Identificador reutilizado'; end if; return prior.result; end if;
 insert into public.tocaqui_batch_metadata(owner_id,batch_id,name,reservation_status,reserved_quantity,product_type)
 values(p_owner,'LOTE-'||upper(replace(gen_random_uuid()::text,'-','')),btrim(p_name),'reserved',p_quantity,p_product) returning * into m;
 result:=jsonb_build_object('ok',true,'batch',jsonb_build_object('batchId',m.batch_id,'name',m.name,'description',m.description,'notes',m.notes,'archived',m.archived,'revision',m.revision,'reserved',true,'quantity',m.reserved_quantity,'productType',m.product_type,'createdAt',m.created_at),'cards','[]'::jsonb);
 insert into public.tocaqui_batch_audit(owner_id,batch_id,request_id,operation,request,result) values(p_owner,m.batch_id,p_request_id,'createReservation',req,result);
 return result;
end $function$
;
CREATE OR REPLACE FUNCTION public.tocaqui_manage_reservation_draft(p_owner uuid, p_batch_id text, p_operation text, p_expected_revision bigint, p_payload jsonb, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare m public.tocaqui_batch_metadata%rowtype; prior public.tocaqui_batch_audit%rowtype; req jsonb; result jsonb; cards jsonb:='[]'::jsonb; ids jsonb:='[]'::jsonb; c record; card_id text; ts bigint; q integer; i integer;
begin
 if current_user<>'service_role' then raise exception 'Unauthorized'; end if;
 if p_owner is null or p_request_id is null or p_batch_id is null or length(p_batch_id)>120 or p_expected_revision is null
  or p_operation is null or p_operation not in ('edit','resize','archive','restore','delete','issue')
  or jsonb_typeof(p_payload) is distinct from 'object' then raise exception 'Solicitud inválida'; end if;
 req:=jsonb_build_object('batchId',p_batch_id,'operation',p_operation,'expectedRevision',p_expected_revision,'payload',p_payload);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text||':request:'||p_request_id::text,0));
 select * into prior from public.tocaqui_batch_audit where owner_id=p_owner and request_id=p_request_id;
 if found then if prior.request<>req then raise exception 'Identificador reutilizado'; end if; return prior.result; end if;
 select * into m from public.tocaqui_batch_metadata where owner_id=p_owner and batch_id=p_batch_id for update;
 if not found or m.reservation_status is distinct from 'reserved' then raise exception 'Reserva no disponible'; end if;
 if m.revision<>p_expected_revision then raise exception 'El lote cambió; actualiza e intenta nuevamente'; end if;
 if exists(select 1 from public.tocaqui_admin_qr_cards where owner_id=p_owner and data->>'batchId'=p_batch_id) then raise exception 'La reserva contiene tarjetas; no puede modificarse'; end if;
 if m.archived and p_operation not in ('restore','delete') then raise exception 'Restaura la reserva primero'; end if;
 if p_operation='edit' then
  if p_payload ? 'name' then
   if jsonb_typeof(p_payload->'name')<>'string' or length(btrim(p_payload->>'name')) not between 1 and 80 then raise exception 'Nombre inválido'; end if;
   m.name:=btrim(p_payload->>'name');
  end if;
  if p_payload ? 'description' then
   if jsonb_typeof(p_payload->'description')<>'string' or length(p_payload->>'description')>2000 then raise exception 'Descripción inválida'; end if;
   m.description:=p_payload->>'description';
  end if;
  if p_payload ? 'notes' then
   if jsonb_typeof(p_payload->'notes')<>'string' or length(p_payload->>'notes')>4000 then raise exception 'Observaciones inválidas'; end if;
   m.notes:=p_payload->>'notes';
  end if;
 elsif p_operation='resize' then
  if jsonb_typeof(p_payload->'quantity') is distinct from 'number' or coalesce(p_payload->>'quantity','') !~ '^[0-9]{1,3}$' then raise exception 'Cantidad inválida'; end if;
  q:=(p_payload->>'quantity')::integer; if q not between 1 and 500 then raise exception 'Cantidad inválida'; end if; m.reserved_quantity:=q;
 elsif p_operation='archive' then m.archived:=true;
 elsif p_operation='restore' then m.archived:=false;
 elsif p_operation='delete' then m.reservation_status:='deleted'; m.archived:=true; m.reserved_quantity:=0;
 elsif p_operation='issue' then
  perform pg_catalog.set_config('tocaqui.issue_reservation',p_owner::text||':'||p_batch_id,true);
  for i in 1..m.reserved_quantity loop
   card_id:='TAG-'||upper(replace(gen_random_uuid()::text,'-','')); ts:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
   insert into public.tocaqui_admin_qr_cards(id,owner_id,data) values(card_id,p_owner,
    jsonb_build_object('id',card_id,'trackingCode',card_id,'batchId',p_batch_id,'batchName',m.name,'productType',m.product_type,
    'status','pending','clientId',null,'functionType',null,'placeId',null,'businessName',null,'businessAddress',null,'dynamicUrl','',
    'createdAt',ts,'scans',0,'history',jsonb_build_array(jsonb_build_object('timestamp',ts,'type','creation','description','Tarjeta registrada en Supabase'))));
   ids:=ids||to_jsonb(card_id);
  end loop;
  perform pg_catalog.set_config('tocaqui.issue_reservation','',true);
  perform public.tocaqui_mark_cards_exposed_draft(p_owner,ids,'issue',p_request_id);
  select coalesce(jsonb_agg(data||jsonb_build_object('id',id) order by id),'[]'::jsonb) into cards
   from public.tocaqui_admin_qr_cards where owner_id=p_owner and data->>'batchId'=p_batch_id;
  if jsonb_array_length(cards)<>m.reserved_quantity then raise exception 'No se confirmó la emisión'; end if;
  m.reservation_status:='issued';
 end if;
 m.revision:=m.revision+1;
 update public.tocaqui_batch_metadata set name=m.name,description=m.description,notes=m.notes,archived=m.archived,revision=m.revision,
  reservation_status=m.reservation_status,reserved_quantity=m.reserved_quantity,updated_at=now()
  where owner_id=p_owner and batch_id=p_batch_id returning * into m;
 result:=jsonb_build_object('ok',true,'batch',jsonb_build_object('batchId',m.batch_id,'name',m.name,'description',m.description,'notes',m.notes,'archived',m.archived,'revision',m.revision,'reserved',m.reservation_status='reserved','deleted',m.reservation_status='deleted','quantity',m.reserved_quantity,'productType',m.product_type,'createdAt',m.created_at),'cards',cards);
 insert into public.tocaqui_batch_audit(owner_id,batch_id,request_id,operation,request,result) values(p_owner,p_batch_id,p_request_id,p_operation,req,result);
 return result;
end $function$
;
