export function identityConfirm(message){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.className='identity-modal identity-confirm';
  const section=document.createElement('section');section.style.padding='18px';
  const h=document.createElement('h2');h.textContent='Confirmar cambios';h.style.fontSize='18px';
  const p=document.createElement('p');p.textContent=message;
  const actions=document.createElement('div');actions.className='identity-actions';
  const cancel=document.createElement('button');cancel.type='button';cancel.className='identity-btn';cancel.textContent='Cancelar';
  const ok=document.createElement('button');ok.type='button';ok.className='identity-btn primary';ok.textContent='Confirmar';
  actions.append(cancel,ok);section.append(h,p,actions);d.append(section);document.body.append(d);
  let done=false;const finish=value=>{if(done)return;done=true;d.close();d.remove();resolve(value)};
  cancel.onclick=()=>finish(false);ok.onclick=()=>finish(true);d.addEventListener('cancel',e=>{e.preventDefault();finish(false)});d.showModal();
 });
}
