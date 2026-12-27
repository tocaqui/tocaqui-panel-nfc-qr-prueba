import {sectorFor,bookingTarget} from './sector-actions.mjs?v=3';
import {N,B,modal,heading,row,dayKey,dateTime,stateName,money,ics,reserveFlow,addReceiptFeedback,reviewSummary,showVerifiedReviews,eligibleServicesFor} from './booking-ui-v1.mjs?v=3';
import {editorialFor} from './editorial-v94.mjs?v=editorial95';
import {BARBER_DEMO_SERVICES} from './barber-demo-v93.mjs';
// Public booking endpoint; no profile admin token or service-role credential is sent.
const API="https://nasdgjalsfxnwymqicio.supabase.co/rest/v1/rpc/catalog_booking_public";
const PUBLIC_KEY="sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3";
function profileQuery(slug){return async(action,data={})=>{const r=await fetch(API,{method:'POST',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+PUBLIC_KEY,'Content-Type':'application/json'},body:JSON.stringify({p_slug:slug,p_action:action,p_data:data}),cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('No se pudo consultar la agenda');return r.json()}}
function hydrateProfileServices(root,result,person){
 const list=root.querySelector('[data-barber-services-list], [data-editorial-services-list]');if(!list)return;
 const staff=Array.isArray(result.staff)?result.staff.filter(x=>x.active!==false):[];
 const services=(Array.isArray(result.services)?result.services:[]).filter(s=>s.active!==false&&typeof s.name==='string'&&s.name.trim()&&(person?eligibleServicesFor(person,[s]).length:staff.some(p=>eligibleServicesFor(p,[s]).length)));
 const editorial=list.hasAttribute('data-editorial-services-list');
 const rows=services.map(s=>{
  if(editorial){const row=N('article','tq-ed-service'),name=N('div');name.append(N('strong','',s.name));const duration=Number(s.duration);if(Number.isInteger(duration)&&duration>0)name.append(N('small','',duration+' min'));row.append(name);const price=s.price!=null&&s.price!==''&&Number.isFinite(Number(s.price))&&Number(s.price)>=0?Number(s.price):null;if(price!=null)row.append(N('b','',money(price)));return row;}
  const row=N('article','tq-barber-service'),symbol=N('span','tq-barber-service-icon'),glyph=N('span','tqv78-icon tq-sector-icon');
  glyph.setAttribute('aria-hidden','true');glyph.style.setProperty('--tq-icon','url(/identidades/assets/icons/scissors.svg)');symbol.append(glyph);
  const name=N('div','tq-barber-service-name');name.append(N('strong','',s.name));
  const duration=Number(s.duration);if(Number.isInteger(duration)&&duration>0)name.append(N('small','',duration+' min'));
  const raw=s.price,price=raw!=null&&raw!==''&&Number.isFinite(Number(raw))&&Number(raw)>=0?Number(raw):null;
  row.append(symbol,name,N('strong','tq-barber-price',money(price)));return row;
 });
 list.replaceChildren(...(rows.length?rows:[N('p','tq-barber-muted','No hay servicios disponibles para reservar por ahora.')]));
}
export async function attachProfileReviewSummary(root,info){
 const target=bookingTarget(info?.bookingUrl||info?.booking_url),section=root.querySelector('.tq-sector-agenda');if(!section||!target||target.professional?.invalid)return;
 try{
  const q=profileQuery(target.slug),r=await q('list');if(!section.isConnected)return;
  if(!r.enabled){
   if(section.closest('[data-barber-template], [data-editorial-template]')){
    const note=section.querySelector('.tq-barber-agenda-note, .tq-ed-agenda-note');if(note)note.textContent='La agenda todavía no tiene disponibilidad publicada.';
    const button=section.querySelector('[data-pro-action=booking]');
    if(button){const number=String(info?.whatsapp||info?.phone||'').replace(/\D/g,'');if(number.length>=8&&number.length<=15){button.dataset.proAction='whatsapp';button.querySelector('span:not([aria-hidden])').textContent='Consultar por WhatsApp';}else{button.disabled=true;button.querySelector('span:not([aria-hidden])').textContent='Agenda no disponible';}}
   }
   return;
  }
  const person=target.professional?.id?r.staff?.find(x=>x.id===target.professional.id&&x.active!==false):null;
  if(target.professional?.id&&!person){const note=section.querySelector('.tq-ed-agenda-note,.tq-barber-agenda-note');if(note)note.textContent='El profesional no tiene disponibilidad publicada.';const button=section.querySelector('.tq-ed-primary,.tq-barber-book');if(button)button.disabled=true;return;}
  hydrateProfileServices(root,r,person);
  const summary=N('div','tq-sector-review-summary');const label=person?reviewSummary(person.rating,person.review_count):reviewSummary(r.business_rating,r.business_review_count);
  summary.append(N('strong','',person?'Opiniones de '+person.name:'Opiniones verificadas del negocio'),N('span','',label),B('Ver opiniones',()=>showVerifiedReviews(q,person),'tq-sector-review-button'));section.append(summary);
 }catch{}
}
let active=null;
export function openProfileBooking(info,categoryId,token=null){
 const target=bookingTarget(info?.bookingUrl||info?.booking_url);if(!target||target.professional?.invalid)return false;
 const slug=target.slug;
 const query=profileQuery(slug);
 let config=null;
 function open(token=null){if(active)return;const m=modal(sectorFor(categoryId)?.label||'Reserva tu hora','AGENDA · TOCAQUI');active=m;let timer=null,last=null;const close=()=>{clearInterval(timer);active=null};m.d.addEventListener('close',close,{once:true});
  const showReceipt=async(t,quiet=false)=>{try{const r=await query('status',{token:t});if(!m.d.open)return;if(quiet&&JSON.stringify(r)===JSON.stringify(last))return;last=r;renderReceipt(r)}catch{if(!quiet)m.status('No pudimos consultar esta reserva.',true)}};
  function renderReceipt(r){m.status('');m.body.replaceChildren(heading(stateName[r.status]||r.status,r.status==='pending'?'Solicitud recibida. El negocio debe confirmarla.':'Estado actualizado de tu reserva.'),row('Servicio',r.service),row('Profesional',r.staff),row('Fecha y hora',dateTime(r.start)),row('Total del servicio',money(r.price)));const statusLink=new URL(location.href);statusLink.hash='cita='+r.token;
   m.body.append(B('Copiar enlace de reserva',async()=>{try{await navigator.clipboard.writeText(statusLink.href);m.status('Enlace copiado.')}catch{m.status('No se pudo copiar el enlace.',true)}}));if(r.status==='confirmed')m.body.append(B('Agregar al calendario',()=>ics(r),'bk-button primary'));
   if(['pending','confirmed'].includes(r.status)&&new Date(r.start)>new Date(Date.now()+1800000)){m.body.append(B('Reprogramar',async()=>{clearInterval(timer);try{config=await query('list');const svc=config.services?.find(x=>x.id===r.serviceId&&x.duration===r.duration),st=config.staff?.find(x=>x.id===r.staffId);if(!svc||!st){renderReceipt(r);m.status('Contacta al local para reprogramar.',true);return}reserveFlow({body:m.body,config,query,submit:p=>query('reschedule',{...p,token:r.token}),back:()=>renderReceipt(r),onResult:renderReceipt,fixed:{service:svc,staff:st},status:m.status})}catch{m.status('No se pudo consultar disponibilidad.',true)}}),B('Cancelar reserva',()=>{clearInterval(timer);const confirm=N('div','bk-confirm');confirm.append(N('p','','¿Quieres cancelar esta visita?'),B('Sí, cancelar',async()=>{try{renderReceipt(await query('cancel',{token:r.token}))}catch{m.status('No se pudo cancelar.',true)}},'bk-button danger'),B('Volver',()=>confirm.remove()));m.body.append(confirm)}))}
   addReceiptFeedback(m.body,r,query,renderReceipt,m.status);clearInterval(timer);if(r.status==='pending'||r.status==='confirmed')timer=setInterval(()=>{if(!document.hidden&&m.d.open)void showReceipt(r.token,true)},12000)
  }
  async function start(){try{config=await query('list');if(!config.enabled){m.body.append(N('p','bk-muted','Este negocio todavía no ha publicado su disponibilidad. Consulta directamente con el profesional.'));return}reserveFlow({body:m.body,config,query,submit:p=>query('request',p),back:()=>m.d.close(),teamFirst:true,preferred:target.professional?.id,invalidPreferred:target.professional?.invalid,onResult:r=>{history.replaceState(null,'','#cita='+r.token);renderReceipt(r)},status:m.status})}catch{m.status('No pudimos abrir la agenda. Inténtalo de nuevo.',true)}}if(token)void showReceipt(token);else void start()
 }
 open(token);return true;
}
export function openDemoBooking(categoryId,{personal=false}={}){
 const s=sectorFor(categoryId);if(!s||active)return;
 const m=modal(s.label,'VISTA ILUSTRATIVA · SIN RESERVAS REALES');active=m;m.d.addEventListener('close',()=>{active=null},{once:true});
 const config={enabled:true,services:(categoryId==='barberia'?BARBER_DEMO_SERVICES:editorialFor(categoryId)?.services||s.services.map((name,i)=>({name,duration:[30,45,60,60][i]||30,price:null}))).map((service,i)=>({id:'demo-'+i,...service,active:true})),staff:[1,2].map(i=>({id:'demo-staff-'+i,name:s.staff+' '+i,portrait:categoryId==='barberia'?'/identidades/assets/demo/barbero-'+i+'.jpg':null,active:true,service_ids:[]}))};
 const query=async(action,data)=>{if(action!=='slots')throw Error('Demostración');const times=['13:00','14:00','15:00','17:00','18:00','19:00'];return {slots:times.map(t=>new Date(data.date+'T'+t+':00Z').toISOString()).filter(t=>new Date(t)>new Date())}};
 reserveFlow({body:m.body,config,query,submit:()=>{throw Error('Demostración: no se envían datos')},back:()=>m.d.close(),onResult:()=>{},status:m.status,demo:true,teamFirst:categoryId==='barberia',preferred:personal?'demo-staff-1':null});
}
