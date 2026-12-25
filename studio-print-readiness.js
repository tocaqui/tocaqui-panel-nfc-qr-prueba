(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.TocaquiPrintReadiness=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 function waitForPrintImages(images,timeout=8000){
  return Promise.all(Array.from(images,img=>new Promise((resolve,reject)=>{
   let timer;
   const clean=()=>{clearTimeout(timer);img.removeEventListener('load',loaded);img.removeEventListener('error',failed)};
   const fail=message=>{clean();reject(new Error(message))};
   const loaded=()=>{if(img.naturalWidth>0){clean();resolve()}else fail('Una imagen o QR no se pudo cargar.')};
   const failed=()=>fail('Una imagen o QR no se pudo cargar.');
   if(!img.getAttribute('src')){fail('Todavía falta una imagen o QR. Espera a que aparezca en la vista previa.');return}
   if(img.complete){loaded();return}
   img.addEventListener('load',loaded);img.addEventListener('error',failed);
   timer=setTimeout(()=>fail('Se agotó el tiempo de carga de una imagen. Revisa la vista previa e intenta de nuevo.'),timeout);
   if(img.complete)loaded();
  })));
 }
 return {waitForPrintImages};
});
