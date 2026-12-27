const {test}=require('node:test'),assert=require('node:assert/strict');
const tag='TAG-CLAIM01';
const url='https://go.tocaqui.store/t/?tag='+tag;
test('claim request requires exact independent physical identifiers and no untrusted URLs',async()=>{
 const {validateRequest}=await import('../supabase/functions/tocaqui-personal-card/contract.mjs');
 for(const nfc of [url+'#bad','https://example.com/?tag='+tag,'https://go.tocaqui.store/t/?tag=TAG-OTHER01']){
  assert.throws(()=>validateRequest({action:'prepare',tag,secret:'a'.repeat(64),payload:{qr:url,nfc}}));
 }
 const r=validateRequest({action:'prepare',tag,secret:'a'.repeat(64),payload:{qr:url,nfc:url}});
 assert.equal(r.payload.verified,true);
 assert.equal(r.payload.qr,undefined);
});
test('public projection excludes arbitrary fields, invalid social URLs and secrets',async()=>{
 const {validateRequest}=await import('../supabase/functions/tocaqui-personal-card/contract.mjs');
 const base={action:'save',tag,secret:'b'.repeat(64),payload:{category:'barberia',name:'María Demo',headline:'Barbera',email:'demo@example.com',socials:{instagram:'https://www.instagram.com/demo/'},services:['Corte'],password:'should never be stored',owner_id:'fake'}};
 const v=validateRequest(base).payload;
 assert.equal(v.name,'María Demo');assert.equal(v.presentationVariant,'profession-v77');
 assert.equal(v.password,undefined);assert.equal(v.owner_id,undefined);assert.deepEqual(v.presentationContent.professionServices,['Corte']);
 assert.throws(()=>validateRequest({...base,payload:{...base.payload,socials:{instagram:'https://evil.example/path'}}}));
 assert.throws(()=>validateRequest({...base,payload:{...base.payload,photo:'data:image/svg+xml;base64,PHN2Zz4='}}));
});
test('client password and one-use activation code are validated without putting them in URLs',async()=>{
 const {validateRequest}=await import('../supabase/functions/tocaqui-personal-card/contract.mjs');
 assert.throws(()=>validateRequest({action:'claim',tag,secret:'123456',payload:{password:'abc'}}));
 const r=validateRequest({action:'claim',tag,secret:'ABCD-EFAB-CDEF-1234-5678-ABCD',payload:{password:'example-long-password'}});
 assert.equal(r.secret,'abcdefabcdef12345678abcd');assert.equal(r.payload.password,'example-long-password');
 assert.throws(()=>validateRequest({action:'login',tag,secret:'',payload:{password:'short'}}));
});
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
test('iPhone viewport claim, recovery, profile, publish, public rendering and activation link journey',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[],actions=[];page.setDefaultTimeout(8000);page.on('pageerror',err=>errors.push(String(err)));page.on('console',m=>{if(m.type()==='error')console.log('BROWSER',m.text())});t.after(async()=>{console.log('QA ACTIONS',actions,'ERRORS',errors);});
 let state='prepared',session='b'.repeat(64),draft=null,published=null;
 const {validateRequest}=await import('../supabase/functions/tocaqui-personal-card/contract.mjs');
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.hostname==='go.tocaqui.store'){
   if(url.pathname==='/t/'){return route.fulfill({status:302,headers:{location:'/mi-tarjeta/?tag='+tag}})}
   let file=path.join(__dirname,'..',url.pathname.replace(/^\//,'')+(url.pathname.endsWith('/')?'index.html':''));
   if(fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})});
  }
  if(url.pathname.endsWith('/tocaqui-personal-card')){
   if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'https://go.tocaqui.store','access-control-allow-headers':'content-type,apikey'}});
   let r;let data;try{data=validateRequest(route.request().postDataJSON())}catch(e){return route.fulfill({status:400,json:{ok:false,error:'Datos inválidos'}})}
   actions.push(data.action);
   if(data.action==='status')r={ok:true,state};
   else if(data.action==='claim'){assert.equal(state,'prepared');state='claimed';r={ok:true,session,recovery:'c'.repeat(32)}}
   else if(data.action==='save'){assert.equal(data.secret,session);draft=data.payload;r={ok:true,draft,published:!!published}}
   else if(data.action==='publish'){assert.equal(data.secret,session);assert.equal(data.payload.consent,true);published=draft;r={ok:true,published:true}}
   else if(data.action==='public')r={ok:true,profile:published};
   else if(data.action==='session')r={ok:true,draft,published:!!published};
   else throw Error('Unexpected '+data.action);
   return route.fulfill({json:r,headers:{'access-control-allow-origin':'https://go.tocaqui.store'}});
  }
  return route.abort()
 });
 await page.goto('https://go.tocaqui.store/mi-tarjeta/?tag='+tag);
 await page.getByRole('heading',{name:'Activa tu tarjeta'}).waitFor();if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/personal-login.png'});
 await page.getByLabel('Código privado de activación').fill('A'.repeat(24));
 await page.getByLabel('Contraseña',{exact:true}).fill('password-ficticia-123');
 await page.getByLabel('Repetir contraseña').fill('password-ficticia-123');
 await page.getByRole('button',{name:'Crear mi cuenta'}).click();
 await page.getByRole('heading',{name:'Guarda tu código de recuperación'}).waitFor();
 assert.ok(!page.url().includes('AAAA')&&!page.url().includes('cccc'));
 assert.equal(await page.getByRole('button',{name:'Continuar a mi perfil'}).isEnabled(),false);
 await page.getByLabel('Guardé el código fuera de esta página.').check();
 await page.getByRole('button',{name:'Continuar a mi perfil'}).click();
 await page.getByRole('heading',{name:'Mi presentación'}).waitFor();if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/personal-editor.png'});
 await page.getByRole('button',{name:'Seleccionar rubro'}).click();
 await page.getByRole('searchbox',{name:'Buscar profesión'}).fill('Barber');
 await page.getByRole('button',{name:/Barbería/}).click();
 await page.getByLabel('Nombre completo').fill('Cliente ficticio');
 await page.getByLabel('Cargo o profesión').fill('Barbero');
 await page.getByLabel('Teléfono',{exact:true}).fill('+56912345678');
 assert.equal(await page.locator('select').count(),0);
 await page.getByRole('button',{name:'Guardar borrador'}).click();
 await page.getByText('Borrador guardado. No se ha publicado.').waitFor();
 assert.equal(published,null);
 await page.getByRole('button',{name:'Revisar y publicar'}).click();
 const dialog=page.getByRole('dialog');await dialog.waitFor();
 assert.ok((await dialog.boundingBox()).width<=390);
 await dialog.getByRole('button',{name:'Publicar ahora'}).click();
 await page.getByRole('heading',{name:'¡Tu tarjeta está activa!'}).waitFor();
 await page.getByRole('link',{name:'Abrir mi presentación'}).click();
 await page.getByRole('heading',{name:'Cliente ficticio',exact:true}).waitFor();if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/personal-public.png'});
 assert.equal(await page.getByText('password-ficticia-123').count(),0);
 await page.getByRole('link',{name:'¿Es tu tarjeta? Gestionar perfil'}).click();
 await page.getByRole('heading',{name:'Mi presentación'}).waitFor();
 assert.equal(await page.getByLabel('Nombre completo').inputValue(),'Cliente ficticio');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
});

test('existing resolver redirects only prepared personal inventory, never old pending/active routes',async()=>{
 const {stripTypeScriptTypes}=require('node:module'),vm=require('node:vm');
 const src=stripTypeScriptTypes(fs.readFileSync(path.join(__dirname,'../supabase/functions/tocaqui-admin-qr-test-r/index.ts'),'utf8'));
 async function resolve(state,cardState='pending'){
  let handler,events=[];
  const mock=async(input,init)=>{const u=new URL(input);if(u.pathname.includes('tocaqui_admin_qr_cards'))return Response.json([{owner_id:'fixture',data:{status:cardState,dynamicUrl:'https://example.com/original',functionType:'custom_url'}}]);
   if(u.pathname.includes('tocaqui_personal_card_action')){assert.equal(JSON.parse(init.body).p_action,'status');return Response.json({ok:true,state});}
   if(u.pathname.includes('tocaqui_card_events')){events.push(JSON.parse(init.body).event_type);return Response.json({ok:true})}
   throw Error('Unexpected '+u.pathname);
  };
  vm.runInNewContext(src,{Deno:{serve:f=>handler=f,env:{get:()=> 'https://example.com'}},URL,Response,AbortSignal,console,fetch:mock});
  const result=await handler(new Request('https://example.com/tocaqui-admin-qr-test-r/TAG-CLAIM01?resolved=1'));
  return {status:result.status,location:result.headers.get('location'),events};
 }
 for(const state of ['prepared','claimed','expired']){const r=await resolve(state);assert.equal(r.location,'https://go.tocaqui.store/mi-tarjeta/?tag=TAG-CLAIM01');assert.deepEqual(r.events,[]);}
 const old=await resolve('unavailable');assert.match(old.location,/https:\/\/go.tocaqui.store\/activar\//);assert.deepEqual(old.events,['activation_handoff']);
 const live=await resolve('prepared','active');assert.equal(live.location,'https://example.com/original');assert.deepEqual(live.events,['scan']);
});
