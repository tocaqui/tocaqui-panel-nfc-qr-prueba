/* Approved editorial styles. Example profiles are used only in explicit gallery demos. */
const entry=(name,company,title,intro,group,section,cta,services)=>Object.freeze({name,company,title,intro,group,section,cta,services:Object.freeze(services.map(([name,duration,price,description])=>Object.freeze({name,duration,price,description})))});
export const EDITORIAL=Object.freeze({
 belleza:entry('Valentina Ríos','Aura Estética','Especialista en estética facial','Cuidado consciente. Belleza auténtica.','BELLEZA & BIENESTAR','Tratamientos','Reservar tratamiento',[
 ['Limpieza facial profunda',60,28000],['Hidratación facial',45,24000],['Masaje facial',30,18000]]),
 chef:entry('Nicolás Vega','Mesa Nikkei','Chef especializado en cocina Nikkei','Experiencias que se recuerdan.','GASTRONOMÍA · CHEF PRIVADO','Experiencias','Agendar degustación',[
 ['Omakase en casa',90,null,'Menú de 8 tiempos'],['Cena privada',90,null,'Eventos íntimos'],['Taller de sushi',60,null,'Grupos pequeños']]),
 arquitectura:entry('Camila Fuentes','Estudio Forma','Arquitecta · Diseño de espacios','Espacios que tienen sentido.','ARQUITECTURA & DISEÑO','Áreas de trabajo','Agendar una asesoría',[
 ['Arquitectura residencial',60,null,'Diseño de viviendas'],['Interiorismo',60,null,'Espacios habitables'],['Remodelación',60,null,'Proyectos integrales']]),
 electricidad:entry('Diego Morales','Volt Ingeniería','Técnico en instalaciones eléctricas','Soluciones claras, instalaciones seguras.','ELECTRICIDAD · SERVICIO TÉCNICO','Servicios técnicos','Agendar visita técnica',[
 ['Instalaciones eléctricas',60,null,'Hogar y comercio'],['Diagnóstico de fallas',45,null,'Revisión técnica'],['Tableros eléctricos',60,null,'Mantención y mejoras']]),
 fotografia:entry('Isidora Silva','Luz Estudio','Retrato · Eventos · Marca','Historias que merecen ser vistas.','FOTOGRAFÍA PROFESIONAL','Sesiones','Reservar sesión',[
 ['Retrato profesional',45,45000],['Fotografía de marca',90,85000],['Cobertura de eventos',90,null,'Según proyecto']])
});
export const editorialFor=id=>Object.hasOwn(EDITORIAL,id)?EDITORIAL[id]:null;
