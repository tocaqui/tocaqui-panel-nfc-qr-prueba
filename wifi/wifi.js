'use strict';
const $=id=>document.getElementById(id);
const data=TocaquiDestinations.parseWifiUrl(location.href);
if(!data) $('invalid').hidden=false;
else {
  $('valid').hidden=false;$('ssid').textContent=data.ssid;
  const open=data.security==='nopass';$('passwordRow').hidden=open;$('openNetwork').hidden=!open;
  let shown=false;
  $('password').textContent='••••••••';
  $('showPassword').onclick=()=>{shown=!shown;$('password').textContent=shown?data.password:'••••••••';$('showPassword').textContent=shown?'Ocultar':'Mostrar'};
  async function copy(value,kind){
    try{await navigator.clipboard.writeText(value);$('status').textContent=kind+' copiada.'}
    catch{ $('status').textContent='Mantén presionado el texto para copiarlo.'; if(kind==='Contraseña'&&!shown)$('showPassword').click();}
  }
  $('copySsid').onclick=()=>copy(data.ssid,'Red');$('copyPassword').onclick=()=>copy(data.password,'Contraseña');
  const details=document.querySelector('details');let generated=false;
  details.addEventListener('toggle',async()=>{
    if(!details.open||generated)return;generated=true;
    try{
      if(!window.QRCode?.toDataURL)throw new Error('Unavailable');
      const url=await window.QRCode.toDataURL(TocaquiDestinations.directWifiPayload(data),{width:600,margin:4,errorCorrectionLevel:'M',color:{dark:'#000000',light:'#ffffff'}});
      $('qr').src=url;$('qr').hidden=false;$('download').href=url;$('download').hidden=false;
    }catch{$('qrError').hidden=false}
  });
}
