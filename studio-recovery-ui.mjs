import {makeRecoveryClient,parseRecoveryLink,readRecoveryFragment,validatePassword} from './studio-recovery.mjs?v=1';
const by=id=>document.getElementById(id);
const client=makeRecoveryClient();
let recoveryToken=null,busy=false;
const initial=readRecoveryFragment(location.hash);
// Remove recovery secrets from the address bar immediately, never persist them.
if(location.hash||location.search)history.replaceState(null,'',location.pathname);
function status(message,error=false){by('status').textContent=message;by('status').dataset.error=String(error)}
function wait(form,value){busy=value;form.querySelector('button').disabled=value}
function showPassword(token,user){
 if(!token||!user?.email||user.is_anonymous)throw Error('invalid_session');
 recoveryToken=token;by('request').hidden=true;by('fallback').hidden=true;by('password-form').hidden=false;by('account').textContent='Cuenta verificada: '+user.email;
 by('title').textContent='Crea una nueva contraseña';by('intro').textContent='Confirma tu nueva clave para volver a entrar al taller.';
 by('password').focus();status('');
}
by('request').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;wait(e.currentTarget,true);status('Enviando solicitud…');
 try{
  await client.request(by('email').value.trim());status('Solicitud enviada. Si el correo está registrado, recibirás el enlace de recuperación.');by('fallback').open=true;
 }catch(err){status(err.status===429?'Espera un minuto antes de pedir otro correo.':'No se pudo enviar. Revisa tu conexión e intenta nuevamente.',true)}
 finally{wait(e.target,false)}
});
by('verify').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;const tokenHash=parseRecoveryLink(by('link').value);by('link').value='';
 if(!tokenHash){status('Usa el enlace original de recuperación de TOCAQUI enviado por correo (sin abrirlo antes).',true);return}
 wait(e.target,true);status('Verificando enlace…');
 try{const data=await client.verify(tokenHash);const user=await client.user(data.access_token);showPassword(data.access_token,user)}
 catch{status('El enlace no es válido o ya venció. Solicita uno nuevo.',true)}
 finally{wait(e.target,false)}
});
by('password-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||!recoveryToken)return;const password=by('password').value,confirm=by('confirm').value,msg=validatePassword(password,confirm);
 if(msg){status(msg,true);return}wait(e.target,true);status('Guardando contraseña…');
 try{
  await client.update(recoveryToken,password);
  const token=recoveryToken;recoveryToken=null;by('password').value='';by('confirm').value='';by('password-form').hidden=true;by('title').textContent='Contraseña actualizada';by('intro').textContent='Ya puedes entrar con tu correo y la nueva contraseña.';
  status('Tu cuenta del taller sigue intacta.');void client.end(token).catch(()=>{});
 }catch(err){status(err.status===401||err.status===403?'Tu sesión de recuperación venció. Vuelve a solicitar el correo.':'No se pudo guardar. Usa una contraseña distinta y vuelve a intentar.',true)}
 finally{wait(e.target,false)}
});
if(initial){
 status('Verificando tu cuenta…');busy=true;
 client.user(initial).then(user=>showPassword(initial,user)).catch(()=>status('El enlace venció o no es válido. Solicita uno nuevo.',true)).finally(()=>busy=false);
}
