/** TOCAQUI V71 · reducción de medios en navegador; no requiere servidor ni CDN externo. */
export async function optimizeProfileImage(file,opts={}){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Selecciona una fotografía JPG, PNG o WebP.');
 const maxBytes=opts.maxBytes||350000;
 const maxSide=opts.maxSide||1250;
 const src=URL.createObjectURL(file);
 let image;
 try{
  image=new Image();image.decoding='async';
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('No se pudo leer la imagen'));image.src=src});
  let scale=Math.min(1,maxSide/Math.max(image.naturalWidth,image.naturalHeight));
  for(let n=0;n<8;n++){
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
   canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
   const ctx=canvas.getContext('2d',{alpha:false});
   if(!ctx)throw Error('Navegador sin soporte para optimización');
   ctx.imageSmoothingQuality='high';ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const mime='image/webp';
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,mime,Math.max(.47,.84-n*.055)));
   if(!blob)throw Error('No se pudo comprimir la fotografía');
   if(blob.size<=maxBytes)return {blob,mime:blob.type||'image/jpeg',width:canvas.width,height:canvas.height,originalBytes:file.size,savedBytes:blob.size};
   scale*=.83;
  }
  throw Error('Imagen demasiado compleja. Selecciona una más pequeña.');
 }finally{URL.revokeObjectURL(src)}
}
export async function fileBase64(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('No se pudo leer el archivo'));reader.readAsDataURL(blob);
 });
}
export function normalizePublicSlug(value){
 return String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,56);
}
