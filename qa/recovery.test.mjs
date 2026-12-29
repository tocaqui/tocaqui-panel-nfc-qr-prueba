import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRecoveryLink,readRecoveryFragment,validatePassword,makeRecoveryClient} from '../studio-recovery.mjs';
const url='https://nasdgjalsfxnwymqicio.supabase.co/auth/v1/verify';
const hash='a'.repeat(64);
test('only accepts original project recovery verification links',()=>{
 assert.equal(parseRecoveryLink(url+'?token='+hash+'&type=recovery&redirect_to=https%3A%2F%2Fgo.tocaqui.store%2Frecuperar.html'),hash);
 for(const bad of [url+'?token='+hash+'&type=magiclink','https://evil.example/auth/v1/verify?token='+hash+'&type=recovery',url+'?token='+hash+'&type=recovery&type=magiclink',url+'?token=short&type=recovery','javascript:alert(1)',url.replace('https:','http:')+'?token='+hash+'&type=recovery']){
  assert.equal(parseRecoveryLink(bad),null);
 }
});
test('fragment accepts recovery only, never stores refresh token',()=>{
 assert.equal(readRecoveryFragment('#type=recovery&access_token=abc.def.ghi&refresh_token=secret'),'abc.def.ghi');
 assert.equal(readRecoveryFragment('#type=signup&access_token=abc.def.ghi'),null);
 assert.equal(readRecoveryFragment('#type=recovery&access_token=abc.def.ghi&access_token=other'),null);
});
test('password must match and use at least 12 characters',()=>{
 assert.equal(validatePassword('abc','abc')===null,false);
 assert.equal(validatePassword('abcdefghijkl','abcdefghijkm')===null,false);
 assert.equal(validatePassword('abcdefghijkl','abcdefghijkl'),null);
});
test('client only contacts configured auth host; recovery does not change password',async()=>{
 const requests=[];
 const client=makeRecoveryClient(async (url,options)=>{
  requests.push({url,options});
  return {ok:true,status:200,json:async()=>({access_token:'abc.def.ghi', user:{email:'fixture@example.com'}})};
 });
 await client.request('fixture@example.com');
 const result=await client.verify(hash);assert.equal(result.access_token,'abc.def.ghi');
 assert.equal(requests.length,2);
 assert.match(requests[0].url,/\/auth\/v1\/recover\?redirect_to=/);
 assert.equal(JSON.parse(requests[0].options.body).email,'fixture@example.com');
 assert.deepEqual(JSON.parse(requests[1].options.body),{token_hash:hash,type:'recovery'});
 await client.update('abc.def.ghi','abcdefghijkl');
 assert.equal(requests[2].options.headers.Authorization,'Bearer abc.def.ghi');
 assert.equal(requests[2].options.method,'PUT');
 assert.equal(JSON.parse(requests[2].options.body).password,'abcdefghijkl');
 assert.ok(requests.every(x=>new URL(x.url).hostname==='nasdgjalsfxnwymqicio.supabase.co'));
});
