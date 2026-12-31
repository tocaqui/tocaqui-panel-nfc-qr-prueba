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
test('desktop standalone shell keeps navigation compact and operational modules contained',async t=>{
 const {page,nav}=await fixture(t,1024,'dark');
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'display-mode',value:'standalone'}]});
 for(const width of [1024,1280,1366,1920]){
  await page.setViewportSize({width,height:800});
  for(const label of ['Panel Principal','Generar Lote A4','Gestión de Tarjetas','Directorio Clientes','Biblioteca Plantillas','Estudio Impresión A4','Configuración & APIs']){
   await nav(label);
   const metrics=await page.evaluate(()=>{
    const side=document.querySelector('.tocaqui-sidebar'),main=document.querySelector('.tocaqui-app-main'),mod=document.querySelector('[data-studio-module]');
    const bounds=mod.getBoundingClientRect();
    return {standalone:matchMedia('(display-mode: standalone)').matches,side:Math.round(side.getBoundingClientRect().width),main:main.clientWidth,doc:document.documentElement.scrollWidth,clips:[...mod.querySelectorAll('button:not([hidden]),[role=tab],.tq-select-trigger')].filter(node=>{const r=node.getBoundingClientRect();return r.width&&r.height&&!node.closest('dialog,.studio-paper-scroll,[aria-hidden=true]')&&(r.left<bounds.left-2||r.right>bounds.right+2)}).slice(0,4).map(n=>n.textContent.trim().slice(0,60))};
   });
   if(label==="Biblioteca Plantillas"){
    const picker=page.locator(".tq-library-selects .tq-select-trigger").first();
    await picker.waitFor({timeout:4000});{await picker.click();const box=await page.locator(".tq-select-dialog[open]").boundingBox();assert.ok(box&&box.x>=0&&box.x+box.width<=width+1);await page.keyboard.press("Escape");}
   }
   t.diagnostic(width+' '+label+' '+JSON.stringify(metrics));
   if(!process.env.DESKTOP_BASELINE){assert.ok(metrics.side<=220);assert.ok(metrics.doc<=width+1);assert.deepEqual(metrics.clips,[]);}
  }
 }
});

test('dashboard station icons never overlap titles or descriptions on mobile or desktop',async t=>{
 const {page}=await fixture(t,414,'dark');
 for(const width of [320,390,414,768,1024,1366,1920]){
  await page.setViewportSize({width,height:850});
  const stations=await page.locator('.dashboard-actions>button').evaluateAll(nodes=>nodes.map(node=>{
   const icon=node.querySelector(':scope>div').getBoundingClientRect();
   const title=node.querySelector(':scope>h3').getBoundingClientRect();
   const desc=node.querySelector(':scope>p').getBoundingClientRect();
   return {title:node.querySelector('h3').textContent,iconWidth:icon.width,titleGap:Math.round((title.left-icon.right)*100)/100,descGap:Math.round((desc.left-icon.right)*100)/100};
  }));
  assert.equal(stations.length,5);
  t.diagnostic(width+' '+JSON.stringify(stations));
  for(const station of stations)assert.ok(station.titleGap>=4&&station.descGap>=4,width+'px '+station.title+' has insufficient icon separation: '+JSON.stringify(station));
 }
});
