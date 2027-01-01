const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {stripTypeScriptTypes}=require('node:module');
const source=fs.readFileSync('supabase/functions/tocaqui-private-workshop/index.ts','utf8').replace(/^import .*?;\r?\n/,'');
const owner='11111111-1111-4111-8111-111111111111',id='custom-1000x1800-r32-f1';
function adapter({valid=true,deleted=false,formatError=false}={}){
 const calls=[];let handler;
 const db={from(table){calls.push(['from',table]);const c={select(){return c},eq(k,v){calls.push(['scope',table,k,v]);return c},gt(){return c},order(){return c},range:async()=>({data:[]}),maybeSingle:async()=>({data:valid?{owner_id:owner,tocaqui_admin_authorized_devices:{revoked_at:deleted?'date':null}}:null}),then(resolve){return Promise.resolve({data:formatError?null:[{id,name:'Formato A'}],error:formatError?{message:'not ready'}:null}).then(resolve)}};return c;},
 rpc:async(fn,p)=>{calls.push(['rpc',fn,p]);return {data:{id,name:p.p_name}}}};
 vm.runInNewContext(stripTypeScriptTypes(source),{createClient:()=>db,Deno:{env:{get:()=> 'fixture'},serve:h=>handler=h},Response,Request,TextEncoder,TextDecoder,crypto,atob,URL,console,setTimeout,clearTimeout});
 return {calls,send:async b=>{const r=await handler(new Request('https://edge.test/',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}));return {status:r.status,body:await r.json()}}};
}
test('format endpoint derives owner from session and rejects anonymous/revoked requests',async()=>{
 for(const options of [{valid:false},{deleted:true}]){
  const a=adapter(options);const r=await a.send({action:'savePrintFormat',session:'a'.repeat(64),id,name:'X',owner_id:'attacker'});assert.equal(r.status,401);assert.ok(!a.calls.some(x=>x[0]==='rpc'));
 }
 const a=adapter();assert.equal((await a.send({action:'savePrintFormat',id,name:'X'})).status,401);
 const r=await a.send({action:'savePrintFormat',session:'a'.repeat(64),id,name:'X',owner_id:'attacker'});
 assert.equal(r.status,200);assert.equal(r.body.format.id,id);
 assert.deepEqual(JSON.parse(JSON.stringify(a.calls.find(x=>x[0]==='rpc'))),['rpc','tocaqui_save_print_format',{p_owner:owner,p_name:'X',p_id:id}]);
});
test('listing formats is scoped and an unavailable format table does not affect old templates',async()=>{
 for(const error of [false,true]){
 const a=adapter({formatError:error}),r=await a.send({action:'listTemplates',session:'a'.repeat(64)});
 assert.equal(r.status,200);assert.deepEqual(r.body.templates,[]);
 assert.equal(r.body.formats===null,error);
 assert.ok(a.calls.some(x=>x[0]==='scope'&&x[1]==='tocaqui_print_formats'&&x[2]==='owner_id'&&x[3]===owner));
 }
});
