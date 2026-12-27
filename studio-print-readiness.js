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
 // Take a print-only copy after all QR images, artwork and contrast labels are ready.
 // The browser can re-render its preview when the printer, paper or margins change.
 // It must not rely on the live React tree or on focus-triggered cloud refreshes.
 let activeJob=null;
 function clearPrintSnapshot(){
  if(activeJob)activeJob.dispose();
 }
 async function preparePrintSnapshot(source,landscape){
  if(!source?.isConnected||!source.querySelector('.print-page-a4'))throw new Error('No hay hojas para imprimir.');
  clearPrintSnapshot();
  const doc=source.ownerDocument,win=doc.defaultView;
  const copy=source.cloneNode(true);
  copy.id='studio-print-snapshot';
  copy.setAttribute('aria-hidden','true');
  copy.querySelectorAll('img').forEach(img=>img.loading='eager');
  const pageStyle=doc.createElement('style');
  pageStyle.media='print';
  pageStyle.textContent='@page { size: A4 '+(landscape?'landscape':'portrait')+'; margin: 0; }';
  let disposed=false;
  const dispose=()=>{
   if(disposed)return;disposed=true;
   win.removeEventListener('afterprint',dispose);
   doc.removeEventListener('pointerdown',onReturn,true);
   doc.removeEventListener('keydown',onReturn,true);
   copy.remove();pageStyle.remove();
   if(activeJob?.copy===copy){activeJob=null;doc.body.removeAttribute('data-studio-print-job');}
  };
  const onReturn=event=>{if(event.isTrusted&&!win.matchMedia('print').matches)dispose()};
  activeJob={copy,dispose};
  doc.body.append(copy,pageStyle);
  try{
   await waitForPrintImages(copy.querySelectorAll('img'));
   if(disposed)throw new Error('El documento de impresión cambió.');
   doc.body.setAttribute('data-studio-print-job','ready');
   win.addEventListener('afterprint',dispose,{once:true});
   doc.addEventListener('pointerdown',onReturn,true);
   doc.addEventListener('keydown',onReturn,true);
   return {copy,dispose};
  }catch(error){dispose();throw error}
 }
 return {waitForPrintImages,preparePrintSnapshot,clearPrintSnapshot};
});
