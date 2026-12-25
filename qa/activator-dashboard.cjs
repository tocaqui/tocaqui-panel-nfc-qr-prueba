const {test}=require('node:test'),assert=require('node:assert/strict');
let dashboard;try{dashboard=require('../activar/dashboard.js')}catch{}
const id='TAG-ABC123',receipt={requestId:'fixture',qrTag:id,nfcTag:id,nfcMethod:'manual'};
test('dashboard counts inventory honestly and counts only a matching active verification',()=>{
 const cards=[{id,trackingCode:id,status:'active',activationReceipt:receipt},{id:'TAG-ABC456',trackingCode:'TAG-ABC456',status:'active',activationReceipt:receipt},{id:'TAG-ABC789',status:'pending'},{id:'TAG-ABC000',status:'suspended'}];
 assert.deepEqual(dashboard.summary(cards),{total:4,pending:1,active:2,verified:1});
 assert.deepEqual(dashboard.filter(cards,'verified').map(c=>c.id),[id]);
});
test('saved business search is accent insensitive, deduplicated by Place ID and never guesses unknown locations',()=>{
 const cards=[{status:'active',businessName:'Café Álamo',businessAddress:'Colina',placeId:'test-place-001'},{status:'active',businessName:'Café Álamo',placeId:'test-place-001'},{status:'pending',businessName:'Café Falso',placeId:'test-place-002'},{status:'active',businessName:'Café Sin Google'}];
 assert.deepEqual(dashboard.knownBusinesses(cards,[],'cafe alamo').map(x=>x.placeId),['test-place-001']);
 assert.deepEqual(dashboard.knownBusinesses(cards,[],'cafe falso'),[]);
 assert.deepEqual(dashboard.knownBusinesses(cards,[],'sin google'),[]);
});
