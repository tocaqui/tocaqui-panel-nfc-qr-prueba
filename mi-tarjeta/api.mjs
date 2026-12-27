const ENDPOINT='https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-personal-card';
const KEY='sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3';
export const validTag=tag=>/^TAG-[A-Z0-9]{5,32}$/.test(tag||'');
export const cardLink=tag=>'/t/?tag='+encodeURIComponent(tag);
export const profileLink=tag=>'/mi-tarjeta/perfil.html?tag='+encodeURIComponent(tag);
export const ownerLink=tag=>'/mi-tarjeta/?tag='+encodeURIComponent(tag);
export const displayCode=code=>String(code||'').toUpperCase().match(/.{1,4}/g)?.join('-')||'';
export async function call(tag,action,secret='',payload={}){
 const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({tag,action,secret,payload}),cache:'no-store',signal:AbortSignal.timeout(15000)});
 let data;try{data=await r.json()}catch{throw new Error('No se pudo conectar con TOCAQUI. Intenta nuevamente.');}
 if(!r.ok||!data.ok)throw new Error(data.error||'No se pudo completar la operación.');
 return data;
}
export function addPortrait(container,photo,name){
 if(typeof photo!=='string'||photo.length>300000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))return;
 const avatar=container.querySelector('.tqv78-avatar, .tqp-avatar, .tqpp-avatar');if(!avatar)return;
 const img=document.createElement('img');img.src=photo;img.alt='Fotografía de '+String(name||'profesional');img.className='personal-portrait';
 const initial=avatar.querySelector('.tqv78-initial, .tqp-initial, span');if(initial)initial.replaceWith(img);else avatar.prepend(img);
}
