/** TOCAQUI V79 · MARCAS DE REDES SOCIALES. 100% archivos SVG locales.
 * Forma vectorial conservada; no dependencias CDN ni scripts de terceros.
 */
export const SOCIAL_BRANDS=Object.freeze({
 whatsapp:"WhatsApp",instagram:"Instagram",facebook:"Facebook",
 tiktok:"TikTok",youtube:"YouTube",linkedin:"LinkedIn",spotify:"Spotify",x:"X"
});
export const brandIcon=(kind,className="")=>{
 const brand=Object.prototype.hasOwnProperty.call(SOCIAL_BRANDS,kind)?SOCIAL_BRANDS[kind]:null;
 if(!brand)return "";
 const classSafe=String(className||"").split(/\s+/).filter(x=>/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(x)).join(" ");
 return '<img class="tq-brand-icon tq-brand-'+kind+(classSafe?" "+classSafe:"")+
 '" src="/identidades/assets/social/'+kind+'.svg" width="24" height="24" alt="" aria-hidden="true" loading="lazy" decoding="async">';
};
