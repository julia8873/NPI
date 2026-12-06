import type { Texto } from "./actividades";

export type SlideSalvapantallas =
  | {
      id: string;
      kind: "poster";
      imageSrc: string;
      alt: Texto;
      /** Color de fondo de respaldo mientras carga la imagen. */
      backdrop: string;
    }
  | {
      id: string;
      kind: "cartel";
      badge: Texto;
      title: Texto;
      subtitle: Texto;
      detail: Texto;
      location: Texto;
      qrValue: string;
      gradient: string;
    };

/**
 * Diapositivas a pantalla completa del salvapantallas de la ETSIIT.
 * Alterna los carteles gráficos oficiales de actividades/eventos con carteles de noticias vigentes.
 */
export const SLIDES_SALVAPANTALLAS: SlideSalvapantallas[] = [
  {
    id: "torneo-clash-royale",
    kind: "poster",
    imageSrc: "/salvapantallas/torneo-clash-royale.jpg",
    alt: {
      es: "Torneo de Clash Royale · San Alberto 2026 · 12 de noviembre en Aula A15",
      en: "Clash Royale Tournament · San Alberto 2026 · Nov 12 at Room A15",
    },
    backdrop: "#1e4b58",
  },
  {
    id: "deiitea",
    kind: "poster",
    imageSrc: "/salvapantallas/deiitea.jpg",
    alt: {
      es: "DEIITea: Un espacio para compartir · Hall de la ETSIIT",
      en: "DEIITea: A space to share · ETSIIT Main Hall",
    },
    backdrop: "#fdf6e9",
  },
  {
    id: "jornadas-ia",
    kind: "cartel",
    badge: { es: "NOTICIAS · EVENTOS", en: "NEWS · EVENTS" },
    title: {
      es: "Jornadas de Software Libre e IA en la ETSIIT",
      en: "Open Source & AI Symposium at ETSIIT",
    },
    subtitle: {
      es: "Charlas abiertas, mesas redondas y talleres prácticos de inteligencia artificial con empresas y comunidad universitaria.",
      en: "Open talks, round tables and hands-on AI workshops with industry guests and the university community.",
    },
    detail: { es: "Entrada libre hasta completar aforo", en: "Free entry until full capacity" },
    location: { es: "Salón de Actos · ETSIIT", en: "Assembly Hall · ETSIIT" },
    qrValue: "https://etsiit.ugr.es/jornadas",
    gradient: "linear-gradient(145deg, #1b2a68 0%, #3d2994 48%, #923980 82%, #dc6a3c 100%)",
  },
  {
    id: "game-jam",
    kind: "poster",
    imageSrc: "/salvapantallas/game-jam.jpg",
    alt: {
      es: "Game Jam por equipos · Temática Ganar Perdiendo · Gamedev ETSIIT",
      en: "Team Game Jam · Theme: Win by Losing · Gamedev ETSIIT",
    },
    backdrop: "#3a3f9e",
  },
  {
    id: "dia-etsiit",
    kind: "poster",
    imageSrc: "/salvapantallas/dia-etsiit.jpg",
    alt: {
      es: "Día de la ETSIIT · Paella, música, competiciones y torneos",
      en: "ETSIIT Day · Paella, music, competitions and tournaments",
    },
    backdrop: "#f57c2c",
  },
  {
    id: "practicas-empresa",
    kind: "cartel",
    badge: { es: "AVISOS · SECRETARÍA", en: "NOTICES · REGISTRAR" },
    title: {
      es: "Abierto el plazo de prácticas en empresa 2026/27",
      en: "2026/27 Company Internships now open",
    },
    subtitle: {
      es: "Consulta las ofertas curriculares y extracurriculares disponibles, requisitos de créditos y fechas clave de solicitud.",
      en: "Check available curricular and extracurricular positions, credit requirements and key application dates.",
    },
    detail: { es: "Gestión mediante Ícaro y Secretaría", en: "Managed via Ícaro and Registrar Office" },
    location: { es: "Secretaría · Planta Baja", en: "Registrar Office · Ground Floor" },
    qrValue: "https://etsiit.ugr.es/practicas",
    gradient: "linear-gradient(145deg, #0f172a 0%, #0369a1 52%, #0d9488 100%)",
  },
];
