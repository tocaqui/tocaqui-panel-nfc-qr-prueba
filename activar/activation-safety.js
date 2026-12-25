(function(root,factory){var api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TocaquiActivationSafety=api})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 var tagPattern=/^TAG-[A-Z0-9]{5,32}$/;
 function readTag(raw){
  try{
   var u=new URL(String(raw||'').trim());
   if(u.origin!=='https://go.tocaqui.store'||u.username||u.password||u.hash||!['/t/','/t/index.html','/nfc/','/nfc/index.html'].includes(u.pathname))return '';
   var keys=Array.from(u.searchParams.keys()),tag=u.searchParams.get('tag')||'';
   return keys.length===1&&keys[0]==='tag'&&tagPattern.test(tag)?tag:'';
  }catch(e){return ''}
 }
 function proof(card,qrTag,nfcTag,nfcMethod){
  var tag=String(card&&card.trackingCode||'');
  if(!card||card.id!==tag||!tagPattern.test(tag)||qrTag!==tag||nfcTag!==tag||!['manual','web_nfc'].includes(nfcMethod))return null;
  return {qrTag:tag,nfcTag:tag,nfcMethod:nfcMethod}
 }
 function result(pending,cards){
  var card=Array.isArray(cards)&&cards.find(function(c){return c.id===pending.id});
  if(!card)return {kind:'unknown'};
  if(card.status==='active'){
   var r=card.activationReceipt;
   return {kind:r&&r.requestId===pending.requestId&&proof(card,r.qrTag,r.nfcTag,r.nfcMethod)?'confirmed':'conflict',card:card}
  }
  return {kind:card.status==='pending'?'pending':'conflict',card:card}
 }
 return {readTag:readTag,proof:proof,result:result};
});
