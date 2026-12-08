import type { Language } from "../i18n/translations";

/**
 * Datos del Tablón de actividades (Miguel).
 * Son las mismas actividades que la app Android, para que el QR de cada cartel
 * abra la actividad en la app: el contenido sigue el formato "NUIETSIIT:ACTIVIDAD:<título en español>".
 */

/** Texto en los dos idiomas del tótem. */
export type Texto = Record<Language, string>;

/** Filtros del tablón, en el orden en que se recorren con el swipe vertical. */
export const FILTROS_ACTIVIDAD = [
  "todas",
  "charlas",
  "talleres",
  "cursos",
  "deportes",
] as const;

export type FiltroActividad = (typeof FILTROS_ACTIVIDAD)[number];
export type TipoActividad = Exclude<FiltroActividad, "todas">;

export interface Actividad {
  id: string;
  tipo: TipoActividad;
  titulo: Texto;
  descripcion: Texto;
  lugar: Texto;
  /** Id del marcador en el mapa de Julia (mapData.ts) para "Llévame"; sin él no sale el botón. */
  idMapa?: string;
  /** Días a partir de hoy (0 = hoy), para que siempre haya actividades próximas en la demo. */
  enDias: number;
  horaInicio: string;
  horaFin: string;
  /** Plazas totales (null = sin límite) y personas apuntadas. */
  plazas: number | null;
  apuntados: number;
  /** Créditos AbiertaUGR, solo en los cursos. */
  creditos?: number;
}

/** Prefijo que entiende el escáner de la app Android (Actividades → Escanear). */
export const PREFIJO_QR_ACTIVIDAD = "NUIETSIIT:ACTIVIDAD:";

export function qrDeActividad(a: Actividad): string {
  return PREFIJO_QR_ACTIVIDAD + a.titulo.es;
}

export const ACTIVIDADES: Actividad[] = [
  {
    id: "ia-generativa",
    tipo: "charlas",
    titulo: {
      es: "IA generativa: del laboratorio a la empresa",
      en: "Generative AI: from the lab to industry",
    },
    descripcion: {
      es: "Ingenieras de una startup granadina cuentan cómo llevan modelos de lenguaje a productos reales. Turno de preguntas y café al final.",
      en: "Engineers from a Granada startup explain how they turn language models into real products. Q&A and coffee at the end.",
    },
    lugar: { es: "Aula 0.4", en: "Room 0.4" },
    idMapa: "aula-04",
    enDias: 0,
    horaInicio: "12:00",
    horaFin: "13:30",
    plazas: 80,
    apuntados: 52,
  },
  {
    id: "git-github",
    tipo: "talleres",
    titulo: { es: "Taller de Git y GitHub", en: "Git and GitHub workshop" },
    descripcion: {
      es: "Aprende a usar Git sin miedo: ramas, merge, conflictos y pull requests. Trae tu portátil con Git instalado.",
      en: "Learn Git without fear: branches, merges, conflicts and pull requests. Bring your laptop with Git installed.",
    },
    lugar: { es: "Bibliomaker (Biblioteca)", en: "Bibliomaker (Library)" },
    idMapa: "biblioteca",
    enDias: 1,
    horaInicio: "17:00",
    horaFin: "19:00",
    plazas: 25,
    apuntados: 21,
  },
  {
    id: "liga-futsal",
    tipo: "deportes",
    titulo: {
      es: "Liga interna de fútbol sala",
      en: "Indoor football league",
    },
    descripcion: {
      es: "Apunta a tu equipo de cinco para la liga de la escuela. Los partidos son los jueves por la tarde en el pabellón de Fuentenueva.",
      en: "Sign up your five-a-side team for the school league. Matches are on Thursday afternoons at the Fuentenueva sports hall.",
    },
    lugar: { es: "Pabellón Fuentenueva", en: "Fuentenueva sports hall" },
    enDias: 2,
    horaInicio: "16:00",
    horaFin: "18:00",
    plazas: 16,
    apuntados: 11,
  },
  {
    id: "impresion-3d",
    tipo: "talleres",
    titulo: {
      es: "Taller de impresión 3D: diseña tu llavero",
      en: "3D printing workshop: design your keyring",
    },
    descripcion: {
      es: "Modela una pieza sencilla con Tinkercad y llévate tu llavero impreso. No hace falta experiencia.",
      en: "Model a simple part with Tinkercad and take home your printed keyring. No experience needed.",
    },
    lugar: { es: "Bibliomaker (Biblioteca)", en: "Bibliomaker (Library)" },
    idMapa: "biblioteca",
    enDias: 3,
    horaInicio: "17:00",
    horaFin: "19:00",
    plazas: 12,
    apuntados: 12,
  },
  {
    id: "python-datos",
    tipo: "cursos",
    titulo: {
      es: "Python para ciencia de datos",
      en: "Python for data science",
    },
    descripcion: {
      es: "Curso AbiertaUGR de cuatro sesiones: pandas, gráficas y un pequeño proyecto final con datos abiertos de Granada.",
      en: "Four-session AbiertaUGR course: pandas, charts and a small final project with Granada open data.",
    },
    lugar: { es: "Aula 1.4", en: "Room 1.4" },
    idMapa: "aula-14",
    enDias: 4,
    horaInicio: "16:30",
    horaFin: "19:30",
    plazas: 30,
    apuntados: 18,
    creditos: 1.5,
  },
  {
    id: "ciberseguridad-ctf",
    tipo: "charlas",
    titulo: {
      es: "Ciberseguridad: tu primer CTF",
      en: "Cybersecurity: your first CTF",
    },
    descripcion: {
      es: "Introducción a las competiciones Capture The Flag con retos de web y criptografía. Al final se forma el equipo de la ETSIIT.",
      en: "Introduction to Capture The Flag competitions with web and cryptography challenges. The ETSIIT team is formed at the end.",
    },
    lugar: { es: "Salón de actos", en: "Assembly hall" },
    enDias: 6,
    horaInicio: "18:00",
    horaFin: "20:00",
    plazas: null,
    apuntados: 64,
  },
  {
    id: "torneo-ajedrez",
    tipo: "deportes",
    titulo: { es: "Torneo de ajedrez ETSIIT", en: "ETSIIT chess tournament" },
    descripcion: {
      es: "Torneo por rondas a 10 minutos en el hall de la escuela. Hay tableros para todos y premio para los tres primeros.",
      en: "10-minute rapid rounds in the school hall. Boards for everyone and prizes for the top three.",
    },
    lugar: { es: "Hall principal", en: "Main hall" },
    enDias: 9,
    horaInicio: "10:00",
    horaFin: "14:00",
    plazas: 32,
    apuntados: 20,
  },
  {
    id: "lengua-signos",
    tipo: "cursos",
    titulo: {
      es: "Lengua de signos española: nivel inicial",
      en: "Spanish sign language: beginner level",
    },
    descripcion: {
      es: "Curso AbiertaUGR para aprender lo básico de la LSE: saludos, presentaciones y conversaciones sencillas.",
      en: "AbiertaUGR course to learn basic Spanish Sign Language: greetings, introductions and simple conversations.",
    },
    lugar: { es: "Aula 2.1", en: "Room 2.1" },
    idMapa: "aula-21",
    enDias: 11,
    horaInicio: "17:00",
    horaFin: "19:00",
    plazas: 20,
    apuntados: 9,
    creditos: 2,
  },
  {
    id: "mujeres-ingenieria",
    tipo: "charlas",
    titulo: {
      es: "Mujeres en la ingeniería: mesa redonda",
      en: "Women in engineering: round table",
    },
    descripcion: {
      es: "Egresadas de la ETSIIT cuentan su camino profesional y responden a vuestras preguntas.",
      en: "ETSIIT graduates share their career paths and answer your questions.",
    },
    lugar: { es: "Salón de actos", en: "Assembly hall" },
    enDias: 13,
    horaInicio: "12:30",
    horaFin: "14:00",
    plazas: null,
    apuntados: 37,
  },
];

/** Actividades de un filtro, ordenadas por fecha (las más próximas primero). */
export function actividadesDe(filtro: FiltroActividad): Actividad[] {
  const lista =
    filtro === "todas"
      ? ACTIVIDADES
      : ACTIVIDADES.filter((a) => a.tipo === filtro);
  return [...lista].sort((a, b) => a.enDias - b.enDias);
}

/** Fecha real de la actividad a partir de hoy. */
export function fechaDe(a: Actividad, hoy = new Date()): Date {
  const d = new Date(hoy);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + a.enDias);
  return d;
}
