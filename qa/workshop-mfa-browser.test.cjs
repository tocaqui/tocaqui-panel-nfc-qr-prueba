const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const factor='00000000-0000-0000-0000-000000000001';
const factor2='00000000-0000-0000-0000-000000000002';
async function fixture(t,mfa=true,width=390){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:760},isMobile:width<1000,hasTouch:width<1000,serviceWorkers:'block'});
 const requests=[];
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url());
  if(u.hostname==='workshop.test'){
   const file=path.join(root,u.pathname==='/'?'index.html':u.pathname);
   if(fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file});
  }
  if(u.hostname.endsWith('supabase.co')){
   const p=req.postDataJSON(),auth=req.headers().authorization;
   requests.push({path:u.pathname,p,auth});
   if(u.pathname.endsWith('/token'))return r.fulfill({json:{access_token:'level-one',refresh_token:'refresh-not-stored',user:{factors:mfa?[{id:factor,status:'verified',factor_type:'totp',friendly_name:'Primero'},{id:factor2,status:'verified',factor_type:'totp',friendly_name:'Segundo'}]:[{id:factor,status:'unverified',factor_type:'totp'}]}}});
   if(u.pathname.endsWith('/challenge')){assert.equal(auth,'Bearer level-one');return r.fulfill({json:{id:'challenge-fixture'}});}
   if(u.pathname.endsWith('/verify')){assert.equal(auth,'Bearer level-one');assert.equal(p.challenge_id,'challenge-fixture');return p.code==='654321'?r.fulfill({json:{access_token:'level-two',refresh_token:'also-not-stored'}}):r.fulfill({status:422,json:{error:'wrong'}});}
   assert.ok(p.action);
   if(p.action==='accountLogin'){assert.equal(auth,'Bearer '+(mfa?'level-two':'level-one'));return r.fulfill({json:{ok:true,credential:'a'.repeat(64),session:'b'.repeat(64)}});}
   if(p.action==='listCore')return r.fulfill({json:{ok:true,cards:[],clients:[]}});
   if(p.action==='listTemplates')return r.fulfill({json:{ok:true,templates:[]}});
   if(p.action==='listBatches')return r.fulfill({json:{ok:true,batches:[]}});
   return r.fulfill({json:{ok:true}});
  }
  return r.abort();
 });
 await page.goto('https://workshop.test/');
 return {page,requests};
}
async function enter(page){await page.getByLabel('Correo electrónico').fill('owner@example.test');await page.getByLabel('Contraseña',{exact:true}).fill('password-fixture');await page.getByRole('button',{name:'Entrar al taller'}).click();}
async function persisted(page){return page.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]));}
test('MFA verified factor: centered on phone, rejects wrong code, selects second factor then opens only with upgraded token',async t=>{
 const {page,requests}=await fixture(t);
 await enter(page);
 const form=page.getByRole('form',{name:'Verificación en dos pasos'});
 await form.waitFor();assert.equal(requests.filter(r=>r.p?.action==='accountLogin').length,0);
 assert.equal(await page.getByRole('button',{name:'Verificar e ingresar'}).isDisabled(),true);
 const box=await form.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390);assert.ok(Math.abs(box.x+box.width/2-195)<3);
 assert.doesNotMatch(await persisted(page),/level-one|refresh-not-stored|password-fixture/);
 await page.getByLabel('Código de verificación').fill('123456');await page.getByRole('button',{name:'Verificar e ingresar'}).click();
 await page.getByRole('alert').filter({hasText:'Código incorrecto'}).waitFor();assert.equal(requests.filter(r=>r.p?.action==='accountLogin').length,0);
 await page.getByRole('button',{name:'Segundo'}).click();
 await page.getByLabel('Código de verificación').fill('654321');await page.getByRole('button',{name:'Verificar e ingresar'}).click();
 await page.waitForFunction(()=>sessionStorage.getItem('tocaqui_workshop_session')==='b'.repeat(64));
 assert.ok(requests.some(r=>r.path.endsWith(factor2+'/verify')));
 assert.equal(requests.filter(r=>r.p?.action==='accountLogin').length,1);
 assert.doesNotMatch(await persisted(page),/level-one|level-two|refresh-not-stored|also-not-stored|654321/);
});
test('cancel returns to password, refresh never resumes a pending TOTP',async t=>{
 const {page,requests}=await fixture(t);await enter(page);
 await page.getByRole('button',{name:'Volver al ingreso'}).click();
 assert.equal(await page.getByLabel('Contraseña',{exact:true}).inputValue(),'');
 assert.equal(requests.filter(r=>r.p?.action==='accountLogin').length,0);
 await enter(page);await page.getByLabel('Código de verificación').waitFor();
 await page.reload();await page.getByLabel('Contraseña',{exact:true}).waitFor();
 assert.equal(requests.filter(r=>r.p?.action==='accountLogin').length,0);
 assert.doesNotMatch(await persisted(page),/level-one|refresh-not-stored/);
});
test('existing user without verified factor keeps same password route',async t=>{
 const {page,requests}=await fixture(t,false,1280);await enter(page);
 await page.waitForFunction(()=>sessionStorage.getItem('tocaqui_workshop_session')==='b'.repeat(64));
 assert.equal(requests.filter(r=>r.p?.action==='accountLogin').length,1);
 assert.equal(requests.filter(r=>r.path.includes('/factors/')).length,0);
});
