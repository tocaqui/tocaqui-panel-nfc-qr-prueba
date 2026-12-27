const {chromium}=require('playwright'),{test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
test('founder list and search keep only official editing while preserving private history and other profiles',async t=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>b.close());
 const p=await b.newPage({viewport:{width:390,height:820}});let errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());
 if(u.hostname==='workshop.test'){if(u.pathname==='/test-founder')return r.fulfill({contentType:'text/html',body:'<div id="hub"></div>'});const f=path.join(__dirname,'..',u.pathname);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})}
 return r.abort()});
 await p.goto('https://workshop.test/test-founder');
 await p.evaluate(async()=>{const {mountProfileHub}=await import('/identidades/profile-hub.mjs?v=founder97');const profiles=[{id:'founder-id',slug:'abraham-gonzalez',display_name:'Abraham González',category_id:'empresa',presentation_variant:'tocaqui-founder',status:'published'},{id:'other-id',slug:'kendall-demo',display_name:'Kendall Demo',category_id:'fotografia',presentation_variant:'profession-v77',status:'published'}];
 await mountProfileHub({root:document.querySelector('#hub'),api:async(url,opts)=>{if(opts?.method&&opts.method!=='GET')throw Error('Unexpected write');if(url.startsWith('/api/clients'))return{items:[]};if(url.endsWith('/insights'))return{insights:{views7:2,views30:5,leads30:1,leads:[{name:'Contacto ficticio'}]}};return{profiles}}})});
 assert.equal(await p.getByRole('button',{name:'Contactos e historial'}).count(),1);
 assert.equal(await p.getByRole('button',{name:'Editar',exact:true}).count(),1);
 await p.getByRole('textbox',{name:'Buscar perfiles'}).fill('Abraham');
 assert.equal(await p.getByRole('button',{name:'Contactos e historial'}).count(),1);
 await p.getByRole('button',{name:'Contactos e historial'}).click();await p.getByText('Contacto ficticio',{exact:true}).waitFor();
 assert.equal(await p.getByRole('link',{name:/Editar mi presentación/}).getAttribute('href'),'https://perfil.tocaqui.store/editor-avanzado');
 assert.equal(await p.locator('#tqph-form').count(),0);
 assert.equal(await p.getByRole('button',{name:/Pausar publicación|Guardar cambios/}).count(),0);
 await p.getByRole('button',{name:'Todos los perfiles'}).click();await p.getByRole('textbox',{name:'Buscar perfiles'}).fill('Kendall');
 assert.equal(await p.getByRole('button',{name:'Editar',exact:true}).count(),1);
 assert.deepEqual(errs,[]);
});
