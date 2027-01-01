import {openDemoBooking} from './profile-booking.mjs?v=editorial96';
import {sectorFor,sectorIcon} from './sector-actions.mjs';
import {SERIES_19} from './profession-series-v78.mjs';
import {referenceSeriesMarkup} from './profession-series-card-v78.mjs?v=brand-v3-2';
import {mountProfileHub} from './profile-hub.mjs?v=brand-v3-2';
import {FOUNDER_PROFILE,FOUNDER_EDITOR} from './founder-route.mjs?v=1';
import {oldProfileClient,profileAdminAdapter} from './identity-data.mjs';
const root=document.getElementById('identity-root');
const original=FOUNDER_PROFILE;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let client=null,tab='gallery',generation=0,dialog=null;
function chrome(){
 root.innerHTML='<header class="identity-head identity-structure-masthead"><div class="identity-structure-copy"><img class="tq-identity-brand" src="/branding-v3/perfil-logo.svg" alt="TOCAQUI Perfil" width="160" height="51"><div class="identity-kicker">IDENTIDADES PROFESIONALES</div><h1>Identidades profesionales</h1><p>Perfiles digitales independientes con las plantillas originales.</p></div><div class="identity-structure-stat"><strong>'+SERIES_19.length+'</strong><span>Diseños profesionales originales</span></div></header>'+
 '<section class="identity-owner"><div><span class="identity-badge">PERFIL OFICIAL · ABRAHAM</span><h2>Mi presentación · Abraham González</h2><p>Un solo enlace para tus tarjetas físicas y digitales.</p></div><div class="identity-actions"><a class="identity-btn primary" href="'+original+'" target="_blank" rel="noopener noreferrer">Abrir mi perfil ↗</a><a class="identity-btn" href="'+FOUNDER_EDITOR+'" target="_blank" rel="noopener noreferrer">Editar mi presentación ↗</a><button class="identity-btn" type="button" id="identity-copy">Copiar enlace</button></div></section>'+
 '<nav class="identity-tabs" aria-label="Identidades"><button class="identity-btn" type="button" id="identity-gallery" aria-pressed="'+(tab==='gallery')+'">19 diseños originales</button><button class="identity-btn" type="button" id="identity-manage" aria-pressed="'+(tab==='manage')+'">Gestionar perfiles</button></nav><div id="identity-body"></div>';
 root.querySelector('#identity-copy').onclick=async()=>{try{await navigator.clipboard.writeText(original);root.querySelector('#identity-copy').textContent='Copiado ✓'}catch{root.querySelector('#identity-copy').textContent=original}};
 root.querySelector('#identity-gallery').onclick=()=>show('gallery');root.querySelector('#identity-manage').onclick=()=>show('manage');
}
function preview(t){
 if(dialog?.open)dialog.close();
 dialog=document.createElement('dialog');dialog.className='identity-modal';dialog.setAttribute('aria-label','Vista previa '+t.name);
 dialog.innerHTML='<header><div><strong>'+E(t.name)+'</strong><div class="identity-muted">Vista de diseño · agenda interactiva de ejemplo</div></div><button type="button" aria-label="Cerrar">×</button></header><div class="identity-modal-body"></div>';
 document.body.append(dialog);dialog.querySelector('button[aria-label=Cerrar]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.remove();dialog=null},{once:true});
 dialog.querySelector('.identity-modal-body').innerHTML=referenceSeriesMarkup({display_name:'Nombre del profesional',headline:t.name,presentationVariant:'profession-v77'},t.id,{preview:true,demo:true});if(t.id==='barberia'){const section=dialog.querySelector('.tq-sector-agenda');if(section){const b=document.createElement('button');b.type='button';b.dataset.proAction='booking-personal';b.className='tq-sector-personal-demo';b.textContent='Probar QR personal · Barbero 1';section.append(b);}}
 // Gallery is intentionally visual, without opening dummy contact actions.
 dialog.querySelector('.identity-modal-body').addEventListener('click',e=>{const control=e.target.closest('a,button');if(control){e.preventDefault();if(control.dataset.proAction==='booking')openDemoBooking(t.id);if(control.dataset.proAction==='booking-personal')openDemoBooking(t.id,{personal:true});if(control.dataset.proAction==='services'||control.dataset.proAction==='gallery'){dialog.querySelector(control.dataset.proAction==='services'?'#tqp-servicios':'#tqp-galeria')?.scrollIntoView({behavior:'smooth',block:'start'})}if(control.dataset.proAction==='inquiry-demo'){const consult=document.createElement('dialog');consult.className='tq-booking';consult.innerHTML='<div class="bk-body"><h2>Solicitud de información</h2><p>Vista de muestra. En un perfil publicado, este botón contacta directamente al profesional a través del canal que haya configurado.</p><button class="bk-button primary" type="button">Cerrar</button></div>';document.body.append(consult);consult.querySelector('button').onclick=()=>consult.close();consult.addEventListener('close',()=>consult.remove(),{once:true});consult.showModal()}}});
 dialog.showModal();
}
function gallery(body){
 body.innerHTML='<input class="identity-search" type="search" aria-label="Buscar diseño" placeholder="Buscar profesión o rubro"><div class="identity-grid" id="identity-grid"></div>';
 const input=body.querySelector('input'),grid=body.querySelector('#identity-grid');
 const render=()=>{const q=input.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const shown=SERIES_19.filter(t=>[t.name,t.category,t.hero].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q));
 grid.replaceChildren();for(const t of shown){const b=document.createElement('button');b.className='identity-option';b.type='button';b.style.setProperty('--accent',t.accent);b.innerHTML='<img class="identity-sector-glyph" src="'+sectorIcon(t.id)+'" alt=""><span><strong>'+E(t.name)+'</strong><small>'+E(t.hero)+'</small></span><span aria-hidden="true">›</span>';b.onclick=()=>preview(t);grid.append(b)}
 if(!shown.length){const p=document.createElement('p');p.className='identity-muted';p.textContent='No hay diseños con esa búsqueda.';grid.append(p)}};input.oninput=render;render();
}
function login(body,message=''){
 body.innerHTML='<form class="identity-login"><h2>Acceso a perfiles recuperados</h2><p class="identity-muted">Los registros originales están en una base independiente. Usa tu cuenta de TOCAQUI Identidad. No se mezclan con las tarjetas del taller.</p><label for="identity-email">Correo electrónico</label><input id="identity-email" type="email" autocomplete="username" required><label for="identity-password">Contraseña</label><input id="identity-password" type="password" autocomplete="current-password" required><p role="alert"></p><button type="submit" class="identity-btn primary">Entrar a mis perfiles</button></form>';
 const form=body.querySelector('form'),alert=form.querySelector('[role=alert]'),button=form.querySelector('button');alert.textContent=message;
 form.onsubmit=async e=>{e.preventDefault();button.disabled=true;button.textContent='Verificando…';alert.textContent='';
 try{
  if(!client)client=oldProfileClient(window.supabase);
  const result=await client.auth.signInWithPassword({email:form.querySelector('#identity-email').value.trim(),password:form.querySelector('#identity-password').value});
  form.querySelector('#identity-password').value='';
  if(result.error)throw Error('No se pudo verificar la cuenta. Revisa tu correo y contraseña o intenta nuevamente.');
  if(tab==='manage')await show('manage');
 }catch(err){alert.textContent=err.message||'Servicio no disponible';button.disabled=false;button.textContent='Entrar a mis perfiles'}
 };
}
async function manage(body,run){
 body.innerHTML='<div class="identity-loading" role="status">Verificando acceso al servicio original…</div>';
 try{
  if(!window.supabase?.createClient)throw Error('No se pudo preparar el acceso');
  if(!client)client=oldProfileClient(window.supabase);
  const {data}=await client.auth.getSession();
  if(run!==generation)return;
  if(!data.session){login(body);return}
  let api;try{api=await profileAdminAdapter(client)}catch(err){if(run===generation)login(body,'Vuelve a verificar tu cuenta.');return}
  if(run!==generation)return;
  body.innerHTML='<div class="identity-actions" style="margin-bottom:9px"><span class="identity-muted">Cuenta original verificada.</span><button type="button" class="identity-btn" id="identity-logout">Cerrar acceso de perfiles</button></div><div class="identity-manager" id="identity-manager"></div>';
  body.querySelector('#identity-logout').onclick=async()=>{await client.auth.signOut({scope:'local'});if(tab==='manage')login(body)};
  const mount=body.querySelector('#identity-manager');
  await mountProfileHub({root:mount,api});
 }catch(err){if(run===generation){body.replaceChildren();const p=document.createElement('p');p.className='identity-muted';p.textContent='El servicio de perfiles no está disponible por ahora. No se han modificado tus registros.';const b=document.createElement('button');b.className='identity-btn';b.type='button';b.textContent='Reintentar';b.onclick=()=>show('manage');body.append(p,b)}}
}
async function show(next){
 tab=next;const run=++generation;chrome();const body=root.querySelector('#identity-body');if(next==='gallery')gallery(body);else await manage(body,run);
}
show('gallery');
