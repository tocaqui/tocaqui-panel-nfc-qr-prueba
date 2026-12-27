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
