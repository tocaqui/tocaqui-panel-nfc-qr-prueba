const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
test('private format creation, owner-scoped reservation and pending emission',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role service_role bypassrls; create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); insert into auth.users values('${owner}'),('${other}');
 create table public.tocaqui_batch_metadata(owner_id uuid,batch_id text,name text,description text,notes text,archived boolean default false,revision bigint default 1,reservation_status text,reserved_quantity integer,product_type text,created_at timestamptz default now(),updated_at timestamptz default now(),primary key(owner_id,batch_id));
 create table public.tocaqui_batch_audit(owner_id uuid,batch_id text,request_id uuid,operation text,request jsonb,result jsonb,primary key(owner_id,request_id));
 create table public.tocaqui_admin_qr_cards(id text primary key,owner_id uuid,data jsonb);
 create function public.tocaqui_mark_cards_exposed_draft(uuid,jsonb,text,uuid) returns void language sql as 'select';
 grant all on all tables in schema public to service_role;`);
 await db.exec(fs.readFileSync('qa/fixtures/custom-format-reservation-baseline.sql','utf8'));
 const migration='supabase/migrations/20270101173500_studio_custom_formats.sql';assert.ok(fs.existsSync(migration),'migration missing');await db.exec(fs.readFileSync(migration,'utf8'));
 const execute=(sql,args)=>db.query(sql,args);
 await db.exec('set role authenticated');await assert.rejects(execute("select public.tocaqui_save_print_format($1,'Placa alta','custom-1000x1800-r32-f1')",[owner]));await db.exec('reset role; set role service_role');
 const create=async(o,id)=>execute("select public.tocaqui_save_print_format($1,'Placa alta',$2) as f",[o,id]);
 const reserve=(o,id,req)=>execute("select public.tocaqui_create_reservation_draft($1,'Lote nuevo',$2,2,$3) as out",[o,id,req]);
 const id='custom-1000x1800-r32-f1';
 await assert.rejects(create(owner,'custom-3000x3000-r0-f1'));
 await assert.rejects(reserve(owner,id,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'));
 assert.equal((await create(owner,id)).rows[0].f.id,id);
 assert.equal((await create(owner,id)).rows[0].f.id,id);
 assert.equal(Number((await execute('select count(*) as n from public.tocaqui_print_formats',[])).rows[0].n),1);
 await assert.rejects(reserve(other,id,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaab'));
 const r=(await reserve(owner,id,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')).rows[0].out;
 assert.equal(r.batch.reserved,true);assert.deepEqual(r.cards,[]);
 assert.equal((await reserve(owner,id,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')).rows[0].out.batch.batchId,r.batch.batchId);
 const issued=(await execute("select public.tocaqui_manage_reservation_draft($1,$2,'issue',1,'{}',$3) as out",[owner,r.batch.batchId,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaac'])).rows[0].out;
 assert.equal(issued.cards.length,2);assert.ok(issued.cards.every(x=>x.status==='pending'&&x.productType===id&&!x.dynamicUrl));
 const original=(await reserve(owner,'plaque-10x10','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaad')).rows[0].out;assert.equal(original.batch.productType,'plaque-10x10');
 }finally{await db.close()}
});
