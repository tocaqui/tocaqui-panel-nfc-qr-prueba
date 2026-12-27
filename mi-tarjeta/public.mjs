import {call,validTag,ownerLink,addPortrait} from './api.mjs';
import {publicProfileMarkup,profileVcard} from '../identidades/profile-public-core.mjs?v=editorial94';
import {attachProfessionActions} from '../identidades/profession-card-v77.mjs?v=editorial94';
import {attachProfileReviewSummary,openProfileBooking} from '../identidades/profile-booking.mjs?v=editorial94';
const root=document.getElementById('tqpublic-root');const tag=new URLSearchParams(location.search).get('tag')||'';
function ownerAccess(){const a=document.createElement('a');a.href=ownerLink(tag);a.className='public-manage';a.textContent='¿Es tu tarjeta? Gestionar perfil';root.append(a);}
function unavailable(message){root.replaceChildren();const div=document.createElement('div');div.id='tqpublic-error';div.setAttribute('role','status');div.textContent=message;root.append(div);if(validTag(tag))ownerAccess();}
async function boot(){if(!validTag(tag)){unavailable('Enlace no válido.');return}try{const r=await call(tag,'public');const p=r.profile;if(!p){unavailable('Esta presentación no está publicada por ahora.');return;}document.title=p.name+' · TOCAQUI';root.innerHTML=publicProfileMarkup(p,p.category);document.body.classList.toggle('tqpublic-profession',!!root.querySelector('.tqp-v90'));addPortrait(root,p.photo,p.name);attachProfessionActions(root,p,p.category,profileVcard,tag);if(p.category==='barberia'||root.querySelector('[data-editorial-template]')){void attachProfileReviewSummary(root,p);const token=location.hash.match(/^#cita=([0-9a-f-]{36})$/i);if(token)openProfileBooking(p,p.category,token[1]);}ownerAccess();}
catch{unavailable('No se pudo cargar la presentación. Recarga para intentarlo nuevamente.');}}
boot();
