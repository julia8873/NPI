import type { Language, SectionId } from "../i18n/translations";
import type { Texto } from "./actividades";

/** Categorías / filtros de preguntas frecuentes, en el orden en que se recorren con el swipe vertical. */
export const CATEGORIAS_FAQ = [
  "todas",
  "ti",
  "tramites",
  "biblioteca",
  "campus",
] as const;

export type FiltroFaq = (typeof CATEGORIAS_FAQ)[number];
export type CategoriaFaq = Exclude<FiltroFaq, "todas">;

export interface PreguntaFaq {
  id: string;
  categoria: CategoriaFaq;
  pregunta: Texto;
  respuesta: Texto;
  /** Puntos clave o pasos breves para lectura rápida en el tótem. */
  puntos: Record<Language, string[]>;
  /** Sección del tótem relacionada para ir directo con un gesto, si aplica. */
  seccionRelacionada?: SectionId;
  /** Enlace oficial que se muestra en el QR al hacer el gesto de pinza. */
  qrUrl?: string;
}

export const PREGUNTAS_FAQ: PreguntaFaq[] = [
  {
    id: "wifi-eduroam",
    categoria: "ti",
    pregunta: {
      es: "¿Cómo me conecto al WiFi eduroam en la ETSIIT?",
      en: "How do I connect to the eduroam WiFi at ETSIIT?",
    },
    respuesta: {
      es: "Toda la escuela tiene cobertura eduroam. Usa tu cuenta institucional @correo.ugr.es y el instalador oficial CAT para evitar errores de certificado.",
      en: "The whole school has eduroam coverage. Use your @correo.ugr.es institutional account and the official CAT installer to avoid certificate errors.",
    },
    puntos: {
      es: [
        "Usuario: tuusuario@correo.ugr.es (o @ugr.es para PDI/PTGAS).",
        "Descarga el perfil desde cat.eduroam.org seleccionando Universidad de Granada.",
        "Si cambias tu clave de Acceso Identificado, olvida la red y vuelve a conectar.",
      ],
      en: [
        "Username: youruser@correo.ugr.es (or @ugr.es for staff).",
        "Download the profile from cat.eduroam.org selecting University of Granada.",
        "If you change your UGR password, forget the network and reconnect.",
      ],
    },
    qrUrl: "https://csirc.ugr.es/informatica/RedUGR/wifi/eduroam",
  },
  {
    id: "tarjeta-tui",
    categoria: "ti",
    pregunta: {
      es: "¿Para qué sirve la TUI y cómo la activo?",
      en: "What is the TUI card for and how do I activate it?",
    },
    respuesta: {
      es: "La Tarjeta Universitaria Inteligente te identifica en préstamos de biblioteca, reservas de salas, tutorías, comedores y acceso a aulas.",
      en: "The Smart University Card identifies you for library loans, study room bookings, tutoring, dining halls, and lab access.",
    },
    puntos: {
      es: [
        "Puedes llevar la TUI virtual en la app UGR o solicitar la tarjeta física en Oficina Virtual.",
        "En este tótem solo tienes que acercarla al lector NFC cuando vayas a confirmar una reserva.",
        "En caso de pérdida, anúlala desde tu Acceso Identificado y pide duplicado.",
      ],
      en: [
        "Use the virtual TUI in the UGR app or request a physical card via Oficina Virtual.",
        "At this kiosk, tap your card on the NFC reader when confirming a booking.",
        "If lost, disable it in Acceso Identificado and request a replacement.",
      ],
    },
    qrUrl: "https://tui.ugr.es/",
  },
  {
    id: "aulas-libre-acceso",
    categoria: "ti",
    pregunta: {
      es: "¿Dónde hay ordenadores de libre acceso e impresión?",
      en: "Where can I find open-access computers and printing?",
    },
    respuesta: {
      es: "Cuando no hay docencia reglada puedes usar los puestos informáticos de las aulas libres y el servicio de reprografía junto al hall.",
      en: "Outside scheduled classes you can use open computer labs and the print shop next to the main hall.",
    },
    puntos: {
      es: [
        "Consulta en el Mapa qué aulas de la Planta Baja y Planta 1 están libres ahora.",
        "Reprografía e impresión de apuntes: Planta Baja, junto al vestíbulo principal.",
        "Acceso a equipos con tus credenciales de usuario de la escuela.",
      ],
      en: [
        "Check the Map to see which Ground & 1st Floor rooms are currently free.",
        "Printing & copy service: Ground Floor, next to the main lobby.",
        "Log into lab workstations with your school user credentials.",
      ],
    },
    seccionRelacionada: "mapa",
  },
  {
    id: "horario-secretaria",
    categoria: "tramites",
    pregunta: {
      es: "¿Cuál es el horario de Secretaría y cómo pido cita?",
      en: "What are the Registrar Office hours and how do I book?",
    },
    respuesta: {
      es: "Secretaría atiende presencialmente en la Planta Baja de lunes a viernes por la mañana. Es recomendable pedir cita previa.",
      en: "The Registrar Office is on the Ground Floor and opens Monday to Friday mornings. Booking an appointment is recommended.",
    },
    puntos: {
      es: [
        "Horario habitual de ventanilla: lunes a viernes de 09:00 a 14:00.",
        "Puedes pedir cita previa desde la sección Secretaría de este tótem con tu TUI.",
        "También puedes reservar cita online a través de CIGES (ciges2.ugr.es).",
      ],
      en: [
        "Regular desk hours: Monday to Friday, 09:00 to 14:00.",
        "Book an appointment directly in the Registrar Office section using your TUI.",
        "You can also book online via CIGES (ciges2.ugr.es).",
      ],
    },
    seccionRelacionada: "secretaria",
    qrUrl: "https://ciges2.ugr.es/",
  },
  {
    id: "certificados-titulo",
    categoria: "tramites",
    pregunta: {
      es: "¿Cómo solicito un certificado académico o mi título?",
      en: "How do I request an academic transcript or degree certificate?",
    },
    respuesta: {
      es: "Los certificados académicos personales y la solicitud de título se tramitan por Sede Electrónica de la UGR con certificado digital o Cl@ve.",
      en: "Academic transcripts and degree requests are filed through the UGR e-Office using a digital certificate or Cl@ve.",
    },
    puntos: {
      es: [
        "Certificados inmediatos disponibles en sede.ugr.es en formato PDF firmado.",
        "En Secretaría del tótem tienes un asistente para comprobar documentos y plazos.",
        "Recuerda llevar DNI/NIE si realizas la recogida presencial del título.",
      ],
      en: [
        "Instant digitally signed PDF transcripts available at sede.ugr.es.",
        "Use the kiosk's Registrar assistant to check required documents and deadlines.",
        "Bring your ID/NIE if picking up your degree in person.",
      ],
    },
    seccionRelacionada: "secretaria",
    qrUrl: "https://sede.ugr.es/",
  },
  {
    id: "evaluacion-unica-cambio-grupo",
    categoria: "tramites",
    pregunta: {
      es: "¿Cómo pido evaluación única final o cambio de grupo?",
      en: "How do I apply for single final assessment or a group change?",
    },
    respuesta: {
      es: "Ambos trámites tienen plazos estrictos al inicio de cada cuatrimestre y requieren motivo justificado según la normativa UGR.",
      en: "Both procedures have strict deadlines at the start of each semester and require documented justification under UGR rules.",
    },
    puntos: {
      es: [
        "Evaluación única final: dentro de las dos primeras semanas del cuatrimestre en Sede.",
        "Cambio de grupo: presencial en ventanilla adjuntando contrato, horario o justificante.",
        "Consulta si el plazo está abierto ahora en la sección Secretaría.",
      ],
      en: [
        "Single final assessment: within the first two weeks of the semester via e-Office.",
        "Group change: in person at the desk with work contract or timetable proof.",
        "Check if the deadline is currently open in the Registrar Office section.",
      ],
    },
    seccionRelacionada: "secretaria",
  },
  {
    id: "horario-biblioteca",
    categoria: "biblioteca",
    pregunta: {
      es: "¿Qué horario tiene la Biblioteca de la ETSIIT?",
      en: "What are the ETSIIT Library opening hours?",
    },
    respuesta: {
      es: "La Biblioteca está en la Planta 1 y permanece abierta ininterrumpidamente durante la jornada lectiva de lunes a viernes.",
      en: "The Library is on the 1st Floor and stays open continuously on weekdays during the academic term.",
    },
    puntos: {
      es: [
        "Horario general: lunes a viernes de 08:30 a 20:30.",
        "En periodos de exámenes la UGR habilita salas con horario ampliado y fines de semana.",
        "Préstamo y devolución en mostrador o autopréstamo con tu TUI.",
      ],
      en: [
        "Regular hours: Monday to Friday, 08:30 to 20:30.",
        "During exam periods UGR opens extended-hours and weekend study rooms.",
        "Borrow and return books at the desk or self-checkout with your TUI.",
      ],
    },
    seccionRelacionada: "biblioteca",
  },
  {
    id: "salas-trabajo-grupo",
    categoria: "biblioteca",
    pregunta: {
      es: "¿Cómo reservo una sala de trabajo en grupo?",
      en: "How do I book a group study room?",
    },
    respuesta: {
      es: "La Biblioteca dispone de 3 salas cerradas para trabajo en grupo (6 personas máximo) equipadas con pizarra, pantalla y enchufes.",
      en: "The Library offers 3 enclosed group study rooms (up to 6 people) equipped with whiteboard, screen, and power outlets.",
    },
    puntos: {
      es: [
        "Situadas en la Planta 1 (zona interior de la Biblioteca).",
        "Puedes reservar hasta 3 horas al día directamente desde la sección Biblioteca.",
        "Solo necesitas confirmar la reserva con tu tarjeta TUI.",
      ],
      en: [
        "Located on the 1st Floor (inside the Library area).",
        "Book up to 3 hours per day directly from the Library section of this kiosk.",
        "Just confirm your booking using your TUI card.",
      ],
    },
    seccionRelacionada: "biblioteca",
  },
  {
    id: "bibliomaker",
    categoria: "biblioteca",
    pregunta: {
      es: "¿Qué es el Bibliomaker y quién puede usarlo?",
      en: "What is Bibliomaker and who can use it?",
    },
    respuesta: {
      es: "El Bibliomaker es el espacio maker de la ETSIIT donde puedes usar impresoras 3D, placas electrónicas y asistir a talleres prácticos.",
      en: "Bibliomaker is ETSIIT's makerspace where students can use 3D printers, electronics kits, and attend hands-on workshops.",
    },
    puntos: {
      es: [
        "Ubicado dentro de la Biblioteca (Planta 1).",
        "Abierto a todo el estudiantado de la escuela previa reserva o en talleres.",
        "Consulta los próximos talleres de impresión 3D y hardware en Actividades.",
      ],
      en: [
        "Located inside the Library (1st Floor).",
        "Open to all ETSIIT students via booking or scheduled workshops.",
        "Check upcoming 3D printing and hardware workshops in Activities.",
      ],
    },
    seccionRelacionada: "actividades",
  },
  {
    id: "comedor-horario",
    categoria: "campus",
    pregunta: {
      es: "¿Dónde está el Comedor y qué horario tiene?",
      en: "Where is the Dining Hall and when does it serve?",
    },
    respuesta: {
      es: "El Comedor Universitario de la ETSIIT se encuentra en la planta Sótano, accesible por las escaleras y el ascensor central.",
      en: "The ETSIIT University Dining Hall is in the Basement, accessible via the central stairs and lift.",
    },
    puntos: {
      es: [
        "Horario de almuerzos: lunes a sábado de 13:00 a 15:30.",
        "Menú completo con opción vegetariana y menús adaptados para alergias.",
        "Sigue la ruta fotográfica paso a paso desde el Mapa del tótem.",
      ],
      en: [
        "Lunch hours: Monday to Saturday, 13:00 to 15:30.",
        "Full daily menu with vegetarian options and allergen-adapted meals.",
        "Follow the step-by-step photo route from the kiosk's Map section.",
      ],
    },
    seccionRelacionada: "mapa",
    qrUrl: "https://scu.ugr.es/",
  },
  {
    id: "como-encontrar-aula",
    categoria: "campus",
    pregunta: {
      es: "¿Cómo se numeran las aulas y despachos en la ETSIIT?",
      en: "How are classrooms and offices numbered at ETSIIT?",
    },
    respuesta: {
      es: "El primer dígito indica siempre la planta del edificio. Así puedes orientarte rápido antes de consultar los planos.",
      en: "The first digit always indicates the floor level. This helps you orient yourself quickly before checking the floor plans.",
    },
    puntos: {
      es: [
        "Aulas 0.x → Planta Baja · 1.x → Planta 1 · 2.x → Planta 2.",
        "Despachos D-2.x, D-3.x, D-4.x y D-5.x → Plantas 2 a 5 (departamentos).",
        "Sótano → Comedor, reprografía auxiliar y zonas técnicas.",
      ],
      en: [
        "Rooms 0.x → Ground Floor · 1.x → 1st Floor · 2.x → 2nd Floor.",
        "Offices D-2.x to D-5.x → Floors 2 to 5 (academic departments).",
        "Basement → Dining Hall and technical facilities.",
      ],
    },
    seccionRelacionada: "mapa",
  },
  {
    id: "uso-totem-gestos",
    categoria: "campus",
    pregunta: {
      es: "¿Cómo manejo el tótem sin tocar la pantalla?",
      en: "How do I use the kiosk without touching the screen?",
    },
    respuesta: {
      es: "El sensor Leap Motion situado bajo la pantalla detecta tus manos en el aire para navegar de forma higiénica e intuitiva.",
      en: "The Leap Motion sensor below the screen tracks your hands in mid-air for touchless, intuitive navigation.",
    },
    puntos: {
      es: [
        "✋ Mueve la mano para desplazar el cursor · ✊ Cierra el puño para entrar o elegir.",
        "🖐️ Desliza la palma a izquierda/derecha o arriba/abajo para cambiar fichas y filtros.",
        "🤏 Haz la pinza para abrir códigos QR · 👋 Saluda 3 veces (Adiós) para volver al menú.",
      ],
      en: [
        "✋ Move your hand to steer the cursor · ✊ Close your fist to select.",
        "🖐️ Swipe your palm left/right or up/down to browse cards and filters.",
        "🤏 Pinch to open QR codes · 👋 Wave 3 times to return to the main menu.",
      ],
    },
  },
];

/** Preguntas filtradas por categoría. */
export function preguntasDe(filtro: FiltroFaq): PreguntaFaq[] {
  if (filtro === "todas") return PREGUNTAS_FAQ;
  return PREGUNTAS_FAQ.filter((p) => p.categoria === filtro);
}
