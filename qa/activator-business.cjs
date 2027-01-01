const { chromium } = require('playwright');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const source = readFileSync(process.env.ACTIVATOR_HTML || require('node:path').join(__dirname, '../activar/index.html'), 'utf8');

const html = source.replace('\nboot();', '\nObject.assign(window, {$, show, state, selectCard, renderAll, renderConfig, makeDestination, readQrForCard: typeof readQrForCard==="function"?readQrForCard:null, setApiFixture: fn => api=fn, setPlacesFixture: fn => placesApi = fn});\nboot();');
assert.notEqual(html, source);

async function fixture(t, width, legacyTheme) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width, height: width===414?896:700 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  if(legacyTheme) await page.addInitScript(mode=>localStorage.setItem("tocaqui.appearance",mode),legacyTheme);
  const external = [];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/*', route => {
    if (route.request().url().includes('/assets/jsQR.min.js'))return route.fulfill({path:require('node:path').join(__dirname,'../activar/assets/jsQR.min.js'),contentType:'text/javascript'});
    if (route.request().url().includes('/tocaqui-night-grid.css'))return route.fulfill({path:require('node:path').join(__dirname,'../tocaqui-night-grid.css'),contentType:'text/css'});
    if (route.request().url().includes('/dashboard.css'))return route.fulfill({path:require('node:path').join(__dirname,'../activar/dashboard.css'),contentType:'text/css'});
    if (route.request().url().includes('/assets/icons.css'))return route.fulfill({path:require('node:path').join(__dirname,'../activar/assets/icons.css'),contentType:'text/css'});
    if (route.request().url().includes('/dashboard.js'))return route.fulfill({path:require('node:path').join(__dirname,'../activar/dashboard.js'),contentType:'text/javascript'});
    if (route.request().url().includes('/activation-safety.js'))return route.fulfill({path:require('node:path').join(__dirname,'../activar/activation-safety.js'),contentType:'text/javascript'});
    if (route.request().url().includes('/destinations.js'))return route.fulfill({path:require('node:path').join(__dirname,'../destinations.js'),contentType:'text/javascript'});
    if (route.request().url() === 'http://localhost/activar/') return route.fulfill({ contentType: 'text/html', body: html });
    const u=new URL(route.request().url());const f=require('node:path').join(__dirname,'..',u.pathname);if(u.hostname==='localhost'&&require('node:fs').existsSync(f)&&require('node:fs').statSync(f).isFile())return route.fulfill({path:f});
    if (route.request().method() !== 'GET') external.push(route.request().url());
    return route.abort();
  });
  await page.goto('http://localhost/activar/', { waitUntil: 'load' });
  await page.evaluate(() => {
    window.show('setup', false); window.show('main', true); window.state.sessionReady=true; window.state.inventoryReady=true;
    window.state.cards = [{id:'TAG-FIXTURE01', trackingCode:'TAG-FIXTURE01', serialNumber:'TQ-123', status:'pending', batchId:'Demo'}];
    window.setPlacesFixture(async p => p.action === 'placesAutocomplete'
      ? {suggestions:[{placeId:p.input, mainText:p.input}]}
      : {place:{placeId:p.placeId,name:p.placeId,address:'Comuna de prueba'}});
    window.renderAll();
  });
  t.after(() => { assert.deepEqual(errors, []); assert.deepEqual(external, []); });
  return page;
}
async function search(page, name) {
  await page.getByRole('textbox', {name:'Buscar negocio'}).fill(name);
  await page.locator('[data-place]').filter({ hasText: name }).tap();
}
test('320 px: volver desde tarjetas, editar la búsqueda y elegir otro negocio', async t => {
  const page = await fixture(t, 320);
  await search(page, 'Primer local');
  await page.locator('#cardPanel').waitFor();
  await page.locator('#changeCardBusiness').tap({timeout:2000});
  const searchBox = page.getByRole('textbox', {name:'Buscar negocio'});
  assert.equal(await searchBox.inputValue(), 'Primer local');
  assert.equal(await searchBox.evaluate(el => el === document.activeElement), true);
  await search(page, 'Segundo local');
  await page.getByRole('button', {name:/Seleccionar tarjeta/}).tap();
  await page.locator('[data-card="TAG-FIXTURE01"]').tap();
  assert.equal(await page.locator('#reviewBusiness').innerText(), 'Segundo local');
});
test('390 px: cambiar negocio desde revisión conserva tarjeta y QR, sin reutilizar destino ni cliente', async t => {
  const page = await fixture(t, 390);
  await page.evaluate(() => {
    window.selectCard('TAG-FIXTURE01');
    window.state.physicalVerified = true;
  });
  await search(page, 'Local equivocado');
  await page.evaluate(() => {
    window.state.clientId = 'client-fixture';
    window.state.destination = 'whatsapp';
    window.$('customUrl').value = '56912345678';
    window.renderConfig();
  });
  assert.equal(await page.locator('#reviewBusiness').innerText(), 'Local equivocado');
  await page.getByRole('button', {name:'Cambiar negocio',exact:true}).tap({timeout:2000});
  assert.match(await page.locator('#handoffBanner').innerText(), /QR leído.*TQ-123/is);
  assert.equal(await page.locator('#activateBtn').isVisible(), false);
  await search(page, 'Local correcto');
  assert.equal(await page.locator('#reviewBusiness').innerText(), 'Local correcto');
  assert.match(await page.locator('#selectedCardBox').innerText(), /TQ-123/);
  assert.deepEqual(await page.evaluate(() => [
    window.state.clientId, window.state.destination, window.$('customUrl').value, window.state.physicalVerified
  ]), ['', 'google_review', '', true]);
});

test('iPhone: encabezado integrado, escáner debajo y ambos salen al desplazar', async t => {
  const page = await fixture(t, 390);
  await page.addStyleTag({content:'.app{min-height:160vh}'}); // allow scrolling even with few fixtures
  const sizes = () => page.evaluate(() => {
    const banner = document.querySelector('.topbar').getBoundingClientRect();
    const scan = document.querySelector('#quickScanBtn').getBoundingClientRect();
    return {bannerTop:banner.top,bannerBottom:banner.bottom,scanTop:scan.top};
  });
  const first = await sizes();
  if (process.env.ACTIVATOR_SCREENSHOTS) await page.screenshot({path: process.env.ACTIVATOR_SCREENSHOTS + '/banner.png'});
  assert.ok(first.scanTop >= first.bannerBottom + 8);
  await page.evaluate(() => window.scrollTo(0,140));
  await page.waitForFunction(() => window.scrollY >= 130);
  const scrolled = await sizes();
  assert.equal(scrolled.bannerTop, first.bannerTop - 140);
  assert.equal(scrolled.scanTop, first.scanTop - 140);
  assert.ok(scrolled.scanTop >= scrolled.bannerBottom + 8);
});

test('320 px: consultar y copiar folio de una activación anterior sin perder el formulario', async t => {
  const page = await fixture(t, 320);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{writeText:async value => {window.copied = value;}}});
    window.state.recent = [
      {business:'Negocio de prueba con nombre largo',card:'TQ-000123',destination:'Google Reseñas',at:Date.parse('2026-12-18T20:05:00Z'),batch:'Lote de prueba'},
      {business:'Registro antiguo',card:'TQ-000099',destination:'WhatsApp',at:0}
    ];
    window.renderAll();
  });
  const field = page.getByRole('textbox', {name:'Buscar negocio'});
  await field.fill('Borrador');
  await field.blur();
  const toggle = page.getByRole('button',{name:/Últimas activaciones/});
  await toggle.tap();
  assert.equal(await toggle.getAttribute('aria-expanded'),'true');
  const row = page.getByRole('button',{name:/Negocio de prueba.*TQ-000123/});
  await row.tap();
  const dialog = page.getByRole('dialog',{name:'Detalle de activación'});
  assert.match(await dialog.innerText(), /Negocio de prueba.*\n.*\n.*TQ-000123/s);
  assert.match(await dialog.innerText(), /Google Reseñas/);
  assert.match(await dialog.innerText(), /18.*diciembre.*2026/);
  if (process.env.ACTIVATOR_SCREENSHOTS) await page.screenshot({path: process.env.ACTIVATOR_SCREENSHOTS + '/detalle.png'});
  await dialog.getByRole('button',{name:'Copiar folio'}).tap();
  assert.equal(await page.evaluate(() => window.copied),'TQ-000123');
  await dialog.getByRole('button',{name:'Cerrar'}).tap();
  assert.equal(await dialog.isVisible(),false);
  assert.equal(await field.inputValue(),'Borrador');
  await page.getByRole('button',{name:/Registro antiguo/}).tap();
  assert.match(await dialog.innerText(),/Fecha no disponible/);
});

test('390: Wi-Fi and payment selectors validate without writing, network data clears on change',async t=>{
 const page=await fixture(t,390);
 await page.evaluate(()=>window.selectCard('TAG-FIXTURE01'));
 await search(page,'Negocio demo');
 await page.locator('#advancedActivation summary').click();
 await page.locator('[data-dest="wifi_guest"]').click();
 await page.locator('#wifiSsid').fill('Red invitados');
 await page.locator('#wifiPassword').fill('ejemplo123');
 assert.equal(await page.evaluate(()=>window.makeDestination()),'');
 await page.locator('#wifiConfirmed').check();
 assert.match(await page.evaluate(()=>window.makeDestination()),/^https:\/\/go.tocaqui.store\/wifi\/#/);
 assert.equal(await page.locator('#summarySub').innerText(),'Red de invitados configurada');
 await page.locator('[data-dest="payment"]').click();
 assert.equal(await page.locator('#wifiPassword').inputValue(),'');
 await page.locator('#customUrl').fill('https://mpago.la.evil.example/TEST');
 assert.equal(await page.evaluate(()=>window.makeDestination()),'');
 await page.locator('#customUrl').fill('https://mpago.la/TEST');
 assert.equal(await page.evaluate(()=>window.makeDestination()),'https://mpago.la/TEST');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
});

test('Wi-Fi and payment payloads retain canonical TAG, only save on explicit click',async t=>{
 for(const type of ['wifi_guest','payment']){
  const page=await fixture(t,390);
  await page.evaluate(()=>{window.state.cards[0].trackingCode='TAG-FIXTURE01';window.selectCard('TAG-FIXTURE01');window.setApiFixture(async p=>{if(p.action==='activateCard'){window.saved=p.card;return {card:{...p.card,activationReceipt:p.card._activationAttempt}}}return {ok:true}})});
  await search(page,'Comercio ficticio');await page.locator('#advancedActivation summary').click();await page.locator('[data-dest="'+type+'"]').click();
  if(type==='wifi_guest'){await page.locator('#wifiSsid').fill('Red Demo');await page.locator('#wifiPassword').fill('demo1234');await page.locator('#wifiConfirmed').check();}
  else await page.locator('#customUrl').fill('https://mpago.la/TEST');
  assert.equal(await page.evaluate(()=>window.saved),undefined);
  await verifyBoth(page);
  await page.locator('#activateBtn').click();await page.waitForFunction(()=>!!window.saved);
  const saved=await page.evaluate(()=>window.saved);
  assert.equal(saved.functionType,'custom_url');assert.equal(saved.destinationType,type);
  assert.equal(saved.trackingCode,'TAG-FIXTURE01');assert.equal(saved.status,'active');
  assert.match(saved.dynamicUrl,type==='wifi_guest'?/^https:\/\/go.tocaqui.store\/wifi\/#/:/^https:\/\/mpago.la\/TEST$/);
 }
});

const fixtureUrl='https://go.tocaqui.store/t/?tag=TAG-FIXTURE01';
async function verifyBoth(page){
 await page.evaluate(url=>window.readQrForCard(url),fixtureUrl);
 await page.locator('#verifyNfcBtn').click();
 await page.locator('#nfcReadUrl').fill(fixtureUrl);
}
test('activation blocked until QR and NFC both match; mismatch, manual label, reset',async t=>{
 const page=await fixture(t,320);await search(page,'Negocio de prueba');
 await page.evaluate(()=>window.selectCard('TAG-FIXTURE01'));
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.evaluate(url=>window.readQrForCard(url),fixtureUrl);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#verifyNfcBtn').click();
 await page.locator('#nfcReadUrl').fill('https://go.tocaqui.store/t/?tag=TAG-WRONG01');
 assert.match(await page.locator('#nfcReadMessage').innerText(),/no coincide/i);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#nfcReadUrl').fill(fixtureUrl);
 assert.match(await page.locator('#nfcStatusText').innerText(),/manual/i);
 assert.equal(await page.locator('#activateBtn').isEnabled(),true);
 await page.locator('#changeStudioCard').click();
 await page.locator('[data-card="TAG-FIXTURE01"]').click();
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
});
test('lost activation response recovers from server receipt without a second write',async t=>{
 const page=await fixture(t,390);await search(page,'Negocio demo');
 await page.evaluate(()=>{window.selectCard('TAG-FIXTURE01');window.writeCount=0;window.setApiFixture(async p=>{
  if(p.action==='activateCard'){window.writeCount++;window.actual={...p.card,activationReceipt:p.card._activationAttempt};throw Error('conexión interrumpida')}
  if(p.action==='listCore')return {cards:[window.actual],clients:[]};
  return {ok:true};
 })});
 await verifyBoth(page);
 await page.locator('#activateBtn').click();
 await page.locator('#successOverlay').waitFor();
 assert.equal(await page.evaluate(()=>window.writeCount),1);
 assert.match(await page.locator('#successCopy').innerText(),/activada/i);
});
test('unknown activation stays blocked until read-only verification; another receipt never reports success',async t=>{
 const page=await fixture(t,390);await search(page,'Negocio demo');
 await page.evaluate(()=>{window.selectCard('TAG-FIXTURE01');window.writeCount=0;window.setApiFixture(async p=>{
  if(p.action==='activateCard'){window.writeCount++;window.actual={...p.card,activationReceipt:{...p.card._activationAttempt,requestId:'different'}};throw Error('conexión interrumpida')}
  if(p.action==='listCore'){if(!window.canRead)throw Error('sin conexión');return {cards:[window.actual],clients:[]}}
  return {ok:true};
 })});
 await verifyBoth(page);await page.locator('#activateBtn').click();
 await page.locator('#recoveryPanel').waitFor();
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 assert.equal(await page.locator('#successOverlay').isVisible(),false);
 await page.evaluate(()=>window.canRead=true);
 await page.locator('#checkActivationBtn').click();
 assert.match(await page.locator('#recoveryMessage').innerText(),/otra activación|ya está activa/i);
 assert.equal(await page.evaluate(()=>window.writeCount),1);
 assert.equal(await page.locator('#successOverlay').isVisible(),false);
});
test('simulated camera reading and Web NFC reading use two independent physical inputs',async t=>{
 const page=await fixture(t,390);await search(page,'Negocio demo');await page.evaluate(url=>{
  window.selectCard('TAG-FIXTURE01');
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>new MediaStream()}});
  window.$('scannerVideo').play=async()=>{};
  window.BarcodeDetector=class {async detect(){return [{rawValue:url}]}};
  window.NDEFReader=class extends EventTarget {async scan(){window.nfcReader=this}};
 },fixtureUrl);
 await page.locator('#verifyPhysicalBtn').click();
 await page.waitForFunction(()=>window.state.physicalVerified);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#verifyNfcBtn').click();await page.waitForFunction(()=>!!window.nfcReader);
 await page.evaluate(url=>{const e=new Event('reading');e.message={records:[{recordType:'url',data:new DataView(new TextEncoder().encode(url).buffer)}]};window.nfcReader.dispatchEvent(e)},fixtureUrl);
 assert.match(await page.locator('#nfcStatusText').innerText(),/directa/);
 assert.equal(await page.locator('#activateBtn').isEnabled(),true);
});
test('server still pending: retry preserves the same operation identifier and exact payload',async t=>{
 const page=await fixture(t,390);await search(page,'Negocio demo');
 await page.evaluate(()=>{window.selectCard('TAG-FIXTURE01');window.writes=[];window.setApiFixture(async p=>{
  if(p.action==='activateCard'){window.writes.push(p.card);if(window.writes.length===1)throw Error('cortado');return {card:{...p.card,activationReceipt:p.card._activationAttempt}};}
  if(p.action==='listCore')return {cards:[window.state.cards[0]],clients:[]};return {ok:true};
 })});
 await verifyBoth(page);await page.locator('#activateBtn').click();
 await page.locator('#retryActivationBtn').waitFor();await page.locator('#retryActivationBtn').click();
 await page.locator('#successOverlay').waitFor();
 const writes=await page.evaluate(()=>window.writes);assert.equal(writes.length,2);assert.deepEqual(writes[0],writes[1]);
 assert.equal(await page.evaluate(()=>localStorage.getItem('tocaqui_activation_pending_v1')),null);
});
test('reload retains only pending reference; confirms receipt without resending',async t=>{
 const page=await fixture(t,390);await search(page,'Negocio demo');
 await page.evaluate(()=>{window.selectCard('TAG-FIXTURE01');window.setApiFixture(async p=>{throw Error('conexión perdida')})});
 await verifyBoth(page);await page.locator('#activateBtn').click();await page.locator('#recoveryPanel').waitFor();
 await page.waitForFunction(()=>!window.state.activating&&!window.state.recoveryChecking);
 const raw=await page.evaluate(()=>localStorage.getItem('tocaqui_activation_pending_v1'));
 assert.deepEqual(Object.keys(JSON.parse(raw)).sort(),['at','id','requestId']);
 const pending=JSON.parse(raw);await page.reload();
 await page.evaluate(p=>{window.show('setup',false);window.show('main',true);window.state.sessionReady=true;window.setApiFixture(async q=>{
  if(q.action==='listCore')return {cards:[{id:p.id,trackingCode:p.id,status:'active',businessName:'Negocio demo',activationReceipt:{requestId:p.requestId,qrTag:p.id,nfcTag:p.id,nfcMethod:'manual'}}],clients:[]};
  if(q.action==='activateCard')throw Error('unexpected write');return {ok:true}
 });window.renderAll()},pending);
 await page.locator('#checkActivationBtn').click();await page.locator('#successOverlay').waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('tocaqui_activation_pending_v1')),null);
});

test('dashboard real pending, active and verified counts; details open inside app and return safely',async t=>{
 const page=await fixture(t,320);
 await page.evaluate(()=>{window.state.cards.push({id:'TAG-ACTIVE01',trackingCode:'TAG-ACTIVE01',status:'active',businessName:'Negocio de prueba',activationReceipt:{requestId:'test',qrTag:'TAG-ACTIVE01',nfcTag:'TAG-ACTIVE01',nfcMethod:'manual'}},{id:'TAG-ACTIVE02',trackingCode:'TAG-ACTIVE02',status:'active',businessName:'Otro negocio'});window.renderAll()});
 assert.equal(await page.locator('#invPending').innerText(),'1');
 assert.equal(await page.locator('#invActive').innerText(),'2');
 assert.equal(await page.locator('#invVerified').innerText(),'1');
 await page.locator('#invActiveBtn').click();
 const dialog=page.locator('#inventoryDetail');await dialog.waitFor();
 assert.match(await dialog.innerText(),/Negocio de prueba/);
 assert.match(await dialog.innerText(),/Otro negocio/);
 const bounds=await dialog.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=320);
 if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/inventory.png'});
 await page.locator('#closeInventoryDetail').click();assert.equal(await dialog.isVisible(),false);
 if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/dashboard.png'});
 await page.locator('#invPendingBtn').click();await page.locator('#studioCardDialog').waitFor();
 assert.equal(await page.locator('[data-card="TAG-FIXTURE01"]').count(),1);
});
test('saved local business is immediately selectable without Places lookup; Google remains an explicit fallback',async t=>{
 const page=await fixture(t,390);
 await page.evaluate(()=>{window.state.cards.push({id:'TAG-ACTIVE03',status:'active',businessName:'Café Álamo',businessAddress:'Colina',placeId:'test-place-001'});window.placeCalls=0;window.setPlacesFixture(async p=>{window.placeCalls++;return {suggestions:[]}});window.renderAll()});
 await page.getByRole('textbox',{name:'Buscar negocio'}).fill('cafe alamo');
 await page.locator('[data-known-place]').click();
 assert.equal(await page.locator('#cardBusinessName').innerText(),'Café Álamo');assert.equal(await page.evaluate(()=>window.placeCalls),0);
 await page.locator('#changeCardBusiness').click();
 await page.getByRole('textbox',{name:'Buscar negocio'}).fill('cafe alamo');
 await page.locator('#searchGoogleBtn').click();await page.waitForFunction(()=>window.placeCalls===1);
});

test('local QR decoder lazy-loads on camera fallback and decodes the real canonical QR',async t=>{
 const page=await fixture(t,390);await search(page,'Negocio demo');
 await page.addScriptTag({path:require('node:path').join(__dirname,'../vendor.js')});
 await page.evaluate(async url=>{
  window.selectCard('TAG-FIXTURE01');
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>new MediaStream()}});
  const video=window.$('scannerVideo');video.play=async()=>{};
  Object.defineProperties(video,{videoWidth:{value:320},videoHeight:{value:320}});
  window.BarcodeDetector=undefined;
  const png=await QRCode.toDataURL(url,{width:320,margin:4});
  const qr=new Image();qr.src=png;await qr.decode();
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){return draw.call(this,image===video?qr:image,...args)};
 },fixtureUrl);
 assert.equal(await page.evaluate(()=>typeof window.jsQR),'undefined');
 await page.locator('#verifyPhysicalBtn').click();
 await page.waitForFunction(()=>window.state.physicalVerified,{timeout:8000});
 assert.equal(await page.evaluate(()=>typeof window.jsQR),'function');
 assert.equal(await page.evaluate(()=>window.state.qrTag),'TAG-FIXTURE01');
});

test('selected card always exposes its own NFC URL without activating or verifying it',async t=>{
 const page=await fixture(t,320);
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.copied=v}});
  window.state.cards.push({id:'TAG-FIXTURE02',trackingCode:'TAG-FIXTURE02',serialNumber:'TQ-124',status:'pending',batchId:'Demo',dynamicUrl:'https://example.com/destino'});
 });
 const bar=page.locator('#nfcInlineRead');
 assert.equal(await bar.isVisible(),false);
 await page.evaluate(()=>window.selectCard('TAG-FIXTURE01'));
 assert.equal(await bar.isVisible(),false);
 await search(page,'Local demo');
 await bar.waitFor({timeout:2500});
 assert.match(await page.locator('#selectedCardBox').innerText(),/TQ-123/);
 assert.equal(await bar.locator('textarea').getAttribute('placeholder'),'https://go.tocaqui.store/t/?tag=TAG-FIXTURE01');
 await bar.getByRole('button',{name:'Copiar URL'}).click();
 assert.equal(await page.evaluate(()=>window.copied),'https://go.tocaqui.store/t/?tag=TAG-FIXTURE01');
 assert.equal(await page.evaluate(()=>window.state.nfcTag),'');
 assert.equal(await bar.locator('textarea').getAttribute('placeholder'),'https://go.tocaqui.store/t/?tag=TAG-FIXTURE01');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#changeStudioCard').click();
 assert.equal(await bar.isVisible(),false);
 await page.locator('[data-card="TAG-FIXTURE02"]').click();
 assert.match(await page.locator('#selectedCardBox').innerText(),/TQ-124/);
 assert.equal(await bar.locator('textarea').getAttribute('placeholder'),'https://go.tocaqui.store/t/?tag=TAG-FIXTURE02');
 const size=await bar.evaluate(e=>({w:e.clientWidth,s:e.scrollWidth,d:document.documentElement.scrollWidth,v:innerWidth}));
 assert.ok(size.s<=size.w+2&&size.d<=size.v+2,JSON.stringify(size));
 assert.equal(await page.evaluate(()=>window.state.nfcTag),'');
 if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/nfc-link.png'});
});

test('activation review provides inline expected NFC and immediately checks a separately supplied read, without a dialog',async t=>{
 const page=await fixture(t,320);
 await page.evaluate(()=>window.selectCard('TAG-FIXTURE01'));
 assert.equal(await page.locator('#nfcReadUrl').isVisible(),false);
 await search(page,'Negocio de prueba');
 const read=page.locator('#nfcReadUrl');
 await read.waitFor({timeout:2500});
 assert.equal(await read.inputValue(),'');
 assert.equal(await page.locator('#physicalChecks #nfcReadUrl').getAttribute('placeholder'),fixtureUrl);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.evaluate(url=>window.readQrForCard(url),fixtureUrl);
 await read.fill('https://go.tocaqui.store/t/?tag=TAG-WRONG01');
 assert.match(await page.locator('#nfcReadMessage').innerText(),/no coincide/i);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await read.fill(fixtureUrl);
 assert.match(await page.locator('#nfcStatusText').innerText(),/manual/i);
 assert.equal(await page.locator('#activateBtn').isEnabled(),true);
 assert.equal(await page.locator('dialog[open]').count(),0);
 await read.fill('');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await read.fill(fixtureUrl);
 await page.locator('#changeStudioCard').click();
 await page.locator('[data-card="TAG-FIXTURE01"]').click();
 assert.equal(await read.inputValue(),'');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 const dims=await page.locator('#physicalChecks').evaluate(e=>({scroll:e.scrollWidth,width:e.clientWidth,doc:document.documentElement.scrollWidth,v:innerWidth}));
 assert.ok(dims.scroll<=dims.width+2&&dims.doc<=dims.v+2,JSON.stringify(dims));
 if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/nfc-inline.png'});
});

test('NFC review uses one field for the expected URL and actual read, with no extra card or duplicated link',async t=>{
 const page=await fixture(t,320);
 await page.evaluate(()=>window.selectCard('TAG-FIXTURE01'));
 await search(page,'Negocio demo');
 const section=page.locator('#nfcInlineRead'),read=section.locator('#nfcReadUrl');
 assert.equal(await read.getAttribute('placeholder'),fixtureUrl);
 assert.equal(await read.inputValue(),'');
 assert.equal(await page.locator('#physicalChecks input,#physicalChecks textarea').count(),1);
 assert.equal(await page.locator('#nfcLinkBar').count(),0);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.copied=v}}));
 await section.getByRole('button',{name:'Copiar URL'}).click();
 assert.equal(await page.evaluate(()=>window.copied),fixtureUrl);
 assert.equal(await read.inputValue(),'');
 assert.equal(await page.evaluate(()=>window.state.nfcTag),'');
 await page.evaluate(url=>window.readQrForCard(url),fixtureUrl);
 await read.fill(fixtureUrl);
 assert.equal(await page.locator('#activateBtn').isEnabled(),true);
 await read.fill('https://go.tocaqui.store/t/?tag=TAG-OTHER123');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await read.fill('');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 assert.equal(await read.getAttribute('placeholder'),fixtureUrl);
 if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/nfc-single-field.png'});
});

test('Transferencia: formulario validado, cambio de negocio borra datos, guarda solo con doble lectura',async t=>{
 const page=await fixture(t,390);
 await page.evaluate(()=>{window.selectCard('TAG-FIXTURE01');window.setApiFixture(async p=>{if(p.action==='activateCard'){window.saved=p.card;return {card:{...p.card,activationReceipt:p.card._activationAttempt}}}return {ok:true}})});
 await search(page,'Negocio ficticio');
 await page.locator('#advancedActivation summary').click();
 await page.locator('[data-dest="transfer"]').click({timeout:2000});
 const fill=async()=>{
   await page.locator('#transferHolder').fill('Empresa Demo SpA');await page.locator('#transferRut').fill('12.345.678-5');await page.locator('#transferBank').fill('BancoEstado');
   await page.locator('#transferType').click();await page.locator('[data-choice="Cuenta corriente"]').click();
   await page.locator('#transferAccount').fill('000123456789');await page.locator('#transferEmail').fill('demo@example.test');
 };
 await fill();
 assert.equal(await page.evaluate(()=>window.makeDestination()),'');
 await page.locator('#transferConfirmed').check();
 assert.match(await page.evaluate(()=>window.makeDestination()),/^https:\/\/go.tocaqui.store\/transferencia\/#/);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#transferAccount').fill('0001234567890');
 assert.equal(await page.locator('#transferConfirmed').isChecked(),false);
 await page.locator('#transferConfirmed').check();
 await page.locator('#changeReviewBusiness').click();
 await search(page,'Otro negocio');
 if(!(await page.locator('#advancedActivation').evaluate(el=>el.open)))await page.locator('#advancedActivation summary').click();
 await page.locator('[data-dest="transfer"]').click();
 assert.equal(await page.locator('#transferAccount').inputValue(),'');
 await fill();await page.locator('#transferConfirmed').check();
 assert.equal(await page.evaluate(()=>window.saved),undefined);
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await verifyBoth(page);
 await page.locator('#activateBtn').click();await page.waitForFunction(()=>!!window.saved);
 const saved=await page.evaluate(()=>window.saved);
 assert.equal(saved.trackingCode,'TAG-FIXTURE01');assert.equal(saved.functionType,'custom_url');assert.equal(saved.destinationType,'transfer');assert.match(saved.dynamicUrl,/^https:\/\/go.tocaqui.store\/transferencia\/#/);
 assert.equal(require('../destinations.js').parseTransferUrl(saved.dynamicUrl).business,'Otro negocio');
 assert.equal(require('../destinations.js').parseTransferUrl(saved.dynamicUrl).account,'000123456789');
});

test('Activator operational night palette spans selection, verification, destination dialogs and history',async t=>{
 for(const width of [320,390]){
  const page=await fixture(t,width);
  const dark=async selector=>{
   const bg=await page.locator(selector).evaluate(e=>getComputedStyle(e).backgroundColor);
   const nums=bg.match(/[\d.]+/g)?.map(Number)||[];assert.ok(nums.length>=3&&nums.slice(0,3).every(x=>x<100),selector+': '+bg);
  };
  const shot=async suffix=>{if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/all-activator-'+suffix+'-'+width+'.png',fullPage:true})};
  await dark('#businessPanel');await dark('#businessSearch');assert.equal(await page.locator('#businessSearch').evaluate(e=>getComputedStyle(e,'::placeholder').color),'rgb(167, 191, 210)');await shot('business');
  await search(page,'Local de ensayo');
  await dark('#cardPanel');await page.locator('#openCardChoices').click();await dark('#studioCardDialog');await dark('#cards');
  await shot('cards');await page.locator('[data-card="TAG-FIXTURE01"]').click();
  await dark('#configPanel');await dark('#nfcReadUrl');assert.equal(await page.locator('#nfcReadUrl').evaluate(e=>getComputedStyle(e,'::placeholder').color),'rgb(167, 191, 210)');
  await page.locator('#advancedActivation summary').click();
  await page.locator('[data-dest="wifi_guest"]').click();await dark('#wifiSsid');await shot('wifi');
  await page.locator('[data-dest="transfer"]').click();await dark('#transferHolder');await shot('transfer');
  await page.locator('#transferType').click();await dark('#pickerOverlay');await dark('#pickerOverlay .choice:first-child');await shot('picker');
  await page.locator('#pickerClose').click();
  assert.equal(await page.locator('#activateBtn').isEnabled(),false);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.evaluate(()=>{window.state.recent=[{business:'Negocio ficticio',card:'TQ-000123',destination:'Google Reseñas',at:Date.now()}];window.renderAll()});
  await page.locator('#recentToggle').click();await page.locator('#recentList .recent-item').first().click();
  await dark('#recentDetail');await shot('history');
  await page.locator('#recentDetail button[type=submit]').click();
  await page.close();
 }
});

test('existing installed Activador with legacy light/auto preference starts in coherent night appearance, on every step',async t=>{
 for(const mode of ['light','auto']){
  const page=await fixture(t,390,mode);
  const dark=async selector=>{
   const bg=await page.locator(selector).evaluate(e=>getComputedStyle(e).backgroundColor);
   assert.ok(bg.match(/[\d.]+/g).slice(0,3).map(Number).every(n=>n<100),selector+': '+bg);
  };
  assert.equal(await page.locator('html').getAttribute('data-tq-theme'),'dark');
  await dark('#businessPanel');
  const searchPadding=await page.locator('#businessSearch').evaluate(e=>parseFloat(getComputedStyle(e).paddingLeft));
  assert.ok(searchPadding>=40,'search icon must have its own space');
  await search(page,'Local de ensayo');
  await dark('#cardPanel');
  await page.locator('#openCardChoices').click();await dark('#studioCardDialog');
  await page.locator('[data-card="TAG-FIXTURE01"]').click();await dark('#configPanel');
  await dark('#nfcReadUrl');await dark('#bottom');
  if(process.env.ACTIVATOR_SCREENSHOTS)await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/review-legacy-'+mode+'.png',fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const header=await page.locator('.topbar').evaluate(e=>[...e.children].filter(el=>!el.hidden&&getComputedStyle(el).display!=='none').map(el=>({left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right})));
  assert.ok(header.every((item,i)=>i===0||item.left>=header[i-1].right-1),JSON.stringify(header));
  assert.equal(await page.locator('#activateBtn').isEnabled(),false);
  assert.equal(await page.getByRole('button',{name:'Apariencia',exact:true}).isVisible(),true);
  await page.getByRole('button',{name:'Apariencia',exact:true}).click();
  await page.getByRole('button',{name:'Claro',exact:true}).click();
  assert.equal(await page.locator('html').getAttribute('data-tq-theme'),'light');
  await page.getByRole('button',{name:'Apariencia',exact:true}).click();
  await page.getByRole('button',{name:'Oscuro',exact:true}).click();
  await dark('#configPanel');await page.close();
 }
});

test('iPhone XR width: existing card handoff and actual second/third step keep the same surface and controls',async t=>{
 const page=await fixture(t,414,'light');
 const shot=async name=>{if(process.env.ACTIVATOR_SCREENSHOTS){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/'+name+'.png',fullPage:false})}};
 await page.evaluate(()=>window.selectCard('TAG-FIXTURE01'));
 await page.locator('#handoffBanner').waitFor();
 assert.match(await page.locator('#handoffBanner').innerText(),/TQ-123/);
 assert.equal(await page.locator('html').getAttribute('data-tq-theme'),'dark');
 await shot('flujo-1-negocio');
 await search(page,'Local de ensayo');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await shot('flujo-3-verificacion');
 await page.locator('#changeStudioCard').click();
 await page.locator('#studioCardDialog').waitFor();
 await shot('flujo-2-tarjetas');
 await page.locator('[data-card="TAG-FIXTURE01"]').click();
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
});

test('structural hierarchy: no perimeter card around the flow or around lists, real control rows remain usable',async t=>{
 const page=await fixture(t,414,'light');
 const chrome=async selector=>page.locator(selector).evaluate(e=>{
  const s=getComputedStyle(e);
  return {bg:s.backgroundColor,image:s.backgroundImage,border:s.borderTopWidth,shadow:s.boxShadow};
 });
 const flat=async selector=>{
  const s=await chrome(selector);
  assert.equal(s.bg,'rgba(0, 0, 0, 0)',selector+' must be a transparent layout region');
  assert.equal(s.image,'none',selector+' must not create an enclosing gradient box');
  assert.equal(s.border,'0px',selector+' must not create an enclosing border');
  assert.equal(s.shadow,'none',selector+' must not create an enclosing shadow');
 };
 await flat('#inventoryDashboard');await flat('#businessPanel');
 assert.equal(await page.locator('#inventoryHeading').evaluate(e=>getComputedStyle(e).fontSize),'22px');
 await search(page,'Local de ensayo');
 await flat('#cardPanel');
 await page.locator('#openCardChoices').click();await flat('#cards');
 assert.equal(await page.locator('#studioCardDialog').isVisible(),true);
 await page.locator('[data-card="TAG-FIXTURE01"]').click();
 await flat('#configPanel');await flat('#selectedCardBox');await flat('#summaryBox');await flat('#physicalChecks');
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#advancedActivation summary').click();
 await page.locator('[data-dest="transfer"]').click();
 assert.equal(await page.locator('#transferHolder').isVisible(),true);
 await page.locator('#transferType').click();
 await flat('#pickerBody');
 await page.locator('#pickerClose').click();
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 await page.locator('#changeStudioCard').click();
 await page.locator('#closeCardChoices').click();
 assert.equal(await page.locator('#cardPanel').isVisible(),true);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
});

test('activation structure desktop has an aligned workspace, centered inventory selector and scroll-safe verification',async t=>{
 const page=await fixture(t,1440,'light');
 await search(page,'Local de ensayo');
 await page.locator('#openCardChoices').click();
 const bounds=await page.locator('#studioCardDialog').boundingBox();
 assert.ok(Math.abs(bounds.x+bounds.width/2-720)<3,JSON.stringify(bounds));
 await page.locator('[data-card="TAG-FIXTURE01"]').click();
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 const [input,footer]=await Promise.all([page.locator('#nfcReadUrl').boundingBox(),page.locator('#bottom').boundingBox()]);
 assert.ok(input.y+input.height<=footer.y+2,JSON.stringify({input,footer}));
 assert.equal(await page.locator('#activateBtn').isEnabled(),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 if(process.env.ACTIVATOR_SCREENSHOTS){
  await page.setViewportSize({width:1440,height:1000});
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:process.env.ACTIVATOR_SCREENSHOTS+'/desktop-review.png'});
 }
});
