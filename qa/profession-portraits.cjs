const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const tag='TAG-PORTRAIT01';
test('all 19 personal categories keep every photo in its frame and use original brand artwork',async t=>{
 const {chromium}=require('playwright'),{SERIES_19}=await import('../identidades/profession-series-v78.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const makePhoto=async(w,h)=>page.evaluate(([w,h])=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.fillStyle='#963fa9';ctx.fillRect(0,0,w,h);ctx.fillStyle='#00aadc';ctx.fillRect(w*.15,h*.1,w*.7,h*.65);return canvas.toDataURL('image/jpeg',.9)},[w,h]);
 const photos=[await makePhoto(260,640),await makePhoto(640,260)];
 let category='barberia',photo=photos[0];let calls=0;
 const socialNames=['instagram','facebook','tiktok','linkedin','youtube','spotify','x'];
 const socialLinks={instagram:'https://www.instagram.com/example/',facebook:'https://www.facebook.com/example/',tiktok:'https://www.tiktok.com/@example',linkedin:'https://www.linkedin.com/in/example/',youtube:'https://www.youtube.com/@example',spotify:'https://open.spotify.com/artist/example',x:'https://x.com/example'};
 await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.hostname==='go.tocaqui.store'){
     const f=path.join(root,u.pathname.replace(/^\//,'')+(u.pathname.endsWith('/')?'index.html':''));
     if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})});
   }
   if(u.pathname.endsWith('/tocaqui-personal-card')){
      if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'https://go.tocaqui.store','access-control-allow-headers':'content-type,apikey'}});
      const req=r.request().postDataJSON();assert.equal(req.action,'public');calls++;
      return r.fulfill({json:{ok:true,profile:{category,name:'Profesional de prueba',headline:'Especialista',presentationVariant:'profession-v77',photo,whatsapp:'+56912345678',phone:'+56912345678',email:'example@example.com',address:'Santiago',socials:socialLinks}},headers:{'access-control-allow-origin':'https://go.tocaqui.store'}});
   }
   return r.abort();
 });
 const check=async label=>{
   const img=page.locator('.tqv78-avatar img');await img.waitFor();await img.evaluate(e=>e.decode());
   const metrics=await img.evaluate(e=>{const a=e.closest('.tqv78-avatar'),x=e.getBoundingClientRect(),r=a.getBoundingClientRect(),b=parseFloat(getComputedStyle(a).borderLeftWidth),s=getComputedStyle(e),p=getComputedStyle(a);return {outside:x.left<r.left+b-.6||x.top<r.top+b-.6||x.right>r.right-b+.6||x.bottom>r.bottom-b+.6,w:x.width,h:x.height,frameW:r.width,frameH:r.height,fit:s.objectFit,clip:p.overflow,body:document.documentElement.scrollWidth,viewport:innerWidth}});
   assert.equal(metrics.outside,false,label+' '+JSON.stringify(metrics));
   assert.ok(Math.abs(metrics.h-(metrics.frameH-6))<=1,label+' portrait does not fill frame height '+JSON.stringify(metrics));
   assert.ok(Math.abs(metrics.w-(metrics.frameW-6))<=1,label+' portrait does not fill frame '+JSON.stringify(metrics));
   assert.equal(metrics.fit,'cover');assert.equal(metrics.clip,'hidden');
   assert.ok(metrics.body<=metrics.viewport+1,label+' horizontal overflow');
   const logos=await page.locator('.tqv78-card img[alt="TOCAQUI"]').evaluateAll(n=>n.map(e=>e.getAttribute('src')));
   assert.ok(logos.length&&logos.every(x=>x==='/identidades/assets/branding/tocaqui-oficial-concepto-a-v82.svg'),label);
   for(const name of [...socialNames,'whatsapp']){
      const brand=page.locator('.tqv78-card img.tq-brand-'+name).first();assert.equal(await brand.getAttribute('src'),'/identidades/assets/social/'+name+'.svg',label+' '+name);
      await brand.evaluate(e=>e.decode());
   }
   assert.equal(await page.locator('.tqv78-card svg.tqv78-icon').count(),0,label+' hand-drawn icon');
   if(process.env.STUDIO_SCREENSHOTS&&category==='barberia'&&label.includes('390'))await page.screenshot({path:process.env.STUDIO_SCREENSHOTS+'/barberia-fixed.png'});
 };
 for(const width of [390,320]){
    await page.setViewportSize({width,height:844});
    // Check the exact failing category first, then all remaining categories.
    for(const item of [...SERIES_19.filter(x=>x.id==='barberia'),...SERIES_19.filter(x=>x.id!=='barberia')]){
      category=item.id;photo=photos[width===390?0:1];
      await page.goto('https://go.tocaqui.store/mi-tarjeta/perfil.html?tag='+tag);
      await check(category+' '+width);
    }
 }
 assert.equal(calls,38);assert.deepEqual(errors,[]);
});
