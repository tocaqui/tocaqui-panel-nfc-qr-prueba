const { chromium } = require('playwright');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const source = readFileSync(process.env.ACTIVATOR_HTML || require('node:path').join(__dirname, '../activar/index.html'), 'utf8');

const html = source.replace('\nboot();', '\nObject.assign(window, {$, show, state, selectCard, renderAll, renderConfig, setPlacesFixture: fn => placesApi = fn});\nboot();');
assert.notEqual(html, source);

async function fixture(t, width) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width, height: 700 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const external = [];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/*', route => {
    if (route.request().url() === 'http://localhost/activar/') return route.fulfill({ contentType: 'text/html', body: html });
    if (route.request().method() !== 'GET') external.push(route.request().url());
    return route.abort();
  });
  await page.goto('http://localhost/activar/', { waitUntil: 'load' });
  await page.evaluate(() => {
    window.show('setup', false); window.show('main', true);
    window.state.cards = [{id:'fixture-card', serialNumber:'TQ-123', status:'pending', batchId:'Demo'}];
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
  await page.locator('[data-card="fixture-card"]').tap();
  assert.equal(await page.locator('#reviewBusiness').innerText(), 'Segundo local');
});
test('390 px: cambiar negocio desde revisión conserva tarjeta y QR, sin reutilizar destino ni cliente', async t => {
  const page = await fixture(t, 390);
  await page.evaluate(() => {
    window.selectCard('fixture-card');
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
