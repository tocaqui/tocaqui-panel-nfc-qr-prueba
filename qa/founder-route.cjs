const {test}=require('node:test'),a=require('node:assert/strict');
test('only the original founder slug resolves to the official profile and retains safe deep links',async()=>{
 const {founderDestination}=await import('../identidades/founder-route.mjs');
 a.equal(founderDestination('abraham-gonzalez',''), 'https://perfil.tocaqui.store/');
 a.equal(founderDestination('abraham-gonzalez','#proyectos','nfc'),'https://perfil.tocaqui.store/proyectos?via=nfc');
 a.equal(founderDestination('abraham-gonzalez','#transferencias'),'https://perfil.tocaqui.store/#transferencias');
 a.equal(founderDestination('abraham-gonzalez','#https://external.test','x'),'https://perfil.tocaqui.store/');
 a.equal(founderDestination('kendall-aguilera','#proyectos'),'');
 a.equal(founderDestination('abraham-gonzalez-otro',''),'');
});
