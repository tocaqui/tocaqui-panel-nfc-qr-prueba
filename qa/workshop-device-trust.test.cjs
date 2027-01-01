const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const owner='00000000-0000-4000-8000-000000000001', other='00000000-0000-4000-8000-000000000002';
const device='00000000-0000-4000-8000-000000000003', authSession='00000000-0000-4000-8000-000000000004';
const factor='00000000-0000-4000-8000-000000000005', credential='a'.repeat(64), session='b'.repeat(64), pin='1234';
const read=p=>readFileSync(join(__dirname,'..',p),'utf8');
async function setup(t){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`
 create role anon;create role authenticated;create role service_role;
 create schema auth;create schema extensions;create schema catalog_internal;
 create function auth.role() returns text language sql as $$select current_setting('request.jwt.claim.role',true)$$;
 create function extensions.digest(text,text) returns bytea language sql as $$select sha256(convert_to($1,'UTF8'))$$;
 -- Only a synthetic PIN verifier, not production cryptography.
 create function extensions.crypt(text,text) returns text language sql as $$select $1$$;
 create function extensions.gen_salt(text) returns text language sql as $$select 'fixture'::text$$;
 create function extensions.gen_salt(text,int) returns text language sql as $$select 'fixture'::text$$;
 create function extensions.gen_random_bytes(int) returns bytea language sql as $$select decode(repeat('ab',$1),'hex')$$;
 create table auth.sessions(id uuid primary key,user_id uuid not null,not_after timestamptz,aal text,factor_id uuid);
 create table auth.mfa_factors(id uuid primary key,user_id uuid,status text,factor_type text);
 create table public.tocaqui_admin_authorized_devices(id uuid primary key default gen_random_uuid(),owner_id uuid not null,device_label text default 'device',credential_hash text unique not null,created_at timestamptz default now(),last_used_at timestamptz,revoked_at timestamptz);
 create table public.tocaqui_admin_device_sessions(token_hash text primary key,device_id uuid not null,owner_id uuid not null,expires_at timestamptz not null,created_at timestamptz default now());
 create table public.tocaqui_admin_device_pairings(id uuid primary key default gen_random_uuid(),owner_id uuid not null,code_hash text unique,expires_at timestamptz,consumed_at timestamptz,created_at timestamptz default now());
 create table public.tocaqui_admin_qr_pins(owner_id uuid primary key,pin_hash text,failures int default 0,locked_until timestamptz,unlocked_until timestamptz);
 create table public.tocaqui_admin_qr_cards(id text primary key,owner_id uuid,data jsonb,updated_at timestamptz default now());
 create table public.tocaqui_card_events(card_id text,owner_id uuid,event_type text,occurred_at timestamptz);
 create table public.tocaqui_batch_metadata(owner_id uuid,batch_id text,archived bool,reservation_status text,product_type text);
 create table catalog_internal.personal_card_claims(tag text primary key,owner_id uuid,state text,published jsonb,claim_hash text,claim_expires timestamptz,first_published_at timestamptz,claimed_at timestamptz,attempts int,attempt_window timestamptz,issued_at timestamptz,updated_at timestamptz,password_hash text,recovery_hash text,session_hash text,session_expires timestamptz,draft jsonb);
 insert into public.tocaqui_admin_authorized_devices(id,owner_id,credential_hash) values('${device}','${owner}',encode(extensions.digest('${credential}','sha256'),'hex'));
 insert into public.tocaqui_admin_device_sessions(token_hash,device_id,owner_id,expires_at) values(encode(extensions.digest('${session}','sha256'),'hex'),'${device}','${owner}',now()+interval '8 hours');
 insert into public.tocaqui_admin_qr_pins(owner_id,pin_hash) values('${owner}','${pin}');
 insert into auth.sessions values('${authSession}','${owner}',now()+interval '31 days','aal1',null);
 insert into public.tocaqui_admin_qr_cards values('TAG-TEST01','${owner}','{"id":"TAG-TEST01","status":"pending","trackingCode":"TAG-TEST01"}',now());
 `);
 await db.exec(read('qa/fixtures/workshop-device-baseline.sql'));
 await db.exec(read('supabase/migrations/20270101041000_workshop_account_assurance.sql'));
 if(!process.env.WORKSHOP_BASELINE)await db.exec(read('supabase/migrations/20270101073000_workshop_device_assurance.sql'));
 await db.exec("select set_config('request.jwt.claim.role','service_role',false);");
 return db;
}
const result=async(db,sql,args=[]) => (await db.query(sql,args)).rows[0].result;
const login=(db,token=credential) => result(db,"select public.tocaqui_device_login($1,$2,$3) result",[token,pin,'c'.repeat(64)]);
const enroll=db=>db.query("insert into auth.mfa_factors values($1,$2,'verified','totp')",[factor,owner]);
const rpc=(db,fn,args=[])=>result(db,'select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') result',args);
test('legacy PIN login works until verified MFA; previously authorized credential is denied after enrollment',async t=>{
 const db=await setup(t);
 assert.equal((await login(db)).ok,true);
 await db.exec("delete from public.tocaqui_admin_device_sessions where token_hash='"+'c'.repeat(64)+"'");
 await enroll(db);
 const denied=await login(db);
 assert.equal(denied.ok,false,'an older device without MFA must not mint another session');
});
test('MFA trust is bounded, session revocation invalidates it, no factor/owner mismatch and no anonymous execute',async t=>{
 const db=await setup(t);await enroll(db);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),false);
 await db.query("update auth.sessions set aal='aal2',factor_id=$1 where id=$2",[factor,authSession]);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,other,authSession,'aal2']),false);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal1']),false);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal2']),true);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),true);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,other]),false);
 assert.equal((await rpc(db,'tocaqui_workshop_session_assurance',[session])).owner_id,owner);
 assert.equal((await login(db)).ok,true);
 await db.exec("update public.tocaqui_admin_authorized_devices set trust_expires_at=now()-interval '1 second'");
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),false);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal2']),true);
 await db.query("delete from auth.sessions where id=$1",[authSession]);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),false);
 assert.equal(await rpc(db,'tocaqui_workshop_session_assurance',[session]),null);
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await assert.rejects(rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),/permission denied/);
  await db.exec('reset role');
 }
});
test('pairing is single-use, cannot extend trust, and an old code cannot bypass newly verified MFA',async t=>{
 const db=await setup(t);const oldHash='d'.repeat(64), newHash='e'.repeat(64);
 await db.query("insert into public.tocaqui_admin_device_pairings(owner_id,code_hash,expires_at) values($1,$2,now()+interval '15 minutes')",[owner,oldHash]);
 await enroll(db);
 assert.equal((await rpc(db,'tocaqui_workshop_consume_pairing',[oldHash,'f'.repeat(64),'Old'])).ok,false);
 await db.query("update auth.sessions set aal='aal2',factor_id=$1 where id=$2",[factor,authSession]);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal2']),true);
 assert.equal(await rpc(db,'tocaqui_workshop_create_pairing',[session,newHash]),true);
 const paired=await rpc(db,'tocaqui_workshop_consume_pairing',[newHash,'f'.repeat(64),'Linked']);
 assert.equal(paired.ok,true);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[paired.deviceId,owner]),true);
 assert.equal((await rpc(db,'tocaqui_workshop_consume_pairing',[newHash,'1'.repeat(64),'Replay'])).ok,false);
 const equal=await result(db,"select (select trust_expires_at from public.tocaqui_admin_authorized_devices where id=$1)=(select trust_expires_at from public.tocaqui_admin_authorized_devices where id=$2) result",[device,paired.deviceId]);
 assert.equal(equal,true);
});
test('existing session, handoff, PIN change, direct activation, bulk and personal admin denied after MFA; public status remains',async t=>{
 const db=await setup(t);await enroll(db);
 await db.exec('set role service_role');
 const card={id:'TAG-TEST01',status:'active',functionType:'custom_url',dynamicUrl:'https://example.test'};
 const calls=[
  ()=>rpc(db,'tocaqui_device_claim_handoff_session',[session]),
  ()=>rpc(db,'tocaqui_device_change_pin',[require('node:crypto').createHash('sha256').update(session).digest('hex'),pin,'4321']),
  ()=>rpc(db,'tocaqui_device_activate',[credential,pin,JSON.stringify(card)]),
  ()=>rpc(db,'tocaqui_device_activate_bulk',[credential,pin,JSON.stringify([card])]),
  ()=>rpc(db,'tocaqui_device_activate_session',[session,JSON.stringify(card)]),
  ()=>rpc(db,'tocaqui_personal_card_action',['adminStatus','TAG-TEST01',session,'{}'])
 ];
 for(const call of calls)assert.equal((await call()).ok,false);
 assert.equal((await rpc(db,'tocaqui_personal_card_action',['status','TAG-TEST01','','{}'])).ok,true);
 await db.exec('reset role');
 assert.equal(await result(db,"select data->>'status' result from public.tocaqui_admin_qr_cards where id='TAG-TEST01'"),'pending');
});
test('legacy pairing remains available without MFA and creates a usable device',async t=>{
 const db=await setup(t);
 const h='7'.repeat(64);await db.query("insert into public.tocaqui_admin_device_pairings(owner_id,code_hash,expires_at) values($1,$2,now()+interval '15 minutes')",[owner,h]);
 const out=await rpc(db,'tocaqui_workshop_consume_pairing',[h,'8'.repeat(64),'Legacy']);
 assert.equal(out.ok,true);assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[out.deviceId,owner]),true);
});
test('session issuance blocked with stale trust; session TTL capped to remaining MFA window; revoke source prevents redeem',async t=>{
 const db=await setup(t);await enroll(db);
 await assert.rejects(db.query("insert into public.tocaqui_admin_device_sessions(token_hash,device_id,owner_id,expires_at) values($1,$2,$3,now()+interval '8 hours')",['e'.repeat(64),device,owner]),/Verifica tu cuenta/);
 await db.query("update auth.sessions set aal='aal2',factor_id=$1,not_after=now()+interval '5 minutes' where id=$2",[factor,authSession]);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal2']),true);
 const res=await login(db);assert.equal(res.ok,true);
 assert.ok(res.expiresIn>=0&&res.expiresIn<=300);
 const h='9'.repeat(64);assert.equal(await rpc(db,'tocaqui_workshop_create_pairing',[session,h]),true);
 await db.query("update public.tocaqui_admin_authorized_devices set revoked_at=now() where id=$1",[device]);
 assert.equal((await rpc(db,'tocaqui_workshop_consume_pairing',[h,'8'.repeat(64),'Denied'])).ok,false);
 assert.equal(await rpc(db,'tocaqui_workshop_session_assurance',[session]),null);
});
test('verified current device can execute the unchanged activation workflow, and revoked factor cannot authorize another existing verified factor',async t=>{
 const db=await setup(t);await enroll(db);
 await db.query("update auth.sessions set aal='aal2',factor_id=$1 where id=$2",[factor,authSession]);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal2']),true);
 await db.exec('set role service_role');
 const card={id:'TAG-TEST01',status:'active',functionType:'custom_url',dynamicUrl:'https://example.test'};
 assert.equal((await rpc(db,'tocaqui_device_activate_session',[session,JSON.stringify(card)])).ok,true);
 await db.exec('reset role');
 assert.equal(await result(db,"select data->>'status' result from public.tocaqui_admin_qr_cards where id='TAG-TEST01'"),'active');
 await db.query("insert into auth.mfa_factors values('00000000-0000-4000-8000-000000000006',$1,'verified','totp')",[owner]);
 await db.query('delete from auth.mfa_factors where id=$1',[factor]);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),false);
});
test('removing the last factor does not resurrect existing MFA-backed device credentials',async t=>{
 const db=await setup(t);await enroll(db);
 await db.query("update auth.sessions set aal='aal2',factor_id=$1 where id=$2",[factor,authSession]);
 assert.equal(await rpc(db,'tocaqui_workshop_trust_device',[device,owner,authSession,'aal2']),true);
 await db.query('delete from auth.mfa_factors where id=$1',[factor]);
 assert.equal(await rpc(db,'tocaqui_workshop_device_assurance',[device,owner]),false);
 assert.equal(await rpc(db,'tocaqui_workshop_session_assurance',[session]),null);
});
test('five wrong PIN attempts lock even the correct PIN, while an unknown device cannot increment the owner counter',async t=>{
 const db=await setup(t);
 for(let i=0;i<5;i++){
   const denied=await rpc(db,'tocaqui_device_login',[credential,'9999','c'.repeat(64)]);
   assert.equal(denied.ok,false);
 }
 assert.equal(await result(db,'select failures=5 and locked_until>now() result from public.tocaqui_admin_qr_pins'),true);
 assert.equal((await login(db)).ok,false);
 for(let i=0;i<3;i++)assert.equal((await login(db,'f'.repeat(64))).ok,false);
 assert.equal(await result(db,'select failures result from public.tocaqui_admin_qr_pins'),5);
 await db.exec("update public.tocaqui_admin_qr_pins set locked_until=now()-interval '1 second'");
 assert.equal((await login(db)).ok,true);
 assert.equal(await result(db,'select failures result from public.tocaqui_admin_qr_pins'),0);
});
test('a valid session cannot activate or administer another owner card, preserving data and ownership',async t=>{
 const db=await setup(t);
 await db.query("insert into public.tocaqui_admin_qr_cards(id,owner_id,data) values('TAG-FOREIGN',$1,$2)",[other,JSON.stringify({id:'TAG-FOREIGN',trackingCode:'TAG-FOREIGN',status:'pending'})]);
 const card={id:'TAG-FOREIGN',status:'active',functionType:'custom_url',dynamicUrl:'https://example.test'};
 await db.exec('set role service_role');
 assert.equal((await rpc(db,'tocaqui_device_activate_session',[session,JSON.stringify(card)])).ok,false);
 assert.equal((await rpc(db,'tocaqui_personal_card_action',['adminStatus','TAG-FOREIGN',session,'{}'])).ok,false);
 const bulk=await rpc(db,'tocaqui_device_activate_bulk',[credential,pin,JSON.stringify([card])]);
 assert.equal(bulk.successCount,0);
 await db.exec('reset role');
 assert.equal(await result(db,"select owner_id = $1 and data->>'status'='pending' result from public.tocaqui_admin_qr_cards where id='TAG-FOREIGN'",[other]),true);
});
test('legacy single and batch activation reject incomplete card payload rather than setting active with null destination',async t=>{
 const db=await setup(t);
 await db.exec('set role service_role');
 for(const bad of [{id:'TAG-TEST01',status:'active',functionType:'custom_url'},{id:'TAG-TEST01',status:'active',dynamicUrl:'https://example.test'},{id:'TAG-TEST01',functionType:'custom_url',dynamicUrl:'https://example.test'}]){
  let single;try{single=await rpc(db,'tocaqui_device_activate',[credential,pin,JSON.stringify(bad)])}catch(e){assert.match(e.message,/Invalid/);single={ok:false}}
  assert.equal(single.ok,false);
  const batch=await rpc(db,'tocaqui_device_activate_bulk',[credential,pin,JSON.stringify([bad])]);
  assert.equal(batch.successCount,0);
 }
 await db.exec('reset role');
 assert.equal(await result(db,"select data->>'status' result from public.tocaqui_admin_qr_cards where id='TAG-TEST01'"),'pending');
});
