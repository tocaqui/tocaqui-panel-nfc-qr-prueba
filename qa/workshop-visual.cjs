const {chromium}=require('playwright');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const oldUrl='https://search.google.com/local/writereview?placeid='+ 'ABCD'.repeat(25);
const newUrl='https://search.google.com/local/writereview?placeid='+ 'XYZ'.repeat(20);
const card={id:'fixture-card',trackingCode:'TAG-FIXTURE01',serialNumber:'TQ-000042',batchName:'GOOGLE RESEÑAS',designTemplateId:'design',status:'pending',history:Array.from({length:12},(_,i)=>({timestamp:Date.UTC(2026,10,28,15,0,i),type:i===11?'update':'activation',description:i===11?'Cambio de URL: '+oldUrl+' → '+newUrl:'Tarjeta activada con función google_review'}))};
async function fixture(t,width,theme,activation=false){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:750},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const actions=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(theme=>{localStorage.setItem('tocaqui.appearance',theme);localStorage.setItem('tocaqui_device_credential_v1','a'.repeat(64))},theme);
 await page.route('**/*',async r=>{
  let u=new URL(r.request().url());
  if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})}
  if(u.hostname==='unpkg.com'&&u.pathname.includes('babel'))return r.fulfill({path:process.env.BABEL_FIXTURE||require.resolve('@babel/standalone/babel.min.js'),contentType:'text/javascript'});
  if(u.hostname==='cdn.tailwindcss.com'&&process.env.TAILWIND_FIXTURE)return r.fulfill({path:process.env.TAILWIND_FIXTURE,contentType:'text/javascript'});
  if(u.hostname.endsWith('supabase.co')){
   const p=r.request().postDataJSON();actions.push(p.action);let o={ok:true};
   if(p.action==='resume')o={ok:true,session:'b'.repeat(64)};
   if(p.action==='listCore')o={ok:true,cards:[card],clients:[]};
   if(p.action==='listTemplates')o={ok:true,templates:[{id:'design',name:'GOOGLE BLACK'}]};
   if(p.action==='googlePlacesStatus')o={ok:true,configured:true};
   return r.fulfill({json:o});
  }
  return r.abort();
 });
 await page.goto('https://workshop.test/'+(activation?'?activar=TAG-FIXTURE01':''),{waitUntil:'domcontentloaded'});
 await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor({timeout:20000});
 t.after(()=>{assert.deepEqual(errors,[]);assert.ok(!actions.some(a=>['save','patchCard','markCardsExposed','delete','activate'].includes(a)),actions.join(','))});
 return page;
}
test('390 dark: recent history is compact, full URL confined to internal detail and all events accessible',async t=>{
 const page=await fixture(t,390,'dark');
 const panel=page.locator('.tq-activity-panel');
 await panel.waitFor({timeout:3000});
 assert.equal(await panel.getByRole('button',{name:/Cambio de destino/}).count(),1);
 assert.equal(await panel.getByText(oldUrl,{exact:false}).count(),0);
 assert.ok((await panel.boundingBox()).height<430);
 await panel.getByRole('button',{name:/Cambio de destino/}).click();
 const modal=page.getByRole('dialog',{name:'Detalle del cambio'});
 await modal.waitFor();
 assert.equal(await modal.getByText(oldUrl,{exact:true}).count(),1);
 assert.equal(await modal.getByText(newUrl,{exact:true}).count(),1);
 await modal.getByRole('button',{name:'Cerrar'}).click();
 await panel.getByRole('button',{name:'Ver historial completo'}).click();
 const history=page.getByRole('dialog',{name:'Historial de tarjetas'});
 await history.waitFor();assert.equal(await history.locator('.tq-activity-row').count(),12);
 await history.getByRole('button',{name:'Cerrar'}).click();
 if(process.env.VISUAL_SCREENSHOTS)await panel.screenshot({path:process.env.VISUAL_SCREENSHOTS+'/history.png'});
});
for(const [width,theme] of [[320,'dark'],[390,'light']]){
 test(width+' '+theme+': activation palette, compact uniform logos, selection and close',async t=>{
  const page=await fixture(t,width,theme,true);
  const overlay=page.getByRole('dialog',{name:'Activar tarjeta'});
  await overlay.waitFor({timeout:3000});
  const buttons=overlay.locator('[data-activation-destination]');
  assert.equal(await buttons.count(),10);
  const color=await overlay.locator('.tq-activation-sheet').evaluate(el=>getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number));
  assert.ok(theme==='dark'?color.slice(0,3).every(n=>n<90):color.slice(0,3).every(n=>n>180),color.join(','));
  assert.equal(await overlay.locator('.tq-dest-brand img').count(),6);
  assert.ok(await overlay.locator('.tq-dest-brand img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
  const heights=await buttons.evaluateAll(els=>els.map(e=>Math.round(e.getBoundingClientRect().height)));
  assert.ok(Math.max(...heights)-Math.min(...heights)<=2,heights.join(','));
  await buttons.filter({hasText:'Enlace de pago'}).click();
  await overlay.locator('#social-destination').fill('https://mpago.la/TEST');
  assert.equal(await overlay.getByText('Formato correcto', {exact:false}).count(),1);
  await overlay.locator('#social-destination').fill('https://mpago.la.evil.example/TEST');
  assert.equal(await overlay.getByText('Revisa el número, usuario o enlace.', {exact:true}).count(),1);
  await buttons.filter({hasText:'Wi-Fi de invitados'}).click();
  await overlay.getByLabel('Nombre de red').fill('Red pública demo');
  await overlay.getByLabel('Contraseña de invitados').fill('ficticio123');
  await overlay.getByRole('checkbox').check();
  assert.ok(await overlay.getByText('El TAG dinámico abre',{exact:false}).isVisible());
  assert.equal(await page.evaluate(()=>Object.values(sessionStorage).some(v=>v.includes('ficticio123'))),false);
  await buttons.filter({hasText:'WhatsApp'}).click();
  assert.equal(await buttons.filter({hasText:'WhatsApp'}).getAttribute('aria-pressed'),'true');
  assert.equal(await buttons.filter({hasText:'Google Reseñas'}).getAttribute('aria-pressed'),'false');
  await overlay.getByPlaceholder('+56 9 1234 5678').fill('+56912345678');
  await buttons.filter({hasText:'Google Reseñas'}).click();
  assert.equal(await buttons.filter({hasText:'Google Reseñas'}).getAttribute('aria-pressed'),'true');
  assert.equal(await overlay.locator('.tq-activation-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
  if(process.env.VISUAL_SCREENSHOTS)await page.screenshot({path:process.env.VISUAL_SCREENSHOTS+'/activation-'+theme+'.png'});
  await overlay.getByRole('button',{name:'Cerrar'}).click();assert.equal(await overlay.count(),0);
 });
}
