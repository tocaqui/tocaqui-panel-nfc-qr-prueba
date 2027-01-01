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


test('all Studio sections inherit the operational night system, not only the dashboard',async t=>{
 for(const width of [390,1280]){
  const {page,nav}=await fixture(t,width,'dark');
  const sections=[
   ['Generar Lote A4','batch'],['Gestión de Tarjetas','qrs'],['Directorio Clientes','clients'],
   ['Biblioteca Plantillas','templates'],['Estudio Impresión A4','print'],['Configuración & APIs','settings'],
   ['Identidades profesionales','identidades']
  ];
  for(const [label,id] of sections){
   await nav(label);
   const scope=page.locator('[data-studio-module="'+id+'"]');
   await scope.waitFor();
   assert.equal(await page.locator('.tocaqui-app-main').evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')),true);
   if(id!=='identidades'){
    const h1=scope.locator('h1').first();
    await h1.waitFor();
    assert.equal(await h1.evaluate(e=>getComputedStyle(e).fontSize),'22px',label);
   }else{
    const frame=page.frameLocator('.studio-identity-frame');
    const title=frame.locator('.identity-head h1');await title.waitFor();
    assert.equal(await title.evaluate(e=>getComputedStyle(e).fontSize),'22px');
    assert.equal(await frame.locator('body').evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')),true);
    const items=frame.locator('.identity-option');assert.equal(await items.count(),19);
    await frame.locator('.identity-search').fill('barber');
    assert.equal(await items.count(),1);
    await frame.locator('.identity-search').clear();
    assert.equal(await items.count(),19);
    await frame.locator('#identity-manage').click();
    await frame.locator('.identity-login').waitFor();
    await frame.locator('#identity-gallery').click();
    await items.first().waitFor();
   }
   const metrics=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth,main:document.querySelector('.tocaqui-app-main').clientWidth,scroll:document.querySelector('.tocaqui-app-main').scrollWidth}));
   assert.ok(metrics.doc<=width+2&&metrics.scroll<=metrics.main+2,label+JSON.stringify(metrics));
   if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/all-'+id+'-'+width+'.png',fullPage:true});
   if(id==='batch'){
    await scope.getByRole('button',{name:'Nuevo lote',exact:true}).first().click();
    const dialog=page.getByRole('dialog',{name:'Crear nuevo lote'});await dialog.waitFor();
    await dialog.getByLabel('Nombre del lote').fill('Lote ensayo visual');
    assert.equal(await dialog.getByLabel('Nombre del lote').inputValue(),'Lote ensayo visual');
    await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();
    assert.equal(await dialog.count(),0);
   }
   if(id==='clients'){
    await scope.getByRole('button',{name:'Registrar cliente',exact:true}).click();
    const dialog=page.getByRole('dialog',{name:'Nuevo cliente'});await dialog.waitFor(); await dialog.getByPlaceholder('Nombre completo').fill('Ensayo visual');assert.equal(await dialog.getByPlaceholder('Nombre completo').inputValue(),'Ensayo visual');
    await page.screenshot({path:(process.env.STUDIO_SCREENSHOTS||'/tmp')+'/all-client-dialog-'+width+'.png'});
    await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();assert.equal(await dialog.count(),0);
    await scope.getByRole('button',{name:'Ver expediente'}).first().click();
    const detail=page.locator('[data-studio-module=client-detail]');await detail.waitFor();
    assert.equal(await detail.locator('h1').evaluate(e=>getComputedStyle(e).fontSize),'22px');
    if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/all-client-detail-'+width+'.png',fullPage:true});
   }
  }
  await page.close();
 }
});
test('Studio explicitly selected light appearance remains available in all sections',async t=>{
 const {page,nav}=await fixture(t,390,'light');
 await nav('Configuración & APIs');
 const panel=page.locator('[data-studio-module=settings] .studio-settings-ledger');
 assert.equal(await page.locator('html').getAttribute('data-tq-theme'),'light');
 const background=await panel.evaluate(e=>getComputedStyle(e).backgroundColor);
 assert.match(background,/rgb\(23[0-9], 24[0-9], 2[45][0-9]\)/);
 assert.equal(await panel.locator('> .glass-panel').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 await page.close();
});

test('owner portal keeps client filtering and destination controls under the same visual system',async t=>{
 for(const width of [390,1280]){
  const {page}=await fixture(t,width,'dark');
  await page.getByRole('button',{name:'Portal Cliente',exact:true}).click();
  const portal=page.locator('.studio-portal');await portal.waitFor();
  assert.equal(await portal.locator('h1').evaluate(e=>getComputedStyle(e).fontSize),'22px');
  await portal.getByRole('textbox',{name:'Buscar cliente o negocio'}).fill('Local Alfa');
  assert.equal(await portal.locator('.studio-portal-list>button').count(),1);
  await portal.locator('.studio-portal-list>button').first().click();
  await portal.getByRole('heading',{name:'Local Alfa'}).waitFor();
  await portal.getByRole('button',{name:'Cambiar destino'}).click();
  const dialog=page.locator('.studio-portal .glass-panel').filter({hasText:'Cambiar destino'}).last();
  assert.ok(await portal.getByRole('button',{name:'Guardar cambios',exact:false}).count()||await portal.getByRole('button',{name:'Guardar',exact:false}).count());
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/all-portal-dialog-'+width+'.png',fullPage:true});
  await page.close();
 }
});
