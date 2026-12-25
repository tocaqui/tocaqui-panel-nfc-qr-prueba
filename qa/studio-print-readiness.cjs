const {test}=require('node:test');
const assert=require('node:assert/strict');
const {waitForPrintImages}=require('../studio-print-readiness.js');
class Img extends EventTarget {
 constructor({src='https://example.com/img.png',complete=false,naturalWidth=0}={}){super();this.src=src;this.complete=complete;this.naturalWidth=naturalWidth;}
 getAttribute(){return this.src;}
}
test('print preflight resolves loaded images and rejects an empty QR or broken image',async()=>{
 await waitForPrintImages([new Img({complete:true,naturalWidth:250})],50);
 await assert.rejects(waitForPrintImages([new Img({src:''})],50),/imagen|QR/i);
 await assert.rejects(waitForPrintImages([new Img({complete:true,naturalWidth:0})],50),/imagen|QR/i);
});
test('slow print image must finish or timeout; an error never counts as ready',async()=>{
 const a=new Img();setTimeout(()=>{a.complete=true;a.naturalWidth=100;a.dispatchEvent(new Event('load'))},5);
 await waitForPrintImages([a],50);
 const b=new Img();setTimeout(()=>b.dispatchEvent(new Event('error')),5);
 await assert.rejects(waitForPrintImages([b],50),/imagen/i);
 await assert.rejects(waitForPrintImages([new Img()],15),/imagen|tiempo/i);
});
