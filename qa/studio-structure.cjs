const {chromium,webkit}=require('playwright');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=process.env.STUDIO_COMPARE_ROOT||path.resolve(__dirname,'..');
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



test('Studio structure at 320, 390, 414 and 1440: real section navigation, flat ledgers, counts, no overflow',async t=>{
 const baseline=process.env.STUDIO_COMPARE_BASELINE==='1';
 for(const width of [320,390,414,1440]){
  const {page,nav}=await fixture(t,width,'dark');page.setDefaultTimeout(6000);
  for(const [label,id] of [
   ['Panel Principal','dashboard'],['Generar Lote A4','batch'],['Gestión de Tarjetas','qrs'],['Directorio Clientes','clients'],
   ['Biblioteca Plantillas','templates'],['Estudio Impresión A4','print'],['Configuración & APIs','settings'],['Identidades profesionales','identidades']
  ]){
   t.diagnostic('Opening '+id+' at '+width);await nav(label);
   const scope=page.locator('[data-studio-module="'+id+'"]');await scope.waitFor();
   await page.locator('.tocaqui-app-main').evaluate(e=>e.scrollTop=0);
   if(id==='identidades'){await page.frameLocator('.studio-identity-frame').locator('.identity-head h1').waitFor();}
   t.diagnostic('Opened '+id+' at '+width);if(!baseline&&id!=='identidades'&&id!=='dashboard'){
    const hero=scope.locator('.studio-masthead');await hero.waitFor();
    const primary=hero.locator('.studio-masthead-stat>strong,.studio-inventory-primary>strong').first();
    const size=parseFloat(await primary.evaluate(e=>getComputedStyle(e).fontSize));assert.ok(size>=56&&size<=88,id+' count '+size);
    assert.ok(await hero.evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')));
   }
   if(!baseline&&['batch','qrs','clients','settings'].includes(id)){
    const ledger=scope.locator('.studio-workbench').first();await ledger.waitFor();
    const panels=await ledger.evaluate(e=>Array.from(e.querySelectorAll(':scope>.glass-panel,:scope>section .tq-card-folder')).map(node=>({classes:node.className,bg:getComputedStyle(node).backgroundColor,radius:getComputedStyle(node).borderRadius,shadow:getComputedStyle(node).boxShadow,rules:Array.from(document.styleSheets).flatMap(sheet=>{try{return Array.from(sheet.cssRules)}catch{return []}}).flatMap(r=>r.cssRules?Array.from(r.cssRules):[r]).filter(r=>r.selectorText&&r.style&&(r.style.background||r.style.boxShadow)&&node.matches(r.selectorText)).map(r=>r.selectorText+'='+r.style.background+'; '+r.style.boxShadow).slice(-7)})));
    for(const p of panels)assert.deepEqual({bg:p.bg,radius:p.radius,shadow:p.shadow},{bg:'rgba(0, 0, 0, 0)',radius:'0px',shadow:'none'},id+' '+p.classes+' matched '+JSON.stringify(p.rules));
   }
   const geo=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth,main:document.querySelector('.tocaqui-app-main').clientWidth,scroll:document.querySelector('.tocaqui-app-main').scrollWidth}));
   assert.ok(geo.doc<=width+2&&geo.scroll<=geo.main+2,id+' '+JSON.stringify(geo));
   if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/structure-'+id+'-'+width+'.png'});
   if(id==='clients'){
    await scope.getByRole('button',{name:'Ver expediente'}).first().click();const detail=page.locator('[data-studio-module=client-detail]');await detail.waitFor();
    await page.locator('.tocaqui-app-main').evaluate(e=>e.scrollTop=0);
    if(!baseline){
     const row=detail.locator('.studio-client-detail-ledger article').first();
     assert.equal(await row.evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
     assert.equal(await row.evaluate(e=>getComputedStyle(e).borderRadius),'0px');
    }
    if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/structure-client-detail-'+width+'.png'});
   }
  }
  await page.close();
 }
});
