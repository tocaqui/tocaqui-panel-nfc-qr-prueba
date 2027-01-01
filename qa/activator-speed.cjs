const {chromium}=require('playwright'),{test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
test('cached dashboard paints before simulated network, core fetched once, no analytics/decoder or third-party requests on startup',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:750},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const actions=[],external=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const card={id:'TAG-SPEED01',trackingCode:'TAG-SPEED01',status:'pending',batchName:'Demo'};
 await page.addInitScript(c=>{localStorage.setItem('tocaqui_device_credential_v1','a'.repeat(64));localStorage.setItem('tocaqui_activator_cards_v1',JSON.stringify([c]));},card);
 await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(u.pathname.includes('jsQR'))external.push('decoder eagerly requested');if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})}
   if(u.hostname.endsWith('supabase.co')&&r.request().method()==='POST'){
    const p=r.request().postDataJSON();actions.push(p.action);
    let o={ok:true};if(p.action==='resume'){await new Promise(resolve=>setTimeout(resolve,400));o={ok:true,session:'b'.repeat(64)}}
    if(p.action==='listCore'){await new Promise(resolve=>setTimeout(resolve,500));o={ok:true,cards:[card],clients:[]}}
    if(p.action==='listTemplatesLite')o={ok:true,templates:[]};
    return r.fulfill({json:o});
   }
   external.push(u.href);return r.abort()
 });
 await page.goto('https://workshop.test/activar/',{waitUntil:'domcontentloaded'});
 await page.locator('#inventoryDashboard').waitFor();
 assert.equal(await page.locator('#invPending').innerText(),'1');
 assert.equal(await page.locator('#invTotal').evaluate(e=>getComputedStyle(e).fontSize),'88px');
 assert.equal(await page.locator('.inventory-kpis').evaluate(e=>getComputedStyle(e).gap),'8px');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 assert.match(await page.locator('#inventorySyncStatus').innerText(),/actualizando/i);
 await page.waitForFunction(()=>document.querySelector('#inventorySyncStatus').textContent==='Inventario actualizado');
 await page.evaluate(()=>{window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'))});
 await page.waitForTimeout(700);
 assert.equal(actions.filter(a=>a==='resume').length,1);
 assert.equal(actions.filter(a=>a==='listCore').length,1);
 assert.equal(actions.filter(a=>a==='analytics').length,0);
 assert.ok(actions.indexOf('listTemplatesLite')>actions.indexOf('listCore'));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 // Storage and BroadcastChannel announce the same real change; coalesce to a single sync.
 await page.evaluate(()=>{window.dispatchEvent(new StorageEvent('storage',{key:'tocaqui_core_signal_v1'}));const ch=new BroadcastChannel('tocaqui-sync-v1');ch.postMessage({type:'card'});ch.close()});
 await page.waitForFunction(()=>document.querySelector('#inventorySyncStatus').textContent==='Inventario actualizado');
 await page.waitForTimeout(1100);
 assert.equal(actions.filter(a=>a==='listCore').length,2);
 assert.equal(actions.filter(a=>a==='analytics').length,0);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);

});
