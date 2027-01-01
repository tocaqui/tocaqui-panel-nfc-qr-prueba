const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path');
let F;try{F=require('../studio-custom-formats.js')}catch{}
test('canonical custom format dimensions and best paper orientation',()=>{
 assert.ok(F,'format engine missing');
 const id=F.encode({widthMm:100,heightMm:180,radiusMm:3.2,faces:1});
 assert.equal(id,'custom-1000x1800-r32-f1');
 const f=F.parse(id);assert.deepEqual(f,{id,widthMm:100,heightMm:180,radiusMm:3.2,faces:1});
 const l=F.layout(id);assert.equal(l.count,2);assert.equal(l.rects.length,2);
 assert.ok(l.rects.every(r=>r.x>=5&&r.y>=5&&r.x+r.width<=l.w-5+1e-6&&r.y+r.height<=l.h-5+1e-6&&r.rx===3.2));
 assert.equal(F.layout(F.encode({widthMm:80,heightMm:80,radiusMm:0,faces:2})).count,6);
 assert.equal(F.layout(F.encode({widthMm:200,heightMm:287,radiusMm:0,faces:1})).count,1);
});
test('rejects malformed, out-of-sheet and non-canonical custom formats',()=>{
 assert.ok(F,'format engine missing');
 for(const x of ['custom-1x1-r0-f1','custom-3000x3000-r0-f1','custom-01000x1800-r0-f1','custom-1000x1800-r501-f1','custom-1000x1800-r0-f3','custom-1000x1800-r0-f1;','custom-1000x1800-r0-f1\n','pvc-horizontal'])assert.equal(F.parse(x),null,x);
 assert.throws(()=>F.encode({widthMm:100,heightMm:180,radiusMm:0,faces:3}));
 assert.throws(()=>F.encode({widthMm:100.05,heightMm:180,radiusMm:0,faces:1}));
});
test('adaptation preserves aspect ratio and selected target',()=>{
 assert.ok(F,'format engine missing');
 assert.equal(F.compatible('plaque-10x10','pvc-vertical'),true);
 assert.equal(F.compatible('pvc-vertical','pvc-horizontal'),true);
 assert.equal(F.compatible('10x15','pvc-horizontal'),true);
 assert.equal(F.compatible('custom-1000x1800-r32-f1','pvc-horizontal'),true);
 assert.deepEqual(F.artworkDimensions('custom-1000x1800-r32-f1'),[1181,2126]);
});

test('every existing or valid future physical format uses the same artwork library',()=>{
 const formats=['pvc-horizontal','pvc-vertical','10x15','plaque-8x8','plaque-10x10','plaque-12x12','magnet-horizontal','magnet-square','custom-1000x1800-r32-f1','custom-850x1100-r0-f2'];
 for(const target of formats) for(const source of [...formats,'legacy-design','']) assert.equal(F.compatible(target,source),true,target+' <- '+source);
 for(const invalid of ['bogus','custom-3000x3000-r0-f1','']) assert.equal(F.compatible(invalid,'pvc-vertical'),false,invalid);
});
