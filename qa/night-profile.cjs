const {chromium}=require('playwright'),{test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),photo='https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/aaaaaaaa/bbbbbbbb/portrait.jpg';
test('public identity uses only its configured photo as the full-screen ambient layer, preserving contact',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let withPhoto=true,failPhoto=false;const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f});}
  const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};
  if(u.pathname.includes('tocaqui_preview_public_profiles'))return route.fulfill({headers,json:[{slug:'demo-profile',category_id:'empresa',public_data:{name:'Profesional demostración',headline:'Servicios profesionales',email:'demo@example.test',...(withPhoto?{portraitPath:'aaaaaaaa/bbbbbbbb/portrait.jpg'}:{})}}]});
  if(u.href===photo)return failPhoto?route.fulfill({status:404}):route.fulfill({path:path.join(root,'identidades/assets/demo/empresa-editorial.jpg'),contentType:'image/jpeg'});
  if(u.hostname.endsWith('supabase.co'))return route.fulfill({headers,json:[]});
  return route.abort();
 });
 for(const state of ['photo','no-photo','broken']){
  withPhoto=state!=='no-photo';failPhoto=state==='broken';
  await page.goto('https://workshop.test/perfil/?slug=demo-profile');
  await page.getByRole('heading',{name:'Profesional demostración'}).waitFor();
  const layer=page.locator('.tq-night-photo');
  if(state==='photo'){
   await layer.waitFor();assert.equal(await layer.locator('img').getAttribute('src'),photo);
   await page.waitForFunction(()=>document.querySelector('.tq-night-photo img')?.naturalWidth>0);
   const style=await layer.evaluate(e=>({position:getComputedStyle(e).position,filter:getComputedStyle(e.firstElementChild).filter,rect:e.getBoundingClientRect().width}));
   assert.deepEqual(style,{position:'fixed',filter:'blur(24px) saturate(1.24)',rect:390});
  }else await layer.waitFor({state:'hidden'});
  assert.equal(await page.getByRole('button',{name:'Guardar contacto'}).count(),1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 assert.deepEqual(errors,[]);
});
