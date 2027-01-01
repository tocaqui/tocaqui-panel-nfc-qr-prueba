import {attachProfileAmbient} from './profile-ambient.mjs?v=1';
import {founderDestination} from './founder-route.mjs?v=1';
/** Página pública independiente del panel administrativo. */
import {publicProfileMarkup,profileVcard} from './profile-public-core.mjs?v=brand-v3-2';
import {attachFounderActions} from './profile-founder.mjs?v=brand-v3-2';
import {attachFounderV83Actions} from './profile-founder-v83.mjs?v=brand-v3-2';
import {attachProfessionActions} from './profession-card-v77.mjs?v=brand-v3-2';
import {attachOptionalModules} from './profile-modules-v89.mjs?v=editorial96';
import {openProfileBooking,attachProfileReviewSummary} from './profile-booking.mjs?v=editorial96';
import {getPublishedProfile,slugOK} from './identity-data.mjs';

const root=document.getElementById('tqpublic-root');
const slug=new URLSearchParams(location.search).get('slug')||'';
async function show(){
 const canonical=founderDestination(slug,location.hash,new URLSearchParams(location.search).get('via'));if(canonical){location.replace(canonical);return}
 if(!slugOK(slug)){root.innerHTML='<div id="tqpublic-error">Enlace de perfil no válido.</div>';return}
 try{
  const record=await getPublishedProfile(slug);
  if(!record){root.innerHTML='<div id="tqpublic-error"><strong>Este perfil no está disponible.</strong><p>Comprueba el enlace o contacta a la persona que te entregó la tarjeta.</p></div>';return}
  const data=record.data;
  document.title=(data.name||'Perfil')+' · TOCAQUI';
  root.innerHTML=publicProfileMarkup(data,record.categoryId);
  attachProfileAmbient(root,data);
  document.body.classList.toggle('tqpublic-founder',data.presentationVariant==='tocaqui-founder');
  document.body.classList.toggle('tqpublic-profession',!!root.querySelector('.tqp-v90'));
  attachFounderActions(root,data,profileVcard,slug);
  attachFounderV83Actions(root,data);
  attachProfessionActions(root,data,record.categoryId,profileVcard,slug);
  attachOptionalModules(root,data,slug);
  void attachProfileReviewSummary(root,data);
  const token=location.hash.match(/^#cita=([0-9a-f-]{36})$/i);if(token)openProfileBooking(data,record.categoryId,token[1]);
  const save=root.querySelector('#tqpp-save-contact');
  save?.addEventListener('click',()=>{
   const blob=new Blob([profileVcard(data)],{type:'text/vcard;charset=utf-8'});
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='contacto-'+slug+'.vcf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
 }catch(err){
  root.innerHTML='<div id="tqpublic-error">No se pudo cargar este perfil. Intenta nuevamente.</div>';
 }
}
show();