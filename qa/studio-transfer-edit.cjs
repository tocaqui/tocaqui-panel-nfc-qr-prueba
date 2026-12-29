const {chromium}=require('playwright'),{test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),d=require('../destinations.js');
const root=path.resolve(__dirname,'..');
test('owner edits a transfer destination through existing card editor without changing TAG or writing history URLs',async t=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});t.after(()=>b.close());
 const page=await b.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const initial={business:'Local Demo',holder:'Empresa Demo',rut:'12345678-5',bank:'BancoEstado',accountType:'Cuenta vista',account:'0001234567',email:''};
 const url=d.transferUrl(initial,true), card={id:'TAG-DEMO01',trackingCode:'TAG-DEMO01',serialNumber:'TQ-000001',batchId:'lot1',batchName:'Lote demo',status:'active',businessName:initial.business,placeId:'local-demo',functionType:'custom_url',destinationType:'transfer',dynamicUrl:url,history:[]};
 const payloads=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{localStorage.setItem('tocaqui.appearance','dark');localStorage.setItem('tocaqui_device_credential_v1','a'.repeat(64))});
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.hostname==='workshop.test'){const f=path.join(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});}
  if(u.hostname.endsWith('supabase.co')){const p=r.request().postDataJSON();payloads.push(p);let o={ok:true};if(p.action==='resume')o={ok:true,session:'b'.repeat(64)};if(p.action==='listCore')o={ok:true,cards:[card],clients:[]};if(p.action==='listTemplates')o={ok:true,templates:[]};if(p.action==='listBatches')o={ok:true,batches:[]};if(p.action==='analytics')o={ok:true,scans:0,activations:0,dailyScans:{},perCard:{}};if(p.action==='googlePlacesStatus')o={ok:true,configured:true};if(p.action==='activate'){o={ok:true,card:p.card};}return r.fulfill({json:o});}
  return r.abort();
 });
 await page.goto('https://workshop.test/?activar=TAG-DEMO01');
 await page.getByText('Actividad reciente de tarjetas',{exact:true}).waitFor({timeout:20000});
 const modal=page.locator('.tq-activation-destinations');await modal.waitFor({timeout:5000});
 a.equal(await modal.locator('[data-activation-destination="transfer"]').getAttribute('aria-pressed'),'true');
 a.equal(await page.getByLabel('Número de cuenta', {exact:true}).inputValue(),initial.account);
 await page.getByLabel('Número de cuenta',{exact:true}).fill('0009876543');
 await page.getByRole('checkbox',{name:/Confirmo que los datos/}).check();
 await page.locator('input[type=password][maxlength="4"]').fill('1234');
 await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();
 await page.waitForFunction(()=>document.body.innerText.includes('Tarjeta guardada')||document.body.innerText.includes('Tarjeta activada'));
 const saved=payloads.find(p=>p.action==='activate')?.card;a.ok(saved);a.equal(saved.trackingCode,card.trackingCode);a.equal(saved.id,card.id);a.equal(saved.destinationType,'transfer');a.equal(d.parseTransferUrl(saved.dynamicUrl).account,'0009876543');a.doesNotMatch(JSON.stringify(saved.history),/0009876543|0001234567/);a.deepEqual(errors,[]);
});
