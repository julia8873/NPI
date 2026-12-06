import type { Texto } from "./actividades";

export type PlantillaSalvapantallas =
  | "clash-royale"
  | "deiitea"
  | "jornadas-ia"
  | "game-jam"
  | "dia-etsiit"
  | "practicas";

export interface SlideSalvapantallas {
  id: string;
  plantilla: PlantillaSalvapantallas;
  badge: Texto;
  title: Texto;
  subtitle: Texto;
  highlights: Record<"es" | "en", string[]>;
  metaLine: Texto;
  organizers: string;
  qrValue: string;
}

/**
 * Diapositivas a pantalla completa del salvapantallas de la ETSIIT.
 * Cada noticia/actividad se renderiza como un cartel gráfico propio (sin imágenes raster).
 */
export const SLIDES_SALVAPANTALLAS: SlideSalvapantallas[] = [
  {
    id: "torneo-clash-royale",
    plantilla: "clash-royale",
    badge: { es: "SAN ALBERTO 2026 · TORNEO", en: "SAN ALBERTO 2026 · TOURNAMENT" },
    title: {
      es: "Torneo de Clash Royale",
      en: "Clash Royale Tournament",
    },
    subtitle: {
      es: "Compite por turnos en el campeonato universitario de San Alberto y representa a la escuela.",
      en: "Compete in shifts at the San Alberto university championship and represent ETSIIT.",
    },
    highlights: {
      es: [
        "Turnos: 12:00h – 13:30h · 17:30h – 19:00h",
        "12 de noviembre",
        "Aula A15 · Facultad de Ciencias",
      ],
      en: [
        "Shifts: 12:00 – 13:30 · 17:30 – 19:00",
        "November 12",
        "Room A15 · Faculty of Sciences",
      ],
    },
    metaLine: {
      es: "Organizan DEFC · DEIIT · DGE",
      en: "Hosted by DEFC · DEIIT · DGE",
    },
    organizers: "DEFC · DEIIT · DGE",
    qrValue: "https://etsiit.ugr.es/clash-royale",
  },
  {
    id: "deiitea",
    plantilla: "deiitea",
    badge: { es: "ENCUENTRO ESTUDIANTIL", en: "STUDENT MEETUP" },
    title: {
      es: "DEIITea",
      en: "DEIITea",
    },
    subtitle: {
      es: "Un espacio para compartir. ¿Te interesan las actividades de la escuela? Pásate, tómate un té y conoce a la gente que lo hace posible.",
      en: "A space to share. Interested in school activities? Drop by, grab a cup of tea and meet the people behind them.",
    },
    highlights: {
      es: [
        "Hall de la ETSIIT",
        "30 de septiembre",
        "08:30h – 13:30h",
      ],
      en: [
        "ETSIIT Main Hall",
        "September 30",
        "08:30 – 13:30",
      ],
    },
    metaLine: {
      es: "Entrada libre durante toda la mañana",
      en: "Open drop-in all morning",
    },
    organizers: "DEIIT · ETSIIT",
    qrValue: "https://etsiit.ugr.es/deiitea",
  },
  {
    id: "jornadas-ia",
    plantilla: "jornadas-ia",
    badge: { es: "NOTICIAS · EVENTOS", en: "NEWS · EVENTS" },
    title: {
      es: "Jornadas de Software Libre e IA en la ETSIIT",
      en: "Open Source & AI Symposium at ETSIIT",
    },
    subtitle: {
      es: "Charlas abiertas, mesas redondas y talleres prácticos de inteligencia artificial con empresas y comunidad universitaria.",
      en: "Open talks, round tables and hands-on AI workshops with industry guests and the university community.",
    },
    highlights: {
      es: [
        "Salón de Actos · ETSIIT",
        "Entrada libre hasta completar aforo",
        "Certificado de asistencia",
      ],
      en: [
        "Assembly Hall · ETSIIT",
        "Free entry until full capacity",
        "Attendance certificate",
      ],
    },
    metaLine: {
      es: "ETSIIT Go · Agenda académica",
      en: "ETSIIT Go · Academic agenda",
    },
    organizers: "ETSIIT · UGR",
    qrValue: "https://etsiit.ugr.es/jornadas",
  },
  {
    id: "game-jam",
    plantilla: "game-jam",
    badge: { es: "GAME JAM POR EQUIPOS", en: "TEAM GAME JAM" },
    title: {
      es: "Ganar perdiendo",
      en: "Win by losing",
    },
    subtitle: {
      es: "Temática oficial de esta edición: diseña y programa un videojuego en equipo con mentoría de profesorado de la ETSIIT.",
      en: "This edition's official theme: design and build a team video game mentored by ETSIIT faculty.",
    },
    highlights: {
      es: [
        "Inscripciones abiertas hasta 25 OCT",
        "Por equipos · Todas las titulaciones",
        "Mentores: A. Rega · P. Bermejo · A. Cáceres · Á. Guillén",
      ],
      en: [
        "Registration open until OCT 25",
        "Team format · All degrees welcome",
        "Mentors: A. Rega · P. Bermejo · A. Cáceres · Á. Guillén",
      ],
    },
    metaLine: {
      es: "GameDev ETSIIT · DEIIT",
      en: "GameDev ETSIIT · DEIIT",
    },
    organizers: "DEIIT · GameDev ETSIIT · ETSIIT",
    qrValue: "https://etsiit.ugr.es/gamejam",
  },
  {
    id: "dia-etsiit",
    plantilla: "dia-etsiit",
    badge: { es: "CELEBRACIÓN ANUAL", en: "ANNUAL CELEBRATION" },
    title: {
      es: "Día de la ETSIIT",
      en: "ETSIIT Day",
    },
    subtitle: {
      es: "La gran jornada de convivencia de la escuela con gastronomía, música en directo, competiciones y torneos para todo el campus.",
      en: "Our school's annual gathering featuring food, live music, competitions and tournaments across campus.",
    },
    highlights: {
      es: [
        "</> Paella y música",
        "</> Competiciones y torneos",
        "</> 14 de mayo · Y mucho más",
      ],
      en: [
        "</> Paella & live music",
        "</> Competitions & tournaments",
        "</> May 14 · And much more",
      ],
    },
    metaLine: {
      es: "AESIT · UGR · ETSIIT · DEIIT",
      en: "AESIT · UGR · ETSIIT · DEIIT",
    },
    organizers: "AESIT · UGR · ETSIIT · DEIIT",
    qrValue: "https://etsiit.ugr.es/dia-etsiit",
  },
  {
    id: "practicas-empresa",
    plantilla: "practicas",
    badge: { es: "AVISOS · SECRETARÍA", en: "NOTICES · REGISTRAR" },
    title: {
      es: "Prácticas en empresa 2026/27",
      en: "2026/27 Company Internships",
    },
    subtitle: {
      es: "Abierto el plazo de inscripción. Consulta ofertas curriculares y extracurriculares, requisitos de créditos y fechas clave.",
      en: "Applications now open. Check curricular and extracurricular offers, credit requirements and key deadlines.",
    },
    highlights: {
      es: [
        "Gestión en Ícaro y Secretaría",
        "Planta Baja · ETSIIT",
        "Ofertas TIC actualizadas",
      ],
      en: [
        "Managed via Ícaro & Registrar",
        "Ground Floor · ETSIIT",
        "Updated IT & Telecom offers",
      ],
    },
    metaLine: {
      es: "Secretaría ETSIIT · UGR",
      en: "ETSIIT Registrar · UGR",
    },
    organizers: "ETSIIT · UGR",
    qrValue: "https://etsiit.ugr.es/practicas",
  },
];
