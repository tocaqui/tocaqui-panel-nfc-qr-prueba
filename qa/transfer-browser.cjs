const {test}=require('node:test'),a=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),d=require('../destinations.js');
test('Public transfer fiche displays exact values, copies all and clears on invalid URL, no network writes',async t=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});t.after(()=>b.close());
 const sample={business:'Local ficticio',holder:'Empresa Ejemplo SpA',rut:'12345678-5',bank:'BancoEstado',accountType:'Cuenta vista',account:'0001234567',email:'pagos@example.test'};
 for(const width of [320,390,414]){
  const page=await b.newPage({viewport:{width,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.copied=v;}}}));
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    const allowed={'/transferencia/':'transferencia/index.html','/transferencia/transfer.css':'transferencia/transfer.css','/transferencia/transfer.js':'transferencia/transfer.js','/destinations.js':'destinations.js'};
    if(u.origin!=='https://go.tocaqui.store'||r.request().method()!=='GET'||!allowed[u.pathname]){external.push(r.request().url());return r.abort();}
    const file=path.join(__dirname,'..',allowed[u.pathname]);
    if(!fs.existsSync(file))return r.fulfill({status:404,body:'Missing'});
    return r.fulfill({path:file,contentType:u.pathname.endsWith('.css')?'text/css':u.pathname.endsWith('.js')?'application/javascript':'text/html'});
  });
  await page.goto(d.transferUrl(sample,true));
  a.equal(await page.locator('#business').innerText({timeout:2500}),sample.business);
  a.equal(await page.locator('#account').innerText(),sample.account);
  a.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('#copyAll').click();
  a.equal(await page.evaluate(()=>window.copied),d.transferText(sample));
  await page.locator('#copyRut').click();
  a.equal(await page.evaluate(()=>window.copied),sample.rut);
  await page.screenshot({path:path.join(__dirname,'..','transfer-'+width+'.png'),fullPage:true});
  await page.evaluate(()=>location.hash='invalid');
  await page.locator('#invalid').waitFor({state:'visible'});
  a.equal(await page.locator('#account').innerText(),'');a.equal(await page.locator('#copyAll').isVisible(),false);
  a.deepEqual(external,[]);a.deepEqual(errors,[]);await page.close();
 }
});
