const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'studio-app.jsx'),'utf8');
const region=src.slice(src.indexOf('const getCutGuideGeometry ='),src.indexOf('// CUT_GUIDES_END'));
const geometry=vm.runInNewContext(region+'; getCutGuideGeometry');
const contrast=require('../studio-identifier-contrast.js');
for(const [type,size,count,radius] of [['plaque-8x8',80,6,3.18],['plaque-10x10',100,4,3.18],['plaque-12x12',120,2,3.18]]){
 test(type+' uses real physical A4 dimensions, exact cut contour and margins',()=>{
  const g=geometry(type);
  assert.equal(g.w,210);assert.equal(g.h,297);assert.equal(g.rects.length,count);
  for(const rect of g.rects){
   assert.equal(rect.width,size);assert.equal(rect.height,size);assert.equal(rect.rx,radius);
   assert.ok(rect.x>=4 && rect.y>=4 && rect.x+rect.width<=206 && rect.y+rect.height<=293);
  }
  if(type==='plaque-10x10'){assert.equal(g.rects[0].x,4);assert.equal(g.rects[0].y,5);assert.equal(g.rects[3].y+size,207);}else if(type==='plaque-8x8'){assert.equal(g.rects[0].x,23);assert.equal(g.rects[0].y,24.5);}else{assert.equal(g.rects[0].x,8);assert.equal(g.rects[0].y,8);assert.equal(g.rects[1].x+size,128);}
  const r=contrast.identifierRegion({format:type,position:'bottom-right',length:10});
  assert.ok(Math.abs(r.cardW-size*96/25.4)<0.001);
 });
}
test('PVC guides unchanged',()=>{const g=geometry('pvc-vertical');assert.equal(g.w,297);assert.equal(g.h,210);assert.equal(g.xs.length,10);assert.equal(g.ys.length,4);});
