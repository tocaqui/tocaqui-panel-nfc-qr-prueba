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
