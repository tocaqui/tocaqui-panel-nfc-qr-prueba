const { chromium } = require('playwright');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root=path.resolve(__dirname,'..');
const credential='a'.repeat(64),session='b'.repeat(64);
const browserPath=process.env.CHROMIUM||'/usr/bin/chromium';
async function open(t,width,mode='new'){
 const browser=await chromium.launch({executablePath:browserPath,args:['--no-sandbox']});
 t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:750},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const calls=[];
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.hostname==='workshop.test'){
   const f=path.join(root,u.pathname==='/'?'index.html':u.pathname.slice(1));
   if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});
  }
  if(u.hostname==='unpkg.com'&&u.pathname.includes('babel'))return r.fulfill({path:process.env.BABEL_FIXTURE||require.resolve('@babel/standalone/babel.min.js'),contentType:'text/javascript'});
  if(u.hostname==='cdn.tailwindcss.com'&&process.env.TAILWIND_FIXTURE)return r.fulfill({path:process.env.TAILWIND_FIXTURE,contentType:'text/javascript'});
  if(u.hostname.endsWith('supabase.co')){
   const body=r.request().postDataJSON();calls.push({path:u.pathname,action:body.action,auth:r.request().headers()['authorization']||'',body});
   let data={ok:true};
   if(u.pathname.includes('/auth/v1/token'))data=mode==='denied'?{error:'invalid_grant'}:{access_token:'test.jwt.token'};
   else if(body.action==='accountLogin')data={ok:true,session,credential};
   else if(body.action==='resume')data={ok:true,session};
   else if(body.action==='listCore')data={ok:true,cards:[],clients:[]};
   else if(body.action==='listTemplates')data={ok:true,templates:[]};
   return r.fulfill({status:mode==='denied'&&u.pathname.includes('/auth/v1/token')?400:200,contentType:'application/json',body:JSON.stringify(data)});
  }
  return r.abort();
 });
 if(mode==='recognized')await page.addInitScript(c=>localStorage.setItem('tocaqui_device_credential_v1',c),credential);
 await page.goto('https://workshop.test/',{waitUntil:'domcontentloaded'});
 return {page,calls};
}
test('390px unrecognized device: clean account login, no pairing or PIN and secure exchange',async t=>{
 const {page,calls}=await open(t,390);
 await page.getByLabel('Correo electrónico').fill('demo@example.test',{timeout:15000});
 await page.getByLabel('Contraseña',{exact:true}).fill('test-only-password');
 assert.equal(await page.getByText('Autorizar este dispositivo',{exact:true}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Asignar tarjeta'}).count(),0);
 await page.getByRole('button',{name:'Mostrar contraseña'}).tap();
 assert.equal(await page.getByLabel('Contraseña',{exact:true}).getAttribute('type'),'text');
 await page.getByRole('button',{name:'Ocultar contraseña'}).tap();
 if(process.env.WORKSHOP_SCREENSHOT)await page.screenshot({path:process.env.WORKSHOP_SCREENSHOT});
 await page.getByRole('button',{name:'Entrar al taller'}).tap();
 await page.waitForFunction(()=>sessionStorage.getItem('tocaqui_workshop_session')==='b'.repeat(64));
 assert.equal(calls.find(c=>c.action==='accountLogin').auth,'Bearer test.jwt.token');
 assert.equal(calls.find(c=>c.action==='accountLogin').body.password,undefined);
 assert.equal(await page.evaluate(()=>localStorage.getItem('tocaqui_device_credential_v1')),credential);
 await page.getByRole('button',{name:'Asignar tarjeta'}).waitFor({state:'visible'});
 assert.equal(await page.getByRole('button',{name:'Asignar tarjeta'}).count(),1);
});
test('320px invalid login: inline error, no pairing or session, no horizontal overflow',async t=>{
 const {page,calls}=await open(t,320,'denied');
 await page.getByLabel('Correo electrónico').fill('demo@example.test',{timeout:15000});
 await page.getByLabel('Contraseña',{exact:true}).fill('bad-password');
 await page.getByRole('button',{name:'Entrar al taller'}).tap();
 await page.getByRole('alert').filter({hasText:'Correo o contraseña incorrectos'}).waitFor();
 assert.equal(calls.some(c=>c.action==='accountLogin'),false);
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('tocaqui_workshop_session')),null);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
});
test('recognized device resumes without login or extra authorization',async t=>{
 const {page,calls}=await open(t,390,'recognized');
 await page.waitForFunction(()=>sessionStorage.getItem('tocaqui_workshop_session')==='b'.repeat(64),{timeout:15000});
 assert.equal(calls.some(c=>c.action==='resume'),true);
 assert.equal(calls.some(c=>c.action==='accountLogin'),false);
});
