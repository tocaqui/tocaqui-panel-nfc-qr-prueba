export const CATEGORIES=['fotografia','musica','entrenamiento','educacion','empresa','comercio','barberia','belleza','chef','restaurante','electricidad','telecomunicaciones','gasfiteria','arquitectura','psicologia','abogacia','contabilidad','inmobiliaria','medicina'];
const actions=new Set(['status','public','adminStatus','prepare','revoke','claim','login','recover','session','save','publish','pause','logout','recovery']);
const sessionActions=new Set(['adminStatus','prepare','revoke','session','save','publish','pause','logout','recovery']);
const fail=()=>{throw new Error('Revisa los datos ingresados.');};
const text=(v,max=120)=>{if(v==null)return '';if(typeof v!=='string'||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\r]/.test(v))fail();return v.trim();};
function password(v){if(typeof v!=='string'||v.length<12||new TextEncoder().encode(v).length>64||v.includes('\0'))fail();return v;}
function link(v,hosts){v=text(v,400);if(!v)return '';try{const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||u.port||u.hostname.endsWith('.local')||(hosts&&!hosts.includes(u.hostname)))fail();return u.href;}catch{fail();}}
function phone(x){x=text(x,25);if(x&&!/^\+?[0-9 ()-.]{8,25}$/.test(x))fail();return x;}
function list(x){if(x==null)return [];if(!Array.isArray(x)||x.length>4)fail();return x.map(v=>text(v,100)).filter(Boolean);}
function profile(p){
 const category=text(p.category,30);if(!CATEGORIES.includes(category))fail();
 const name=text(p.name,100),headline=text(p.headline,100);if(name.length<2||headline.length<2)fail();
 const email=text(p.email,160);if(email&&!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))fail();
 const photo=text(p.photo,300000);if(photo&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))fail();
 if(photo){try{const bytes=atob(photo.slice(23));if(bytes.charCodeAt(0)!==255||bytes.charCodeAt(1)!==216||bytes.charCodeAt(bytes.length-2)!==255||bytes.charCodeAt(bytes.length-1)!==217)fail();}catch{fail();}}
 const socialHosts={instagram:['instagram.com','www.instagram.com'],facebook:['facebook.com','www.facebook.com','m.facebook.com'],linkedin:['linkedin.com','www.linkedin.com'],tiktok:['tiktok.com','www.tiktok.com'],youtube:['youtube.com','www.youtube.com','youtu.be'],x:['x.com','www.x.com','twitter.com','www.twitter.com'],spotify:['open.spotify.com']};
 const socials={};for(const [k,h] of Object.entries(socialHosts)){const v=link(p.socials?.[k],h);if(v)socials[k]=v;}
 return {category,presentationVariant:'profession-v77',name,headline,company:text(p.company,100),intro:text(p.intro,600),phone:phone(p.phone),whatsapp:phone(p.whatsapp),email,website:link(p.website),bookingUrl:link(p.bookingUrl),address:text(p.address,200),photo,socials,presentationContent:{professionServices:list(p.services),professionSpecialties:list(p.specialties),professionHours:text(p.hours,150)}};
}
export function validateRequest(input){
 if(!input||typeof input!=='object'||!actions.has(input.action)||typeof input.tag!=='string'||!/^TAG-[A-Z0-9]{5,32}$/.test(input.tag))fail();
 const {action,tag}=input;let secret=typeof input.secret==='string'?input.secret:'';const p=input.payload&&typeof input.payload==='object'?input.payload:{};let payload={};
 if(sessionActions.has(action)&&!/^([a-f0-9]{64})$/.test(secret))fail();
 if(['claim','recover'].includes(action)){secret=secret.replace(/-/g,'').toLowerCase();if(!(action==='claim'?/^[a-f0-9]{24}$/:/^[a-f0-9]{32}$/).test(secret))fail();}
 if(action==='prepare'){
  const valid=new Set(['https://go.tocaqui.store/t/?tag='+tag,'https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-admin-qr-test-r/'+tag]);
  if(!valid.has(p.qr)||!valid.has(p.nfc))fail();payload={verified:true};
 }
 if(['claim','login','recover'].includes(action))payload={password:password(p.password)};
 if(action==='save')payload=profile(p);
 if(action==='publish')payload={consent:p.consent===true};
 if(!sessionActions.has(action)&&!['claim','recover'].includes(action))secret='';
 return {action,tag,secret,payload};
}
