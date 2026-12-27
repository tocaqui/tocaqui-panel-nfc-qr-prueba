const {test}=require('node:test'),assert=require('node:assert/strict');
test('19 identities have meaningful category-specific actions and layouts rather than identical booking buttons',async()=>{
 const {SERIES_19}=await import('../identidades/profession-series-v78.mjs');
 const {referenceSeriesMarkup}=await import('../identidades/profession-series-card-v78.mjs');
 const layouts=new Set(),actions=new Set();
 for(const x of SERIES_19){
  const html=referenceSeriesMarkup({},x.id,{preview:true,demo:true});
  const layout=html.match(/data-sector-layout="([^"]+)"/)?.[1],primary=html.match(/data-sector-primary="([^"]+)"/)?.[1];
  assert.ok(layout,x.id);assert.ok(primary,x.id);layouts.add(layout);actions.add(primary+":"+html.match(/data-sector-primary-label="([^"]+)"/)?.[1]);
  assert.match(html,new RegExp('sector/'+x.id+'-cover.jpg'));
 }
 assert.ok(layouts.size>=6);assert.ok(actions.size>=7);
});
test('public controls use configured resources only and keep TOCAQUI booking separate from quote or portfolio',async()=>{
 const {referenceSeriesMarkup}=await import('../identidades/profession-series-card-v78.mjs');
 const profile={name:'Real',bookingUrl:'https://catalogos.tocaqui.store/preview/index.html?negocio=tienda',phone:'+56912345678',socials:{spotify:'https://open.spotify.com/artist/example'},galleryPaths:['11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/proyecto.jpg']};
 const music=referenceSeriesMarkup(profile,'musica');assert.match(music,/data-sector-primary="spotify"/);assert.match(music,/Escuchar en Spotify/);
 const photo=referenceSeriesMarkup(profile,'fotografia');assert.match(photo,/data-sector-primary="gallery"/);assert.match(photo,/Ver portafolio/);
 const trade=referenceSeriesMarkup(profile,'electricidad');assert.match(trade,/data-sector-primary="whatsapp"/);assert.match(trade,/Solicitar cotización/);
 const retail=referenceSeriesMarkup(profile,'comercio');assert.match(retail,/data-sector-primary="catalog"/);assert.match(retail,/Ver catálogo/);
 for(const html of [music,photo,trade,retail]){assert.equal((html.match(/data-pro-action="booking"/g)||[]).length,1);assert.doesNotMatch(html,/inquiry-demo|demo\/|datos ilustrativos/i);}
 const unknown=referenceSeriesMarkup({name:'Real'},'medicina');assert.doesNotMatch(unknown,/data-pro-action="booking"|data-pro-action="catalog"|data-pro-action="gallery"/);
});
test('gallery examples navigate their sector actions and quote sample never sends a request',async t=>{
 const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});t.after(()=>b.close());
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const root=path.resolve(__dirname,'..'),writes=[];p.on('request',r=>{if(r.method()==='POST')writes.push(r.url())});
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname==='test.local'){const f=path.join(root,u.pathname+(u.pathname.endsWith('/')?'index.html':''));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})})}return r.abort()});
 await p.goto('https://test.local/identidades/');await p.locator('.identity-option').first().waitFor();
 await p.locator('.identity-option').filter({hasText:'Fotografía'}).click();let m=p.locator('dialog.identity-modal');await m.getByRole('button',{name:'Ver portafolio'}).click();await m.locator('#tqp-galeria .tq-rich-project-grid img').first().evaluate(i=>i.decode());assert.equal(await m.locator('#tqp-galeria figure').count(),2);await m.getByRole('button',{name:'Cerrar',exact:true}).click();
 await p.locator('.identity-option').filter({hasText:'Electricidad'}).click();m=p.locator('dialog.identity-modal');await m.getByRole('button',{name:'Solicitar cotización'}).click();const q=p.locator('dialog.tq-booking');await q.getByText('Solicitud de información',{exact:true}).waitFor();await q.getByRole('button',{name:'Cerrar',exact:true}).click();await m.getByRole('button',{name:'Cerrar',exact:true}).click();assert.deepEqual(writes,[]);
});
