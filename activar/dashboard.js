(function(root,factory){var api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TocaquiDashboard=api})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 function verified(c){var r=c&&c.activationReceipt;return !!(c&&c.status==='active'&&c.id===c.trackingCode&&r&&r.requestId&&r.qrTag===c.id&&r.nfcTag===c.id&&['manual','web_nfc'].includes(r.nfcMethod))}
 function filter(cards,kind){return (Array.isArray(cards)?cards:[]).filter(function(c){return kind==='verified'?verified(c):kind==='all'?true:c.status===kind})}
 function summary(cards){var list=Array.isArray(cards)?cards:[];return {total:list.length,pending:filter(list,'pending').length,active:filter(list,'active').length,verified:filter(list,'verified').length}}
 function norm(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()}
 function knownBusinesses(cards,clients,query){
  var q=norm(query);if(q.length<2)return [];
  var map=new Map();
  (Array.isArray(cards)?cards:[]).filter(function(c){return c.status==='active'}).forEach(function(c){
   if(typeof c.placeId!=='string'||c.placeId.length<8||!String(c.businessName||'').trim())return;
   if(!map.has(c.placeId))map.set(c.placeId,{placeId:c.placeId,name:c.businessName,address:c.businessAddress||'',source:'Tarjeta registrada'})
  });
  (Array.isArray(clients)?clients:[]).forEach(function(c){
   var name=String(c.company||c.name||'').trim();
   if(typeof c.placeId!=='string'||c.placeId.length<8||!name||map.has(c.placeId))return;
   map.set(c.placeId,{placeId:c.placeId,name:name,address:c.businessAddress||c.address||'',source:'Cliente registrado'})
  });
  var words=q.split(' ');
  return Array.from(map.values()).filter(function(p){var text=norm(p.name+' '+p.address);return words.every(function(w){return text.includes(w)})}).sort(function(a,b){return norm(a.name).localeCompare(norm(b.name),'es')}).slice(0,6)
 }
 return {verified:verified,summary:summary,filter:filter,knownBusinesses:knownBusinesses,norm:norm}
});
