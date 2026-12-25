const {test}=require('node:test');
const assert=require('node:assert/strict');
let safety;try{safety=require('../activar/activation-safety.js')}catch{}
const tag='TAG-TEST123',card={id:tag,trackingCode:tag,status:'pending'};
const url='https://go.tocaqui.store/t/?tag='+tag;
test('physical codes must be genuine TOCAQUI links, not lookalikes, extra parameters or arbitrary strings',()=>{
 assert.equal(safety.readTag(url),tag);
 assert.equal(safety.readTag('https://go.tocaqui.store/nfc/?tag='+tag),tag);
 for(const bad of ['https://go.tocaqui.store.evil.test/t/?tag='+tag,'http://go.tocaqui.store/t/?tag='+tag,url+'&preview=1',url+'&tag=TAG-OTHER123',url+'#x','https://x.test/?x='+tag,tag,'https://go.tocaqui.store@evil.test/t/?tag='+tag])assert.equal(safety.readTag(bad),'');
});
test('both independent readings must match selected TAG; manual NFC is distinct',()=>{
 assert.equal(safety.proof(card,tag,'TAG-OTHER123','manual'),null);
 assert.equal(safety.proof(card,'',tag,'manual'),null);
 assert.equal(safety.proof(card,tag,tag,'checkbox'),null);
 assert.deepEqual(safety.proof(card,tag,tag,'manual'),{qrTag:tag,nfcTag:tag,nfcMethod:'manual'});
 assert.equal(safety.proof(card,tag,tag,'web_nfc').nfcMethod,'web_nfc');
});
test('recovery confirms only the identical server receipt and refuses another activation',()=>{
 const pending={id:tag,requestId:'6d73a253-5680-4467-a124-0d9de77d87b4'};
 assert.equal(safety.result(pending,[card]).kind,'pending');
 assert.equal(safety.result(pending,[]).kind,'unknown');
 assert.equal(safety.result(pending,[{...card,status:'active'}]).kind,'conflict');
 const active={...card,status:'active',activationReceipt:{requestId:pending.requestId,qrTag:tag,nfcTag:tag,nfcMethod:'manual'}};
 assert.equal(safety.result(pending,[active]).kind,'confirmed');
 assert.equal(safety.result(pending,[{...active,activationReceipt:{...active.activationReceipt,nfcTag:'TAG-OTHER123'}}]).kind,'conflict');
});
