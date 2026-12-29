// Password recovery is handled exclusively by the same Supabase Auth project as Studio.
// No admin key, session persistence, analytics, or workshop permission changes.
const origin='https://nasdgjalsfxnwymqicio.supabase.co';
const auth=origin+'/auth/v1';
const publishable='sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3';
export const recoveryUrl='https://go.tocaqui.store/recuperar.html';
const tokenPattern=/^[A-Za-z0-9_-]{32,512}$/;
const jwtPattern=/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
export function parseRecoveryLink(input){
 try{
  const u=new URL(String(input).trim());
  if(u.origin!==origin||u.pathname!=='/auth/v1/verify'||u.username||u.password||u.hash)return null;
  const p=u.searchParams;
  if(p.getAll('type').length!==1||p.get('type')!=='recovery'||p.getAll('token').length!==1)return null;
  const token=p.get('token');return tokenPattern.test(token)?token:null;
 }catch{return null}
}
export function readRecoveryFragment(fragment){
 const p=new URLSearchParams(String(fragment).replace(/^#/,''));
 if(p.getAll('type').length!==1||p.get('type')!=='recovery'||p.getAll('access_token').length!==1)return null;
 const token=p.get('access_token');return token?.length<=8192&&jwtPattern.test(token)?token:null;
}
export function validatePassword(password,confirm){
 if(password.length<12)return 'Usa al menos 12 caracteres.';
 if(password!==confirm)return 'Las contraseñas no coinciden.';
 return null;
}
export function makeRecoveryClient(fetcher=fetch){
 async function call(path,{method='POST',body,token}={}){
  const headers={apikey:publishable,'Content-Type':'application/json'};
  if(token){if(!jwtPattern.test(token)||token.length>8192)throw Error('invalid_token');headers.Authorization='Bearer '+token}
  const res=await fetcher(auth+path,{method,headers,...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Object.assign(new Error('auth_error'),{status:res.status});
  if(res.status===204)return {};
  return await res.json();
 }
 return {
  request:email=>call('/recover?redirect_to='+encodeURIComponent(recoveryUrl),{body:{email}}),
  verify:tokenHash=>{if(!tokenPattern.test(tokenHash))throw Error('invalid_token');return call('/verify',{body:{type:'recovery',token_hash:tokenHash}})},
  user:token=>call('/user',{method:'GET',token}),
  update:(token,password)=>call('/user',{method:'PUT',token,body:{password}}),
  end:token=>call('/logout?scope=local',{token})
 };
}
