const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const five=['belleza','chef','arquitectura','electricidad','fotografia','musica','entrenamiento','educacion','empresa','comercio','restaurante','telecomunicaciones','gasfiteria','psicologia','abogacia','contabilidad','inmobiliaria','medicina'];
test('all eighteen editorial designs use only native TOCAQUI booking and illustrative data only in gallery',async()=>{
 const {referenceSeriesMarkup}=await import('../identidades/profession-series-card-v78.mjs');
 const {publicProfileMarkup}=await import('../identidades/profile-public-core.mjs');
 for(const id of five){
 const sample=referenceSeriesMarkup({},id,{preview:true,demo:true});assert.match(sample,/data-editorial-template/);assert.match(sample,new RegExp('demo/'+id+'-editorial.jpg'));assert.match(sample,/ilustrativos/i);
 const live=referenceSeriesMarkup({name:'Real',bookingUrl:'https://catalogos.tocaqui.store/preview/index.html?negocio=mi-local',presentationContent:{professionServices:['Servicio real']}},id);assert.match(live,/data-editorial-template/);assert.match(live,/data-pro-action="booking"/);assert.match(live,/Servicio real/);assert.doesNotMatch(live,/demo\/|ilustrativos|Nombre del profesional/);
 const external=publicProfileMarkup({name:'Real',presentationVariant:'profession-v77',bookingUrl:'https://otro.example/agenda',presentationContent:{tqModules:{booking:true}}},id);
 assert.doesNotMatch(external,/data-pro-action="booking"|data-tq89-act="booking"|otro\.example/);
 const noContact=referenceSeriesMarkup({name:'Real'},id);assert.doesNotMatch(noContact,/data-pro-action="booking"/);
 }
});
test('all eighteen personal profile routes show real linked staff services and open internal TOCAQUI agenda',async t=>{
 const {chromium}=require('playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const root=path.resolve(__dirname,'..'),staff='11111111-1111-4111-8111-111111111111';let category=five[0],enabled=true,booking='https://catalogos.tocaqui.store/preview/index.html?negocio=editorial-test&profesional='+staff;const errors=[],calls=[];p.on('pageerror',e=>errors.push(String(e)));
 const photo=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=500;c.getContext('2d').fillRect(0,0,200,500);return c.toDataURL('image/jpeg')});
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname==='go.tocaqui.store'){const f=path.join(root,u.pathname.replace(/^\//,'')+(u.pathname.endsWith('/')?'index.html':''));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})})}
 const headers={'access-control-allow-origin':'https://go.tocaqui.store','access-control-allow-headers':'content-type,apikey,authorization'};
 if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers});
 if(u.pathname.endsWith('/tocaqui-personal-card'))return r.fulfill({json:{ok:true,profile:{category,name:'Profesional real',headline:'Especialista',presentationVariant:'profession-v77',photo,bookingUrl:booking,phone:'+56912345678',presentationContent:{professionServices:['Configurado']}}},headers});
 if(u.pathname.endsWith('catalog_booking_public')){const q=r.request().postDataJSON();assert.equal(q.p_slug,'editorial-test');assert.equal(q.p_action,'list');calls.push(q.p_action);return r.fulfill({headers,json:{enabled,staff:[{id:staff,name:'Profesional real',active:true,service_ids:['s'],rating:4.8,review_count:3}],services:[{id:'s',name:'Servicio publicado',duration:35,price:14500,active:true},{id:'other',name:'Otro profesional',duration:30,price:20000,active:true}]}})}return r.abort()});
 for(category of five){await p.goto('https://go.tocaqui.store/mi-tarjeta/perfil.html?tag=TAG-EDITORIAL');const card=p.locator('[data-editorial-template]');await card.getByText('Servicio publicado',{exact:true}).waitFor();await card.getByText(/14\.500/).waitFor();assert.equal(await card.getByText('Otro profesional',{exact:true}).count(),0);
 for(const width of [320,390,768]){await p.setViewportSize({width,height:844});assert.ok(await card.evaluate(e=>{const f=e.querySelector('.tqv78-avatar').getBoundingClientRect(),i=e.querySelector('.tqv78-avatar img').getBoundingClientRect(),b=e.querySelector('[data-pro-action=booking]').getBoundingClientRect();return i.left>=f.left&&i.right<=f.right&&i.top>=f.top&&i.bottom<=f.bottom&&document.documentElement.scrollWidth<=innerWidth+1&&b.height>=44&&b.top<innerHeight}),category+' '+width)}
 await p.setViewportSize({width:390,height:844});await card.locator('[data-pro-action=booking]').click();const m=p.locator('dialog.tq-booking');await m.getByRole('heading',{name:'Selecciona un servicio'}).waitFor();await m.getByText('Servicio publicado',{exact:true}).waitFor();assert.equal(await m.getByText('Otro profesional',{exact:true}).count(),0);assert.equal(p.context().pages().length,1);await m.getByRole('button',{name:'Cerrar',exact:true}).click();}
 enabled=false;category='belleza';await p.goto('https://go.tocaqui.store/mi-tarjeta/perfil.html?tag=TAG-EDITORIAL');await p.getByText('Consultar por WhatsApp',{exact:true}).waitFor();assert.equal(await p.locator('[data-pro-action=booking]').count(),0);
 booking='https://external.example/agenda';await p.goto('https://go.tocaqui.store/mi-tarjeta/perfil.html?tag=TAG-EDITORIAL');await p.locator('[data-editorial-template]').waitFor();assert.equal(await p.locator('[data-pro-action=booking]').count(),0);assert.deepEqual(errors,[]);assert.ok(calls.length>=37);
});

test('barbería also uses only the native TOCAQUI agenda, preserving configured contact',async()=>{
 const {publicProfileMarkup}=await import('../identidades/profile-public-core.mjs');
 const html=publicProfileMarkup({name:'Real',presentationVariant:'profession-v77',bookingUrl:'https://externo.example/reservar',whatsapp:'+56912345678',presentationContent:{tqModules:{booking:true}}},'barberia');
 assert.doesNotMatch(html,/data-pro-action="booking"|data-tq89-act="booking"|externo\.example/);
 assert.match(html,/data-pro-action="whatsapp"/);
});
