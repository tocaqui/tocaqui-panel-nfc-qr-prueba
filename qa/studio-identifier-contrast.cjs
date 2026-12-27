const {test}=require('node:test'),assert=require('node:assert/strict');
const {chooseInk,identifierRegion,sourceRegion}=require('../studio-identifier-contrast.js');
const pixels=(...colors)=>new Uint8ClampedArray(colors.flatMap(c=>[...c,255]));
test('identifier ink is pure black on white or light colors and pure white on dark',()=>{
 assert.equal(chooseInk(pixels([255,255,255])).color,'#000000');
 assert.equal(chooseInk(pixels([250,220,150])).color,'#000000');
 assert.equal(chooseInk(pixels([0,0,0])).color,'#ffffff');
 assert.equal(chooseInk(pixels([15,23,42])).color,'#ffffff');
 assert.equal(chooseInk(pixels([255,255,255])).outline,false);
 assert.equal(chooseInk(pixels([0,0,0])).outline,false);
});
test('mixed colors receive a subtle opposite outline; transparent artwork is white-backed',()=>{
 assert.equal(chooseInk(pixels([0,0,0],[255,255,255])).outline,true);
 assert.equal(chooseInk(new Uint8ClampedArray([0,0,0,0])).color,'#000000');
});
test('sample follows the corner, center, reverse, horizontal stretching and print bleed',()=>{
 const top=identifierRegion({format:'10x15',position:'top-left',length:9});
 const bottom=identifierRegion({format:'10x15',position:'bottom-right',length:9});
 assert.ok(top.x<bottom.x&&top.y<bottom.y);
 assert.deepEqual(identifierRegion({format:'10x15',position:'back',length:9}),bottom);
 const center=identifierRegion({format:'10x15',position:'top-center',length:9});
 assert.ok(Math.abs(center.x+center.w/2-center.cardW/2)<0.01);
 const s=sourceRegion(top,1000,1500,100,0),t=sourceRegion(top,1000,1500,110,1);
 assert.ok(s.x>=0&&s.y>=0&&s.w>0&&s.h>0);
 assert.notDeepEqual(s,t);
});
test('optional commercial signature sanitizes print-only text, wraps, supports middle and detects collisions',()=>{
 const {signatureText,signatureFont,signaturePosition,overlap}=require('../studio-identifier-contrast.js');
 assert.equal(signatureText('web','  tocaqui.store  '),'tocaqui.store');
 assert.equal(signatureText('whatsapp','+56 9 1234 5678'),'WhatsApp +56 9 1234 5678');
 assert.equal(signatureText('address','Av. Central\n100'),'Av. Central 100');
 assert.equal(signatureText('unknown','x'),'');
 assert.equal(signatureText('custom','x'.repeat(100)).length,60);
 assert.equal(signatureFont('plaque-10x10',12),7);
 assert.equal(signatureFont('magnet-square',60),6);
 assert.deepEqual(signaturePosition('center-center'),{top:'50%',left:'50%',textAlign:'center',transform:'translateX(-50%) translateY(-50%)'});
 const r=identifierRegion({format:'plaque-10x10',position:'center-center',length:12,wrap:true});
 assert.ok(Math.abs(r.y+r.h/2-r.cardH/2)<.01);
 const rect={left:10,right:50,top:10,bottom:20,width:40,height:10};
 assert.ok(overlap(rect,{...rect,left:40,right:80}));
 assert.equal(overlap(rect,{...rect,left:60,right:100}),false);
});
test('multiple chosen fields group by position, retain individual sizes and use a closer bottom margin',()=>{
 const {signatureGroups,signaturePosition,identifierRegion}=require('../studio-identifier-contrast.js');
 const groups=signatureGroups(['web','email','whatsapp'],{web:'tocaqui.store',email:'info@example.test',whatsapp:'+56 9 1234 5678'},{web:8,email:10,whatsapp:12},{web:'bottom-center',email:'bottom-center',whatsapp:'top-right'});
 assert.equal(groups.length,2);assert.deepEqual(groups[0].lines.map(x=>[x.text,x.size]),[['tocaqui.store',8],['info@example.test',10]]);
 assert.equal(groups[1].position,'top-right');assert.equal(groups[1].lines[0].size,12);
 assert.equal(signaturePosition('bottom-center').bottom,'2%');
 assert.ok(identifierRegion({format:'10x15',position:'bottom-center',length:12,wrap:true,insetY:.02,lineMetrics:[{length:12,fontSize:8},{length:17,fontSize:10}]}).h>20);
});
