/** Sector-specific visual structure and action intent. No sample customer data on published profiles. */
const D=(layout,primary,primaryLabel,secondary,contact,section,icon)=>Object.freeze({layout,primary,primaryLabel,secondary,contact,section,icon});
export const SECTOR_DESIGN=Object.freeze({
 fotografia:D('portfolio','gallery','Ver portafolio','Ver sesiones','Solicitar presupuesto','Fotografía y sesiones','camera'),
 musica:D('stage','spotify','Escuchar en Spotify','Ver propuesta musical','Consultar fecha para evento','Experiencias musicales','music'),
 entrenamiento:D('program','booking','Agendar evaluación','Ver programas','Consultar entrenamiento','Programas y entrenamiento','activity'),
 educacion:D('academy','booking','Reservar tutoría','Ver clases','Consultar clases','Clases y tutorías','book'),
 empresa:D('executive','booking','Agendar reunión','Conocer soluciones','Contactar empresa','Soluciones y consultoría','briefcase'),
 comercio:D('market','catalog','Ver catálogo','Consultar productos','Consultar producto','Atención comercial','shop'),
 barberia:D('studio','booking','Reservar hora','Ver cortes y estilos','Consultar disponibilidad','Menú de servicios','scissors'),
 belleza:D('studio','booking','Reservar tratamiento','Ver tratamientos','Consultar tratamiento','Carta de tratamientos','spark'),
 chef:D('tasting','gallery','Ver experiencias gastronómicas','Menú de experiencias','Cotizar experiencia privada','Experiencias y catering','chef'),
 restaurante:D('tasting','catalog','Ver carta','Ver experiencias','Consultar disponibilidad','Reservas y experiencias','shop'),
 electricidad:D('technical','quote','Solicitar cotización','Ver servicios técnicos','Solicitar cotización eléctrica','Servicios y especialidades','zap'),
 telecomunicaciones:D('technical','quote','Consultar instalación','Ver soluciones de red','Consultar cobertura e instalación','Soluciones de conectividad','signal'),
 gasfiteria:D('technical','quote','Solicitar presupuesto','Ver servicios sanitarios','Solicitar presupuesto sanitario','Servicios sanitarios','wrench'),
 arquitectura:D('portfolio','gallery','Ver proyectos','Ver áreas de trabajo','Solicitar asesoría de proyecto','Áreas de diseño','helmet'),
 psicologia:D('care','booking','Solicitar primera sesión','Ver modalidades','Consultar atención','Modalidades de atención','heart'),
 abogacia:D('executive','quote','Solicitar orientación','Ver áreas de práctica','Solicitar asesoría jurídica','Áreas de práctica','scale'),
 contabilidad:D('executive','booking','Agendar asesoría','Ver servicios contables','Solicitar asesoría contable','Contabilidad y gestión','calculator'),
 inmobiliaria:D('portfolio','gallery','Ver propiedades','Ver opciones','Consultar propiedad','Servicios inmobiliarios','home'),
 medicina:D('care','booking','Solicitar consulta','Ver modalidades','Consultar atención','Consultas y atención','tooth')
});
export const designFor=id=>SECTOR_DESIGN[id];
/* Choices are grounded in resources actually configured on this profile. */
export function sectorPrimary(id,{demo=false,preview=false,native=false,contact='',gallery=false,web=false,spotify=false,youtube=false,services=false}={}){
 const d=designFor(id);if(!d)return null;
 if(d.primary==='gallery'&&(gallery||demo))return {kind:'gallery',label:d.primaryLabel};
 if(d.primary==='gallery'&&web)return {kind:'website',label:id==='inmobiliaria'?'Ver sitio de propiedades':'Ver sitio profesional'};
 if(d.primary==='spotify'){if(spotify)return {kind:'spotify',label:d.primaryLabel};if(youtube)return {kind:'youtube',label:'Ver música en YouTube'};if(demo||services)return {kind:'services',label:d.secondary};}
 if(d.primary==='catalog'&&native)return {kind:'catalog',label:d.primaryLabel};
 if(d.primary==='catalog'&&demo)return {kind:'services',label:id==='restaurante'?'Ver experiencias':'Ver atención comercial'};
 if(d.primary==='catalog'&&web)return {kind:'website',label:'Visitar sitio del negocio'};
 if(d.primary==='quote'&&(contact||demo))return {kind:contact||'inquiry-demo',label:d.primaryLabel,subject:d.contact};
 if(native||preview)return {kind:'booking',label:d.primary==='booking'?d.primaryLabel:null};
 if(contact)return {kind:contact,label:d.contact,subject:d.contact};
 if(services)return {kind:'services',label:d.secondary};
 if(web)return {kind:'website',label:'Visitar sitio web'};
 return null;
}
