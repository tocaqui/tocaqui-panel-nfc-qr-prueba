const {chromium,webkit}=require('playwright');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const clients=[{id:'c1',name:'Ana Demo',company:'Local Alfa'},{id:'c2',name:'Luis Demo',company:'Local Beta'}];
const cards=[{id:'TAG-DEMO01',trackingCode:'TAG-DEMO01',serialNumber:1,batchId:'lot1',batchName:'Lote pruebas',clientId:'c1',status:'active',businessName:'Local Alfa',dynamicUrl:'https://example.com/alfa',history:[]},{id:'TAG-DEMO02',trackingCode:'TAG-DEMO02',serialNumber:2,batchId:'lot1',batchName:'Lote pruebas',clientId:'c2',status:'pending',businessName:'Local Beta',history:[]}];
async function fixture(t,width,theme,failTemplates=false,allowPrint=false,delayVendor=0,fixtureCards=cards,fixtureTemplates=[{id:"design1",name:"Diseño prueba",category:"pvc-horizontal"}],fixtureBatches=[],fixtureFormats=[]){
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
   if(p.action==='listTemplates'){if(failed)return r.fulfill({status:503,json:{error:'Fixture sin biblioteca'}});o={ok:true,templates:fixtureTemplates,formats:fixtureFormats}}
   if(p.action==='saveOne'&&p.kind==='templates'){const idx=fixtureTemplates.findIndex(t=>t.id===p.item.id);if(idx<0)fixtureTemplates.push(p.item);else fixtureTemplates[idx]=p.item;o={ok:true,item:p.item};}
   if(p.action==='savePrintFormat'){const f={id:p.id,name:p.name};fixtureFormats.push(f);o={ok:true,format:f};}
   if(p.action==='createBatchReservation'){const b={batchId:'lot-custom-reserved',name:p.name,productType:p.productType,quantity:p.quantity,reserved:true,revision:1};fixtureBatches.push(b);o={ok:true,batch:b,cards:[]};}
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
 const startupMs=Date.now()-started;t.after(()=>{assert.deepEqual(errors,[]);assert.ok(!actions.some(a=>['save','patchCard','delete','activate',...(allowPrint?[]:['markCardsExposed'])].includes(a)),actions.join(','))});
 async function nav(label){if(width<768){await page.getByRole('navigation',{name:'Accesos rápidos'}).getByRole('button',{name:'Más',exact:true}).click();}await page.locator('.tocaqui-sidebar').getByRole('button',{name:label,exact:true}).click();}
 return {page,nav,actions,requests,payloads,startupMs,recover:()=>{failed=false;}};
}


test('custom formats can be created, selected for a lot and printed without activation',async t=>{
 const id='custom-1000x1800-r32-f1';
 const design={id:'design-pvc',name:'Tarjeta PVC adaptable',category:'pvc-vertical',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgcqsAIgYIBQAUNgMhPM/R+QAAAABJRU5ErkJggg=='};
 const items=Array.from({length:3},(_,i)=>({id:'TAG-CUSTOM'+i,trackingCode:'TAG-CUSTOM'+i,serialNumber:'TQ-0000'+(10+i),batchId:'customlot',batchName:'Lote a medida',productType:id,status:'pending'}));
 const {page,nav,payloads}=await fixture(t,390,'dark',false,true,0,items,[design],[],[]);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow');
 await root.getByRole('button',{name:'Nuevo formato personalizado',exact:true}).click();
 const dlg=page.getByRole('dialog',{name:'Formatos de fabricación'});
 await dlg.getByLabel('Nombre del formato').fill('Letrero XL');
 await dlg.getByLabel('Ancho (cm)').fill('10');
 await dlg.getByLabel('Alto (cm)').fill('18');
 await dlg.getByLabel('Radio de esquina (mm)').fill('3.2');
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/custom-format-mobile.png'});
 await dlg.getByRole('button',{name:'Guardar y usar formato'}).click();
 await dlg.waitFor({state:'hidden'});
 assert.equal(payloads.find(p=>p.action==='savePrintFormat').id,id);
 await root.getByRole('button',{name:'Cambiar diseño base'}).click();
 const gal=page.getByRole('dialog',{name:'Diseño base'});
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/custom-design-mobile.png'});
 await gal.getByRole('button',{name:/Tarjeta PVC adaptable/}).click();
 await gal.waitFor({state:'hidden'});
 await root.getByRole('button',{name:'Siguiente: tarjetas'}).click();
 await root.getByRole('button',{name:'Selección directa',exact:true}).click();
 await root.getByRole('button',{name:/Seleccionar todas/}).click();
 await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 const sheets=root.locator('#print-area-wrapper .print-page-a4');assert.equal(await sheets.count(),2);
 const geo=await sheets.first().evaluate(e=>{const b=e.getBoundingClientRect();const c=e.querySelector('.card-custom-format');return {w:c.style.width,h:c.style.height,rx:c.style.borderRadius,count:e.querySelectorAll('.card-custom-format').length};});
 assert.deepEqual(geo,{w:'100mm',h:'180mm',rx:'3.2mm',count:2});
 await page.waitForFunction(()=>{const i=document.querySelector('.a4-sheet-preview .print-artwork-img img');return i?.complete&&Math.abs(i.naturalWidth/i.naturalHeight-100/180)<.002});
 await page.emulateMedia({media:'print'});
 const physical=await sheets.first().evaluate(e=>{const b=e.getBoundingClientRect(),c=e.querySelector('.card-custom-format'),r=c.getBoundingClientRect();return [b.width,b.height,r.width,r.height,r.x-b.x,r.y-b.y].map(n=>n*25.4/96)});
 assert.ok(Math.abs(physical[0]-297)<.1&&Math.abs(physical[1]-210)<.1&&Math.abs(physical[2]-100)<.1&&Math.abs(physical[3]-180)<.1&&physical[4]>=5&&physical[5]>=5,JSON.stringify(physical));
 const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,2);
 await page.emulateMedia({media:'screen'});
 assert.ok(!payloads.some(p=>/activat/i.test(p.action)));
});

test('a saved format is available on a second device and in the new lot form',async t=>{
 const id='custom-900x900-r0-f2';
 const {page,nav,payloads}=await fixture(t,1280,'dark',false,false,0,[],[],[],[{id,name:'Placa doble 9x9'}]);
 await nav('Estudio Impresión A4');
 const root=page.locator('.studio-print-workflow');
 await root.locator('.studio-print-format-section').getByRole('button',{name:/Placa doble 9x9/}).click();
 assert.equal(await root.getByRole('button',{name:'Cambiar formato'}).innerText().then(x=>x.includes('Placa doble 9x9')),true);
 assert.ok(await root.getByRole('button',{name:'REVERSO (Atrás)'}).isVisible());
 await nav('Generar Lote A4');
 await page.getByRole('button',{name:'Nuevo lote',exact:true}).first().click();
 const dlg=page.getByRole('dialog',{name:'Crear nuevo lote'});
 await dlg.getByRole('button',{name:/Placa doble 9x9/}).click();
 await dlg.getByRole('button',{name:/Crear reserva|Reservar lote/}).click();
 assert.equal(payloads.find(p=>p.action==='createBatchReservation')?.productType,id);
 assert.ok(!payloads.some(p=>/activat/i.test(p.action)));
});
test('PVC art may be reused for a 10x10 plaque while retaining issued plaque TAGs',async t=>{
 const art={id:'pvc-art',name:'Presentación vertical PVC',category:'pvc-vertical',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgcqsAIgYIBQAUNgMhPM/R+QAAAABJRU5ErkJggg=='};
 const cardsForPlaque=Array.from({length:2},(_,i)=>({id:'TAG-PLAQUE'+i,trackingCode:'TAG-PLAQUE'+i,serialNumber:'TQ-000001'+i,batchId:'plaque',batchName:'Lote placas',productType:'plaque-10x10',status:'pending'}));
 const {page,nav,payloads}=await fixture(t,390,'dark',false,true,0,cardsForPlaque,[art],[],[]);
 await nav('Estudio Impresión A4');const root=page.locator('.studio-print-workflow');
 await root.getByRole('button',{name:/Placa 10 × 10/}).click();
 await root.getByRole('button',{name:'Cambiar diseño base'}).click();
 await page.getByRole('dialog',{name:'Diseño base'}).getByRole('button',{name:art.name,exact:true}).click();
 await root.getByRole('button',{name:'Siguiente: tarjetas'}).click();
 await root.getByRole('button',{name:'Selección directa',exact:true}).click();
 await root.getByRole('button',{name:/Seleccionar todas/}).click();
 await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 const sheet=root.locator('.a4-sheet-preview').first();assert.equal(await sheet.locator('.card-plaque-10x10').count(),2);
 await page.waitForFunction(()=>{const i=document.querySelector('.a4-sheet-preview .print-artwork-img img');return i?.complete&&i.naturalWidth===i.naturalHeight});
 assert.deepEqual(await sheet.locator('[data-identifier-ink]').allTextContents(),['TQ-0000010','TQ-0000011']);
 assert.ok(!payloads.some(p=>['save','patchCard','activateCard','createBatchReservation'].includes(p.action)));
});
test('using a design from the library opens its matching lot directly on the selection step',async t=>{
 const id='custom-1000x1800-r32-f1';
 const card={id:'TAG-LIB-CUSTOM',trackingCode:'TAG-LIB-CUSTOM',serialNumber:'TQ-005501',batchId:'lot-lib',batchName:'Lote nuevo',productType:id,status:'pending'};
 const {page,nav}=await fixture(t,390,'dark',false,false,0,[card],[{id:'design-custom',name:'Carta diseño alto',category:id}],[],[{id,name:'Letrero alto'}]);
 await nav('Biblioteca Plantillas');
 await page.locator('.tq-library-row').filter({hasText:'Carta diseño alto'}).getByRole('button',{name:/Aplicar diseño al Estudio A4/}).click();
 const root=page.locator('.studio-print-workflow');await root.waitFor();
 assert.equal(await root.getAttribute('data-mobile-print-stage'),'selection');
 assert.match(await root.getByRole('button',{name:'Cambiar formato'}).innerText(),/Letrero alto/);
 assert.match(await root.getByRole('button',{name:'Cambiar diseño base'}).innerText(),/Carta diseño alto/);
 assert.match(await root.getByRole('button',{name:'Elegir lote base'}).innerText(),/Lote nuevo/);
});
test('one library image is reused for small, large, landscape, portrait and future formats without replacing data',async t=>{
 const art={id:'universal-art',name:'Diseño universal reutilizable',category:'pvc-vertical',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgcqsAIgYIBQAUNgMhPM/R+QAAAABJRU5ErkJggg=='};
 const id='custom-1000x1800-r32-f1';
 const cases=[
 ['pvc-horizontal','PVC horizontal',1712/1080,'.card-pvc-horizontal'],
 ['plaque-8x8','Placa 8 × 8',1,'.card-plaque-8x8'],
 ['plaque-12x12','Placa 12 × 12',1,'.card-plaque-12x12'],
 ['plaque-10x10','Placa 10 × 10',1,'.card-plaque-10x10'],
 ['10x15','Letrero 10 × 15',2/3,'.card-poster-10x15'],
 ['magnet-horizontal','Imán horizontal',1.5,'.card-magnet-horizontal'],
 ['magnet-square','Imán cuadrado',1,'.card-magnet-square'],
 [id,'Letrero futuro',100/180,'.card-custom-format'],
 ['pvc-vertical','PVC vertical',1080/1712,'.card-pvc-vertical']
 ];
 const cards=cases.map(([productType],i)=>({id:'TAG-UNIV'+i,trackingCode:'TAG-UNIV'+i,serialNumber:'TQ-UNIV'+i,batchId:'univ'+i,batchName:'Lote '+i,productType,status:'pending'}));
 const {page,nav,payloads}=await fixture(t,390,'dark',false,true,0,cards,[art],[],[{id,name:'Letrero futuro'}]);
 await nav('Estudio Impresión A4');const root=page.locator('.studio-print-workflow');
 for(let i=0;i<cases.length;i++){
   const [format,label,ratio,selector]=cases[i];
   await root.getByRole('button',{name:'Cambiar formato'}).click();
   await page.getByRole('dialog',{name:'Formato de impresión'}).getByRole('button',{name:new RegExp(label)}).click();
   if(i===0){
    await root.getByRole('button',{name:'Cambiar diseño base'}).click();
    await page.getByRole('dialog',{name:'Diseño base'}).getByRole('button',{name:art.name,exact:true}).click({timeout:2000});
   }
   assert.match(await root.getByRole('button',{name:'Cambiar diseño base'}).innerText(),/Diseño universal reutilizable/);
   const step=root.locator('#studio-print-stepper');
   await step.getByRole('button',{name:'2 Tarjetas'}).click();
   await root.getByRole('button',{name:'Selección directa',exact:true}).click();
   await root.getByRole('button',{name:/Seleccionar todas/}).click();
   await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
   const sheet=root.locator('.a4-sheet-preview').first();assert.equal(await sheet.locator(selector).count(),1,format);
   await page.waitForFunction(({selector,ratio})=>{const img=document.querySelector('.a4-sheet-preview '+selector+' .print-artwork-img img');return img?.complete&&Math.abs((img.naturalWidth/img.naturalHeight)/ratio-1)<.003},{selector,ratio});
   assert.deepEqual(await sheet.locator('[data-identifier-ink]').allTextContents(),['TQ-UNIV'+i]);
 }
 assert.ok(!payloads.some(p=>['saveOne','save','patchCard','activateCard','setBatchDesign','createBatchReservation'].includes(p.action)));
});

test('one PVC artwork is also reusable in both lots on a mixed A4 without new template writes',async t=>{
 const art={id:'both-art',name:'Google PVC reutilizado',category:'pvc-horizontal',frontBg:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgcqsAIgYIBQAUNgMhPM/R+QAAAABJRU5ErkJggg=='};
 const make=(type,qty,prefix)=>Array.from({length:qty},(_,i)=>({id:'TAG-'+prefix+i,trackingCode:'TAG-'+prefix+i,serialNumber:'TQ-'+prefix+i,batchId:prefix,batchName:'Lote '+prefix,productType:type,status:'pending'}));
 const {page,nav,payloads}=await fixture(t,390,'dark',false,true,0,[...make('plaque-10x10',4,'BIG'),...make('plaque-8x8',2,'SMALL')],[art]);
 await nav('Estudio Impresión A4');const root=page.locator('.studio-print-workflow');
 await root.getByRole('button',{name:/Placa 10 × 10/}).click();
 await root.getByRole('button',{name:'Cambiar diseño base'}).click();
 await page.getByRole('dialog',{name:'Diseño base'}).getByRole('button',{name:art.name,exact:true}).click();
 await root.getByRole('button',{name:'Siguiente: tarjetas'}).click();
 await root.getByRole('button',{name:'Selección directa',exact:true}).click();
 await root.getByRole('button',{name:/Seleccionar todas/}).click();
 await root.getByRole('region',{name:'Lote complementario'}).getByRole('button',{name:'Agregar otro lote',exact:true}).click();
 const dlg=page.getByRole('dialog',{name:'Agregar otro lote'});
 await dlg.getByRole('button',{name:/Lote SMALL/}).click();
 await dlg.getByLabel('Buscar diseño del segundo lote').fill('Google PVC');
 await dlg.getByRole('button',{name:/Google PVC reutilizado/}).click({timeout:2000});
 await dlg.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 await root.getByRole('button',{name:'Siguiente: ajustes'}).click();
 const sheet=root.locator('.a4-sheet-preview').first();
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);
 assert.equal(await sheet.locator('.card-plaque-8x8').count(),2);
 await page.waitForFunction(()=>{const images=[...document.querySelectorAll('.a4-sheet-preview .print-artwork-img img')];return images.length===6&&images.every(i=>i.complete&&i.naturalWidth===i.naturalHeight)});
 assert.equal(new Set(await sheet.locator('[data-identifier-ink]').allTextContents()).size,6);
 assert.ok(!payloads.some(p=>['saveOne','setBatchDesign','activateCard','createBatchReservation'].includes(p.action)));
});
