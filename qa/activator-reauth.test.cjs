const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
test('expired device neither displays cached inventory nor sends mutations; re-pair unlocks same Activator',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await page.addInitScript(()=>{localStorage.setItem('tocaqui_activator_credential_v1','a'.repeat(64));localStorage.setItem('tocaqui_activator_cards_v1',JSON.stringify([{id:'TAG-TEST01',businessName:'PRIVATE CACHE FIXTURE',status:'pending'}]));});
 let resumeStarted,releaseResume;
 const firstResume=new Promise(resolve=>resumeStarted=resolve),gate=new Promise(resolve=>releaseResume=resolve);
 const actions=[];
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.hostname==='workshop.test'){
   const f=path.join(root,u.pathname==='/activar/'?'activar/index.html':u.pathname);
   if(fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f});
  }
  if(u.hostname.endsWith('supabase.co')){
   const p=req.postDataJSON();actions.push(p.action);
   if(p.action==='resume'&&p.credential==='a'.repeat(64)){
    resumeStarted();await gate;
    return route.fulfill({status:401,json:{ok:false,error:'Verifica tu cuenta TOCAQUI nuevamente',code:'WORKSHOP_REAUTH_REQUIRED'}});
   }
   if(p.action==='pair')return route.fulfill({json:{ok:true,credential:'b'.repeat(64)}});
   if(p.action==='resume'&&p.credential==='b'.repeat(64))return route.fulfill({json:{ok:true,session:'c'.repeat(64)}});
   if(p.action==='listCore')return route.fulfill({json:{ok:true,cards:[],clients:[]}});
   if(p.action==='listTemplatesLite')return route.fulfill({json:{ok:true,templates:[]}});
   if(p.action==='analytics')return route.fulfill({json:{ok:true,perCard:{},perBusiness:{},totalScans:0}});
   return route.fulfill({json:{ok:true,card:null}});
  }
  return route.abort();
 });
 await page.goto('https://workshop.test/activar/',{waitUntil:'domcontentloaded'});
 await firstResume;
 try{assert.equal(await page.locator('#main').isVisible(),false,'private cache must wait for verified session');}finally{releaseResume()}
 await page.getByRole('heading',{name:'Vuelve a autorizar este equipo'}).waitFor();
 assert.equal(await page.getByRole('link',{name:'Abrir Studio'}).getAttribute('href'),'../');
 assert.equal(await page.locator('#main').isVisible(),false);
 assert.equal(actions.includes('listCore'),false);
 await page.locator('#pairCode').fill('d'.repeat(64));await page.getByRole('button',{name:'Autorizar Activador'}).click();
 await page.locator('#main').waitFor({state:'visible'});
 assert.equal(await page.locator('#setup').isVisible(),false);
 assert.ok(actions.includes('pair'));
 assert.equal(await page.evaluate(()=>localStorage.getItem('tocaqui_activator_credential_v1')),'b'.repeat(64));
});
test('a newly verified device never displays another owner cache while inventory synchronizes',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await page.addInitScript(()=>{localStorage.setItem('tocaqui_activator_credential_v1','a'.repeat(64));localStorage.setItem('tocaqui_activator_cards_v1',JSON.stringify([{id:'TAG-FOREIGN',serialNumber:'TQ-99999',businessName:'PRIVATE CACHE FIXTURE',status:'pending',batchId:'foreign',batchName:'PRIVATE CACHE FIXTURE'}]));});
 let signal,release;const dataStarted=new Promise(r=>signal=r),gate=new Promise(r=>release=r);
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.hostname==='workshop.test'){
   const f=path.join(root,u.pathname==='/activar/'?'activar/index.html':u.pathname);
   if(fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f});
  }
  if(u.hostname.endsWith('supabase.co')){
   const p=req.postDataJSON();
   if(p.action==='resume')return route.fulfill({json:{ok:true,session:'c'.repeat(64),ownerId:'00000000-0000-4000-8000-000000000001',deviceId:'00000000-0000-4000-8000-000000000002'}});
   if(p.action==='listCore'){signal();await gate;return route.fulfill({json:{ok:true,cards:[],clients:[]}})}
   return route.fulfill({json:{ok:true,card:null,templates:[],perCard:{},perBusiness:{}}});
  }
  return route.abort();
 });
 await page.goto('https://workshop.test/activar/?card=TAG-FOREIGN',{waitUntil:'domcontentloaded'});
 await dataStarted;await page.locator('#main').waitFor({state:'visible'});
 try{assert.doesNotMatch(await page.locator('#main').innerText(),/PRIVATE CACHE FIXTURE|TQ-99999/)}finally{release()}
});
test('same verified owner keeps fast scoped inventory display while fresh data loads',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await page.addInitScript(()=>{
  localStorage.setItem('tocaqui_activator_credential_v1','a'.repeat(64));
  localStorage.setItem('tocaqui_activator_cards_v1_scoped_v1',JSON.stringify({scope:'owner:00000000-0000-4000-8000-000000000001',data:[{id:'TAG-OWNED1',trackingCode:'TAG-OWNED1',serialNumber:'TQ-12345',businessName:'OWNED CACHE FIXTURE',status:'pending',batchId:'owned',batchName:'OWNED CACHE FIXTURE'}]}));
 });
 let signal,release;const dataStarted=new Promise(r=>signal=r),gate=new Promise(r=>release=r);
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname==='/activar/'?'activar/index.html':u.pathname);if(fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f})}
  if(u.hostname.endsWith('supabase.co')){
   const p=req.postDataJSON();
   if(p.action==='resume')return route.fulfill({json:{ok:true,session:'c'.repeat(64),ownerId:'00000000-0000-4000-8000-000000000001',deviceId:'00000000-0000-4000-8000-000000000002'}});
   if(p.action==='listCore'){signal();await gate;return route.fulfill({json:{ok:true,cards:[],clients:[]}})}
   return route.fulfill({json:{ok:true,card:null,templates:[],perCard:{},perBusiness:{}}});
  }return route.abort();
 });
 await page.goto('https://workshop.test/activar/?card=TAG-OWNED1',{waitUntil:'domcontentloaded'});await dataStarted;await page.locator('#main').waitFor({state:'visible'});
 try{assert.match(await page.locator('#main').innerText(),/OWNED CACHE FIXTURE/)}finally{release()}
});
