const {chromium}=require('playwright'),{test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const d=require('../destinations.js'),root=path.resolve(__dirname,'..');
test('guest landing 320px local direct QR and no remote requests',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:320,height:700},isMobile:true,hasTouch:true});
 const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='https://go.tocaqui.store'){external.push(u.origin);return r.abort()}const file=path.join(root,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);if(fs.existsSync(file))return r.fulfill({path:file});return r.abort()});
 await page.goto(d.wifiUrl('Red; Café','clave1234','WPA',true));await page.getByText('Red; Café',{exact:true}).waitFor();
 a.equal(await page.locator('#password').innerText(),'••••••••');
 await page.getByRole('button',{name:'Mostrar'}).click();a.equal(await page.locator('#password').innerText(),'clave1234');
 await page.getByText('QR de conexión directa',{exact:true}).click();await page.locator('#qr').waitFor({timeout:10000});
 a.match(await page.locator('#qr').getAttribute('src'),/^data:image\/png;base64,/);
 a.equal(await page.locator('#download').isVisible(),true);
 a.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 a.deepEqual(errors,[]);a.deepEqual(external,[]);
});
