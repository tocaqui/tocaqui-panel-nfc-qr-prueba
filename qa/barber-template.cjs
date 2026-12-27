const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),tag='TAG-BARBER93',staffId='11111111-1111-4111-8111-111111111111';
test('barber uses editorial template, demo values only in gallery, no false reservation promise',async()=>{
 const {referenceSeriesMarkup}=await import('../identidades/profession-series-card-v78.mjs');
 const demo=referenceSeriesMarkup({name:'Nombre del profesional'},'barberia',{preview:true,demo:true});
 assert.match(demo,/data-barber-template/);assert.match(demo,/barbero-1\.jpg/);assert.match(demo,/Martín Rojas/);assert.match(demo,/12\.000/);assert.match(demo,/ilustrativos/i);
 assert.equal((demo.match(/data-pro-action="booking"/g)||[]).length,1);
 const live=referenceSeriesMarkup({name:'Profesional real',headline:'Estilista',phone:'+56912345678',presentationContent:{professionServices:['Corte propio']}},'barberia');
 assert.match(live,/data-barber-template/);assert.match(live,/Corte propio/);assert.match(live,/Consultar disponibilidad/);assert.doesNotMatch(live,/Martín Rojas|barbero-1\.jpg|12\.000|Reservar hora/);
 const noContact=referenceSeriesMarkup({name:'Profesional sin agenda'},'barberia');assert.doesNotMatch(noContact,/data-pro-action="booking"/);
 const other=referenceSeriesMarkup({name:'Fotógrafo'},'fotografia',{preview:true});assert.doesNotMatch(other,/data-barber-template/);
});
test('public personal barber lists only real bookable services/prices for linked staff and preserves internal booking',async t=>{
 const {chromium}=require('playwright');const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});t.after(()=>b.close());
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const errors=[],calls=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(9000);
 const photo=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=500;const x=c.getContext('2d');x.fillStyle='#95553a';x.fillRect(0,0,200,500);return c.toDataURL('image/jpeg')});
 const bookingUrl='https://catalogos.tocaqui.store/preview/index.html?negocio=barberia-test&profesional='+staffId;
 const profile={category:'barberia',name:'Profesional real de prueba',headline:'Barbero',presentationVariant:'profession-v77',photo,bookingUrl,phone:'+56912345678',whatsapp:'+56912345678',socials:{instagram:'https://www.instagram.com/demo/'},presentationContent:{professionServices:['Servicio propio']},intro:'Descripción real de prueba'};
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname==='go.tocaqui.store'){const f=path.join(root,u.pathname.replace(/^\//,'')+(u.pathname.endsWith('/')?'index.html':''));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})})}
 const headers={'access-control-allow-origin':'https://go.tocaqui.store','access-control-allow-headers':'content-type,apikey,authorization'};
 if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers});
 if(u.pathname.endsWith('/tocaqui-personal-card')){assert.equal(r.request().postDataJSON().action,'public');return r.fulfill({json:{ok:true,profile},headers})}
 if(u.pathname.endsWith('catalog_booking_public')){const q=r.request().postDataJSON();assert.equal(q.p_slug,'barberia-test');calls.push(q.p_action);assert.equal(q.p_action,'list');return r.fulfill({headers,json:{enabled:true,staff:[{id:staffId,name:'Profesional real de prueba',active:true,service_ids:['one'],rating:4.9,review_count:7}],business_rating:5,business_review_count:20,services:[{id:'one',name:'Corte publicado',duration:35,price:14500,active:true},{id:'other',name:'Otro profesional',duration:45,price:25000,active:true},{id:'inactive',name:'Servicio desactivado',duration:20,price:5000,active:false}]}})}
 return r.abort();});
 await p.goto('https://go.tocaqui.store/mi-tarjeta/perfil.html?tag='+tag);const card=p.locator('[data-barber-template]');await card.waitFor();
 await card.getByText('Corte publicado',{exact:true}).waitFor();await card.getByText(/14\.500/).waitFor();await card.getByText(/35 min/).waitFor();
 assert.equal(await card.getByText('Otro profesional',{exact:true}).count(),0);assert.equal(await card.getByText('Servicio desactivado',{exact:true}).count(),0);assert.equal(await card.getByText('Servicio propio',{exact:true}).count(),0);
 await card.getByText(/7 opiniones/).waitFor();assert.equal(await card.getByText(/20 opiniones/).count(),0);
 const reserve=card.getByRole('button',{name:'Reservar hora',exact:true});await reserve.waitFor();
 assert.equal(await card.locator('.tqv78-hero-art').count(),0);
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:844});const dimensions=await card.evaluate(e=>{const a=e.querySelector('.tqv78-avatar').getBoundingClientRect(),i=e.querySelector('.tqv78-avatar img').getBoundingClientRect(),r=e.querySelector('[data-pro-action=booking]').getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth+1,square:Math.abs(i.width-i.height)<1,contained:i.top>=a.top&&i.bottom<=a.bottom&&i.left>=a.left&&i.right<=a.right,ctaVisible:r.top<innerHeight,ctaHeight:r.height}});assert.ok(!dimensions.overflow&&dimensions.square&&dimensions.contained&&dimensions.ctaVisible&&dimensions.ctaHeight>=44,JSON.stringify({width,...dimensions}))}
 await p.setViewportSize({width:390,height:844});
 if(process.env.STUDIO_SCREENSHOTS)await p.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/barber-new-live-fixture.png',fullPage:true});
 await reserve.click();const modal=p.locator('dialog.tq-booking');await modal.getByRole('heading',{name:'Selecciona un servicio'}).waitFor();await modal.getByText('Corte publicado',{exact:true}).waitFor();assert.equal(await modal.getByText('Otro profesional',{exact:true}).count(),0);await modal.getByRole('button',{name:'Cerrar',exact:true}).click();
 await card.getByRole('button',{name:'Mostrar QR',exact:true}).click();await card.locator('dialog.tqp-dialog').waitFor();await card.locator('dialog.tqp-dialog').getByRole('button',{name:'Cerrar'}).click();
 assert.ok(calls.length>=2);assert.deepEqual(errors,[]);
});
