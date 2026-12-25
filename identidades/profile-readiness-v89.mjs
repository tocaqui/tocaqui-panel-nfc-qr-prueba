/** TOCAQUI · preparación de fichas V89: solo asesoría, no activa módulos sin consentimiento. */
export function profileCompleteness(p={}){
 const c=p.presentation_content||p.presentationContent||{};
 const checks=[
  {id:'identity',label:'Nombre y profesión',ok:!!String(p.display_name||p.name||'').trim()&&!!String(p.headline||'').trim()},
  {id:'photo',label:'Fotografía del perfil',ok:!!String(p.portrait_path||p.portraitPath||'').trim()},
  {id:'contact',label:'Teléfono, WhatsApp o correo',ok:!!String(p.phone||p.whatsapp||p.email||'').trim()},
  {id:'description',label:'Descripción profesional',ok:!!String(p.intro||c.aboutText||c.heroText||'').trim()},
  {id:'links',label:'Sitio o redes sociales',ok:!!String(p.website||'').trim()||Object.values(p.social_links||p.socials||{}).some(v=>!!v)},
  {id:'address',label:'Dirección o ubicación',ok:!!String(p.address||'').trim()},
  {id:'slug',label:'Enlace público válido',ok:/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(p.slug||''))},
  {id:'category',label:'Categoría y apariencia',ok:!!String(p.category_id||'').trim()&&!!String(p.theme_id||'').trim()}
 ];
 return {percent:Math.round(checks.filter(x=>x.ok).length/checks.length*100),passed:checks.filter(x=>x.ok).length,total:checks.length,checks};
}
export function moduleRecommendations(category={},p={}){
 const g=String(category.group||'').toLowerCase(),target=String(category.ctaTarget||'');
 const hint={booking:false,share:true,portfolio:false,leads:false,analytics:true,wallet:false};
 if(target==='bookingUrl'||g.includes('salud')||g.includes('belleza'))hint.booking=true;
 if(g.includes('ventas')||g.includes('servicios')||g.includes('arte')||g.includes('turismo'))hint.portfolio=true;
 if(g.includes('ventas')||g.includes('servicios')||g.includes('inmobili'))hint.leads=true;
 if(g.includes('salud'))hint.leads=false;
 return hint;
}
export function nameListRecommendations(list){return Object.entries(list).filter(([k,v])=>v).map(([k])=>({booking:'Agenda',share:'Enlace compartible',portfolio:'Portafolio',leads:'Intercambio de contactos',analytics:'Estadísticas',wallet:'Wallet'}[k]||k)).join(' · ')}
