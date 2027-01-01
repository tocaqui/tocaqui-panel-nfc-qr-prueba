// Uses the existing published portrait; no fake photo, extra profile lookup or storage write.
export function attachProfileAmbient(root,info){
 const path=info?.portraitPath||info?.portrait_path;
 if(typeof path!=='string'||!/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(png|webp|jpg)$/i.test(path))return false;
 const source='https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+path;
 const portrait=[...root.querySelectorAll('article img')].find(img=>img.src===source);
 if(!portrait)return false;
 const layer=document.createElement('div');layer.className='tq-night-photo';layer.setAttribute('aria-hidden','true');
 const photo=document.createElement('img');photo.alt='';photo.decoding='async';photo.src=portrait.src;
 photo.onerror=()=>{layer.remove();root.classList.remove('tq-night-profile-root')};
 layer.append(photo);root.prepend(layer);root.classList.add('tq-night-profile-root');return true;
}
