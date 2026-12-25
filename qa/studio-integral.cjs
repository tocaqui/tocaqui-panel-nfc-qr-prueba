const {chromium}=require('playwright');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const clients=[{id:'c1',name:'Ana Demo',company:'Local Alfa'},{id:'c2',name:'Luis Demo',company:'Local Beta'}];
const cards=[{id:'TAG-DEMO01',trackingCode:'TAG-DEMO01',serialNumber:1,batchId:'lot1',batchName:'Lote pruebas',clientId:'c1',status:'active',businessName:'Local Alfa',dynamicUrl:'https://example.com/alfa',history:[]},{id:'TAG-DEMO02',trackingCode:'TAG-DEMO02',serialNumber:2,batchId:'lot1',batchName:'Lote pruebas',clientId:'c2',status:'pending',businessName:'Local Beta',history:[]}];
async function fixture(t,width,theme,failTemplates=false){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:width>=1000?960:760},isMobile:width<1000,hasTouch:width<1000,serviceWorkers:'block'});let failed=failTemplates;const errors=[],actions=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(theme=>{localStorage.setItem('tocaqui.appearance',theme);localStorage.setItem('tocaqui_device_credential_v1','a'.repeat(64))},theme);
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})}
  if(u.hostname==='unpkg.com'&&u.pathname.includes('babel'))return r.fulfill({path:process.env.BABEL_FIXTURE,contentType:'text/javascript'});
  if(u.hostname==='cdn.tailwindcss.com')return r.fulfill({path:process.env.TAILWIND_FIXTURE,contentType:'text/javascript'});
  if(u.hostname.endsWith('supabase.co')){
   const p=r.request().postDataJSON();actions.push(p.action);
   let o={ok:true};
   if(p.action==='resume')o={ok:true,session:'b'.repeat(64)};
   if(p.action==='listCore')o={ok:true,cards,clients};
   if(p.action==='listTemplates'){if(failed)return r.fulfill({status:503,json:{error:'Fixture sin biblioteca'}});o={ok:true,templates:[{id:'design1',name:'Diseño prueba',category:'pvc-horizontal'}]}}
   if(p.action==='listBatches')o={ok:true,batches:[]};
   if(p.action==='analytics')o={ok:true,scans:7,activations:1,dailyScans:{},perCard:{}};
   if(p.action==='googlePlacesStatus')o={ok:true,configured:true};
   return r.fulfill({json:o});
  }
  return r.abort();
 });
 await page.goto('https://workshop.test/',{waitUntil:'domcontentloaded'});
 await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor({timeout:20000});
 t.after(()=>{assert.deepEqual(errors,[]);assert.ok(!actions.some(a=>['save','patchCard','markCardsExposed','delete','activate','createBatchReservation'].includes(a)),actions.join(','))});
 async function nav(label){if(width<768){await page.getByRole('navigation',{name:'Accesos rápidos'}).getByRole('button',{name:'Más',exact:true}).click();}await page.locator('.tocaqui-sidebar').getByRole('button',{name:label,exact:true}).click();}
 return {page,nav,actions,recover:()=>{failed=false;}};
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
