export const FOUNDER_PROFILE='https://perfil.tocaqui.store/';
export const FOUNDER_EDITOR=FOUNDER_PROFILE+'editor-avanzado';
export function founderDestination(slug,hash='',via=''){
 if(slug!=='abraham-gonzalez')return '';
 const key=String(hash||'').replace(/^#/,'');
 const routes=new Set(['sobre-mi','negocio','servicios','proyectos','contacto','tarjeta']);
 const target=new URL(routes.has(key)?key:'',FOUNDER_PROFILE);
 if(key==='transferencias')target.hash='transferencias';
 if(['qr','nfc'].includes(via))target.searchParams.set('via',via);
 return target.href;
}
export function isFounderArchive(p){return p?.slug==='abraham-gonzalez'&&p?.presentation_variant==='tocaqui-founder'}
