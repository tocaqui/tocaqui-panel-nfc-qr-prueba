-- Additive account-owned formats, with immutable physical dimensions in the ID.
create table if not exists public.tocaqui_print_formats(
 owner_id uuid not null references auth.users(id),
 id text not null,
 name text not null check(length(btrim(name)) between 1 and 80),
 created_at timestamptz not null default now(),
 primary key(owner_id,id)
);
alter table public.tocaqui_print_formats enable row level security;
revoke all on public.tocaqui_print_formats from public,anon,authenticated;
grant select,insert on public.tocaqui_print_formats to service_role;
create or replace function public.tocaqui_valid_print_format(p_id text)
returns boolean language plpgsql immutable set search_path to '' as $$
declare m text[]; w integer; h integer; r integer;
begin
 m:=pg_catalog.regexp_match(p_id,'^custom-([1-9][0-9]{2,3})x([1-9][0-9]{2,3})-r(0|[1-9][0-9]{0,3})-f([12])$');
 if m is null then return false; end if;
 w:=m[1]::integer;h:=m[2]::integer;r:=m[3]::integer;
 return w between 400 and 2870 and h between 400 and 2870 and least(w,h)<=2000 and r<=least(w,h)/2
 and p_id='custom-'||w||'x'||h||'-r'||r||'-f'||m[4];
end $$;
revoke all on function public.tocaqui_valid_print_format(text) from public,anon,authenticated;
grant execute on function public.tocaqui_valid_print_format(text) to service_role;
alter table public.tocaqui_print_formats add constraint tocaqui_print_format_valid check(public.tocaqui_valid_print_format(id));
create or replace function public.tocaqui_save_print_format(p_owner uuid,p_name text,p_id text)
returns jsonb language plpgsql set search_path to '' as $$
declare f public.tocaqui_print_formats%rowtype;
begin
 if current_user<>'service_role' then raise exception 'Unauthorized'; end if;
 if p_owner is null or length(btrim(coalesce(p_name,''))) not between 1 and 80 or not public.tocaqui_valid_print_format(p_id) then raise exception 'Formato inválido'; end if;
 insert into public.tocaqui_print_formats(owner_id,id,name) values(p_owner,p_id,btrim(p_name)) on conflict (owner_id,id) do nothing;
 select * into f from public.tocaqui_print_formats where owner_id=p_owner and id=p_id;
 return jsonb_build_object('id',f.id,'name',f.name,'createdAt',f.created_at);
end $$;
revoke all on function public.tocaqui_save_print_format(uuid,text,text) from public,anon,authenticated;
grant execute on function public.tocaqui_save_print_format(uuid,text,text) to service_role;
CREATE OR REPLACE FUNCTION public.tocaqui_create_reservation_draft(p_owner uuid, p_name text, p_product text, p_quantity integer, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare m public.tocaqui_batch_metadata%rowtype; prior public.tocaqui_batch_audit%rowtype; req jsonb; result jsonb;
begin
 if current_user<>'service_role' then raise exception 'Unauthorized'; end if;
 if p_owner is null or p_request_id is null or length(btrim(coalesce(p_name,''))) not between 1 and 80
   or (coalesce(p_product,'') not in ('pvc-horizontal','pvc-vertical','10x15','magnet-horizontal','magnet-square','plaque-8x8','plaque-10x10','plaque-12x12') and not exists(select 1 from public.tocaqui_print_formats f where f.owner_id=p_owner and f.id=p_product)) or p_quantity is null or p_quantity not between 1 and 500 then raise exception 'Solicitud inválida'; end if;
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

REVOKE ALL ON FUNCTION public.tocaqui_create_reservation_draft(uuid,text,text,integer,uuid) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.tocaqui_create_reservation_draft(uuid,text,text,integer,uuid) TO service_role;
