import {preferredProfessional} from './booking-ui-v1.mjs?v=3';
// Specific examples for the 19 original professional identities; never published automatically.
const rows={
 fotografia:['camera','Reservar sesión',['Retrato y sesión personal','Fotografía de producto','Cobertura de eventos','Consulta audiovisual'],'Fotógrafo'],
 musica:['music','Consultar fecha',['Consulta para evento','Reunión de producción','Prueba de sonido','DJ y música en vivo'],'Profesional de eventos'],
 entrenamiento:['activity','Agendar entrenamiento',['Evaluación inicial','Entrenamiento personal','Sesión de movilidad','Seguimiento de objetivos'],'Entrenador'],
 educacion:['book-open','Reservar tutoría',['Clase particular','Tutoría online','Preparación de evaluación','Consulta académica'],'Tutor'],
 empresa:['building-2','Agendar reunión',['Reunión inicial','Consultoría de negocio','Presentación de proyecto','Seguimiento comercial'],'Consultor'],
 comercio:['store','Agendar atención',['Asesoría de compra','Demostración de producto','Retiro coordinado','Atención posventa'],'Asesor'],
 barberia:['scissors','Reservar hora',['Corte clásico','Degradado','Arreglo de barba','Corte y barba'],'Barbero'],
 belleza:['sparkles','Reservar tratamiento',['Manicure','Limpieza facial','Masaje de relajación','Peinado o estilismo'],'Especialista'],
 chef:['chef-hat','Agendar degustación',['Consulta de catering','Degustación','Planificación de menú','Visita para evento'],'Chef'],
 restaurante:['utensils','Consultar reserva',['Solicitud de mesa','Consulta de evento','Degustación','Coordinación de grupos'],'Encargado de reservas'],
 electricidad:['zap','Agendar visita técnica',['Diagnóstico eléctrico','Visita para presupuesto','Revisión de instalación','Mantención preventiva'],'Técnico'],
 telecomunicaciones:['radio-tower','Agendar instalación',['Evaluación de cobertura','Instalación de fibra','Configuración de red','Soporte técnico'],'Técnico'],
 gasfiteria:['wrench','Agendar visita técnica',['Diagnóstico de fuga','Revisión sanitaria','Mantención de grifería','Visita para presupuesto'],'Técnico'],
 arquitectura:['hard-hat','Agendar consulta',['Reunión de proyecto','Visita a terreno','Evaluación de remodelación','Revisión de planos'],'Profesional'],
 psicologia:['heart-handshake','Solicitar hora',['Consulta inicial','Sesión individual','Sesión online','Seguimiento acordado'],'Profesional'],
 abogacia:['scale','Agendar asesoría',['Consulta jurídica inicial','Revisión de documentos','Reunión de seguimiento','Consulta online'],'Abogado'],
 contabilidad:['calculator','Agendar asesoría',['Consulta contable','Orientación tributaria','Revisión de documentación','Reunión de seguimiento'],'Contador'],
 inmobiliaria:['house','Agendar visita',['Visita a propiedad','Consulta de arriendo','Consulta de venta','Evaluación comercial'],'Corredor'],
 medicina:['stethoscope','Solicitar consulta',['Consulta programada','Control agendado','Consulta remota si está disponible','Orientación administrativa'],'Profesional de salud']
};
export function sectorFor(id){const row=rows[id];return row?{icon:row[0],label:row[1],services:row[2],staff:row[3]}:null}
export const sectorIcon=id=>'/identidades/assets/icons/'+(sectorFor(id)?.icon||'user-round')+'.svg';
export function bookingTarget(value){try{const u=new URL(value);if(u.origin!=='https://catalogos.tocaqui.store'||u.username||u.password||u.pathname!=='/preview/index.html'||u.searchParams.getAll('negocio').length!==1)return null;const slug=u.searchParams.get('negocio');return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)&&slug.length<=120?{slug,url:u.href,professional:preferredProfessional(u.searchParams)}:null}catch{return null}}
