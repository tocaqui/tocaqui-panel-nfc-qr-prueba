/** V77 · Diez plantillas profesionales basadas en las fichas aprobadas.
 * Sólo configuración visual/funcional; ninguna identidad ficticia se publica.
 */
export const PROFESSION_TEMPLATES=[
  {
    "id": "medicina",
    "name": "Doctor/a",
    "tag": "Doctor/a",
    "icon": "heart",
    "accent": "#12d8fa",
    "secondary": "#2563EB",
    "hero": "Medicina general · Atención presencial y online",
    "intro": "Atención profesional orientada al cuidado de la salud y el bienestar.",
    "services": [
      "Consulta general",
      "Prevención y control de salud",
      "Control de enfermedades crónicas",
      "Orientación en hábitos saludables"
    ],
    "quick": [
      [
        "Reservar consulta",
        "booking"
      ],
      [
        "Ver ubicación",
        "map"
      ],
      [
        "Telemedicina",
        "booking"
      ]
    ],
    "hours": "Lunes a viernes · consultar disponibilidad",
    "extra": "Atención médica",
    "fields": [
      [
        "specialties",
        "Especialidad",
        "Medicina general"
      ],
      [
        "clinic",
        "Consulta o centro de atención",
        "Clínica o consulta"
      ],
      [
        "mode",
        "Atención",
        "Presencial y telemedicina"
      ]
    ]
  },
  {
    "id": "dental",
    "name": "Dentista",
    "tag": "Dentista",
    "icon": "tooth",
    "accent": "#05D9EE",
    "secondary": "#157DF0",
    "hero": "Odontología general · Estética dental y urgencias",
    "intro": "Atención odontológica enfocada en el cuidado y la salud de tu sonrisa.",
    "services": [
      "Limpieza dental",
      "Blanqueamiento",
      "Ortodoncia",
      "Urgencias dentales"
    ],
    "quick": [
      [
        "Reservar hora",
        "booking"
      ],
      [
        "Antes y después",
        "gallery"
      ],
      [
        "Cuidados dentales",
        "contact"
      ]
    ],
    "hours": "Lunes a viernes · consultar disponibilidad",
    "extra": "Salud dental",
    "fields": [
      [
        "specialties",
        "Especialidades",
        "Ortodoncia y estética"
      ],
      [
        "clinic",
        "Consulta",
        "Consulta dental"
      ],
      [
        "mode",
        "Modalidad",
        "Presencial"
      ]
    ]
  },
  {
    "id": "ingenieria",
    "name": "Ingeniero/a",
    "tag": "Ingeniero/a",
    "icon": "helmet",
    "accent": "#FFAD43",
    "secondary": "#0FC0F4",
    "hero": "Proyectos · Supervisión · Asesoría técnica",
    "intro": "Soluciones de ingeniería con planificación, seguridad y enfoque en resultados.",
    "services": [
      "Planos y proyectos",
      "Supervisión de obra",
      "Cálculos técnicos",
      "Inspección"
    ],
    "quick": [
      [
        "Ver proyectos",
        "gallery"
      ],
      [
        "Solicitar cotización",
        "whatsapp"
      ],
      [
        "Descargar portafolio",
        "website"
      ]
    ],
    "hours": "Lunes a viernes · previa coordinación",
    "extra": "Ingeniería",
    "fields": [
      [
        "specialties",
        "Especialidad",
        "Ingeniería civil"
      ],
      [
        "coverage",
        "Zona de proyectos",
        "Chile"
      ],
      [
        "experience",
        "Experiencia",
        "Proyectos y asesorías"
      ],
      [
        "hours",
        "Disponibilidad",
        "Lunes a viernes"
      ]
    ]
  },
  {
    "id": "chef",
    "name": "Chef",
    "tag": "Chef",
    "icon": "chef",
    "accent": "#FFA53A",
    "secondary": "#01DCE7",
    "hero": "Cocina de autor · Eventos · Catering",
    "intro": "Experiencias gastronómicas únicas, preparadas con creatividad y pasión por los sabores.",
    "services": [
      "Catering",
      "Eventos privados",
      "Menú semanal",
      "Clases de cocina"
    ],
    "quick": [
      [
        "Ver menú",
        "website"
      ],
      [
        "Reservar evento",
        "booking"
      ],
      [
        "Galería de platos",
        "gallery"
      ]
    ],
    "hours": "Lunes a sábado · previa reserva",
    "extra": "Gastronomía",
    "fields": [
      [
        "specialty",
        "Especialidad culinaria",
        "Cocina de autor"
      ],
      [
        "services",
        "Servicios",
        "Eventos y catering"
      ],
      [
        "coverage",
        "Cobertura",
        "Comunas disponibles"
      ],
      [
        "hours",
        "Horario",
        "Según reserva"
      ]
    ]
  },
  {
    "id": "mecanica",
    "name": "Mecánico/a",
    "tag": "Mecánico/a",
    "icon": "wrench",
    "accent": "#14D7F3",
    "secondary": "#C52F5C",
    "hero": "Contención · Diagnóstico · Reparaciones",
    "intro": "Mantención y diagnóstico automotriz para cuidar tu vehículo con información clara.",
    "services": [
      "Diagnóstico",
      "Cambio de aceite",
      "Frenos",
      "Escáner automotriz"
    ],
    "quick": [
      [
        "Agendar visita",
        "booking"
      ],
      [
        "Ver servicios",
        "services"
      ],
      [
        "Ubicar taller",
        "map"
      ]
    ],
    "hours": "Lunes a sábado · consultar disponibilidad",
    "extra": "Automotriz",
    "fields": [
      [
        "specialty",
        "Especialidad",
        "Mantención automotriz"
      ],
      [
        "shop",
        "Taller",
        "Nombre del taller"
      ],
      [
        "coverage",
        "Cobertura",
        "Ciudad o comuna"
      ],
      [
        "hours",
        "Horario",
        "Lunes a sábado"
      ]
    ]
  },
  {
    "id": "chofer",
    "name": "Chofer",
    "tag": "Chofer",
    "icon": "car",
    "accent": "#07D7F3",
    "secondary": "#296FF1",
    "hero": "Traslados ejecutivos · Aeropuerto · Encomiendas",
    "intro": "Traslados coordinados para moverte de forma cómoda y puntual.",
    "services": [
      "Traslados",
      "Aeropuerto",
      "Viajes locales",
      "Envíos"
    ],
    "quick": [
      [
        "Reservar viaje",
        "booking"
      ],
      [
        "Ver tarifa",
        "whatsapp"
      ],
      [
        "Compartir ubicación",
        "map"
      ]
    ],
    "hours": "Lunes a domingo · sujeto a disponibilidad",
    "extra": "Transporte",
    "fields": [
      [
        "services",
        "Tipos de traslado",
        "Aeropuerto y traslados"
      ],
      [
        "coverage",
        "Cobertura",
        "Comunas y regiones"
      ],
      [
        "availability",
        "Disponibilidad",
        "Con reserva previa"
      ],
      [
        "hours",
        "Horarios",
        "A convenir"
      ]
    ]
  },
  {
    "id": "tecnico",
    "name": "Técnico/a",
    "tag": "Técnico/a",
    "icon": "gear",
    "accent": "#FFB13E",
    "secondary": "#15BDEB",
    "hero": "Instalación · Mantención · Soporte",
    "intro": "Soluciones técnicas en instalación, mantención y soporte para personas y negocios.",
    "services": [
      "Instalación",
      "Mantención",
      "Soporte en terreno",
      "Diagnóstico"
    ],
    "quick": [
      [
        "Solicitar visita",
        "booking"
      ],
      [
        "Ver cobertura",
        "map"
      ],
      [
        "Descargar catálogo",
        "website"
      ]
    ],
    "hours": "Lunes a sábado · coordinación previa",
    "extra": "Soporte técnico",
    "fields": [
      [
        "services",
        "Servicios",
        "Instalación y soporte"
      ],
      [
        "coverage",
        "Cobertura",
        "Comunas disponibles"
      ],
      [
        "certification",
        "Certificaciones",
        "Acreditación si corresponde"
      ],
      [
        "hours",
        "Horario",
        "Lunes a sábado"
      ]
    ]
  },
  {
    "id": "emprendimiento",
    "name": "Emprendedor/a",
    "tag": "Emprendedor/a",
    "icon": "store",
    "accent": "#13DDF3",
    "secondary": "#7C3AED",
    "hero": "Marca personal · Ventas · Redes y catálogo",
    "intro": "Transforma ideas en productos y experiencias con contacto fácil y directo.",
    "services": [
      "Catálogo digital",
      "Pedidos",
      "Promociones",
      "Envíos"
    ],
    "quick": [
      [
        "Ver tienda",
        "website"
      ],
      [
        "Ofertas",
        "website"
      ],
      [
        "Compartir catálogo",
        "share"
      ]
    ],
    "hours": "Atención según disponibilidad",
    "extra": "Emprendimiento",
    "fields": [
      [
        "position",
        "Cargo",
        "Fundador o propietario"
      ],
      [
        "business",
        "Empresa",
        "Marca o emprendimiento"
      ],
      [
        "industry",
        "Rubro",
        "Comercio o servicios"
      ],
      [
        "value",
        "Propuesta de valor",
        "Qué ofreces"
      ]
    ]
  },
  {
    "id": "empresa",
    "name": "Empresa",
    "tag": "Empresa",
    "icon": "building",
    "accent": "#17DDF8",
    "secondary": "#0B73E5",
    "hero": "Servicios corporativos · Soluciones integrales",
    "intro": "Soluciones profesionales para empresas y organizaciones, con atención cercana y especializada.",
    "services": [
      "Consultoría",
      "Soporte",
      "Operaciones",
      "Atención a empresas"
    ],
    "quick": [
      [
        "Conocer servicios",
        "services"
      ],
      [
        "Solicitar cotización",
        "whatsapp"
      ],
      [
        "Descargar presentación",
        "website"
      ]
    ],
    "hours": "Lunes a viernes · horario comercial",
    "extra": "Empresas",
    "fields": [
      [
        "business",
        "Razón social o nombre",
        "Empresa"
      ],
      [
        "services",
        "Soluciones",
        "Consultoría y soporte"
      ],
      [
        "coverage",
        "Cobertura",
        "Chile"
      ],
      [
        "hours",
        "Horario comercial",
        "Lunes a viernes"
      ]
    ]
  },
  {
    "id": "independiente",
    "name": "Profesional independiente",
    "tag": "Profesional independiente",
    "icon": "briefcase",
    "accent": "#12D7ED",
    "secondary": "#275CE8",
    "hero": "Consultoría · Servicios personalizados",
    "intro": "Asesoría personalizada, trabajo profesional y soluciones adaptadas a cada proyecto.",
    "services": [
      "Asesoría",
      "Reuniones",
      "Portafolio",
      "Agenda"
    ],
    "quick": [
      [
        "Reservar reunión",
        "booking"
      ],
      [
        "Ver portafolio",
        "gallery"
      ],
      [
        "Descargar vCard",
        "vcard"
      ]
    ],
    "hours": "Lunes a viernes · previa cita",
    "extra": "Servicios profesionales",
    "fields": [
      [
        "specialty",
        "Especialidad",
        "Consultoría y asesoría"
      ],
      [
        "services",
        "Servicios",
        "Asesoría y proyectos"
      ],
      [
        "experience",
        "Trayectoria",
        "Experiencia profesional"
      ],
      [
        "hours",
        "Atención",
        "Con agenda previa"
      ]
    ]
  }
];
export const professionForCategory=id=>PROFESSION_TEMPLATES.find(t=>t.id===id)||null;
export const isProfessionCategory=id=>!!professionForCategory(id);
export const professionDefaults=id=>{const t=professionForCategory(id);return t?{professionServices:[...t.services],professionHours:t.hours,professionReviewQuote:'',professionReviewScore:'',professionQuickLabels:t.quick.map(x=>x[0]),professionIntro:'',professionAvailability:'',professionTag:t.tag}:{};};
export const EXTRA_PROFESSION_CATEGORIES=[
  {
    "id": "ingenieria",
    "label": "Ingeniero/a",
    "group": "Ingeniería",
    "title": "Ingeniero/a",
    "cta": "Ver proyectos",
    "ctaTarget": "whatsapp",
    "theme": "ocean",
    "fields": [
      {
        "id": "specialties",
        "label": "Especialidad",
        "placeholder": "Ingeniería civil"
      },
      {
        "id": "coverage",
        "label": "Zona de proyectos",
        "placeholder": "Chile"
      },
      {
        "id": "experience",
        "label": "Experiencia",
        "placeholder": "Proyectos y asesorías"
      },
      {
        "id": "hours",
        "label": "Disponibilidad",
        "placeholder": "Lunes a viernes"
      }
    ]
  },
  {
    "id": "mecanica",
    "label": "Mecánico/a",
    "group": "Automotriz",
    "title": "Mecánico/a",
    "cta": "Agendar visita",
    "ctaTarget": "whatsapp",
    "theme": "ocean",
    "fields": [
      {
        "id": "specialty",
        "label": "Especialidad",
        "placeholder": "Mantención automotriz"
      },
      {
        "id": "shop",
        "label": "Taller",
        "placeholder": "Nombre del taller"
      },
      {
        "id": "coverage",
        "label": "Cobertura",
        "placeholder": "Ciudad o comuna"
      },
      {
        "id": "hours",
        "label": "Horario",
        "placeholder": "Lunes a sábado"
      }
    ]
  },
  {
    "id": "chofer",
    "label": "Chofer",
    "group": "Transporte",
    "title": "Chofer",
    "cta": "Reservar viaje",
    "ctaTarget": "whatsapp",
    "theme": "ocean",
    "fields": [
      {
        "id": "services",
        "label": "Tipos de traslado",
        "placeholder": "Aeropuerto y traslados"
      },
      {
        "id": "coverage",
        "label": "Cobertura",
        "placeholder": "Comunas y regiones"
      },
      {
        "id": "availability",
        "label": "Disponibilidad",
        "placeholder": "Con reserva previa"
      },
      {
        "id": "hours",
        "label": "Horarios",
        "placeholder": "A convenir"
      }
    ]
  },
  {
    "id": "tecnico",
    "label": "Técnico/a",
    "group": "Soporte técnico",
    "title": "Técnico/a",
    "cta": "Solicitar visita",
    "ctaTarget": "whatsapp",
    "theme": "ocean",
    "fields": [
      {
        "id": "services",
        "label": "Servicios",
        "placeholder": "Instalación y soporte"
      },
      {
        "id": "coverage",
        "label": "Cobertura",
        "placeholder": "Comunas disponibles"
      },
      {
        "id": "certification",
        "label": "Certificaciones",
        "placeholder": "Acreditación si corresponde"
      },
      {
        "id": "hours",
        "label": "Horario",
        "placeholder": "Lunes a sábado"
      }
    ]
  },
  {
    "id": "empresa",
    "label": "Empresa",
    "group": "Empresas",
    "title": "Empresa",
    "cta": "Conocer servicios",
    "ctaTarget": "whatsapp",
    "theme": "ocean",
    "fields": [
      {
        "id": "business",
        "label": "Razón social o nombre",
        "placeholder": "Empresa"
      },
      {
        "id": "services",
        "label": "Soluciones",
        "placeholder": "Consultoría y soporte"
      },
      {
        "id": "coverage",
        "label": "Cobertura",
        "placeholder": "Chile"
      },
      {
        "id": "hours",
        "label": "Horario comercial",
        "placeholder": "Lunes a viernes"
      }
    ]
  },
  {
    "id": "independiente",
    "label": "Profesional independiente",
    "group": "Servicios profesionales",
    "title": "Profesional independiente",
    "cta": "Reservar reunión",
    "ctaTarget": "bookingUrl",
    "theme": "ocean",
    "fields": [
      {
        "id": "specialty",
        "label": "Especialidad",
        "placeholder": "Consultoría y asesoría"
      },
      {
        "id": "services",
        "label": "Servicios",
        "placeholder": "Asesoría y proyectos"
      },
      {
        "id": "experience",
        "label": "Trayectoria",
        "placeholder": "Experiencia profesional"
      },
      {
        "id": "hours",
        "label": "Atención",
        "placeholder": "Con agenda previa"
      }
    ]
  }
];
