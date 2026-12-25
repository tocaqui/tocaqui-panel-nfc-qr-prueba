const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
test('recovered original library and public projection respect separation',async()=>{
 const {SERIES_19}=await import('../identidades/profession-series-v78.mjs');
 assert.equal(SERIES_19.length,19);assert.equal(new Set(SERIES_19.map(x=>x.id)).size,19);
 const {getPublishedProfile,profileInteraction}=await import('../identidades/identity-data.mjs');
 const data={name:'Perfil ficticio',presentationVariant:'profession-v77'};
 let calls=0;const row=await getPublishedProfile('perfil-ficticio',async url=>{calls++;assert.ok(url.includes('tocaqui_preview_public_profiles'));assert.ok(!url.includes('profile_sites'));return Response.json([{category_id:'fotografia',slug:'perfil-ficticio',public_data:data}])});
 assert.equal(row.data.name,'Perfil ficticio');
 assert.equal(await getPublishedProfile('../private',async()=>{throw Error('unexpected request')}),null);assert.equal(calls,1);
 const invalid=await profileInteraction({body:JSON.stringify({action:'lead',slug:'perfil-ficticio',name:'Test',consent:false})},async()=>{throw Error('no request allowed')});assert.equal(invalid.status,400);
});
test('legacy admin adapter verifies old owner and uses authenticated RLS requests for drafts',async()=>{
 const {profileAdminAdapter}=await import('../identidades/identity-data.mjs');
 const user={id:'11111111-1111-4111-8111-111111111111'};
 await assert.rejects(profileAdminAdapter({auth:{getUser:async()=>({error:{}})}}),/Verifica/);
 const session={user,access_token:'fixture-jwt'},client={auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session}})}};
 const oldFetch=global.fetch,calls=[];
 global.fetch=async(url,init)=>{calls.push({url,init});assert.equal(init.headers.Authorization,'Bearer fixture-jwt');if(init.method==='POST'){const d=JSON.parse(init.body);assert.equal(d.owner_id,user.id);assert.equal(d.status,'draft');return Response.json([{...d,id:'22222222-2222-4222-8222-222222222222'}])}return Response.json([])};
 try{const api=await profileAdminAdapter(client);assert.deepEqual((await api('/api/profile-sites')).profiles,[]);const created=await api('/api/profile-sites',{method:'POST',body:{display_name:'Ejemplo',slug:'ejemplo-ficticio',category_id:'fotografia',presentation_variant:'profession-v77'}});assert.equal(created.profile.status,'draft');assert.equal(calls.length,2);await assert.rejects(api('/api/other'),/Ruta/)}finally{global.fetch=oldFetch}
});
test('public profile page renders only a published fixture and opens its QR internally',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const root=path.resolve(__dirname,'..');
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})}
 if(u.hostname.endsWith('supabase.co')&&u.pathname.includes('tocaqui_preview_public_profiles'))return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:[{category_id:'fotografia',slug:'perfil-ficticio',public_data:{name:'Perfil Ficticio',headline:'Fotografía',presentationVariant:'profession-v77',intro:'Descripción de prueba'}}]});
 return r.abort()});
 await page.goto('https://workshop.test/perfil/?slug=perfil-ficticio');await page.getByRole('heading',{name:'Perfil Ficticio',exact:true}).waitFor({timeout:12000});
 assert.ok(await page.locator('.tqv78-card').count());
 await page.getByRole('button',{name:'Mostrar QR',exact:true}).click();await page.waitForTimeout(100);
 assert.ok(await page.locator('svg').count()>0);assert.deepEqual(errors,[]);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
});
