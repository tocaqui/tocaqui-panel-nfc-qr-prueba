const {chromium}=require('playwright'),{test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'loyalty/index.html'),'utf8');
const program={id:'loyalty-fixture',name:'Café de ensayo',active:true,mode:'stamps',points_per_visit:1,stamps_required:10,stats:{members:1,visits:8,cards:1}};
test('Loyalty admin workspace adopts the shared night palette; physical reward artwork and existing controls are unchanged',async t=>{
 const css=(await require('postcss')([require('tailwindcss')({content:[{raw:source,extension:'html'}]})]).process('@tailwind base;@tailwind components;@tailwind utilities;',{from:undefined})).css;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});t.after(()=>browser.close());
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:760},isMobile:width<768,hasTouch:width<768,serviceWorkers:'block'});
  const actions=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>sessionStorage.setItem('tocaqui_workshop_session','fixture-only'));
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.hostname==='workshop.test'){
    const f=path.join(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));
    if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});
   }
   if(u.hostname==='cdn.tailwindcss.com')return r.fulfill({contentType:'text/javascript',body:'document.head.insertAdjacentHTML("beforeend",'+JSON.stringify('<style>'+css+'</style>')+');'});
   if(u.hostname.endsWith('supabase.co')){const p=r.request().postDataJSON();actions.push(p.action);let response={ok:true};if(p.action==='overview')response.programs=[program];if(p.action==='listTags')response.tags=[];if(p.action==='programDetail')Object.assign(response,{rewards:[{id:'r1',name:'Café gratis',active:true,cost_points:10}],enrollments:[]});if(p.action==='listRequests')response.requests=[];return r.fulfill({json:response})}
   return r.abort();
  });
  await page.goto('https://workshop.test/loyalty/');
  await page.getByRole('heading',{name:'Fidelización & Tarjetas'}).waitFor();
  assert.equal(await page.locator('.loyalty-hero').evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')),true);
  assert.equal(await page.locator('.panel h2').first().evaluate(e=>getComputedStyle(e).fontSize),'17px');
  const art=page.locator('#rewardDesign');await art.waitFor();const size=await art.boundingBox();
  assert.ok(Math.abs(size.width-54*96/25.4)<1);assert.ok(Math.abs(size.height-86*96/25.4)<1);
  assert.ok(await page.getByRole('button',{name:'Imprimir',exact:true}).isVisible());
  await page.locator('#programForm').locator('..').locator('summary').click();
  await page.locator('#programForm input[name=name]').fill('Programa ficticio');
  assert.equal(await page.locator('#programForm input[name=name]').inputValue(),'Programa ficticio');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.ok(actions.every(a=>['overview','listTags','programDetail','listRequests'].includes(a)),actions.join(','));
  assert.deepEqual(errors,[]);
  if(process.env.STUDIO_SCREENSHOTS)await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/all-loyalty-'+width+'.png',fullPage:true});
  await page.close();
 }
});
