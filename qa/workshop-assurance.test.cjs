const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const fs=require('fs');
test('account assurance verifies matching live session, AAL2 and excludes public access',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
 create table auth.sessions(id uuid primary key,user_id uuid,not_after timestamptz,aal text);
 create table auth.mfa_factors(id uuid default gen_random_uuid(),user_id uuid,status text,factor_type text);
 insert into auth.sessions values('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002',null,'aal1');`);
 await db.exec(fs.readFileSync(require('path').join(__dirname,'../supabase/migrations/20270101041000_workshop_account_assurance.sql'),'utf8'));
 const call=async(aal='aal1',owner='00000000-0000-0000-0000-000000000002')=>(await db.query('select public.tocaqui_workshop_account_assurance($1::uuid,$2::uuid,$3::text) as ok',[owner,'00000000-0000-0000-0000-000000000001',aal])).rows[0].ok;
 assert.equal(await call(),true);
 await db.exec("insert into auth.mfa_factors(user_id,status,factor_type) values ('00000000-0000-0000-0000-000000000002','unverified','totp')");
 assert.equal(await call(),true);
 await db.exec("update auth.mfa_factors set status='verified'");
 assert.equal(await call(),false);
 assert.equal(await call('aal2'),false);
 await db.exec("update auth.sessions set aal='aal2'");
 assert.equal(await call(),false);
 assert.equal(await call('aal2'),true);
 assert.equal(await call('aal2','00000000-0000-0000-0000-000000000003'),false);
 await db.exec("set role service_role"); assert.equal(await call('aal2'),true);await db.exec("reset role");
 for (const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(call('aal2'),/permission denied/);await db.exec('reset role');}
 await db.exec("update auth.sessions set not_after=now()-interval '1 minute'");assert.equal(await call('aal2'),false);
});
