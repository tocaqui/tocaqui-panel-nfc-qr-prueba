/* Professional editorial styles. Fictional profiles, services and prices are gallery-only examples. */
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
 ['Retrato profesional',45,45000],['Fotografía de marca',90,85000],['Cobertura de eventos',90,null,'Según proyecto']]),
 musica:entry('Gabriel Herrera','Pulso Sonoro','Músico · Producción y eventos','El sonido que acompaña cada historia.','MÚSICA & EVENTOS','Experiencias musicales','Consultar disponibilidad',[
 ['Música en vivo',60,null,'Eventos y celebraciones'],['Producción musical',60,null,'Sesión de estudio'],['Reunión de producción',30,null,'Planificación del evento']]),
 entrenamiento:entry('Daniela Torres','Nexo Movimiento','Entrenadora personal','Movimiento con propósito. Progreso a tu ritmo.','FITNESS & ENTRENAMIENTO','Sesiones','Agendar entrenamiento',[
 ['Evaluación inicial',45,18000],['Entrenamiento personal',60,25000],['Sesión de movilidad',45,19000]]),
 educacion:entry('Paula Medina','Horizonte Aprendizaje','Tutora · Orientación académica','Aprender con claridad, confianza y acompañamiento.','EDUCACIÓN & TUTORÍAS','Clases y acompañamiento','Reservar tutoría',[
 ['Clase particular',60,20000],['Tutoría online',45,16000],['Preparación de evaluación',60,24000]]),
 empresa:entry('Andrés Castillo','Prisma Consultoría','Consultor de negocios','Estrategia clara para decisiones importantes.','EMPRESA & CONSULTORÍA','Soluciones','Agendar reunión',[
 ['Reunión inicial',30,null,'Explorar tus objetivos'],['Consultoría estratégica',60,null,'Según proyecto'],['Seguimiento comercial',45,null,'Coordinación']]),
 comercio:entry('Carolina Reyes','Vitrina Central','Asesora comercial','Encuentra lo que necesitas, con atención cercana.','COMERCIO & ATENCIÓN','Atención al cliente','Agendar atención',[
 ['Asesoría de compra',30,null,'Selección de productos'],['Demostración de producto',30,null,'Consulta disponibilidad'],['Atención posventa',30,null,'Soporte de compras']]),
 restaurante:entry('Sebastián Lagos','Brasa & Mesa','Anfitrión · Reservas y eventos','Una mesa, una conversación, un buen momento.','RESTAURANTE & HOSPITALIDAD','Experiencias','Reservar mesa',[
 ['Reserva de mesa',60,null,'Sujeto a disponibilidad'],['Celebraciones privadas',90,null,'Consulta para grupos'],['Degustación',60,null,'Reserva previa']]),
 telecomunicaciones:entry('Matías Soto','Nexo Redes','Técnico de conectividad','Conexiones confiables para tu hogar y negocio.','TELECOMUNICACIONES','Servicios de conectividad','Agendar instalación',[
 ['Evaluación de cobertura',30,null,'Revisión técnica'],['Instalación de red',60,null,'Según requerimiento'],['Soporte y configuración',45,null,'Diagnóstico']]),
 gasfiteria:entry('Javier Muñoz','Flujo Técnico','Especialista en instalaciones sanitarias','Soluciones prácticas, atención responsable.','GASFITERÍA & MANTENCIÓN','Servicios sanitarios','Agendar visita técnica',[
 ['Diagnóstico de fugas',45,null,'Inspección'],['Revisión sanitaria',60,null,'Hogar y comercio'],['Mantención de grifería',45,null,'Según diagnóstico']]),
 psicologia:entry('María Silva','Espacio Calma','Psicología · Atención individual','Un espacio de escucha y acompañamiento.','PSICOLOGÍA & BIENESTAR','Atención profesional','Solicitar hora',[
 ['Consulta inicial',50,null],['Sesión individual',50,null],['Sesión online',50,null,'Según disponibilidad']]),
 abogacia:entry('Francisca Vidal','Vidal & Asociados','Asesoría jurídica','Información clara para tomar decisiones informadas.','ABOGACÍA & ASESORÍA','Áreas de atención','Agendar asesoría',[
 ['Consulta jurídica inicial',45,null],['Revisión de documentos',60,null],['Reunión de seguimiento',30,null]]),
 contabilidad:entry('Felipe Navarro','Balance Consultores','Contabilidad · Gestión empresarial','Orden financiero para avanzar con claridad.','CONTABILIDAD & GESTIÓN','Servicios profesionales','Agendar asesoría',[
 ['Consulta contable',45,null],['Orientación tributaria',60,null],['Revisión de documentación',45,null]]),
 inmobiliaria:entry('Antonia Herrera','Habitar Propiedades','Asesora inmobiliaria','Encuentra el espacio para tu próximo capítulo.','INMOBILIARIA & PROPIEDADES','Asesoría inmobiliaria','Agendar visita',[
 ['Visita a propiedad',45,null],['Consulta de arriendo',30,null],['Consulta de venta',45,null]]),
 medicina:entry('Alejandro Paredes','Centro Vital','Profesional de salud','Atención centrada en las personas.','SALUD & ATENCIÓN MÉDICA','Consultas programadas','Solicitar consulta',[
 ['Consulta programada',30,null],['Control agendado',30,null],['Orientación administrativa',15,null]])
});
export const editorialFor=id=>Object.hasOwn(EDITORIAL,id)?EDITORIAL[id]:null;
