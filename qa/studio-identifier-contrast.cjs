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
