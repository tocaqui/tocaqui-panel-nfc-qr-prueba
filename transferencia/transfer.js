'use strict';
const $=id=>document.getElementById(id);
let data=null;
function render(){
 data=TocaquiDestinations.parseTransferUrl(location.href);
 $('valid').hidden=!data;$('invalid').hidden=!!data;
 for(const key of ['business','holder','rut','bank','accountType','account','email'])$(key).textContent=data?.[key]||'';
 $('emailRow').hidden=!data?.email;$('status').textContent='';$('manualCopy').value='';$('manualCopy').hidden=true;$('manualLabel').hidden=true;
}
async function copy(value){
 if(!data||!value)return;
 const current=data;
 try{await navigator.clipboard.writeText(value);if(data===current){$('status').textContent='Datos copiados.';$('manualCopy').hidden=true;$('manualLabel').hidden=true;}}
 catch{if(data!==current)return;$('status').textContent='No se pudo copiar automáticamente.';$('manualCopy').value=value;$('manualCopy').hidden=false;$('manualLabel').hidden=false;$('manualCopy').focus();$('manualCopy').select();}
}
$('copyAll').onclick=()=>copy(TocaquiDestinations.transferText(data));
for(const [button,field] of [['copyHolder','holder'],['copyRut','rut'],['copyBank','bank'],['copyType','accountType'],['copyAccount','account'],['copyEmail','email']])$(button).onclick=()=>copy(data?.[field]);
window.addEventListener('hashchange',render);render();
