const {chromium,webkit}=require('playwright');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const clients=[{id:'c1',name:'Ana Demo',company:'Local Alfa'},{id:'c2',name:'Luis Demo',company:'Local Beta'}];
const cards=[{id:'TAG-DEMO01',trackingCode:'TAG-DEMO01',serialNumber:1,batchId:'lot1',batchName:'Lote pruebas',clientId:'c1',status:'active',businessName:'Local Alfa',dynamicUrl:'https://example.com/alfa',history:[]},{id:'TAG-DEMO02',trackingCode:'TAG-DEMO02',serialNumber:2,batchId:'lot1',batchName:'Lote pruebas',clientId:'c2',status:'pending',businessName:'Local Beta',history:[]}];
async function fixture(t,width,theme,failTemplates=false,allowPrint=false,delayVendor=0,fixtureCards=cards,fixtureTemplates=[{id:"design1",name:"Diseño prueba",category:"pvc-horizontal"}],fixtureBatches=[]){
 const browser=process.env.STUDIO_WEBKIT==='1'?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:width>=1000?960:760},isMobile:width<1000,hasTouch:width<1000,serviceWorkers:'block'});let failed=failTemplates;const errors=[],actions=[],requests=[],payloads=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>requests.push(r.url()));
 await page.addInitScript(theme=>{localStorage.setItem('tocaqui.appearance',theme);localStorage.setItem('tocaqui_device_credential_v1','a'.repeat(64))},theme);
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile()){if(delayVendor&&u.pathname==='/vendor.js')await new Promise(resolve=>setTimeout(resolve,delayVendor));return r.fulfill({path:f})}}
  if(u.hostname==='unpkg.com'&&u.pathname.includes('babel'))return r.fulfill({path:process.env.BABEL_FIXTURE,contentType:'text/javascript'});
  if(u.hostname==='cdn.tailwindcss.com')return r.fulfill({path:process.env.TAILWIND_FIXTURE,contentType:'text/javascript'});
  if(u.hostname.endsWith('supabase.co')){
   const p=r.request().postDataJSON();actions.push(p.action);payloads.push(p);
   let o={ok:true};
   if(p.action==='resume')o={ok:true,session:'b'.repeat(64)};
   if(p.action==='listCore')o={ok:true,cards:fixtureCards,clients};
   if(p.action==='listTemplates'){if(failed)return r.fulfill({status:503,json:{error:'Fixture sin biblioteca'}});o={ok:true,templates:fixtureTemplates}}
   if(p.action==='saveOne'&&p.kind==='templates'){const idx=fixtureTemplates.findIndex(t=>t.id===p.item.id);if(idx<0)fixtureTemplates.push(p.item);else fixtureTemplates[idx]=p.item;o={ok:true,item:p.item};}
   if(p.action==='listBatches')o={ok:true,batches:fixtureBatches};
   if(p.action==='manageReservation'&&p.operation==='issue'){
    const index=fixtureBatches.findIndex(b=>b.batchId===p.batchId);
    assert.ok(index>=0); const batch={...fixtureBatches[index],reserved:false,revision:2};fixtureBatches[index]=batch;
    const emitted=Array.from({length:batch.quantity},(_,i)=>({id:'TAG-ISSUE'+i,trackingCode:'TAG-ISSUE'+i,serialNumber:'TQ-'+String(100+i).padStart(6,'0'),batchId:batch.batchId,batchName:batch.name,productType:batch.productType,status:'pending'}));
    fixtureCards.push(...emitted);o={ok:true,batch,cards:emitted};
   }
   if(p.action==='analytics')o={ok:true,scans:7,activations:1,dailyScans:{},perCard:{}};
   if(p.action==='googlePlacesStatus')o={ok:true,configured:true};
   if(p.action==='markCardsExposed')o={ok:true,count:p.cardIds.length};
   return r.fulfill({json:o});
  }
  return r.abort();
 });
 const started=Date.now();await page.goto('https://workshop.test/',{waitUntil:delayVendor?'commit':'domcontentloaded'});
 if(delayVendor){await page.getByText('Abriendo TOCAQUI Studio',{exact:true}).waitFor({timeout:1500});assert.equal(await page.evaluate(()=>typeof window.React),'undefined');}
 await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor({timeout:20000});
 const startupMs=Date.now()-started;t.after(()=>{assert.deepEqual(errors,[]);assert.ok(!actions.some(a=>['save','patchCard','delete','activate','createBatchReservation',...(allowPrint?[]:['markCardsExposed'])].includes(a)),actions.join(','))});
 async function nav(label){if(width<768){await page.getByRole('navigation',{name:'Accesos rápidos'}).getByRole('button',{name:'Más',exact:true}).click();}await page.locator('.tocaqui-sidebar').getByRole('button',{name:label,exact:true}).click();}
 return {page,nav,actions,requests,payloads,startupMs,recover:()=>{failed=false;}};
}

test('mobile print is four ordered screens, preview only after selecting cards, no clipping',async t=>{
 for(const width of [320,390,414]){
  const {page,nav,actions,payloads}=await fixture(t,width,'dark',false,true);
  await nav('Estudio Impresión A4');
  const root=page.locator('.studio-print-workflow');
  const steps=root.getByRole('navigation',{name:'Pasos de impresión'});
  assert.equal(await steps.isVisible(),true,'mobile stepper must be visible');
  assert.equal(await root.getAttribute('data-mobile-print-stage'),'format');
  assert.equal(await root.locator('.studio-format-grid').isVisible(),true);
  assert.equal(await root.locator('.studio-print-direct').isVisible(),false);
  assert.equal(await root.locator('.studio-paper-stage').isVisible(),false);
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/format-'+width+'.png'});
  await root.getByRole('button',{name:'Siguiente: tarjetas'}).click();
  assert.equal(await root.getAttribute('data-mobile-print-stage'),'selection');
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/selection-'+width+'.png'});
  await root.getByRole('button',{name:'Selección directa',exact:true}).click();
  await root.getByRole('button',{name:/Seleccionar todas/}).click();
  assert.equal(await root.locator('.studio-paper-stage').isVisible(),false,'selecting cards must not jump ahead');
  await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
  assert.equal(await root.getAttribute('data-mobile-print-stage'),'adjust');
  assert.equal(await root.locator('.studio-paper-stage').isVisible(),true);
  assert.equal(await root.locator('.studio-print-adjustments').isVisible(),true);
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/adjust-'+width+'.png'});
  const count=await root.locator('#print-area-wrapper .print-page-a4').count();
  assert.ok(count>0);
  await root.getByRole('button',{name:'Siguiente: revisar'}).click();
  assert.equal(await root.getAttribute('data-mobile-print-stage'),'review');
  assert.equal(await root.locator('.studio-print-adjustments').isVisible(),false);
  assert.equal(await root.locator('#print-area-wrapper .print-page-a4').count(),count);
  assert.ok(await root.getByRole('button',{name:/^Imprimir ANVERSO/}).isVisible());
  const geo=await root.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,doc:document.documentElement.scrollWidth,viewport:innerWidth,paper:e.querySelector('.studio-paper-scroll').clientWidth,first:e.querySelector('.a4-sheet-preview').getBoundingClientRect().width}));
  const navigation=await root.evaluate(e=>{const step=e.querySelector('#studio-print-stepper').getBoundingClientRect(),footer=e.querySelector('.studio-mobile-print-footer').getBoundingClientRect(),header=document.querySelector('.app-shell-header').getBoundingClientRect(),bottom=document.querySelector('.tq-mobile-nav').getBoundingClientRect();return {stepTop:step.top,headerBottom:header.bottom,footerBottom:footer.bottom,bottomTop:bottom.top,footerTop:footer.top}});
  assert.ok(navigation.stepTop>=navigation.headerBottom-1,JSON.stringify(navigation));
  assert.ok(navigation.footerBottom<=navigation.bottomTop+1&&navigation.footerTop>=navigation.headerBottom,JSON.stringify(navigation));
  assert.ok(geo.scroll<=geo.width+2&&geo.doc<=geo.viewport+2,JSON.stringify(geo));
  assert.ok(geo.first<=geo.paper+2,JSON.stringify(geo));
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/mobile-print-'+width+'.png'});
  assert.equal(actions.filter(x=>x==='markCardsExposed').length,0);
  await page.evaluate(()=>{window.print=()=>{window.__mobilePrinted=true; window.dispatchEvent(new Event('afterprint'))}});
  await root.getByRole('button',{name:/^Imprimir ANVERSO/}).click();
  await page.waitForFunction(()=>window.__mobilePrinted===true);
  assert.equal(actions.filter(x=>x==='markCardsExposed').length,1);
  assert.equal(payloads.find(x=>x.action==='markCardsExposed').cardIds.length,2);
  await steps.getByRole('button',{name:'2 Tarjetas'}).click();
  assert.equal(await root.locator('#print-area-wrapper .print-page-a4').count(),count,'selection survives navigation');
  await page.close();
 }
});
for(const width of [390,1280])test('mixed lots preserve four 10cm and two 8cm pieces on one physical A4 at '+width+'px',async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-BIG'+i,trackingCode:'TAG-BIG'+i,serialNumber:i+1,batchId:'big',productType:'plaque-10x10'}));
 const small=Array.from({length:3},(_,i)=>({...cards[0],id:'TAG-SMALL'+i,trackingCode:'TAG-SMALL'+i,serialNumber:11+i,batchId:'small',batchName:'Lote 8 cm',productType:'plaque-8x8'}));
 const {page,nav,actions,payloads}=await fixture(t,width,'dark',false,true,0,[...big,...small],[{id:'design8',name:'Diseño 8 cm',category:'plaque-8x8'}]);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 if(width<768){await root.getByRole('button',{name:'Siguiente: tarjetas'}).click(); await root.getByRole('button',{name:'Selección directa',exact:true}).click();}
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const complement=root.getByRole('region',{name:'Lote complementario'});
 assert.equal(await complement.isVisible(),true,'other lot remains visible in direct mode');
 await complement.getByRole('button',{name:'Agregar otro lote',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Agregar otro lote'});
 await dialog.getByRole('button',{name:/Lote 8 cm/}).click();
 await dialog.getByRole('button',{name:/Diseño 8 cm/}).click();
 await dialog.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 assert.equal(await complement.getByRole('button',{name:'Editar lote complementario',exact:true}).isVisible(),true);
 if(width<768){await root.getByRole('button',{name:'Por lote y diseño',exact:true}).click();
 assert.equal(await complement.isVisible(),true);
 await root.getByRole('button',{name:'Selección directa',exact:true}).click();
 assert.equal(await complement.getByRole('button',{name:'Editar lote complementario',exact:true}).isVisible(),true);
 await root.getByRole('button',{name:'Siguiente: ajustes'}).click();}
 await root.getByRole('button',{name:'Rectas',exact:true}).click();
 if(width<768)await root.getByRole('button',{name:'Siguiente: revisar'}).click();
 assert.equal(await root.getByRole('button',{name:/Franja inferior · 2 placas/}).isVisible(),true,'review retains the quick second-lot editor');
 const sheet=root.locator('.a4-sheet-preview').first();
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);
 assert.equal(await sheet.locator('.card-plaque-8x8').count(),2);
 assert.equal(await root.locator('.a4-sheet-preview').count(),1);
 assert.equal(await sheet.locator('.sheet-cut-guides rect').count(),12);
 await page.emulateMedia({media:'print'});
 const geometry=await page.locator('#print-area-wrapper .print-page-a4').evaluate(e=>{const b=e.getBoundingClientRect();return [...e.querySelectorAll('.card-plaque-8x8')].map(c=>{const r=c.getBoundingClientRect();return [(r.x-b.x)*25.4/96,(r.y-b.y)*25.4/96,r.width*25.4/96,r.height*25.4/96]})});
 assert.equal(geometry.length,2);for(const [x,y,w,h] of geometry)assert.ok(x>=4&&x+w<=206&&y>=209&&y+h<=293&&Math.abs(w-80)<.2&&Math.abs(h-80)<.2,JSON.stringify(geometry));
 const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});
 assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
 await page.emulateMedia({media:'screen'});
 await page.evaluate(()=>{window.print=()=>{window.__mobilePrinted=true;window.dispatchEvent(new Event('afterprint'))}});
 await root.getByRole('button',{name:/Imprimir ANVERSO/}).filter({visible:true}).first().click();
 await page.waitForFunction(()=>window.__mobilePrinted===true);
 assert.deepEqual(payloads.filter(p=>p.action==='markCardsExposed').map(p=>p.cardIds),[[...big.map(q=>q.id),small[0].id,small[1].id].sort()]);
});

test('mixed sheet can be configured before the base lot and changed without leaving print',async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-QUICK-BIG'+i,trackingCode:'TAG-QUICK-BIG'+i,serialNumber:i+1,batchId:'big',productType:'plaque-10x10'}));
 const small=Array.from({length:3},(_,i)=>({...cards[0],id:'TAG-QUICK-SMALL'+i,trackingCode:'TAG-QUICK-SMALL'+i,serialNumber:11+i,batchId:'small',batchName:'Lote 8 cm',productType:'plaque-8x8'}));
 const templates=[{id:'design8',name:'Diseño 8 cm',category:'plaque-8x8',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgcqsAIgYIBQAUNgMhPM/R+QAAAABJRU5ErkJggg=='},{id:'base-a',name:'Diseño base A',category:'plaque-10x10',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGO4pCEHRAwQCgAhfgRhMGpUrQAAAABJRU5ErkJggg=='},{id:'base-b',name:'Diseño base alternativo',category:'plaque-10x10',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGOQ26cBRAwQCgAcVgQReZkbMwAAAABJRU5ErkJggg=='}];
 const {page,nav,actions,payloads}=await fixture(t,390,'dark',false,true,0,[...big,...small],templates);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow'),quick=root.getByRole('region',{name:'Composición rápida A4'});
 assert.equal(await quick.isVisible(),true);
 await quick.getByRole('button',{name:'Preparar segundo lote'}).click();
 await page.getByRole('dialog',{name:'Composición mixta'}).getByRole('button',{name:'Usar placas 10 × 10 y 8 × 8'}).click();
 let dialog=page.getByRole('dialog',{name:'Agregar otro lote'});
 await dialog.getByRole('button',{name:/Lote 8 cm/}).click();
 await dialog.getByRole('button',{name:/Diseño 8 cm/}).click();
 await dialog.getByRole('button',{name:'Preparar 2 placas'}).click();
 assert.equal(await root.locator('.a4-sheet-preview').count(),0,'no physical sheet until base is selected');
 assert.equal(await quick.getByText('2 placas preparadas').isVisible(),true);
 await quick.getByRole('button',{name:'Cambiar diseño base'}).click();
 await page.getByRole('dialog',{name:'Diseño base'}).getByRole('button',{name:'Diseño base A',exact:true}).click();
 await quick.getByRole('button',{name:'Elegir lote base'}).click();
 await root.getByRole('button',{name:'Selección directa',exact:true}).click();
 await root.getByRole('button',{name:/Seleccionar todas/}).click();
 await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 await root.getByRole('button',{name:'Rectas',exact:true}).click();
 await root.getByRole('button',{name:'Siguiente: revisar'}).click();
 const sheet=root.locator('.a4-sheet-preview').first();
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);
 assert.equal(await sheet.locator('.card-plaque-8x8').count(),2);
 const baseArtwork=sheet.locator('.card-plaque-10x10 .print-artwork-img img').first();
 const secondaryArtwork=sheet.locator('.card-plaque-8x8 .print-artwork-img img').first();
 await baseArtwork.waitFor(); await secondaryArtwork.waitFor();
 const baseSrc=await baseArtwork.getAttribute('src'),secondarySrc=await secondaryArtwork.getAttribute('src');
 await quick.getByRole('button',{name:'Cambiar formato'}).click();
 await page.getByRole('dialog',{name:'Formato de impresión'}).getByRole('button',{name:'Cancelar'}).click();
 assert.equal(await root.getAttribute('data-mobile-print-stage'),'review');
 await quick.getByRole('button',{name:'Cambiar diseño base'}).click();
 await page.getByRole('dialog',{name:'Diseño base'}).getByRole('button',{name:'Diseño base alternativo',exact:false}).click();
 await quick.getByRole('button',{name:'Preparar segundo lote'}).click();
 dialog=page.getByRole('dialog',{name:'Agregar otro lote'});
 await dialog.getByRole('button',{name:'Cancelar'}).click();
 assert.equal(await root.getAttribute('data-mobile-print-stage'),'review');
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);
 assert.equal(await sheet.locator('.card-plaque-8x8').count(),2);
 assert.equal(await sheet.locator('.sheet-cut-guides rect').count(),12);
 assert.equal(await quick.getByText('Diseño base alternativo',{exact:true}).isVisible(),true);
 await page.waitForFunction(previous=>document.querySelector('.a4-sheet-preview .card-plaque-10x10 .print-artwork-img img')?.getAttribute('src')!==previous,baseSrc);
 assert.equal(await secondaryArtwork.getAttribute('src'),secondarySrc,'second lot retains its own template');
 assert.equal(actions.filter(x=>x==='markCardsExposed').length,0);
 await page.evaluate(()=>{window.print=()=>{window.__mobilePrinted=true;window.dispatchEvent(new Event('afterprint'))}});
 await root.getByRole('button',{name:/Imprimir ANVERSO/}).filter({visible:true}).first().click();
 await page.waitForFunction(()=>window.__mobilePrinted===true);
 assert.deepEqual(payloads.filter(p=>p.action==='markCardsExposed').map(p=>p.cardIds),[[...big.map(q=>q.id),small[0].id,small[1].id].sort()]);
});

test('quick format and design can update an assigned composition without changing its TAGs',async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-COMP'+i,trackingCode:'TAG-COMP'+i,serialNumber:i+1,batchId:'main',batchName:'Principal 10 cm',productType:'plaque-10x10'}));
 const templates=[{id:'design8',name:'Diseño 8 cm',category:'plaque-8x8',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgcqsAIgYIBQAUNgMhPM/R+QAAAABJRU5ErkJggg=='},{id:'base-a',name:'Diseño base A',category:'plaque-10x10',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGO4pCEHRAwQCgAhfgRhMGpUrQAAAABJRU5ErkJggg=='},{id:'base-b',name:'Diseño base alternativo',category:'plaque-10x10',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGOQ26cBRAwQCgAcVgQReZkbMwAAAABJRU5ErkJggg=='}];
 const {page,nav,actions}=await fixture(t,1280,'dark',false,false,0,big,templates);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow'),quick=root.getByRole('region',{name:'Composición rápida A4'});
 await quick.getByRole('button',{name:'Cambiar formato'}).click();
 await page.getByRole('dialog',{name:'Formato de impresión'}).getByRole('button',{name:/Placa 10 × 10/}).click();
 await quick.getByRole('button',{name:'Cambiar diseño base'}).click();
 await page.getByRole('dialog',{name:'Diseño base'}).getByRole('button',{name:'Diseño base A',exact:true}).click();
 await root.locator('.studio-print-lots input[type=number]').fill('4');
 await root.getByRole('button',{name:/Asignar a 4 TAG/}).click();
 const sheet=root.locator('.a4-sheet-preview').first(),base=sheet.locator('.card-plaque-10x10');
 assert.equal(await base.count(),4);
 const ids=await base.locator('[data-identifier-ink]').allTextContents();
 const before=await base.locator('.print-artwork-img img').first().getAttribute('src');
 await quick.getByRole('button',{name:'Cambiar diseño base'}).click();
 let dialog=page.getByRole('dialog',{name:'Diseño base'});
 await dialog.getByRole('checkbox',{name:/Aplicar también a las 4 piezas/}).check();
 await dialog.getByRole('button',{name:'Diseño base alternativo',exact:true}).click();
 await page.waitForFunction(previous=>document.querySelector('.a4-sheet-preview .card-plaque-10x10 .print-artwork-img img')?.getAttribute('src')!==previous,before);
 assert.deepEqual(await base.locator('[data-identifier-ink]').allTextContents(),ids);
 assert.equal(await base.count(),4);assert.ok(!actions.includes('markCardsExposed'));
});

for(const width of [390,1280])test('QR movement is independent for both lots and a selected card saves its own position at '+width,async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-QR-BIG'+i,trackingCode:'TAG-QR-BIG'+i,serialNumber:i+1,batchId:'big',productType:'plaque-10x10'}));
 const small=Array.from({length:2},(_,i)=>({...cards[0],id:'TAG-QR-SMALL'+i,trackingCode:'TAG-QR-SMALL'+i,serialNumber:11+i,batchId:'small',batchName:'Lote 8 cm',productType:'plaque-8x8'}));
 const {page,nav,actions}=await fixture(t,width,'dark',false,false,0,[...big,...small],[{id:'base',name:'Diseño base',category:'plaque-10x10'},{id:'small',name:'Diseño pequeño',category:'plaque-8x8'}]);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 if(width<768){await root.getByRole('button',{name:'Siguiente: tarjetas'}).click();await root.getByRole('button',{name:'Selección directa',exact:true}).click();}
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 await root.getByRole('button',{name:'Agregar otro lote',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Agregar otro lote'});
 await dialog.getByRole('button',{name:/Lote 8 cm/}).click();
 await dialog.getByRole('button',{name:/Diseño pequeño/}).click();
 await dialog.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 if(width<768)await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 const sheet=root.locator('.a4-sheet-preview').first(),base=sheet.locator('.card-plaque-10x10'),extra=sheet.locator('.card-plaque-8x8');
 const coords=async group=>group.locator('[data-signature-obstacle="qr"]').evaluateAll(nodes=>nodes.map(n=>[n.style.left,n.style.top]));
 async function drag(card,dx,dy){
  const qr=card.locator('[data-signature-obstacle="qr"]');await qr.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));const b=await qr.boundingBox();
  if(width<768){const cdp=await page.context().newCDPSession(page);const x=b.x+b.width/2,y=b.y+b.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/6,y:y+dy*i/6}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}else{await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+dx,b.y+b.height/2+dy,{steps:6});await page.mouse.up();}
 }
 const oldBase=await coords(base),oldExtra=await coords(extra);
 await drag(extra.first(),16,-12);
 const movedExtra=await coords(extra);
 assert.notDeepEqual(movedExtra,oldExtra,'supplement QR must move directly without selecting a card');
 assert.deepEqual(movedExtra[0],movedExtra[1]);
 assert.deepEqual(await coords(base),oldBase,'supplement must not move base');
 await drag(base.first(),-12,16);
 const movedBase=await coords(base);assert.notDeepEqual(movedBase,oldBase);
 assert.deepEqual(await coords(extra),movedExtra);
 // Clicking the artwork selects the specific card; moving its QR does not affect its neighbours.
 await extra.first().evaluate(e=>e.scrollIntoView({block:'center'}));await extra.first().click({position:{x:8,y:8}});
 await page.getByRole('button',{name:'Guardar posición individual'}).waitFor({timeout:3000});
 await drag(extra.first(),-10,15);
 const individual=await coords(extra);assert.notDeepEqual(individual[0],movedExtra[0]);assert.deepEqual(individual[1],movedExtra[1]);
 await page.getByRole('button',{name:'Guardar posición individual'}).click();
 assert.deepEqual(await coords(extra),individual);
 await extra.first().evaluate(e=>e.scrollIntoView({block:'center'}));await extra.first().click({position:{x:8,y:8}});await drag(extra.first(),5,5);await page.locator('.studio-qr-quick').getByRole('button',{name:'Cancelar',exact:true}).click();assert.deepEqual(await coords(extra),individual,'cancel restores the saved individual position');
 const print=root.locator('#print-area-wrapper .card-plaque-8x8');
 assert.deepEqual(await coords(print),individual,'actual print uses the saved positions');
 await page.reload();await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor({timeout:20000});await nav('Estudio Impresión A4');
 // Durable individual setting is keyed by card, format and design, not a mutation of the original QR.
 const saved=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('tocaqui_print_qr_individual_v1')||'{}')));
 assert.equal(saved.length,1);assert.ok(saved[0].x!==undefined&&saved[0].y!==undefined);
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 if(width<768){await root.getByRole('button',{name:'Siguiente: tarjetas'}).click();await root.getByRole('button',{name:'Selección directa',exact:true}).click();}
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 await root.getByRole('button',{name:'Agregar otro lote',exact:true}).click();
 const restored=page.getByRole('dialog',{name:'Agregar otro lote'});
 await restored.getByRole('button',{name:/Lote 8 cm/}).click();
 await restored.getByRole('button',{name:/Diseño pequeño/}).click();
 await restored.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 if(width<768)await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 assert.deepEqual(await coords(extra),individual,'both positions restored when the same sheet is composed again');
 await extra.first().evaluate(e=>e.scrollIntoView({block:'center'}));await extra.first().click({position:{x:8,y:8}});
 await page.getByRole('button',{name:'Usar posición del lote'}).click();
 assert.deepEqual(await coords(extra),movedExtra,'reset only removes individual override');
 assert.ok(!actions.some(a=>['save','patchCard','markCardsExposed'].includes(a)));
});

for(const width of [390,1280])test('one QR editor handles each lot and an individual card with cancel and explicit save at '+width,async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-EDITOR-BIG'+i,trackingCode:'TAG-EDITOR-BIG'+i,serialNumber:i+1,batchId:'big',productType:'plaque-10x10'}));
 const small=Array.from({length:2},(_,i)=>({...cards[0],id:'TAG-EDITOR-SMALL'+i,trackingCode:'TAG-EDITOR-SMALL'+i,serialNumber:11+i,batchId:'small',batchName:'Lote 8 cm',productType:'plaque-8x8'}));
 const {page,nav,actions}=await fixture(t,width,'dark',false,false,0,[...big,...small],[{id:'base',name:'Diseño base',category:'plaque-10x10',printQrLayout:{position:{x:40,y:40},size:75}},{id:'small',name:'Diseño pequeño',category:'plaque-8x8'}]);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow'),quick=root.getByRole('region',{name:'Composición rápida A4'});
 await quick.getByRole('button',{name:'Preparar segundo lote'}).click();
 await page.getByRole('dialog',{name:'Composición mixta'}).getByRole('button',{name:'Usar placas 10 × 10 y 8 × 8'}).click();
 const add=page.getByRole('dialog',{name:'Agregar otro lote'});
 await add.getByRole('button',{name:/Lote 8 cm/}).click();
 await add.getByRole('button',{name:/Diseño pequeño/}).click();
 await add.getByRole('button',{name:'Preparar 2 placas'}).click();
 await quick.getByRole('button',{name:'Elegir lote base'}).click();
 if(width<768){await root.getByRole('button',{name:'Selección directa',exact:true}).click();}
 await root.getByRole('button',{name:/Seleccionar todas/}).click();
 if(width<768){await root.getByRole('button',{name:'Siguiente: ajustes'}).click();await root.getByRole('button',{name:'Siguiente: revisar'}).click();}
 const sheet=root.locator('.a4-sheet-preview').first(),base=sheet.locator('.card-plaque-10x10'),extra=sheet.locator('.card-plaque-8x8');
 const coords=async group=>group.locator('[data-signature-obstacle="qr"]').evaluateAll(nodes=>nodes.map(n=>[n.style.left,n.style.top]));
 const sizes=async group=>group.locator('[data-signature-obstacle="qr"] img').evaluateAll(nodes=>nodes.map(n=>parseFloat(n.style.width)));
 const beforeBase=await coords(base),beforeExtra=await coords(extra),initialBaseSizes=await sizes(base),initialExtraSizes=await sizes(extra);
 const open=async()=>{await quick.getByRole('button',{name:'Editar QR'}).click({timeout:3000});return page.getByRole('dialog',{name:'Editor de posición QR'});};
 let editor=await open();await editor.getByRole('button',{name:'Segundo lote',exact:true}).click();
 const qr=editor.locator('[data-signature-obstacle="qr"]');await qr.waitFor();
 const before=await qr.evaluate(n=>[n.style.left,n.style.top]);
 const slider=editor.getByRole('slider',{name:'Tamaño del QR'});
 await editor.getByRole('button',{name:'Agrandar QR'}).click({timeout:2000});
 assert.equal(Number(await slider.inputValue()),initialExtraSizes[0]+5);
 assert.deepEqual(await sizes(extra),initialExtraSizes,'size draft does not affect sheet');
 await editor.getByRole('button',{name:'Encoger QR'}).click();
 assert.equal(Number(await slider.inputValue()),initialExtraSizes[0]);
 const b=await qr.boundingBox();
 if(width<768){
  const cdp=await page.context().newCDPSession(page),x=b.x+b.width/2,y=b.y+b.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*3,y:y-i}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
 }else{await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+15,b.y+b.height/2-5,{steps:5});await page.mouse.up();}
 assert.notDeepEqual(await qr.evaluate(n=>[n.style.left,n.style.top]),before,'large editor supports dragging directly');
 await slider.fill('120');
 assert.deepEqual(await sizes(extra),initialExtraSizes,'size draft remains isolated until save');
 assert.deepEqual(await coords(extra),beforeExtra,'sheet remains unchanged until save');
 await editor.getByRole('button',{name:'Cancelar',exact:true}).click();
 assert.deepEqual(await coords(extra),beforeExtra);assert.deepEqual(await sizes(extra),initialExtraSizes);
 editor=await open();await editor.getByRole('button',{name:'Segundo lote',exact:true}).click();
 await editor.getByRole('button',{name:'Desplazar QR a la derecha'}).click();
 await editor.getByRole('slider',{name:'Tamaño del QR'}).fill('105');
 await editor.getByRole('button',{name:'Lote base',exact:true}).click();
 await editor.getByRole('slider',{name:'Tamaño del QR'}).fill('95');
 await editor.getByRole('button',{name:'Desplazar QR hacia abajo'}).click();
 assert.equal(await editor.getByText('2 ajustes pendientes de guardar').isVisible(),true);
 assert.deepEqual(await coords(base),beforeBase);
 assert.deepEqual(await coords(extra),beforeExtra);
 await editor.getByRole('button',{name:'Guardar cambios',exact:true}).click();
 const savedExtra=await coords(extra);assert.notDeepEqual(savedExtra,beforeExtra);assert.deepEqual(savedExtra[0],savedExtra[1]);
 const savedBase=await coords(base);assert.notDeepEqual(savedBase,beforeBase);
 assert.deepEqual(await sizes(base),[95,95,95,95]);assert.deepEqual(await sizes(extra),[105,105]);
 editor=await open();await editor.getByRole('button',{name:'Una tarjeta',exact:true}).click();
 await editor.getByRole('button',{name:/TAG-EDITOR-SMALL0/}).click();
 await editor.getByRole('button',{name:'Desplazar QR hacia arriba'}).click();
 assert.equal(Number(await editor.getByRole('slider',{name:'Tamaño del QR'}).inputValue()),105);
 await editor.getByRole('slider',{name:'Tamaño del QR'}).fill('80');
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/qr-editor-'+width+'.png'});
 const geo=await editor.evaluate(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('.studio-qr-editor-footer').getBoundingClientRect(),c=e.querySelector('.studio-qr-editor-canvas').getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,w:innerWidth,h:innerHeight,footerBottom:a.bottom,canvasRight:c.right,canvasLeft:c.left}});assert.ok(geo.left>=0&&geo.right<=geo.w&&geo.top>=0&&geo.bottom<=geo.h&&geo.footerBottom<=geo.bottom+2&&geo.canvasRight<=geo.right+1&&geo.canvasLeft>=geo.left-1,JSON.stringify(geo));
 await editor.getByRole('button',{name:'Guardar cambios',exact:true}).click();
 const individual=await coords(extra);assert.notDeepEqual(individual[0],savedExtra[0]);assert.deepEqual(individual[1],savedExtra[1]);
 assert.deepEqual(await sizes(extra),[80,105]);
 assert.deepEqual(await sizes(root.locator('#print-area-wrapper .card-plaque-8x8')),[80,105]);
 assert.deepEqual(await coords(root.locator('#print-area-wrapper .card-plaque-8x8')),individual);
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);assert.equal(await sheet.locator('.card-plaque-8x8').count(),2);
 editor=await open();await editor.getByRole('button',{name:'Una tarjeta',exact:true}).click();
 await editor.getByRole('button',{name:/TAG-EDITOR-SMALL0/}).click();
 await editor.getByRole('button',{name:'Usar posición del lote'}).click();
 await editor.getByRole('button',{name:'Guardar cambios',exact:true}).click();
 assert.deepEqual(await coords(extra),savedExtra);
 assert.deepEqual(await sizes(extra),[105,105]);
 await page.reload();await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor({timeout:20000});await nav('Estudio Impresión A4');
 await quick.getByRole('button',{name:'Elegir lote base'}).click();
 if(width<768)await root.getByRole('button',{name:'Selección directa',exact:true}).click();
 await root.getByRole('button',{name:/Seleccionar todas/}).click();
 await quick.getByRole('button',{name:'Preparar segundo lote'}).click();
 const restored=page.getByRole('dialog',{name:'Agregar otro lote'});
 await restored.getByRole('button',{name:/Lote 8 cm/}).click();await restored.getByRole('button',{name:/Diseño pequeño/}).click();await restored.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 if(width<768)await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 assert.deepEqual(await coords(base),savedBase,'base position survives reload even with a stored template layout');
 assert.deepEqual(await coords(extra),savedExtra,'supplement position survives reload');
 assert.deepEqual(await sizes(base),[95,95,95,95]);assert.deepEqual(await sizes(extra),[105,105]);
 assert.ok(!actions.some(a=>['save','patchCard','markCardsExposed'].includes(a)));
});

test('night-grid dashboard emphasizes the primary total and keeps all KPI actions available',async t=>{
 for(const width of [320,390,1280]){
  const {page}=await fixture(t,width,'dark');
  const primary=page.locator('.studio-dashboard-primary'),first=primary.locator('.premium-kpi').first();
  assert.equal(await first.locator('strong').innerText(),'2');
  const size=await first.locator('strong').evaluate(e=>getComputedStyle(e).fontSize);
  assert.equal(size,'88px');
  assert.equal(await primary.evaluate(e=>getComputedStyle(e).gap),'16px');
  assert.equal(await primary.locator('.premium-kpi').count(),4);
  assert.equal(await page.locator('.studio-dashboard-secondary .premium-kpi').count(),6);
  assert.equal(await page.locator('.dashboard-actions>button').count(),5);
  if(width<768)for(const b of await page.locator('.dashboard-actions>button').all()){const icon=await b.locator('div').first().boundingBox(),label=await b.locator('h3').boundingBox();assert.ok(label.x-icon.x-icon.width>=7,'icon must be horizontally separated from title');}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/night-'+width+'.png',fullPage:true});
  await first.click();await page.getByText('Gestión de Tarjetas',{exact:true}).first().waitFor();
  await page.close();
 }
});
