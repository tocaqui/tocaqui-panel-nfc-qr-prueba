const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
test('a versioned appearance asset does not reuse a previous cached stylesheet',async()=>{
 const handlers={};let options;let cacheName;let installed;let fetched=0;
 const req={method:'GET',url:'https://go.tocaqui.store/activar/workflow-structure.css?v=1'};
 const fresh={ok:true,clone(){return this}};
 const cache={addAll(urls){installed=urls;return Promise.resolve()},match(r,o){options=o;return Promise.resolve(o.ignoreSearch?{stale:true}:undefined)},put(){return Promise.resolve()}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../activar/sw.js'),'utf8'),{
  self:{addEventListener:(name,cb)=>handlers[name]=cb,skipWaiting(){}},
  location:{origin:'https://go.tocaqui.store'},URL,caches:{open:async name=>{cacheName=name;return cache}},
  fetch:async()=>{fetched++;return fresh}
 });
 let install;handlers.install({waitUntil:p=>install=p});await install;
 assert.ok(installed.includes('./workflow-structure.css?v=1'));
 assert.ok(installed.includes('../tocaqui-night-grid.css?v=2'));
 assert.match(cacheName,/activador-structure-4/);
 let response;handlers.fetch({request:req,respondWith:p=>response=p});
 assert.equal(await response,fresh);assert.equal(options.ignoreSearch,false);assert.equal(fetched,1);
});
