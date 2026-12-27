const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('public independent profile uses configured information only and preserves contact actions',async()=>{
 const {publicProfileMarkup}=await import('../identidades/profile-public-core.mjs');
 const html=publicProfileMarkup({name:'Profesional de prueba',headline:'Técnico en educación',presentationVariant:'profession-v77',phone:'+56911112222',whatsapp:'+56911112222',email:'demo@example.com',portraitPath:'11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/photo.jpg'},'independiente');
 assert.match(html,/tqp-v90/);
 assert.match(html,/Profesional de prueba/);
 assert.match(html,/Técnico en educación/);
 assert.match(html,/tqp-avatar-photo/);
 assert.match(html,/Consultar disponibilidad/);
 assert.match(html,/data-pro-action="vcard"/);
 assert.match(html,/data-pro-action="mail"/);
 assert.doesNotMatch(html,/tqp-online|tqp-hero-mock|tqp-social-inactive|Información profesional disponible próximamente|Consulta los servicios disponibles|data-pro-action="map"|data-pro-action="gallery"/);
});
test('configured services, booking, map, social network and gallery are preserved',async()=>{
 const {publicProfileMarkup}=await import('../identidades/profile-public-core.mjs');
 const html=publicProfileMarkup({name:'Profesional de prueba',presentationVariant:'profession-v77',bookingUrl:'https://example.com/agenda',whatsapp:'+56911112222',address:'Dirección de muestra',intro:'Biografía real',socials:{instagram:'https://instagram.com/demo'},galleryPaths:['11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/gallery.jpg'],presentationContent:{professionServices:['Servicio publicado']}},'independiente');
 for(const text of ['Reservar reunión','WhatsApp','Guardar contacto','Ubicación','Biografía real','Servicio publicado','Galería','assets/social/instagram.svg'])assert.ok(html.includes(text),text);
 assert.equal((html.match(/data-pro-action="vcard"/g)||[]).length,1);
 assert.equal((html.match(/data-pro-action="booking"/g)||[]).length,1);
});
for(const width of [320,414,900,1440])test('public V77 compact layout and working internal QR menu at '+width,async t=>{
 const {chromium}=require('playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:830},isMobile:width<700,hasTouch:width<700,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));let post=0;
 const root=path.resolve(__dirname,'..');
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname==='test.local'){const f=path.join(root,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})}
 if(u.pathname.includes('tocaqui_preview_public_profiles'))return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:[{category_id:'independiente',slug:'perfil-prueba',public_data:{name:'Profesional de prueba',headline:'Técnico en educación',presentationVariant:'profession-v77',phone:'+56911112222',whatsapp:'+56911112222',email:'demo@example.com',portraitPath:'11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/photo.jpg'}}]});
 if(u.pathname.endsWith('/photo.jpg'))return r.fulfill({path:path.join(root,'identidades/assets/demo/barbero-1.jpg'),contentType:'image/jpeg'});
 if(r.request().method()==='POST')post++;
 return r.abort();});
 await page.goto('https://test.local/perfil/?slug=perfil-prueba');const card=page.locator('.tqp-v90');await card.waitFor();
 await card.locator('.tqp-avatar-photo').evaluate(img=>img.decode());
 const bounds=await card.evaluate(e=>{const a=e.querySelector('.tqp-avatar').getBoundingClientRect(),header=e.querySelector('.tqp-head').getBoundingClientRect(),cta=e.querySelector('.tqp-primary').getBoundingClientRect();return [e.scrollWidth,e.clientWidth,document.documentElement.scrollWidth,innerWidth,a.width,a.height,header.y,cta.bottom,e.getBoundingClientRect().width,e.getBoundingClientRect().height,innerHeight]});
 assert.ok(bounds[0]<=bounds[1]+2&&bounds[2]<=bounds[3]+2,JSON.stringify(bounds));assert.equal(bounds[4],bounds[5]);assert.ok(bounds[6]>=12&&bounds[7]<bounds[10],JSON.stringify(bounds));assert.ok(bounds[4]>=116 && bounds[8]>=width-2 && bounds[9]>=bounds[10]-2,JSON.stringify(bounds));
 assert.equal(await card.locator('.tqp-hero-mock,.tqp-social-inactive,.tqp-online').count(),0);
 if(process.env.PROFILE_SCREENSHOTS)await page.screenshot({path:process.env.PROFILE_SCREENSHOTS+'/compact-'+width+'.png',fullPage:true});
 await card.getByRole('button',{name:'Más opciones'}).click();await card.locator('.tqp-menu').getByRole('button',{name:'Mi código QR'}).click();const qr=card.locator('dialog.tqp-dialog');await qr.waitFor();assert.equal(await qr.locator('svg[role=img]').count(),1);await qr.getByRole('button',{name:'Cerrar',exact:true}).click();await qr.waitFor({state:'detached'});assert.equal(await qr.count(),0);
 const download=page.waitForEvent('download');await card.getByRole('button',{name:'Guardar contacto'}).click();assert.match((await download).suggestedFilename(),/\.vcf$/);
 assert.equal(post,0);assert.deepEqual(errors,[]);
});
