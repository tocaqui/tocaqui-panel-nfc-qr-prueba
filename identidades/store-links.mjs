/** TOCAQUI V76 · Descripciones comerciales reutilizadas en la ventana del perfil.
 * Rutas a fichas públicas. No contiene precios, pedidos ni datos de clientes.
 */
const PRODUCTS=[
 {id:'tarjeta-nfc-inteligente',terms:['tarjetas nfc inteligentes','tarjetas nfc','tarjeta nfc'],teaser:'Una tarjeta física que abre tu presentación digital desde un teléfono compatible.'},
 {id:'adhesivo-nfc-programable',terms:['chips nfc programables','chip nfc','adhesivo nfc'],teaser:'Conecta un punto físico con un enlace digital mediante un chip adhesivo NFC.'},
 {id:'codigo-qr-personalizado',terms:['código qr integrado','codigos qr personalizados','códigos qr personalizados','codigo qr','código qr'],teaser:'Comparte tu perfil o catálogo con un escaneo desde la cámara del teléfono.'},
 {id:'perfil-digital-profesional',terms:['perfiles digitales personalizados','perfiles digitales profesionales','perfil digital'],teaser:'Muestra tu experiencia, servicios, redes y contacto en una página profesional.'},
 {id:'diseno-personalizado',terms:['personalización de diseño','personalizacion de diseño','diseño personalizado'],teaser:'Adaptamos la apariencia de tu tarjeta y perfil a la identidad de tu marca.'},
 {id:'vinculacion-nfc-qr',terms:['vinculación nfc','vinculacion nfc','enlace nfc y qr'],teaser:'Preparamos NFC y QR para compartir el mismo destino digital.'}
];
const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
export function productForLabel(label){
 const normalized=normalize(label);
 return PRODUCTS.find(p=>p.terms.some(t=>normalized.includes(normalize(t))))||null;
}
export function productDetailUrl(label){
 const product=productForLabel(label);
 return 'https://perfil.tocaqui.store/';
}
export function productShortDescription(label){
 return productForLabel(label)?.teaser||'Conoce las opciones y solicita una propuesta adaptada a lo que necesitas.';
}
export function storeHomeUrl(){return 'https://perfil.tocaqui.store/'}
