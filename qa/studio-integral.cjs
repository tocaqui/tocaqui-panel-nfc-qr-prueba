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
test('core modules remain usable when template service fails; retry only reloads templates',async t=>{
 const {page,nav,actions,recover}=await fixture(t,1200,'dark',true);
 await nav('Gestión de Tarjetas');await page.getByRole('heading',{name:'Gestión de Tarjetas NFC / QR'}).waitFor({timeout:3500});
 await nav('Directorio Clientes');await page.getByRole('heading',{name:'Directorio de Clientes'}).waitFor({timeout:3500});
 await nav('Configuración & APIs');await page.getByRole('heading',{name:'Configuración & APIs Cloud'}).waitFor({timeout:3500});
 await nav('Biblioteca Plantillas');await page.getByRole('button',{name:'Reintentar'}).waitFor();
 const core=actions.filter(a=>a==='listCore').length;recover();await page.getByRole('button',{name:'Reintentar'}).click();
 await page.getByText('Diseño prueba',{exact:true}).waitFor({timeout:8000});assert.equal(actions.filter(a=>a==='listCore').length,core);
});
test('owner portal explicitly selects customer, shows only linked cards, and returns to admin',async t=>{
 const {page}=await fixture(t,1200,'dark');await page.getByRole('button',{name:'Portal Cliente',exact:true}).click();
 await page.getByText('Selecciona un cliente',{exact:true}).waitFor({timeout:3500});assert.equal(await page.getByText('TAG-DEMO01',{exact:true}).count(),0);
 await page.getByRole('button',{name:/Local Beta/}).click();await page.getByRole('heading',{name:'Local Beta',exact:true}).waitFor();
 assert.equal(await page.getByText('Local Alfa',{exact:true}).count(),0);
 await page.getByRole('button',{name:'Cambiar cliente',exact:true}).click();await page.getByRole('button',{name:/Local Alfa/}).click();
 await page.getByRole('heading',{name:'Local Alfa',exact:true}).waitFor();
 await page.getByRole('button',{name:'Volver al taller',exact:true}).click();await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor();
});
for(const [width,theme] of [[320,'dark'],[390,'light'],[1440,'dark']]){
 test(width+' '+theme+' all seven workshop modules fit without horizontal scroll',async t=>{
 const {page,nav}=await fixture(t,width,theme);
 const list=[['Panel Principal','Tu taller digital'],['Generar Lote A4','Centro de Lotes'],['Gestión de Tarjetas','Gestión de Tarjetas NFC / QR'],['Directorio Clientes','Directorio de Clientes'],['Biblioteca Plantillas','Biblioteca de Plantillas Guardadas'],['Estudio Impresión A4','Estudio de Impresión Masiva en Hoja A4'],['Configuración & APIs','Configuración & APIs Cloud']];
 for(const [i,[label,heading]] of list.entries()){
  if(i)await nav(label);await page.getByRole('heading',{name:heading,exact:true}).waitFor({timeout:8500});
  const info=await page.locator('.tocaqui-app-main').evaluate(e=>({scroll:e.scrollWidth,width:e.clientWidth,body:document.documentElement.scrollWidth,vw:innerWidth}));
  assert.ok(info.scroll<=info.width+2 && info.body<=info.vw+2,heading+': '+JSON.stringify(info));
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/'+width+'-'+i+'.png'});
 }
 });
}
test('batch list is first; new reservation opens internal centered window and cancels without writes',async t=>{
 const {page,nav}=await fixture(t,390,'dark');await nav('Generar Lote A4');
 await page.getByRole('heading',{name:'Lotes recientes',exact:true}).waitFor();
 assert.equal(await page.locator('#batch-name').isVisible(),false);
 await page.getByRole('button',{name:'Nuevo lote',exact:true}).click();
 const modal=page.getByRole('dialog',{name:'Crear nuevo lote'});await modal.waitFor();
 await modal.locator('#batch-name').fill('Lote ficticio');
 const box=await modal.boundingBox();assert.ok(box.x>=0 && box.x+box.width<=390);
 await modal.getByRole('button',{name:'Cerrar',exact:true}).click();assert.equal(await modal.count(),0);
});
test('mobile lot detail is confined to internal window with close control; no write',async t=>{
 const {page,nav}=await fixture(t,320,'dark');await nav('Generar Lote A4');
 await page.getByRole('button',{name:/Lote pruebas/}).click();
 const detail=page.getByRole('dialog',{name:'Detalle del lote'});await detail.waitFor();
 const b=await detail.boundingBox();assert.ok(b.x>=5&&b.x+b.width<=315&&b.y>=5&&b.y+b.height<=755,JSON.stringify(b));
 await detail.getByRole('button',{name:'Cerrar detalle del lote'}).click();assert.equal(await detail.count(),0);
});
test('populated landscape A4 cannot horizontally displace editing controls at iPhone width',async t=>{
 const {page,nav}=await fixture(t,414,'dark');await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Letrero 10 × 15/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview'),sheet=preview.locator('.a4-sheet-preview').first();
 await sheet.waitFor();
 await preview.getByText('Ajustes de imagen y papel',{exact:false}).click();
 await preview.getByRole('button',{name:'Diseño completo (sin recorte)'}).waitFor();
 const geometry=()=>preview.evaluate(e=>{const p=e.getBoundingClientRect(),d=e.querySelector('details').getBoundingClientRect(),s=e.querySelector('.a4-sheet-preview').getBoundingClientRect();return {scroll:e.scrollLeft,overflow:e.scrollWidth-e.clientWidth,px:p.x,pw:p.width,dx:d.x,dw:d.width,sx:s.x,sw:s.width}});
 const before=await geometry();
 await preview.evaluate(e=>{e.scrollLeft=99999});
 const after=await geometry();
 console.log('POPULATED A4 geometry',JSON.stringify({before,after}));
 if(process.env.STUDIO_SCREENSHOTS){await preview.locator('details').first().scrollIntoViewIfNeeded();await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/populated-a4.png'});}
 assert.ok(after.overflow<=2&&after.scroll===0,'editing region scrolls horizontally: '+JSON.stringify(after));
 assert.ok(Math.abs(after.dx-after.px)<=3&&Math.abs(after.dw-after.pw)<=3,'controls not aligned: '+JSON.stringify(after));
 assert.ok(before.sw<=before.pw+1,'initial sheet must fit the viewport');
 const paper=preview.getByRole('region',{name:'Hojas A4 de vista previa'});
 const fit=preview.getByRole('button',{name:'Ajustar a pantalla'});
 const zoom=preview.getByRole('slider',{name:'Escala de previsualización'});
 await zoom.focus();await zoom.press('End');
 await page.waitForFunction(()=>document.querySelector('.studio-paper-scroll').scrollWidth>document.querySelector('.studio-paper-scroll').clientWidth);
 assert.equal(await fit.getAttribute('aria-pressed'),'false');
 await paper.evaluate(e=>{e.scrollLeft=99999});
 assert.ok(await paper.evaluate(e=>e.scrollLeft)>0);
 const zoomed=await geometry();
 assert.ok(zoomed.scroll===0&&Math.abs(zoomed.dx-zoomed.px)<=3,'manual zoom moved the controls: '+JSON.stringify(zoomed));
 await fit.click();
 await page.waitForFunction(()=>document.querySelector('.studio-paper-scroll').scrollLeft===0&&document.querySelector('.a4-sheet-preview').getBoundingClientRect().width<=document.querySelector('#studio-print-preview').clientWidth);
 await page.setViewportSize({width:320,height:760});
 await page.waitForFunction(()=>document.querySelector('.a4-sheet-preview').getBoundingClientRect().width<=document.querySelector('#studio-print-preview').clientWidth);
 const narrow=await geometry();assert.ok(narrow.overflow<=2&&Math.abs(narrow.dx-narrow.px)<=3);
 await page.emulateMedia({media:'print'});
 const dimensions=await page.locator('#print-area-wrapper .print-page-a4').first().evaluate(e=>{const p=getComputedStyle(e),c=getComputedStyle(e.querySelector('.card-poster-10x15'));return [parseFloat(p.width),parseFloat(p.height),parseFloat(c.width),parseFloat(c.height)]});
 [297,210,100,150].forEach((mm,i)=>assert.ok(Math.abs(dimensions[i]-mm*96/25.4)<1.1,'print dimension altered: '+dimensions));
 await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:/^PVC horizontal/}).click();
 await page.waitForFunction(()=>document.querySelector('.a4-sheet-preview .sheet-preview-pvc-horizontal')!==null&&document.querySelector('.a4-sheet-preview').getBoundingClientRect().width<=document.querySelector('#studio-print-preview').clientWidth);
 const portrait=await geometry();assert.ok(portrait.overflow<=2&&Math.abs(portrait.dx-portrait.px)<=3);
});
test('printed identifier chooses black or white from uploaded artwork and follows the selected corner',async t=>{
 const {page,nav}=await fixture(t,390,'dark');await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Letrero 10 × 15/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('.a4-sheet-preview').first(),printed=page.locator('#print-area-wrapper .print-page-a4').first();
 const locator=preview.locator('[data-identifier-ink]').first();
 await locator.waitFor();
 const upload=async (kind,side='Anverso')=>{
  const data=await page.evaluate(kind=>{const c=document.createElement('canvas');c.width=400;c.height=600;const ctx=c.getContext('2d');ctx.fillStyle=kind==='white'?'#ffffff':'#000000';ctx.fillRect(0,0,400,600);if(kind==='split'){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,400,300)}return c.toDataURL('image/png').split(',')[1]},kind);
  await page.locator('input[type=file]').first().setInputFiles({name:kind+'.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});
  await page.getByText('Imagen aplicada al '+side+'.',{exact:true}).waitFor();
 };
 async function ink(color){
  await page.waitForFunction(color=>{const a=document.querySelector('.a4-sheet-preview [data-identifier-ink]'),b=document.querySelector('#print-area-wrapper [data-identifier-ink]');return a?.dataset.identifierInk==='ready'&&b?.dataset.identifierInk==='ready'&&getComputedStyle(a).color===color&&getComputedStyle(b).color===color},color,{timeout:7000});
  assert.equal(await locator.evaluate(e=>getComputedStyle(e).opacity),'1');
 }
 await upload('white');await ink('rgb(0, 0, 0)');
 await upload('black');await ink('rgb(255, 255, 255)');
 await upload('split');await ink('rgb(255, 255, 255)');
 await page.locator('.studio-tag-options summary').click();
 await page.getByRole('button',{name:'Arriba izquierda',exact:true}).click();await ink('rgb(0, 0, 0)');
 await page.getByRole('button',{name:'Abajo derecha',exact:true}).click();await ink('rgb(255, 255, 255)');
 await page.emulateMedia({media:'print'});assert.equal(await printed.locator('[data-identifier-ink]').first().evaluate(e=>getComputedStyle(e).color),'rgb(255, 255, 255)');
 await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:/^PVC horizontal/}).click();
 if(!await page.locator('.studio-tag-options').evaluate(e=>e.open))await page.locator('.studio-tag-options summary').click();
 await page.getByRole('button',{name:'Solo reverso',exact:true}).click();
 assert.equal(await preview.locator('[data-identifier-ink]').count(),0);
 await page.getByRole('button',{name:/REVERSO \(Atrás\)/}).click();
 await upload('white','Reverso');await ink('rgb(0, 0, 0)');
 await upload('black','Reverso');await ink('rgb(255, 255, 255)');
});
test('one selected 10x15 sign duplicates on one A4 with same identity and one exposure; other formats retain reverse',async t=>{
 const {page,nav,payloads}=await fixture(t,390,'dark',false,true);await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Letrero 10 × 15/}).click();
 const selection=page.getByText('Tarjetas del lote',{exact:false}).first();await selection.click();
 const direct=page.getByText('Selección directa',{exact:true}).locator('xpath=ancestor::div[contains(@class,"glass-panel")][1]');
 await direct.locator('input[type=checkbox]').first().check();
 const duplicate=page.getByRole('button',{name:'Duplicar letrero',exact:true});await duplicate.waitFor({timeout:3500});await duplicate.click();
 await page.getByText('1 TAG · 2 copias · 1 hoja',{exact:true}).waitFor();
 const sheet=page.locator('.a4-sheet-preview');assert.equal(await sheet.count(),1);
 const ids=await sheet.locator('[data-identifier-ink]').allTextContents();assert.equal(ids.length,2);assert.equal(ids[0],ids[1]);
 await page.waitForFunction(()=>[...document.querySelectorAll('.a4-sheet-preview img[alt="QR Code"]')].every(i=>i.complete&&i.naturalWidth>0));
 const qr=await sheet.locator('img[alt="QR Code"]').evaluateAll(img=>img.map(i=>i.getAttribute('src')));assert.equal(qr[0],qr[1]);
 assert.equal(await page.getByRole('button',{name:/REVERSO \(Atrás\)/}).count(),0);
 await page.evaluate(()=>{window.print=()=>{window.__printed=true}});
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();await page.waitForFunction(()=>window.__printed===true);
 const exposed=payloads.filter(p=>p.action==='markCardsExposed');assert.equal(exposed.length,1);assert.deepEqual(exposed[0].cardIds,['TAG-DEMO01']);
 await direct.locator('input[type=checkbox]').nth(1).check();
 assert.equal(await duplicate.count(),0);assert.equal(await page.getByRole('button',{name:'Quitar copia',exact:true}).count(),0);assert.equal(await sheet.locator('[data-identifier-ink]').count(),2);
 const different=await sheet.locator('[data-identifier-ink]').allTextContents();assert.notEqual(different[0],different[1]);
 await page.getByRole('button',{name:/^PVC horizontal/}).click();await page.getByRole('button',{name:/REVERSO \(Atrás\)/}).waitFor();
});
test('Studio boots without downloading browser JSX compiler, Tailwind runtime or QR decoder',async t=>{
 const {requests,startupMs,actions}=await fixture(t,390,'dark');
 console.log('STARTUP_MS',startupMs,'external scripts',JSON.stringify(requests.filter(u=>u.includes('unpkg')||u.includes('cdn.tailwind')||u.includes('jsqr'))));
 assert.equal(requests.filter(u=>u.includes('/@babel/')||u.includes('cdn.tailwindcss.com')||u.includes('/jsqr@')||u.includes('/jsQR.min.js')).length,0);
 assert.equal(actions.filter(a=>a==='resume').length,1);assert.equal(actions.filter(a=>a==='listCore').length,1);
 assert.ok(actions.indexOf('resume')<actions.indexOf('listCore'));assert.ok(actions.indexOf('googlePlacesStatus')===-1||actions.indexOf('googlePlacesStatus')>actions.indexOf('listCore'));
});
test('Studio loads its local QR decoder only when camera opens without native scanner',async t=>{
 const {page,requests}=await fixture(t,390,'dark');
 assert.equal(requests.filter(u=>u.includes('jsQR.min.js')).length,0);
 await page.evaluate(()=>{delete window.BarcodeDetector;Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))})});
 await page.getByRole('button',{name:'Asignar tarjeta',exact:true}).click();
 await page.getByRole('button',{name:'Escanear QR',exact:true}).click();
 await page.getByRole('button',{name:'Activar cámara',exact:true}).click();
 await page.getByText('Permite el acceso a la cámara para go.tocaqui.store.',{exact:true}).waitFor({timeout:6000});
 assert.equal(await page.evaluate(()=>typeof window.jsQR),'function');assert.equal(requests.filter(u=>u.includes('jsQR.min.js')).length,1);
});
test('initial loading screen paints before delayed local application libraries',async t=>{
 const {actions}=await fixture(t,390,'dark',false,false,1800);
 assert.equal(actions.filter(a=>a==='resume').length,1);assert.equal(actions.filter(a=>a==='listCore').length,1);
});
test('Studio opens recovered 19 identities in an internal module without loading profiles on home',async t=>{
 const {page,requests}=await fixture(t,390,'dark');
 assert.equal(requests.filter(u=>u.includes('/identidades/')).length,0);
 await page.locator('.dashboard-actions').getByRole('button',{name:/Identidades profesionales/}).click();
 const frame=page.frameLocator('iframe[title="Identidades profesionales TOCAQUI"]');
 await frame.getByRole('button',{name:'19 diseños originales',exact:true}).waitFor({timeout:12000});
 assert.equal(await frame.locator('.identity-option').count(),19);
 await frame.getByRole('searchbox',{name:'Buscar diseño'}).fill('fotografía');
 assert.equal(await frame.locator('.identity-option').count(),1);
 await frame.locator('.identity-option').first().click();
 const dialog=frame.getByRole('dialog',{name:/Vista previa Fotografía/});await dialog.waitFor();
 assert.equal(await dialog.locator('.tqv78-card').count(),1);
 await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();
 assert.equal(await dialog.count(),0);
 await frame.getByRole('button',{name:'Gestionar perfiles',exact:true}).click();
 await frame.getByRole('heading',{name:'Acceso a perfiles recuperados'}).waitFor({timeout:8000});
 assert.equal(await frame.getByRole('link',{name:'Abrir mi perfil ↗'}).getAttribute('href'),'https://perfil.tocaqui.store/');
});

test('new adhesive plaques print at true dimensions with PVC-radius guides and no reverse',async t=>{
 const four=[...cards,...cards.map((c,i)=>({...c,id:'TAG-DEMO0'+(i+3),trackingCode:'TAG-DEMO0'+(i+3),serialNumber:i+3}))];
 const {page,nav}=await fixture(t,414,'dark',false,false,0,four);
 await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview');
 assert.equal(await preview.locator('.card-plaque-10x10').count(),4);
 assert.equal(await preview.locator('.a4-sheet-preview').count(),1);
 assert.equal(await preview.locator('.sheet-cut-guides rect').count(),8);
 assert.equal(await preview.locator('.sheet-cut-guides rect').first().getAttribute('rx'),'3.18');
 assert.equal(await preview.locator('.sheet-cut-guides line').count(),0);
 assert.equal(await page.getByRole('button',{name:'Reverso',exact:true}).count(),0);
 await page.getByRole('button',{name:/Placa 12 × 12/}).click();
 await preview.locator('.sheet-cut-guides rect').first().waitFor();
 assert.equal(await preview.locator('.a4-sheet-preview').count(),2);
 assert.equal(await preview.locator('.card-plaque-12x12').count(),4);
 assert.equal(await preview.locator('.sheet-cut-guides rect').count(),8); // dual contrast strokes
 assert.equal(await preview.locator('.sheet-cut-guides rect').first().getAttribute('rx'),'3.18');
 assert.equal(await preview.locator('.sheet-cut-guides rect').first().getAttribute('width'),'120');
 let bounds=await preview.evaluate(e=>({scroll:e.scrollWidth,w:e.clientWidth}));assert.ok(bounds.scroll<=bounds.w+2);
 if(process.env.STUDIO_SCREENSHOTS){await preview.locator('.a4-sheet-preview').first().scrollIntoViewIfNeeded();await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/plaque-mobile.png'});}
 await page.emulateMedia({media:'print'});
 const measured=await page.locator('#print-area-wrapper .print-page-a4').first().evaluate(e=>{
  let p=getComputedStyle(e),a=e.querySelector('.card-plaque-12x12'),c=getComputedStyle(a),b=a.getBoundingClientRect(),sheet=e.getBoundingClientRect();
  const r=e.querySelector('.sheet-cut-guides rect');
  return [parseFloat(p.width),parseFloat(p.height),b.width,b.height,parseFloat(c.borderRadius),(b.left-sheet.left),parseFloat(r.getAttribute('x'))];
 });
 const mm=96/25.4;
 [210,297,120,120,3.18,8].forEach((v,i)=>assert.ok(Math.abs(measured[i]-v*mm)<0.5,JSON.stringify(measured)));
 assert.equal(measured[6],8);
 const pdf12=await page.pdf({...(process.env.STUDIO_SCREENSHOTS?{path:process.env.STUDIO_SCREENSHOTS+'/plaque-12x12.pdf'}:{}),preferCSSPageSize:true,printBackground:true});assert.equal((pdf12.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,2);
 await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 await page.emulateMedia({media:'print'});
 const small=await page.locator('#print-area-wrapper .print-page-a4').first().evaluate(e=>{const a=e.querySelector('.card-plaque-10x10').getBoundingClientRect(),b=e.getBoundingClientRect();return [a.width,a.height,a.x-b.x,e.querySelectorAll('.card-plaque-10x10').length,a.y-b.y,parseFloat(getComputedStyle(e.querySelector('.card-plaque-10x10')).borderRadius),e.querySelector('.sheet-cut-guides rect').getAttribute('y')]});
 assert.ok(Math.abs(small[0]-100*mm)<.5&&Math.abs(small[1]-100*mm)<.5&&Math.abs(small[2]-4*mm)<.5,JSON.stringify(small));assert.equal(small[3],4);assert.ok(Math.abs(small[4]-5*mm)<.5&&Math.abs(small[5]-3.18*mm)<.5,JSON.stringify(small));assert.equal(small[6],'5');
 const pdf10=await page.pdf({...(process.env.STUDIO_SCREENSHOTS?{path:process.env.STUDIO_SCREENSHOTS+'/plaque-10x10.pdf'}:{}),preferCSSPageSize:true,printBackground:true});assert.equal((pdf10.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
});

test('plaque formats are selectable in lot creation and single-face template editor',async t=>{
 const {page,nav}=await fixture(t,390,'dark');
 await nav('Generar Lote A4');
 await page.getByRole('button',{name:'Nuevo lote',exact:true}).click();
 const lot=page.getByRole('dialog',{name:'Crear nuevo lote'});
 await lot.getByRole('button',{name:/Placa adhesiva 10 × 10/}).click();
 await lot.getByRole('button',{name:'20',exact:true}).click();
 assert.equal(await lot.getByText('5',{exact:true}).count()>=1,true);
 await lot.getByRole('button',{name:/Placa adhesiva 12 × 12/}).click();
 assert.equal(await lot.getByText('10',{exact:true}).count()>=1,true);
 await lot.getByRole('button',{name:'Cerrar',exact:true}).click();
 await nav('Biblioteca Plantillas');
 await page.getByRole('button',{name:'Nueva Plantilla',exact:true}).click();
 const editor=page.getByRole('dialog',{name:'Nueva plantilla'});
 for(const label of ['Placa 10×10','Placa 12×12']){
  await editor.getByRole('button',{name:label,exact:true}).click();
  assert.equal(await editor.locator('input[type=file]').count(),1);
 }
 await editor.getByRole('button',{name:'PVC horizontal',exact:true}).click();
 assert.equal(await editor.locator('input[type=file]').count(),2);
 await editor.getByRole('button',{name:'Cerrar',exact:true}).click();
});

test('uploaded square template is selected and visible when applied from library, even with an older PVC batch',async t=>{
 const mixed=[...cards,...cards.map((c,i)=>({...c,id:'TAG-SQUARE0'+(i+1),trackingCode:'TAG-SQUARE0'+(i+1),batchId:'square',batchName:'Lote placas',productType:'plaque-10x10',serialNumber:101+i}))];
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,mixed);
 await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/PVC horizontal/}).first().click();
 await nav('Biblioteca Plantillas');
 await page.getByRole('button',{name:'Nueva Plantilla',exact:true}).click();
 const editor=page.getByRole('dialog',{name:'Nueva plantilla'});
 await editor.getByPlaceholder(/Nombre de la Plantilla/).fill('Nueva placa Google prueba');
 await editor.getByRole('button',{name:'Placa 10×10',exact:true}).click();
 const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=120;c.height=120;const ctx=c.getContext('2d');ctx.fillStyle='#0d5394';ctx.fillRect(0,0,120,120);return c.toDataURL().split(',')[1]});
 await editor.locator('input[type=file]').setInputFiles({name:'placa.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});
 await editor.getByText('Imagen cargada',{exact:true}).waitFor();
 await editor.getByRole('button',{name:'Guardar Plantilla Permanente'}).click();
 const row=page.locator('.tq-library-row').filter({hasText:'Nueva placa Google prueba'});
 await row.getByRole('button',{name:/Aplicar diseño al Estudio A4/}).click();
 await page.getByRole('heading',{name:'Estudio de Impresión Masiva en Hoja A4'}).waitFor();
 assert.equal(await page.getByRole('button',{name:/Placa 10 × 10/}).getAttribute('aria-pressed'),'true');
 const sel=page.getByRole('button',{name:/Nueva placa Google prueba/});
 await sel.waitFor({timeout:3000});await sel.click();
 const picker=page.getByRole('region',{name:'Biblioteca de diseños'});
 await picker.getByRole('button',{name:/Nueva placa Google prueba/}).waitFor();
 assert.equal(await picker.getByRole('button',{name:/Nueva placa Google prueba/}).getAttribute('aria-pressed'),'true');
 await picker.getByRole('button',{name:/Nueva placa Google prueba/}).click();
 await page.getByRole('button',{name:/Asignar a 1 TAG/}).click();
 const preview=page.locator('.a4-sheet-preview .card-plaque-10x10');
 await preview.waitFor();
 assert.equal(await preview.locator('.print-artwork-img img').getAttribute('src'),payloads.find(p=>p.action==='saveOne').item.frontBg);
 assert.equal(await preview.locator('[data-identifier-ink]').innerText(),'101');
 assert.equal(payloads.filter(p=>p.action==='saveOne').length,1);
});

test('a new design without a matching lot remains selectable and never assigns PVC TAGs to a square mixed lot',async t=>{
 const templates=[{id:'design1',name:'PVC anterior',category:'pvc-horizontal'},{id:'square',name:'Placa recién subida',category:'plaque-12x12'}];
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,cards,templates);
 await nav('Biblioteca Plantillas');
 await page.locator('.tq-library-row').filter({hasText:'Placa recién subida'}).getByRole('button',{name:/Aplicar diseño al Estudio A4/}).click();
 await page.getByRole('button',{name:/Placa recién subida/}).waitFor();
 await page.getByRole('button',{name:/Placa recién subida/}).click();
 const picker=page.getByRole('region',{name:'Biblioteca de diseños'});
 await picker.getByRole('button',{name:/Placa recién subida/}).waitFor();
 assert.equal(await picker.getByRole('button',{name:/PVC anterior/}).count(),0);
 await picker.getByRole('button',{name:'Cerrar selector de diseños'}).click();
 assert.equal(await page.getByRole('button',{name:/Asignar a 0 TAG/}).isDisabled(),true);
 await page.getByRole('button',{name:'Crear lote de este formato'}).click();
 const modal=page.getByRole('dialog',{name:'Crear nuevo lote'});await modal.waitFor();
 assert.equal(await modal.getByRole('button',{name:/Placa adhesiva 12 × 12/}).getAttribute('aria-pressed'),'true');
 await modal.getByRole('button',{name:'Cerrar',exact:true}).click();
 await page.getByRole('button',{name:/Volver al Estudio A4/}).click();
 await page.getByRole('button',{name:/Placa recién subida/}).waitFor();
 assert.equal(payloads.some(p=>p.action==='saveOne'),false);
});
test('every library format opens its exact design, not a prior filter, without writing TAGs',async t=>{
 const formats=[['pvc-horizontal','PVC horizontal'],['pvc-vertical','PVC vertical'],['10x15','Letrero 10 × 15'],['plaque-10x10','Placa 10 × 10'],['plaque-12x12','Placa 12 × 12'],['magnet-horizontal','Imán horizontal'],['magnet-square','Imán cuadrado']];
 const templates=formats.map(([category],i)=>({id:'format-'+i,name:'Diseño exacto '+i,category}));
 const {page,nav}=await fixture(t,390,'dark',false,false,0,cards,templates);
 for(const [i,[category,label]] of formats.entries()){
  await nav('Biblioteca Plantillas');
  // The library intentionally paginates mobile results; find the exact design across all pages.
  await page.getByRole('textbox',{name:'Buscar plantillas'}).fill('Diseño exacto '+i);
  await page.locator('.tq-library-row').filter({hasText:'Diseño exacto '+i}).getByRole('button',{name:/Aplicar diseño al Estudio A4/}).click();
  const button=page.getByRole('button',{name:new RegExp('^'+label.replaceAll(' ','\\s*'))}).first();
  // The format controls are the only selected physical format buttons.
  await page.getByRole('button',{name:new RegExp('Diseño exacto '+i)}).waitFor();
  assert.equal(await button.getAttribute('aria-pressed'),'true',category);
  await page.getByRole('button',{name:new RegExp('Diseño exacto '+i)}).click();
  const picker=page.getByRole('region',{name:'Biblioteca de diseños'});
  assert.equal(await picker.getByRole('button',{name:new RegExp('Diseño exacto '+i)}).getAttribute('aria-pressed'),'true',category);
  await picker.getByPlaceholder('Buscar Google, WiFi, Catálogo…').fill('no existe');
  await picker.getByRole('button',{name:'Cerrar selector de diseños'}).click();
  await page.getByRole('button',{name:new RegExp('Diseño exacto '+i)}).click();
  await picker.getByRole('button',{name:new RegExp('Diseño exacto '+i)}).waitFor();
  await picker.getByRole('button',{name:'Cerrar selector de diseños'}).click();
 }
});

test('recent reserved lots appear in A4 and selected reservation issues only after confirmation, then opens with original design',async t=>{
 const square={id:'square',name:'Google placa 10',category:'plaque-10x10'};
 const reservations=[{batchId:'reservedA',name:'Reserva anterior',productType:'plaque-10x10',reserved:true,quantity:5,revision:1,createdAt:'2026-12-26T20:00:00Z'},{batchId:'reservedB',name:'Reserva reciente',productType:'plaque-10x10',reserved:true,quantity:5,revision:1,createdAt:'2026-12-27T01:48:00Z'}];
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,[...cards],[square],reservations);
 await nav('Biblioteca Plantillas');
 await page.locator('.tq-library-row').filter({hasText:square.name}).getByRole('button',{name:/Aplicar diseño al Estudio A4/}).click();
 await page.getByRole('button',{name:/Seleccionar lote/}).first().click();
 const recent=page.getByRole('button',{name:/Reserva reciente.*Sin emitir/i});
 await recent.waitFor({timeout:4000});
 assert.equal(await page.getByRole('button',{name:/Reserva anterior.*Sin emitir/i}).count(),1);
 assert.equal(await page.getByRole('button',{name:'Crear lote de este formato'}).count(),0);
 await recent.click();
 const detail=page.getByRole('dialog',{name:'Detalle del lote'});
 await detail.getByRole('heading',{name:'Reserva reciente',exact:true}).waitFor();
 assert.equal(payloads.filter(p=>p.action==='manageReservation').length,0);
 await detail.getByRole('button',{name:'Emitir tarjetas',exact:true}).click();
 assert.equal(payloads.filter(p=>p.action==='manageReservation').length,0);
 await detail.getByRole('button',{name:'Confirmar',exact:true}).click();
 await page.getByRole('heading',{name:'Estudio de Impresión Masiva en Hoja A4'}).waitFor();
 await page.getByRole('button',{name:/Google placa 10/}).waitFor();
 await page.getByRole('button',{name:/Asignar a 1 TAG/}).click();
 await page.locator('.a4-sheet-preview .card-plaque-10x10').waitFor();
 const issue=payloads.filter(p=>p.action==='manageReservation');assert.equal(issue.length,1);assert.equal(issue[0].batchId,'reservedB');
 assert.equal(payloads.filter(p=>p.action==='createBatchReservation').length,0);
});
test('direct A4 selector exposes reserved lots, omits archived reservations and returns without writing when cancelled',async t=>{
 const reservations=[{batchId:'reservedA',name:'Nueva reserva 10',productType:'plaque-10x10',reserved:true,quantity:5,revision:1,createdAt:'2026-12-27T01:48:00Z'},{batchId:'archived',name:'Reserva archivada',productType:'plaque-10x10',reserved:true,archived:true,quantity:5,revision:1}];
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,[...cards],[],reservations);
 await nav('Estudio Impresión A4');
 const direct=page.getByText('Selección directa',{exact:true}).locator('xpath=ancestor::div[contains(@class,"glass-panel")][1]');
 await direct.getByRole('button',{name:/Lote.*Todos los lotes/}).click();
 const reserved=direct.getByRole('button',{name:/Nueva reserva 10.*Sin emitir/});await reserved.waitFor();
 assert.equal(await direct.getByRole('button',{name:/Reserva archivada/}).count(),0);
 await reserved.click();const detail=page.getByRole('dialog',{name:'Detalle del lote'});
 await detail.getByRole('heading',{name:'Nueva reserva 10'}).waitFor();
 await detail.getByRole('button',{name:'Cerrar detalle del lote'}).click();
 await page.getByRole('button',{name:/Volver al Estudio A4/}).click();
 await page.getByRole('heading',{name:'Estudio de Impresión Masiva en Hoja A4'}).waitFor();
 assert.equal(payloads.some(p=>p.action==='manageReservation'||p.action==='createBatchReservation'),false);
});

test('portrait artwork uploaded for a square plaque preserves top and bottom, extends edges and follows format changes',async t=>{
 const squareCards=cards.map((c,i)=>({...c,id:'TAG-FIT'+i,trackingCode:'TAG-FIT'+i,batchId:'fit',batchName:'Lote adaptación',productType:'plaque-10x10'}));
 const twelveCards=squareCards.map((c,i)=>({...c,id:'TAG-FIT12'+i,trackingCode:'TAG-FIT12'+i,batchId:'fit12',batchName:'Lote 12 adaptable',productType:'plaque-12x12'}));
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,[...squareCards,...twelveCards],[]);
 const image=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=300;const x=c.getContext('2d');x.fillStyle='#f4f4f4';x.fillRect(0,0,200,150);x.fillStyle='#173d85';x.fillRect(0,150,200,150);x.fillStyle='#ff0000';x.fillRect(40,5,120,15);x.fillStyle='#00ff00';x.fillRect(40,280,120,15);return c.toDataURL().split(',')[1]});
 await nav('Biblioteca Plantillas');await page.getByRole('button',{name:'Nueva Plantilla',exact:true}).click();
 const editor=page.getByRole('dialog',{name:'Nueva plantilla'});
 await editor.getByPlaceholder(/Nombre de la Plantilla/).fill('Retrato adaptable');
 await editor.getByRole('button',{name:'Placa 10×10',exact:true}).click();
 await editor.locator('input[type=file]').setInputFiles({name:'vertical.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')});
 await editor.getByText('Imagen cargada',{exact:true}).waitFor();
 await editor.getByRole('button',{name:'Guardar Plantilla Permanente'}).click();
 const saved=payloads.find(p=>p.action==='saveOne').item.frontBg;
 const source=await page.evaluate(async s=>{const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]},saved);
 assert.ok(Math.abs(source[0]/source[1]-2/3)<0.01,'source must preserve original portrait proportions: '+source);
 await page.locator('.tq-library-row').filter({hasText:'Retrato adaptable'}).getByRole('button',{name:/Aplicar diseño al Estudio A4/}).click();
 await page.getByRole('button',{name:/Asignar a 1 TAG/}).click();
 const preview=page.locator('.a4-sheet-preview .print-artwork-img img').first();await preview.waitFor();
 await page.waitForFunction(()=>{const i=document.querySelector('.a4-sheet-preview .print-artwork-img img');return i?.complete&&i.naturalWidth===i.naturalHeight});
 const check=async locator=>locator.evaluate(async img=>{await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const px=(x,y)=>[...ctx.getImageData(Math.floor(c.width*x),Math.floor(c.height*y),1,1).data].slice(0,3);return {ratio:c.width/c.height,top:px(.5,.03),bottom:px(.5,.96),edgeTop:px(.02,.15),edgeBottom:px(.02,.8)}});
 const out=await check(preview);assert.ok(out.top[0]>210&&out.top[1]<55,'top text intact '+JSON.stringify(out));assert.ok(out.bottom[1]>200&&out.bottom[0]<60,'bottom text intact '+JSON.stringify(out));assert.ok(out.edgeTop[0]>210&&out.edgeBottom[2]>100&&out.edgeBottom[0]<70,JSON.stringify(out));
 const printed=page.locator('#print-area-wrapper .print-artwork-img img').first();assert.deepEqual(await check(printed),out);
 await page.getByRole('button',{name:/Placa 12 × 12/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 await page.waitForFunction(()=>{const i=document.querySelector('.a4-sheet-preview .print-artwork-img img');return i?.complete&&i.naturalWidth===i.naturalHeight&&i.naturalWidth===1440});
 const next=await check(page.locator('.a4-sheet-preview .print-artwork-img img').first());assert.equal(next.ratio,out.ratio);for(const k of ['top','bottom','edgeTop','edgeBottom'])next[k].forEach((v,i)=>assert.ok(Math.abs(v-out[k][i])<8,k+': '+v));
});

test('direct uploaded artwork adapts across all seven formats and mode changes without reupload',async t=>{
 const {page,nav}=await fixture(t,390,'dark');await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const image=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');x.fillStyle='#152950';x.fillRect(0,0,300,200);x.fillStyle='#ff0000';x.fillRect(4,55,12,90);x.fillStyle='#00ff00';x.fillRect(284,55,12,90);return c.toDataURL().split(',')[1]});
 await page.locator('input[type=file]').first().setInputFiles({name:'horizontal.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')});
 await page.getByText('Imagen aplicada al Anverso.',{exact:true}).waitFor();
 const formats=[['PVC horizontal',1712,1080],['PVC vertical',1080,1712],['Letrero 10 × 15',1200,1800],['Placa 10 × 10',1200,1200],['Placa 12 × 12',1440,1440],['Imán horizontal',300,200],['Imán cuadrado',1200,1200]];
 for(const [label,w,h] of formats){
  await page.getByRole('button',{name:new RegExp('^'+label)}).first().click();
  await page.waitForFunction(([w,h])=>{const i=document.querySelector('.a4-sheet-preview .print-artwork-img img');return i?.complete&&i.naturalWidth===w&&i.naturalHeight===h},[w,h]);
  const fitted=await page.locator('.a4-sheet-preview .print-artwork-img img').first().evaluate(async img=>{await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const sr=300/200,scale=Math.min(c.width/300,c.height/200),dx=(c.width-300*scale)/2; const px=x=>[...ctx.getImageData(Math.round(dx+x*scale),Math.floor(c.height/2),1,1).data];return [px(10),px(290)]});
  assert.ok(fitted[0][0]>210&&fitted[0][1]<50,label+JSON.stringify(fitted));assert.ok(fitted[1][1]>210&&fitted[1][0]<50,label+JSON.stringify(fitted));
 }
 const preview=page.locator('#studio-print-preview');await preview.getByText('Ajustes de imagen y papel',{exact:false}).click();
 await preview.getByRole('button',{name:'Sin deformar (recorta)'}).click();
 await page.waitForFunction(()=>!document.querySelector('button[disabled]')?.textContent?.includes('Imprimir'));
 await preview.getByRole('button',{name:'Adaptar automáticamente'}).click();
 await page.waitForFunction(()=>{const i=document.querySelector('.a4-sheet-preview .print-artwork-img img');return i?.complete&&i.naturalWidth===i.naturalHeight});
 assert.equal(await preview.getByRole('button',{name:'Adaptar automáticamente'}).getAttribute('aria-pressed'),'true');
});

test('compact plaque preview and printed contours coincide, preserve reusable strip, and mark only occupied slots',async t=>{
 const five=Array.from({length:5},(_,i)=>({...cards[0],id:'TAG-COMPACT'+i,trackingCode:'TAG-COMPACT'+i,serialNumber:i+1}));
 const {page,nav}=await fixture(t,390,'dark',false,false,0,five);
 await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview'), sheets=preview.locator('.a4-sheet-preview');
 assert.equal(await sheets.count(),2);
 assert.equal(await sheets.nth(0).locator('.sheet-cut-guides rect').count(),8);
 assert.equal(await sheets.nth(1).locator('.sheet-cut-guides rect').count(),2);
 const match=async sheet=>sheet.evaluate(e=>{const b=e.getBoundingClientRect(),svg=e.querySelector('.sheet-cut-guides'),vb=svg.viewBox.baseVal,c=[...e.querySelectorAll('.card-plaque-10x10,.card-plaque-12x12')];const rects=[...svg.querySelector('g').querySelectorAll('rect')];return c.map((a,i)=>{const r=a.getBoundingClientRect(),g=rects[i];return {x:(r.x-b.x)/b.width*vb.width,y:(r.y-b.y)/b.height*vb.height,w:r.width/b.width*vb.width,h:r.height/b.height*vb.height,gx:Number(g.getAttribute('x')),gy:Number(g.getAttribute('y')),gw:Number(g.getAttribute('width')),gh:Number(g.getAttribute('height')),rx:Number(g.getAttribute('rx'))}})});
 for(const sheet of [sheets.nth(0),sheets.nth(1)])for(const r of await match(sheet)){for(const [a,b] of [['x','gx'],['y','gy'],['w','gw'],['h','gh']])assert.ok(Math.abs(r[a]-r[b])<0.6,JSON.stringify(r));assert.equal(r.rx,3.18);}
 assert.equal(await preview.getByText(/Franja libre de 9 cm/).count(),1);
 await page.emulateMedia({media:'print'});
 const printed=page.locator('#print-area-wrapper .print-page-a4');for(const r of await match(printed.first()))assert.ok(Math.abs(r.y-r.gy)<0.3&&r.gy+r.gh<=207,JSON.stringify(r));
 await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:/Placa 12 × 12/}).click();
 assert.equal(await sheets.count(),3);assert.equal(await sheets.nth(2).locator('.sheet-cut-guides rect').count(),2);
 for(const r of await match(sheets.first()))assert.ok(Math.abs(r.x-r.gx)<0.6&&r.gx+r.gw===128,JSON.stringify(r));
 assert.equal(await preview.getByText(/Franja libre de 8,2 cm/).count(),1);
});

test('cut guides can combine exact straight cuts and rounded contours independently',async t=>{
 const four=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-GUIDE'+i,trackingCode:'TAG-GUIDE'+i,serialNumber:i+1}));
 const {page,nav}=await fixture(t,390,'dark',false,false,0,four);
 await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview'),sheet=preview.locator('.a4-sheet-preview').first();
 const straight=preview.getByRole('button',{name:'Rectas',exact:true}),curved=preview.getByRole('button',{name:'Curvas',exact:true});
 await straight.click(); assert.equal(await straight.getAttribute('aria-pressed'),'true');
 assert.equal(await sheet.locator('.sheet-cut-guides rect').count(),8);
 assert.equal(await sheet.locator('.sheet-cut-guides line').count(),16);
 await curved.click();assert.equal(await sheet.locator('.sheet-cut-guides rect').count(),0);
 assert.equal(await sheet.locator('.sheet-cut-guides line').count(),16);
 const line=await sheet.locator('.sheet-cut-guides line').first().evaluate(e=>[...['x1','y1','x2','y2'].map(k=>Number(e.getAttribute(k)))]);
 assert.deepEqual(line,[4,5,4,207]);
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('#print-area-wrapper .sheet-cut-guides line').count(),16);
 await page.emulateMedia({media:'screen'});await straight.click();
 assert.equal(await sheet.locator('.sheet-cut-guides').count(),0);
});

test('mixed A4 adds two selected 8 cm TAGs without resizing or duplicating the four 10 cm TAGs',async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-BIG'+i,trackingCode:'TAG-BIG'+i,serialNumber:i+1,batchId:'big',productType:'plaque-10x10'}));
 const small=Array.from({length:3},(_,i)=>({...cards[0],id:'TAG-SMALL'+i,trackingCode:'TAG-SMALL'+i,serialNumber:11+i,batchId:'small',batchName:'Lote 8 cm',productType:'plaque-8x8'}));
 const {page,nav,actions,payloads}=await fixture(t,390,'dark',false,true,0,[...big,...small],[{id:'design8',name:'Diseño 8 cm',category:'plaque-8x8'}]);
 await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview'),sheet=preview.locator('.a4-sheet-preview').first();
 await preview.getByRole('button',{name:'Completar franja inferior',exact:true}).click();
 const add=page.getByRole('dialog',{name:'Agregar otro lote'});
 await add.getByRole('button',{name:/Lote 8 cm/}).click();
 await add.getByRole('button',{name:/Diseño 8 cm/}).click();
 await add.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);
 assert.equal(await sheet.locator('.card-plaque-8x8').count(),2);
 assert.equal(await sheet.locator('.sheet-cut-guides rect').count(),12);
 await page.emulateMedia({media:'print'});
 const physical=await page.locator('#print-area-wrapper .print-page-a4').first().evaluate(e=>{const b=e.getBoundingClientRect();return [...e.querySelectorAll('.card-plaque-8x8')].map(c=>{const r=c.getBoundingClientRect();return [(r.x-b.x)*25.4/96,(r.y-b.y)*25.4/96,r.width*25.4/96,r.height*25.4/96]})});
 assert.equal(physical.length,2);for(const [x,y,w,h] of physical){assert.ok(x>=4&&x+w<=206&&y>=209&&y+h<=293&&Math.abs(w-80)<.2&&Math.abs(h-80)<.2,JSON.stringify(physical));}
 assert.ok(physical[0][0]+80<physical[1][0]);
 assert.ok(!actions.includes('markCardsExposed'));
 const pdf=await page.pdf({...(process.env.STUDIO_SCREENSHOTS?{path:process.env.STUDIO_SCREENSHOTS+'/plaque-mixed.pdf'}:{}),preferCSSPageSize:true,printBackground:true});
 assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
 await page.emulateMedia({media:'screen'});
 await page.evaluate(()=>{window.print=()=>{window.__printed=true}});
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();await page.waitForFunction(()=>window.__printed===true);
 assert.deepEqual(payloads.filter(p=>p.action==='markCardsExposed').map(p=>p.cardIds),[[...big.map(q=>q.id),small[0].id,small[1].id].sort()]);
 await page.getByRole('button',{name:/Placa 8 × 8/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 assert.equal(await preview.locator('.a4-sheet-preview .card-plaque-8x8').count(),3);
 assert.equal(await preview.locator('.a4-sheet-preview .card-plaque-10x10').count(),0);
 const measured=await sheet.evaluate(e=>{const b=e.getBoundingClientRect(),r=e.querySelector('.card-plaque-8x8').getBoundingClientRect();return [(r.x-b.x)/b.width*210,(r.y-b.y)/b.height*297,r.width/b.width*210,r.height/b.height*297]});
 for(const [i,v] of [23,24.5,80,80].entries())assert.ok(Math.abs(measured[i]-v)<.6,JSON.stringify(measured));
});

test('add another lot directly from composition, choose the appropriate template and preserve the original four TAGs',async t=>{
 const big=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-MAIN'+i,trackingCode:'TAG-MAIN'+i,serialNumber:21+i,batchId:'main',batchName:'Principal 10 cm',productType:'plaque-10x10'}));
 const small=Array.from({length:4},(_,i)=>({...cards[0],id:'TAG-PLUS'+i,trackingCode:'TAG-PLUS'+i,serialNumber:31+i,batchId:'plus',batchName:'Complementario 8 cm',productType:'plaque-8x8'}));
 const {page,nav,actions}=await fixture(t,390,'dark',false,false,0,[...big,...small],[{id:'design10',name:'Diseño principal',category:'plaque-10x10'},{id:'design8',name:'Diseño complementario',category:'plaque-8x8'}]);
 await nav('Estudio Impresión A4');await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 // The first compatible base lot and its template auto-select.
 const assign=page.getByRole('button',{name:/Asignar a 1 TAG/});await assign.waitFor();
 const qty=page.locator('input[type=number]').first();await qty.fill('4');
 await page.getByRole('button',{name:/Asignar a 4 TAG/}).click();
 const preview=page.locator('#studio-print-preview'), sheet=preview.locator('.a4-sheet-preview').first();
 assert.equal(await sheet.locator('.card-plaque-10x10').count(),4);
 const mainIds=await sheet.locator('.card-plaque-10x10 [data-identifier-ink]').allTextContents();
 const add=page.getByRole('button',{name:'Agregar otro lote',exact:true});
 await add.click({timeout:3500});
 const dialog=page.getByRole('dialog',{name:'Agregar otro lote'});await dialog.waitFor();
 const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390&&box.y>=0&&box.y+box.height<=760,JSON.stringify(box));
 await dialog.getByRole('button',{name:/Complementario 8 cm/}).click();
 await dialog.getByRole('button',{name:/Diseño complementario/}).click();
 assert.equal(await dialog.getByRole('button',{name:'Agregar 2 placas a la hoja'}).isEnabled(),true);
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/agregar-otro-lote.png'});
 await dialog.getByRole('button',{name:'Agregar 2 placas a la hoja'}).click();
 assert.equal(await dialog.count(),0); assert.equal(await preview.locator('.a4-sheet-preview').count(),1);
 assert.deepEqual(await sheet.locator('.card-plaque-10x10 [data-identifier-ink]').allTextContents(),mainIds);
 assert.deepEqual(await sheet.locator('.card-plaque-8x8 [data-identifier-ink]').allTextContents(),['31','32']);
 await page.locator('.studio-signature-options summary').click();
 await page.getByRole('button',{name:'Agregar firma comercial',exact:true}).click();
 assert.equal(await sheet.locator('.card-plaque-10x10 [data-print-signature]').count(),4);
 assert.equal(await sheet.locator('.card-plaque-8x8 [data-print-signature]').count(),2);
 assert.deepEqual(await page.locator('#print-area-wrapper [data-print-signature]').allTextContents(),Array(6).fill('tocaqui.store'));
 await page.getByRole('button',{name:'Quitar firma comercial',exact:true}).click();
 await page.getByRole('button',{name:'Editar lote complementario',exact:true}).click();
 await dialog.getByRole('button',{name:/TAG 31/}).click();
 await dialog.getByRole('button',{name:'Cancelar',exact:true}).click();
 assert.deepEqual(await sheet.locator('.card-plaque-8x8 [data-identifier-ink]').allTextContents(),['31','32']);
 await page.getByRole('button',{name:'Quitar lote complementario',exact:true}).click();
 assert.equal(await sheet.locator('.card-plaque-8x8').count(),0);
 assert.deepEqual(await sheet.locator('.card-plaque-10x10 [data-identifier-ink]').allTextContents(),mainIds);
 assert.ok(!actions.includes('markCardsExposed'));
});

test('production print selection excludes explicit incompatible physical formats and archived lots',async t=>{
 const products=[
  {...cards[0],id:'TAG-PRINT-A',trackingCode:'TAG-PRINT-A',serialNumber:51,batchId:'valid10',batchName:'Vigente 10',productType:'plaque-10x10'},
  {...cards[0],id:'TAG-PRINT-B',trackingCode:'TAG-PRINT-B',serialNumber:52,batchId:'pvc',batchName:'PVC real',productType:'pvc-horizontal'},
  {...cards[0],id:'TAG-PRINT-C',trackingCode:'TAG-PRINT-C',serialNumber:53,batchId:'arch10',batchName:'Archivado 10',productType:'plaque-10x10'},
  {...cards[0],id:'TAG-PRINT-D',trackingCode:'TAG-PRINT-D',serialNumber:54,batchId:'plaque12',batchName:'Placa 12',productType:'plaque-12x12'}
 ];
 const lots=[{batchId:'valid10',name:'Vigente 10',productType:'plaque-10x10',reserved:false,archived:false},{batchId:'arch10',name:'Archivado 10',productType:'plaque-10x10',reserved:false,archived:true}];
 const {page,nav,actions}=await fixture(t,390,'dark',false,false,0,products,[{id:'design10',name:'Placa 10',category:'plaque-10x10'}],lots);
 await nav('Estudio Impresión A4');await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 await page.waitForTimeout(150);
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview');
 assert.deepEqual(await preview.locator('.a4-sheet-preview [data-identifier-ink]').allTextContents(),['51']);
 assert.ok(!actions.includes('markCardsExposed'));
});

test('dashboard shows actual unissued reservations and opens the exact lot rather than a generic list',async t=>{
 const reserve={batchId:'reserved-new',name:'Reserva de placas nuevas',productType:'plaque-8x8',reserved:true,quantity:6,archived:false,revision:1,createdAt:'2026-12-27T03:20:00Z'};
 const {page,actions}=await fixture(t,390,'dark',false,false,0,cards,[],[reserve]);
 const row=page.getByRole('button',{name:/Reserva de placas nuevas/});
 await row.waitFor({timeout:3500});assert.match(await row.innerText(),/Sin emitir/);
 await row.click();const modal=page.getByRole('dialog',{name:'Detalle del lote'});await modal.waitFor();
 assert.match(await modal.innerText(),/Reserva de placas nuevas/);assert.ok(!actions.includes('manageReservation'));
});

test('10x15 library and template editor are single-face at full preview width',async t=>{
 const {page,nav}=await fixture(t,390,'dark',false,false,0,cards,[{id:'poster',name:'Letrero una cara',category:'10x15'}]);
 await nav('Biblioteca Plantillas');
 const row=page.locator('.tq-library-row').filter({hasText:'Letrero una cara'});
 await row.waitFor();
 assert.equal(await row.getByText('Reverso',{exact:true}).count(),0);
 await row.getByRole('button',{name:'Previsualizar'}).click();
 const view=page.getByRole('dialog',{name:'Vista previa de Letrero una cara'});
 assert.equal(await view.getByText('Reverso',{exact:true}).count(),0);
 await view.getByRole('button',{name:'Cerrar'}).click();
 await row.getByRole('button',{name:'Editar',exact:true}).click();
 const editor=page.getByRole('dialog',{name:'Editar plantilla'});
 assert.equal(await editor.locator('input[type=file]').count(),1);
});

test('inventory renders large production lots only when the folder is opened',async t=>{
 const many=Array.from({length:120},(_,i)=>({...cards[0],id:'TAG-BULK'+i,trackingCode:'TAG-BULK'+i,serialNumber:100+i,batchId:'bulk',batchName:'Lote voluminoso'}));
 const {page,nav}=await fixture(t,390,'dark',false,false,0,many);
 await nav('Gestión de Tarjetas');const folder=page.locator('.tq-card-folder').filter({hasText:'Lote voluminoso'});
 await folder.waitFor();assert.equal(await folder.locator('.tq-folder-card-row').count(),0);
 await folder.locator('summary').click();await folder.locator('.tq-folder-card-row').first().waitFor();
 assert.equal(await folder.locator('.tq-folder-card-row').count(),120);
 await folder.locator('summary').click();await page.waitForFunction(()=>!document.querySelector('.tq-folder-card-row'));
});

test('Inicio uses consistent local line icons without stacked decorative glyphs',async t=>{
 const {page}=await fixture(t,390,'dark');
 const icons=await page.locator('.tocaqui-dashboard .studio-line-icon').evaluateAll(nodes=>nodes.map(n=>({name:n.dataset.icon,w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height,mask:getComputedStyle(n).maskImage})));
 assert.ok(icons.length>=17,'home icon set incomplete');
 assert.ok(icons.every(i=>i.mask.startsWith('url("data:image/svg+xml')&&i.w>10&&i.w===i.h),JSON.stringify(icons));
 assert.equal(await page.locator('.tq-hero-art .studio-line-icon').count(),1);
 assert.equal(await page.locator('.tocaqui-dashboard i.fa-solid').count(),0);
 assert.equal(await page.locator('.tq-mobile-nav .studio-line-icon').count(),5);
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/home-icons-390.png',fullPage:true});
});

test('private delivery code is only prepared after independent physical readings and can be closed internally',async t=>{
 const {page,nav}=await fixture(t,390,'dark');const events=[];let prepared=false;
 const {validateRequest}=await import('../supabase/functions/tocaqui-personal-card/contract.mjs');
 await page.route('**/functions/v1/tocaqui-personal-card',async r=>{
  if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'https://workshop.test','access-control-allow-headers':'content-type,apikey'}});
  const p=r.request().postDataJSON();events.push(p.action);
  let result;try{const v=validateRequest(p);assert.equal(v.tag,'TAG-DEMO02');assert.equal(v.secret,'b'.repeat(64));
   if(v.action==='adminStatus')result={ok:true,state:prepared?'prepared':'none'};
   else if(v.action==='prepare'){prepared=true;result={ok:true,state:'prepared',code:'a'.repeat(24),expires:'2027-03-27T00:00:00Z'};}
   else throw Error('Unexpected '+v.action);
  }catch(e){return r.fulfill({status:400,json:{ok:false,error:e.message}})}
  return r.fulfill({json:result,headers:{'access-control-allow-origin':'https://workshop.test'}});
 });
 await nav('Gestión de Tarjetas');
 const folder=page.locator('.tq-card-folder').filter({hasText:'Lote pruebas'});await folder.locator('summary').click();
 const row=folder.locator('.tq-folder-card').filter({hasText:'Local Beta'});await row.locator('.tq-folder-card-row').click();
 await row.getByRole('button',{name:'Entrega personal'}).click();
 const dlg=page.getByRole('dialog',{name:'Entrega de tarjeta personal'});await dlg.getByText('Sin código de entrega').waitFor();
 const expected='https://go.tocaqui.store/t/?tag=TAG-DEMO02';
 const wrong='https://go.tocaqui.store/t/?tag=TAG-DEMO01';
 await dlg.getByText(expected,{exact:true}).waitFor({timeout:3000});
 const generate=dlg.getByRole('button',{name:'Generar código privado'});
 assert.equal(await generate.isEnabled(),false);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.__copiedLink=v,readText:async()=>{throw new Error('not permitted')}}}));
 await dlg.getByRole('button',{name:'Copiar enlace'}).click();
 assert.equal(await page.evaluate(()=>window.__copiedLink),expected);
 assert.equal(await generate.isEnabled(),false);
 await dlg.getByRole('button',{name:'Pegar lectura NFC'}).click();
 await dlg.getByText('Abre «Ingresar lectura manual» y pega el enlace copiado desde el lector.').waitFor();
 await dlg.getByText('Ingresar lectura manual',{exact:true}).click();
 await dlg.getByLabel('URL leída del NFC').fill(wrong);
 await dlg.getByText('El NFC corresponde a otra tarjeta.').waitFor();
 await dlg.getByLabel('URL leída del NFC').fill('');
 await dlg.getByText('Ingresar lectura manual',{exact:true}).click();
 assert.equal(await generate.isEnabled(),false);
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/personal-quick.png'});
 const photo=dlg.locator('input[type=file][accept="image/*"]');
 const qrImage=async url=>Buffer.from((await page.evaluate(value=>window.QRCode.toDataURL(value,{width:500,margin:4}),url)).split(',')[1],'base64');
 await photo.setInputFiles({name:'qr-erroneo.png',mimeType:'image/png',buffer:await qrImage(wrong)});
 await dlg.getByText('El QR corresponde a otra tarjeta.').waitFor();
 assert.equal(await generate.isEnabled(),false);
 await photo.setInputFiles({name:'qr-correcto.png',mimeType:'image/png',buffer:await qrImage(expected)});
 await dlg.getByText('QR correcto',{exact:true}).waitFor();
 assert.equal(await generate.isEnabled(),false);
 await page.evaluate(value=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>value,writeText:async()=>{}}}),wrong);
 await dlg.getByRole('button',{name:'Pegar lectura NFC'}).click();
 await dlg.getByText('El NFC corresponde a otra tarjeta.').waitFor();
 assert.equal(await generate.isEnabled(),false);
 await page.evaluate(value=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>value,writeText:async()=>{}}}),expected);
 await dlg.getByRole('button',{name:'Pegar lectura NFC'}).click();
 await dlg.getByText('NFC correcto',{exact:true}).waitFor();
 await generate.click();
 await dlg.getByText('AAAA-AAAA-AAAA-AAAA-AAAA-AAAA',{exact:true}).waitFor();
 const rect=await dlg.boundingBox();assert.ok(rect.width<=390&&rect.x>=0);
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/personal-admin.png'});
 await dlg.getByRole('button',{name:'Cerrar',exact:true}).click();
 assert.equal(await dlg.count(),0);
 assert.deepEqual(events,['adminStatus','prepare']);
});

test('template library browses bounded visual pages, format folders and inferred themes without any writes',async t=>{
 const formats=['pvc-horizontal','pvc-vertical','10x15','plaque-8x8','plaque-10x10','plaque-12x12','magnet-horizontal','magnet-square'];
 const subject=['Google Reseñas','Carta digital','Wi-Fi invitados','Paga aquí','Presentación','Agenda de citas','Instagram','Fidelización'];
 const colored=['#254477','#184f46','#20445a','#533666','#3d3456','#614139','#156f80','#253142'];
 const artwork=(title,i)=>'data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="240"><rect width="220" height="240" rx="18" fill="'+colored[i%8]+'"/><circle cx="110" cy="43" r="24" fill="#d5eaff" opacity=".85"/><text x="110" y="92" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="white">'+title+'</text><rect x="70" y="118" width="80" height="80" rx="8" fill="#dce7f2"/><text x="110" y="219" text-anchor="middle" font-family="sans-serif" font-size="10" fill="white">TOCAQUI</text></svg>').toString('base64');
 const many=Array.from({length:32},(_,i)=>({id:'design-'+i,category:formats[i%8],name:subject[i%8]+' · Modelo '+String(i+1).padStart(2,'0'),updatedAt:Date.now()+i,frontBg:artwork(subject[i%8],i),backBg:artwork('Contacto',i)}));
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,cards,many);
 await nav('Biblioteca Plantillas');
 const grid=page.locator('.tq-library-grid'),rows=grid.locator('.tq-library-row');await rows.first().waitFor();
 assert.equal(await rows.count(),6);assert.match(await rows.first().innerText(),/Modelo 32/);
 assert.equal(await grid.locator('img').count(),6);
 const dims=await grid.evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,overflow:document.documentElement.scrollWidth-innerWidth}));
 assert.equal(dims.columns,2);assert.ok(dims.overflow<=1);
 if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/library-390.png',fullPage:true});
 await page.getByRole('button',{name:'Página siguiente',exact:true}).first().click();
 assert.match(await rows.first().innerText(),/Modelo 26/);
 await page.getByRole('button',{name:'Medida o formato'}).click();
 await page.getByRole('dialog',{name:'Medida o formato'}).getByRole('button',{name:/^Placas ·/}).click();
 assert.equal(await rows.count(),6);assert.ok(await rows.evaluateAll(es=>es.every(e=>e.innerText.includes('Placa'))));
 await page.getByRole('group',{name:'Temas de diseño'}).getByRole('button',{name:/Presentación/}).click();
 assert.equal(await rows.count(),4);
 await page.getByRole('button',{name:'Medida o formato'}).click();
 await page.getByRole('dialog',{name:'Medida o formato'}).getByRole('button',{name:/Placa 10 × 10/}).click();
 assert.equal(await rows.count(),4);
 await page.getByRole('textbox',{name:'Buscar plantillas'}).fill('10 x 10 presentacion');
 assert.equal(await rows.count(),4);
 await page.getByRole('button',{name:'Limpiar filtros',exact:true}).click();assert.equal(await rows.count(),6);
 await page.getByRole('textbox',{name:'Buscar plantillas'}).fill('wifi');assert.equal(await rows.count(),4);
 await rows.first().getByRole('button',{name:'Previsualizar',exact:true}).click();
 const preview=page.getByRole('dialog',{name:/Vista previa de Wi-Fi/});await preview.getByText('Anverso',{exact:true}).waitFor();assert.equal(await preview.getByText('Reverso',{exact:true}).count(),0);
 await preview.getByRole('button',{name:'Duplicar',exact:true}).click();const editor=page.getByRole('dialog',{name:'Nueva plantilla'});await editor.getByPlaceholder(/Nombre de la Plantilla/).waitFor();assert.match(await editor.getByPlaceholder(/Nombre de la Plantilla/).inputValue(),/^Copia de/);await editor.getByRole('button',{name:'Cerrar'}).click();
 assert.equal(await rows.count(),4);assert.ok(!payloads.some(p=>['saveOne','delete','patchCard','markCardsExposed'].includes(p.action)));
});

test('choosing a theme clears the old format and shows designs of all sizes, then supports narrowing',async t=>{
 const mixed=[
 {id:'menu1',category:'10x15',name:'Menú principal'},
 {id:'menu2',category:'plaque-10x10',name:'Menús QR'},
 {id:'menu3',category:'plaque-12x12',name:'Carta digital'},
 {id:'reviews1',category:'10x15',name:'Google Reseñas vertical'},
 {id:'reviews2',category:'plaque-10x10',name:'Opiniones de clientes'}];
 const {page,nav,payloads}=await fixture(t,390,'dark',false,false,0,cards,mixed);
 await nav('Biblioteca Plantillas');
 const theme=page.getByRole('group',{name:'Temas de diseño'});
 const rows=page.locator('.tq-library-row');
 await theme.getByRole('button',{name:/Menús/}).click({timeout:2500});
 assert.equal(await rows.count(),3);
 await page.getByRole('button',{name:'Medida o formato'}).click();
 await page.getByRole('dialog',{name:'Medida o formato'}).getByRole('button',{name:/Placa 10 × 10/}).click();
 assert.equal(await rows.count(),1);assert.match(await rows.first().innerText(),/Menús QR/);
 await theme.getByRole('button',{name:/Reseñas/}).click();
 assert.equal(await rows.count(),2);
 assert.match(await rows.allTextContents().then(x=>x.join(' ')),/10 × 15/);
 assert.match(await rows.allTextContents().then(x=>x.join(' ')),/10 × 10/);
 assert.ok(!payloads.some(p=>['saveOne','delete','patchCard','markCardsExposed'].includes(p.action)));
});

test('optional signature renders exactly the same in preview and print without changing QR or TAG; warns before overlap',async t=>{
 const {page,nav,payloads}=await fixture(t,1280,'dark',false,true,0,cards.map(c=>({...c,productType:'plaque-10x10'})));await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('.a4-sheet-preview').first(),printed=page.locator('#print-area-wrapper .print-page-a4').first();
 await preview.locator('[data-identifier-ink]').first().waitFor();
 await page.waitForFunction(()=>[...document.querySelectorAll('.a4-sheet-preview img[alt="QR Code"]')].every(i=>i.complete&&i.naturalWidth>0));
 const ids=await preview.locator('[data-identifier-ink]').allTextContents(),qr=await preview.locator('img[alt="QR Code"]').evaluateAll(img=>img.map(i=>i.getAttribute('src')));
 assert.equal(await preview.locator('[data-print-signature]').count(),0);
 await page.locator('.studio-signature-options summary').click();
 await page.getByRole('button',{name:'Agregar firma comercial',exact:true}).click();
 assert.deepEqual(await preview.locator('[data-print-signature]').allTextContents(),ids.map(()=> 'tocaqui.store'));
 assert.deepEqual(await printed.locator('[data-print-signature]').allTextContents(),ids.map(()=> 'tocaqui.store'));
 assert.equal(await preview.locator('[data-print-signature]').first().getAttribute('data-signature-position'),'bottom-center');
 await page.locator('.studio-signature-position-options summary').click();
 await page.getByRole('button',{name:'Web · Centro',exact:true}).click();
 await page.getByText('Una firma se superpone al QR, TAG u otra firma. Cambia su posición o tamaño.',{exact:true}).waitFor();
 await page.evaluate(()=>{window.print=()=>{window.__printed=true}});
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();
 await page.getByText(/No se pudo preparar la impresión: Una firma se superpone/).waitFor();
 assert.equal(payloads.filter(p=>p.action==='markCardsExposed').length,0);
 assert.equal(await page.evaluate(()=>!!window.__printed),false);
 await page.getByRole('button',{name:'Web · Abajo centro',exact:true}).click();
 await page.getByRole('button',{name:'Firma: WhatsApp',exact:true}).click();
 await page.getByLabel('WhatsApp',{exact:true}).fill('+56 9 1234 5678');
 assert.equal(await page.getByRole('button',{name:'Firma: Web',exact:true}).getAttribute('aria-pressed'),'true');
 assert.deepEqual(await preview.locator('[data-signature-kind="web"]').allTextContents(),ids.map(()=> 'tocaqui.store'));
 assert.deepEqual(await preview.locator('[data-signature-kind="whatsapp"]').allTextContents(),ids.map(()=> 'WhatsApp +56 9 1234 5678'));
 assert.equal(await preview.locator('[data-print-signature]').count(),ids.length);
 assert.equal(await preview.locator('[data-print-signature]').first().evaluate(n=>n.style.bottom),'2%');
 const slider=page.getByRole('slider',{name:'Tamaño de firma WhatsApp'});
 await slider.fill('12');
 assert.equal(await preview.locator('[data-signature-kind="whatsapp"]').first().evaluate(n=>n.style.fontSize),'12px');
 assert.equal(await printed.locator('[data-signature-kind="whatsapp"]').first().evaluate(n=>n.style.fontSize),'12px');
 assert.equal(await preview.locator('[data-signature-kind="web"]').first().evaluate(n=>n.style.fontSize),'7px');
 await page.locator('.studio-signature-field').filter({has:page.getByLabel('WhatsApp',{exact:true})}).locator('summary').click();
 await page.getByRole('button',{name:'WhatsApp · Arriba izquierda',exact:true}).click();
 assert.equal(await preview.locator('[data-print-signature]').count(),ids.length*2);
 assert.equal(await preview.locator('[data-signature-kind="whatsapp"]').first().evaluate(n=>n.parentElement.dataset.signaturePosition),'top-left');
 assert.deepEqual(await preview.locator('[data-identifier-ink]').allTextContents(),ids);
 assert.deepEqual(await preview.locator('img[alt="QR Code"]').evaluateAll(img=>img.map(i=>i.getAttribute('src'))),qr);
 const upload=async color=>{
  const data=await page.evaluate(color=>{const c=document.createElement('canvas');c.width=400;c.height=400;let x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,400,400);return c.toDataURL().split(',')[1]},color);
  await page.locator('input[type=file]').first().setInputFiles({name:color+'.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});
  await page.getByText('Imagen aplicada al Anverso.',{exact:true}).waitFor();
 };
 for(const [color,rgb] of [['white','rgb(0, 0, 0)'],['black','rgb(255, 255, 255)']]){
   await upload(color);
   await page.waitForFunction(rgb=>{const a=document.querySelector('.a4-sheet-preview [data-print-signature]'),b=document.querySelector('#print-area-wrapper [data-print-signature]');return a?.dataset.signatureInk==='ready'&&b?.dataset.signatureInk==='ready'&&getComputedStyle(a).color===rgb&&getComputedStyle(b).color===rgb},rgb,{timeout:7000});
 }
 if(process.env.STUDIO_SCREENSHOTS){await page.locator('.studio-signature-options').scrollIntoViewIfNeeded();await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/firma-control.png'});}
 await page.getByRole('button',{name:'Firma: Dirección',exact:true}).click();await page.getByLabel('Dirección',{exact:true}).fill('Av. Central 100');
 assert.deepEqual(await printed.locator('[data-signature-kind="address"]').allTextContents(),ids.map(()=> 'Av. Central 100'));
 await page.getByRole('button',{name:'Firma: Dirección',exact:true}).click();
 await page.getByRole('button',{name:'Firma: Web',exact:true}).click(); assert.equal(await preview.locator('[data-signature-kind="web"]').count(),0);
 await page.getByRole('button',{name:'Firma: Web',exact:true}).click();assert.equal(await page.getByLabel('Web',{exact:true}).inputValue(),'tocaqui.store');
 await page.emulateMedia({media:'print'});
 assert.equal(await printed.locator('[data-print-signature]').first().evaluate(n=>getComputedStyle(n).color),'rgb(255, 255, 255)');
 await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();await page.waitForFunction(()=>window.__printed===true);
 assert.equal(payloads.filter(p=>p.action==='markCardsExposed').length,1);
 await page.getByRole('button',{name:'Quitar firma comercial',exact:true}).click();assert.equal(await preview.locator('[data-print-signature]').count(),0);
});

test('desktop print keeps the exact issued sheet when core data refreshes during printer setup; cancel restores editor',async t=>{
 const current=cards.map((card,i)=>({...card,serialNumber:'PRINTTEST'+i,productType:'plaque-10x10'}));
 const {page,nav,actions,payloads}=await fixture(t,1366,'dark',false,true,0,current);
 await nav('Estudio Impresión A4');await page.getByRole('button',{name:/Placa 10 × 10/}).click();await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const editor=page.locator('#print-area-wrapper');
 await page.waitForFunction(()=>[...document.querySelectorAll('#print-area-wrapper img')].every(i=>i.complete&&i.naturalWidth>0));
 const expected=await editor.locator('[data-identifier-ink]').allTextContents();assert.equal(expected.length,2);
 const qr=await editor.locator('img[alt="QR Code"]').evaluateAll(nodes=>nodes.map(n=>n.src));
 await page.evaluate(()=>{window.print=()=>{window.__printed=true;window.dispatchEvent(new Event('beforeprint'))}});
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();await page.waitForFunction(()=>window.__printed===true);
 assert.equal(payloads.filter(p=>p.action==='markCardsExposed').length,1);
 // Printer settings may refocus the installed application; reproduce a list refresh
 // replacing the live source while the operating system is still preparing the job.
 current.splice(0);
 await page.waitForTimeout(1000);
 const before=actions.filter(a=>a==='listCore').length;
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await page.waitForFunction(()=>document.querySelectorAll('#print-area-wrapper .print-page-a4').length===0);
 assert.ok(actions.filter(a=>a==='listCore').length>before);
 const frozen=page.locator('#studio-print-snapshot');
 assert.equal(await frozen.locator('.print-page-a4').count(),1,'printer source must survive live editor refresh');
 assert.deepEqual(await frozen.locator('[data-identifier-ink]').allTextContents(),expected);
 assert.deepEqual(await frozen.locator('img[alt="QR Code"]').evaluateAll(nodes=>nodes.map(n=>n.src)),qr);
 for(const width of [800,1200,600]){
  await page.setViewportSize({width,height:900});await page.emulateMedia({media:'print'});
  const dims=await frozen.locator('.print-page-a4').first().evaluate(n=>{const r=n.getBoundingClientRect(),c=n.querySelector('.card-plaque-10x10').getBoundingClientRect();return [r.width,r.height,c.width,c.height]});
  assert.ok(Math.abs(dims[0]-210*96/25.4)<1&&Math.abs(dims[1]-297*96/25.4)<1&&Math.abs(dims[2]-100*96/25.4)<1&&Math.abs(dims[3]-100*96/25.4)<1,JSON.stringify(dims));
 }
 const pdf=await page.pdf({...(process.env.STUDIO_SCREENSHOTS?{path:process.env.STUDIO_SCREENSHOTS+'/desktop-printer-refresh.pdf'}:{}),preferCSSPageSize:true,printBackground:true});
 assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
 await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 assert.equal(await frozen.count(),0);assert.equal(await page.locator('#root').isVisible(),true);
});

test('desktop landscape print preserves two duplicate signs, artwork and signatures; cancellation permits a fresh job',async t=>{
 const poster={...cards[0],id:'TAG-POSTERPRINT',trackingCode:'TAG-POSTERPRINT',serialNumber:'POSTERTEST',productType:'10x15'};
 const {page,nav,payloads}=await fixture(t,1280,'dark',false,true,0,[poster]);
 await nav('Estudio Impresión A4');await page.getByRole('button',{name:/10 × 15|10 x 15/}).first().click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 await page.getByRole('button',{name:'Duplicar letrero'}).click();
 const art=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=300;const x=c.getContext('2d');x.fillStyle='#204b72';x.fillRect(0,0,200,300);x.fillStyle='#ffc947';x.fillRect(15,15,170,40);return c.toDataURL().split(',')[1]});
 await page.locator('input[type=file]').first().setInputFiles({name:'demo-print.png',mimeType:'image/png',buffer:Buffer.from(art,'base64')});
 await page.getByText('Imagen aplicada al Anverso.',{exact:true}).waitFor();
 const expectedArt=await page.locator('#print-area-wrapper .print-artwork-img img').evaluateAll(nodes=>nodes.map(n=>n.src));
 await page.locator('.studio-signature-options summary').click();await page.getByRole('button',{name:'Agregar firma comercial',exact:true}).click();
 await page.evaluate(()=>{window.print=()=>{window.__printCount=(window.__printCount||0)+1}});
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();await page.waitForFunction(()=>window.__printCount===1);
 const frozen=page.locator('#studio-print-snapshot');
 assert.equal(await frozen.locator('.card-poster-10x15').count(),2);
 assert.deepEqual(await frozen.locator('.print-artwork-img img').evaluateAll(nodes=>nodes.map(n=>n.src)),expectedArt);
 assert.deepEqual(await frozen.locator('[data-signature-kind="web"]').allTextContents(),['tocaqui.store','tocaqui.store']);
 await page.emulateMedia({media:'print'});
 const dims=await frozen.locator('.print-page-a4').evaluate(n=>{const r=n.getBoundingClientRect();return [r.width,r.height]});
 assert.ok(Math.abs(dims[0]-297*96/25.4)<1&&Math.abs(dims[1]-210*96/25.4)<1);
 const pdf=await page.pdf({...(process.env.STUDIO_SCREENSHOTS?{path:process.env.STUDIO_SCREENSHOTS+'/desktop-landscape-print.pdf'}:{}),preferCSSPageSize:true,printBackground:true});
 assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
 await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));assert.equal(await frozen.count(),0);
 assert.equal(await page.locator('#studio-print-preview .card-poster-10x15').count(),2);
 await page.getByLabel('Web',{exact:true}).fill('nuevo.example');
 await page.getByRole('button',{name:/Imprimir ANVERSO/}).click();await page.waitForFunction(()=>window.__printCount===2);
 assert.deepEqual(await frozen.locator('[data-signature-kind="web"]').allTextContents(),['nuevo.example','nuevo.example']);
 assert.equal(payloads.filter(p=>p.action==='markCardsExposed').length,2);
 assert.ok(payloads.filter(p=>p.action==='markCardsExposed').every(p=>p.cardIds.length===1&&p.cardIds[0]===poster.id));
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
});

test('card inventory shows exact NFC URL inline for active and pending cards without opening activation',async t=>{
 const {page,nav}=await fixture(t,390,'dark');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.__copiedLink=v}}));
 await nav('Gestión de Tarjetas');
 const folder=page.locator('.tq-card-folder').filter({hasText:'Lote pruebas'});
 await folder.locator('summary').click();
 for(const [name,tag] of [['Local Alfa','TAG-DEMO01'],['Local Beta','TAG-DEMO02']]){
  const row=folder.locator('.tq-folder-card').filter({hasText:name});
  await row.locator('.tq-folder-card-row').click();
  const bar=row.locator('.studio-card-nfc-link');
  await bar.waitFor({timeout:2500});
  const expected='https://go.tocaqui.store/t/?tag='+tag;
  assert.equal(await bar.locator('textarea').inputValue(),expected);
  await bar.getByRole('button',{name:'Copiar URL'}).click();
  assert.equal(await page.evaluate(()=>window.__copiedLink),expected);
  assert.equal(await page.getByRole('dialog').count(),0);
  const box=await bar.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390);
 }
 assert.equal(await folder.locator('.studio-card-nfc-link').count(),1);
});

test('print workspace presents the actual A4 sheet ahead of optional controls and keeps preparation separate',async t=>{
 const {page,nav}=await fixture(t,390,'dark');
 await nav('Estudio Impresión A4');
 await page.getByRole('button',{name:/Placa 10 × 10/}).click();
 await page.getByRole('button',{name:/Seleccionar todas/}).click();
 const preview=page.locator('#studio-print-preview'),paper=preview.getByRole('region',{name:'Hojas A4 de vista previa'});
 await paper.locator('.a4-sheet-preview').first().waitFor();
 const before=await preview.evaluate(e=>{
  const top=q=>e.querySelector(q).getBoundingClientRect().top;
  return {paper:top('.studio-paper-scroll'),image:top('details'),qr:top('.tq-fold'),gs:e.querySelectorAll('details[open]').length};
 });
 assert.ok(before.paper<before.image,'the paper must be shown before optional adjustments: '+JSON.stringify(before));
 assert.ok(before.paper<before.qr,'QR adjustments must not compete with the sheet');
 assert.equal(before.gs,0);
 const prep=page.locator('#studio-print-preparation');
 await prep.waitFor();
 assert.equal(await prep.getByText('Selección directa',{exact:true}).count(),1);
 assert.equal(await preview.locator('.studio-signature-options').count(),1);
 if(process.env.STUDIO_SCREENSHOTS){await preview.scrollIntoViewIfNeeded();await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/print-flow-mobile.png'});}
 await preview.getByText('Ajustes del QR',{exact:false}).click();
 await preview.getByRole('button',{name:/Mover QR activo/}).waitFor();
 const paperBefore=await paper.locator('.a4-sheet-preview').first().evaluate(e=>e.getBoundingClientRect().top-e.closest('#studio-print-preview').getBoundingClientRect().top);
 await preview.getByRole('button',{name:/Mover QR activo/}).click();
 assert.equal(await paper.locator('.a4-sheet-preview').first().evaluate(e=>e.getBoundingClientRect().top-e.closest('#studio-print-preview').getBoundingClientRect().top),paperBefore);
 await page.setViewportSize({width:1366,height:900});
 const geometry=await page.evaluate(()=>{const a=document.querySelector('#studio-print-preparation').getBoundingClientRect(),p=document.querySelector('#studio-print-preview').getBoundingClientRect();return{a:a.width,p:p.width,doc:document.documentElement.scrollWidth,v:innerWidth}});
 assert.ok(geometry.p>geometry.a&&geometry.doc<=geometry.v+1,JSON.stringify(geometry));
 if(process.env.STUDIO_SCREENSHOTS){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/print-flow-desktop.png'});}
});
