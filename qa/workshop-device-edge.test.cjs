const {test}=require('node:test');
const assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const uid='00000000-0000-4000-8000-000000000001',did='00000000-0000-4000-8000-000000000002',sid='00000000-0000-4000-8000-000000000003';
const token='a'.repeat(64);
function edge(name,db){
 const src=readFileSync(join(__dirname,'../supabase/functions',name,'index.ts'),'utf8').replace(/^import .*?;\r?\n/,'');
 let handler;
 vm.runInNewContext(stripTypeScriptTypes(src),{createClient:()=>db,Deno:{env:{get:()=> 'fixture'},serve:h=>handler=h},Response,Request,TextEncoder,TextDecoder,crypto,atob,URL,console,setTimeout,clearTimeout});
 assert.equal(typeof handler,'function');
 return async(body,bearer)=>{const res=await handler(new Request('https://edge.test/',{method:'POST',headers:{'content-type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},body:JSON.stringify(body)}));return {status:res.status,data:await res.json()}};
}
test('resume rejects stale device before issuing or querying any handoff, general access and Loyalty use same guard',async()=>{
 const calls=[];
 const db={
  from(table){calls.push(['from',table]);assert.equal(table,'tocaqui_admin_authorized_devices');const chain={select:()=>chain,eq:()=>chain,is:()=>chain,maybeSingle:async()=>({data:{id:did,owner_id:uid,revoked_at:null}})};return chain},
  rpc:async(fn,args)=>{calls.push(['rpc',fn,args]);return {data:fn==='tocaqui_workshop_device_assurance'?false:null}}
 };
 const workshop=edge('tocaqui-private-workshop',db);
 const first=await workshop({action:'resume',credential:token});
 assert.equal(first.status,401);assert.equal(first.data.code,'WORKSHOP_REAUTH_REQUIRED');
 assert.deepEqual(calls.map(c=>c.slice(0,2)),[['from','tocaqui_admin_authorized_devices'],['rpc','tocaqui_workshop_device_assurance']]);
 calls.length=0;
 assert.equal((await workshop({action:'listCore',session:token})).status,401);
 assert.deepEqual(calls.map(c=>c.slice(0,2)),[['rpc','tocaqui_workshop_session_assurance']]);
 calls.length=0;
 const loyalty=edge('tocaqui-loyalty',db);
 assert.equal((await loyalty({action:'overview',session:token})).status,401);
 assert.deepEqual(calls.map(c=>c.slice(0,2)),[['rpc','tocaqui_workshop_session_assurance']]);
});
test('pairing uses atomic server claim and never returns a credential when claim rejected',async()=>{
 const calls=[],db={from:()=>{throw Error('Pairing must be atomic')},rpc:async(fn,args)=>{calls.push({fn,args});return {data:{ok:false,error:'Código vencido'}}}};
 const activate=edge('tocaqui-device-activation',db);
 const out=await activate({action:'pair',code:token,label:'Fixture'});
 assert.equal(out.status,403);assert.equal(out.data.credential,undefined);
 assert.equal(calls.length,1);assert.equal(calls[0].fn,'tocaqui_workshop_consume_pairing');
 assert.notEqual(calls[0].args.p_code_hash,token);assert.match(calls[0].args.p_credential_hash,/^[a-f0-9]{64}$/);
});
test('verified owner account establishes trust before issuing a session; failed trust does not mint a session',async()=>{
 const claims=Buffer.from(JSON.stringify({sub:uid,session_id:sid,aal:'aal2'})).toString('base64url');
 const jwt='header.'+claims+'.sig';
 for(const allowed of [false,true]){
 const calls=[];
 const db={
  auth:{getUser:async got=>{assert.equal(got,jwt);return {data:{user:{id:uid,email_confirmed_at:'fixture'}}}}},
  rpc:async(fn,args)=>{calls.push(fn);if(fn==='tocaqui_workshop_trust_device'){assert.equal(args.p_owner,uid);assert.equal(args.p_session,sid);return {data:allowed}}return {data:true}},
  from(table){
   let op='read';const chain={select:()=>chain,eq:()=>chain,limit:()=>chain,
    maybeSingle:async()=>({data:{id:did,owner_id:uid}}),
    insert:()=>{op='insert';calls.push('insert:'+table);return chain},
    delete:()=>{op='delete';calls.push('delete:'+table);return chain},
    single:async()=>({data:table==='tocaqui_admin_authorized_devices'?{id:did}:{expires_at:new Date(Date.now()+7200000).toISOString()}}),
    then:resolve=>resolve({data:null})};return chain
  }
 };
 const out=await edge('tocaqui-private-workshop',db)({action:'accountLogin'},jwt);
 assert.equal(out.status,allowed?200:403);
 assert.equal(calls.includes('insert:tocaqui_admin_device_sessions'),allowed);
 assert.ok(calls.indexOf('tocaqui_workshop_account_assurance')<calls.indexOf('insert:tocaqui_admin_authorized_devices'));
 if(allowed){assert.ok(calls.indexOf('tocaqui_workshop_trust_device')<calls.indexOf('insert:tocaqui_admin_device_sessions'));assert.match(out.data.session,/^[a-f0-9]{64}$/);assert.ok(out.data.expiresIn<=7200)}
 else {assert.ok(calls.includes('delete:tocaqui_admin_authorized_devices'));assert.equal(out.data.session,undefined)}
 }
});
test('every privileged workshop action denies missing or revoked session before any business table read or write',async()=>{
 const src=readFileSync(join(__dirname,'../supabase/functions/tocaqui-private-workshop/index.ts'),'utf8');
 const actions=Array.from(new Set([...src.matchAll(/action==="([^"]+)"/g)].map(m=>m[1]).concat(['createBatchReservation','manageReservation','manageBatch']))).filter(a=>!['accountLogin','login','resume','claimActivationHandoffFast'].includes(a));
 assert.ok(actions.length>25);
 const calls=[];
 const db={from:()=>{throw Error('private table accessed')},rpc:async(fn)=>{calls.push(fn);assert.equal(fn,'tocaqui_workshop_session_assurance');return {data:null}}};
 const workshop=edge('tocaqui-private-workshop',db);
 for(const action of actions){
  assert.equal((await workshop({action})).status,401,action+' missing session');
  assert.equal((await workshop({action,session:token,ownerId:uid})).status,401,action+' revoked session');
 }
 assert.equal(calls.length,actions.length);
});
