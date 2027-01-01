const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const {stripTypeScriptTypes}=require('node:module');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002',token='a'.repeat(64);
const src=readFileSync(join(__dirname,'../supabase/functions/tocaqui-private-workshop/index.ts'),'utf8').replace(/^import .*?;\r?\n/,'');
async function fixture(t){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create function public.tocaqui_workshop_session_assurance(p_session text) returns jsonb language sql as $$select case when p_session='${token}' then jsonb_build_object('owner_id','${A}','device_id','${A}') end$$;`);
 for(const table of ['cards','clients','templates']){
  await db.exec(`create table public.tocaqui_admin_qr_${table}(id text primary key,owner_id uuid not null,data jsonb not null,updated_at timestamptz default now());`);
  await db.query(`insert into public.tocaqui_admin_qr_${table}(id,owner_id,data) values('foreign',$1,'{"id":"foreign","name":"foreign original"}'),('own',$2,'{"id":"own","name":"own original"}')`,[B,A]);
 }
 const sql=readFileSync(join(__dirname,'../supabase/migrations/20270101073000_workshop_device_assurance.sql'),'utf8');
 const patch=sql.match(/-- BEGIN OWNER SCOPED SAVE[\s\S]*?-- END OWNER SCOPED SAVE/);
 if(patch)await db.exec(patch[0]);
 // REST stand-in executes the same ON CONFLICT(id) semantics on a real local SQL engine.
 const adapter={
  rpc:async(fn,args)=>{
   try{const keys=Object.keys(args);return {data:(await db.query('select public.'+fn+'('+keys.map((k,i)=>k+'=> $'+(i+1)).join(',')+') as result',keys.map(k=>args[k]))).rows[0].result}}
   catch(e){return {error:{message:e.message}}}
  },
  from:table=>{
   let rows;
   const execute=async()=>{
    try{const out=await db.transaction(async tx=>{let out=[];for(const r of (Array.isArray(rows)?rows:[rows]))out.push((await tx.query(`insert into public.${table}(id,owner_id,data) values($1,$2,$3) on conflict(id) do update set owner_id=excluded.owner_id,data=excluded.data returning id,data`,[r.id,r.owner_id,JSON.stringify(r.data)])).rows[0]);return out});return {data:out[0]}}
    catch(e){return {error:{message:e.message}}}
   };
   const chain={upsert:r=>{rows=r;return chain},select:()=>chain,single:execute,then:resolve=>execute().then(resolve)};
   return chain;
  }
 };
 let handler;vm.runInNewContext(stripTypeScriptTypes(src),{createClient:()=>adapter,Deno:{env:{get:()=> 'fixture'},serve:h=>handler=h},Response,Request,TextEncoder,TextDecoder,crypto,atob,URL,console,setTimeout,clearTimeout});
 const send=async body=>{const r=await handler(new Request('https://fixture.test',{method:'POST',body:JSON.stringify({session:token,...body})}));return {status:r.status,body:await r.json()}};
 return {db,send};
}
test('single save and bulk save never transfer another owner card, customer or template; batch is atomic',async t=>{
 const {db,send}=await fixture(t);
 for(const kind of ['cards','clients','templates']){
  const original=(await db.query('select data,owner_id from public.tocaqui_admin_qr_'+kind+" where id='foreign'")).rows[0];
  const denied=await send({action:'saveOne',kind,item:{id:'foreign',name:'changed'},ownerId:B});
  assert.equal(denied.status,409,kind+' foreign single save must be denied');
  const bulk=await send({action:'save',kind,items:[{id:'own',name:'changed'},{id:'foreign',name:'changed'}]});
  assert.equal(bulk.status,409,kind+' foreign batch must be denied');
  assert.deepEqual((await db.query('select data,owner_id from public.tocaqui_admin_qr_'+kind+" where id='foreign'")).rows[0],original);
  assert.equal((await db.query('select data from public.tocaqui_admin_qr_'+kind+" where id='own'")).rows[0].data.name,'own original');
 }
});
test('owner can still insert and update all three kinds and batch saves return original response contract',async t=>{
 const {db,send}=await fixture(t);
 for(const kind of ['cards','clients','templates']){
  const one=await send({action:'saveOne',kind,item:{id:'own',name:'updated'}});
  assert.equal(one.status,200);assert.equal(one.body.item.name,'updated');
  const bulk=await send({action:'save',kind,items:[{id:'new',name:'created'},{id:'own',name:'updated again'}]});
  assert.equal(bulk.status,200);assert.equal(bulk.body.count,2);
  assert.equal((await db.query('select owner_id from public.tocaqui_admin_qr_'+kind+" where id='new'")).rows[0].owner_id,A);
 }
});
test('owner-scoped save RPC denies anonymous calls and invalid sessions',async t=>{
 const {db}=await fixture(t);
 const rows=JSON.stringify([{id:'own',name:'changed'}]);
 // service only; auth session is independently checked by the function.
 const invalid=await db.query("select public.tocaqui_workshop_save_owned('invalid','cards',$1::jsonb) result",[rows]);
 assert.equal(invalid.rows[0].result.ok,false);
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await assert.rejects(db.query('select public.tocaqui_workshop_save_owned($1,$2,$3::jsonb)',[token,'cards',rows]),/permission denied/);
  await db.exec('reset role');
 }
});
