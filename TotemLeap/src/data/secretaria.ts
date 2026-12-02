import { crearAlmacen } from "../components/comunes/crearAlmacen";
import type { Texto } from "./actividades";

/**
 * Datos de Secretaría (Izaro): trámites con sus plazos, huecos de cita previa,
 * estado de la ventanilla y árbol del asistente "¿Qué trámite necesito?".
 * Los trámites son los de la app Android. Sin backend: todo se calcula de forma
 * determinista a partir de la fecha, para que la demo sea igual cada vez.
 * Plazos fijos del curso 2026/27 pensados para la defensa (17-dic-2026): tres abiertos, uno a punto de cerrar.
 */

// ---------- Fechas ----------

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Fecha local en formato "AAAA-MM-DD" (no usa toISOString, que pasa a UTC). */
export function fechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** "AAAA-MM-DD" → fecha local a las 0:00. */
export function desdeIso(iso: string): Date {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function inicioDelDia(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

/** Días naturales de `desde` a `hasta` (negativo si `hasta` es anterior). */
function diasEntre(desde: Date, hasta: Date): number {
  return Math.round((inicioDelDia(hasta).getTime() - inicioDelDia(desde).getTime()) / MS_POR_DIA);
}

function esLaborable(fecha: Date): boolean {
  const dia = fecha.getDay();
  return dia !== 0 && dia !== 6;
}

/** Número pseudoaleatorio estable a partir de un texto: misma entrada, mismo resultado. */
function hashTexto(texto: string): number {
  let hash = 0;
  for (const caracter of texto) hash = (Math.imul(hash, 31) + caracter.charCodeAt(0)) >>> 0;
  // Mezcla final (murmur3): textos casi iguales ("…09:00", "…09:30") no deben dar resultados parecidos.
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

// ---------- Trámites ----------

/** Web de cita previa (CIGES) para quien no tiene la TUI a mano. */
export const URL_CIGES = "https://ciges2.ugr.es/";
/** Procedimientos de estudiante en la sede: para los trámites que no tienen página propia. */
const URL_SEDE_ESTUDIANTES = "https://sede.ugr.es/portal/procedimientos/?cat=procedimientos/sede/estudiante/";

export const IDS_TRAMITE = [
  "automatricula",
  "modificacion-matricula",
  "anulacion-matricula",
  "cambio-grupo",
  "titulo-grado",
  "reconocimiento-creditos",
  "creditos-actividades",
  "evaluacion-unica",
  "convocatoria-especial",
  "certificado-academico",
] as const;

export type IdTramite = (typeof IDS_TRAMITE)[number];

/** Plazo de solicitud con fechas fijas del curso ("AAAA-MM-DD", ambos días incluidos). */
export interface PlazoTramite {
  inicio: string;
  fin: string;
}

export interface Tramite {
  id: IdTramite;
  nombre: Texto;
  /** Para qué sirve, en una frase. */
  descripcion: Texto;
  documentos: Texto[];
  /** Sin plazo = se puede pedir en cualquier momento. */
  plazo?: PlazoTramite;
  /** Contenido del QR: el trámite en la sede electrónica (o CIGES si es solo presencial). */
  qr: string;
}

const DNI: Texto = { es: "DNI o NIE", en: "ID card or NIE" };

export const TRAMITES: Tramite[] = [
  {
    id: "automatricula",
    nombre: { es: "Automatrícula", en: "Online enrolment" },
    descripcion: {
      es: "Matricúlate de las asignaturas del curso.",
      en: "Enrol in this year's subjects.",
    },
    documentos: [DNI, { es: "Carné de familia numerosa o beca (si aplica)", en: "Large family card or grant (if any)" }],
    plazo: { inicio: "2026-07-15", fin: "2026-09-30" },
    qr: URL_SEDE_ESTUDIANTES,
  },
  {
    id: "modificacion-matricula",
    nombre: { es: "Modificación y ampliación de matrícula", en: "Enrolment change or extension" },
    descripcion: {
      es: "Cambia asignaturas matriculadas o añade otras nuevas.",
      en: "Change your enrolled subjects or add new ones.",
    },
    documentos: [DNI],
    plazo: { inicio: "2026-11-23", fin: "2027-01-15" },
    qr: URL_SEDE_ESTUDIANTES,
  },
  {
    id: "anulacion-matricula",
    nombre: { es: "Anulación de matrícula", en: "Enrolment cancellation" },
    descripcion: {
      es: "Anula toda la matrícula o algunas asignaturas, con devolución hasta el 31 de diciembre.",
      en: "Cancel all or part of your enrolment, with refund until 31 December.",
    },
    documentos: [DNI, { es: "Justificante de la causa (fuera de plazo)", en: "Proof of reason (after the deadline)" }],
    plazo: { inicio: "2026-09-01", fin: "2026-12-31" },
    qr: "https://sede.ugr.es/portal/procedimientos/Gestion-Academica-Anulacion-total-de-matricula/",
  },
  {
    id: "cambio-grupo",
    nombre: { es: "Cambio de grupo", en: "Group change" },
    descripcion: {
      es: "Cambia de grupo de teoría o prácticas por un motivo justificado. Solo en ventanilla.",
      en: "Switch theory or lab group for a justified reason. Only at the desk.",
    },
    documentos: [{ es: "Justificante del motivo (contrato, horario…)", en: "Proof of reason (contract, timetable…)" }],
    plazo: { inicio: "2027-02-08", fin: "2027-02-19" },
    qr: URL_CIGES,
  },
  {
    id: "titulo-grado",
    nombre: { es: "Título de grado y SET", en: "Degree certificate and DS" },
    descripcion: {
      es: "Pide tu título oficial y el Suplemento Europeo al Título.",
      en: "Request your official degree and the Diploma Supplement.",
    },
    documentos: [DNI, { es: "Certificado de idioma B1", en: "B1 language certificate" }],
    qr: "https://sede.ugr.es/portal/procedimientos/Titulos-Solicitud-de-Titulo-universitario-oficial/",
  },
  {
    id: "reconocimiento-creditos",
    nombre: { es: "Reconocimiento de créditos", en: "Credit recognition" },
    descripcion: {
      es: "Convalida asignaturas de otros estudios universitarios o de FP superior.",
      en: "Get subjects from other university or vocational studies recognised.",
    },
    documentos: [
      { es: "Certificado académico de origen", en: "Academic transcript from origin" },
      { es: "Programas de las asignaturas sellados", en: "Stamped subject syllabi" },
      DNI,
    ],
    plazo: { inicio: "2026-12-01", fin: "2026-12-22" },
    qr: "https://sede.ugr.es/portal/procedimientos/Gestion-Academica-Solicitud-de-reconocimiento-de-creditos-en-Grado/",
  },
  {
    id: "creditos-actividades",
    nombre: { es: "Créditos por actividades", en: "Credits for activities" },
    descripcion: {
      es: "Hasta 6 ECTS por actividades culturales, deportivas o solidarias.",
      en: "Up to 6 ECTS for cultural, sports or volunteering activities.",
    },
    documentos: [{ es: "Certificado de la actividad", en: "Activity certificate" }],
    qr: "https://docencia.ugr.es/estudios/grado/reconocimiento-creditos-actividades-universitarias/formulario-creditos",
  },
  {
    id: "evaluacion-unica",
    nombre: { es: "Evaluación única final", en: "Single final assessment" },
    descripcion: {
      es: "Examínate con una sola prueba final si no puedes seguir la evaluación continua.",
      en: "Take a single final exam if you cannot follow continuous assessment.",
    },
    documentos: [{ es: "Justificante del motivo (trabajo, salud…)", en: "Proof of reason (work, health…)" }],
    plazo: { inicio: "2026-09-14", fin: "2026-09-28" },
    qr: "https://sede.ugr.es/portal/procedimientos/Gestion-Academica-Solicitud-de-evaluacion-unica-final/",
  },
  {
    id: "convocatoria-especial",
    nombre: { es: "Convocatoria especial", en: "Special exam session" },
    descripcion: {
      es: "Examen extra en diciembre si te quedan pocos créditos para terminar.",
      en: "Extra exam in December if you have few credits left to finish.",
    },
    documentos: [DNI],
    plazo: { inicio: "2026-11-16", fin: "2026-12-04" },
    qr: "https://sede.ugr.es/portal/procedimientos/Gestion-Academica-Solicitud-de-convocatoria-especial/",
  },
  {
    id: "certificado-academico",
    nombre: { es: "Certificado académico", en: "Academic transcript" },
    descripcion: {
      es: "Certificado oficial con tus notas y tu nota media.",
      en: "Official certificate with your grades and average.",
    },
    documentos: [DNI, { es: "Justificante de pago de tasas", en: "Fee payment receipt" }],
    qr: "https://sede.ugr.es/portal/procedimientos/Certificados-de-Grado-Academico-Personal-de-calificaciones/",
  },
];

export function buscarTramite(id: IdTramite): Tramite {
  const tramite = TRAMITES.find((t) => t.id === id);
  if (!tramite) throw new Error(`Trámite desconocido: ${id}`);
  return tramite;
}

/** Situación del plazo de un trámite en una fecha (para la etiqueta "⏳ Cierra en N días"). */
export type EstadoPlazo =
  | { tipo: "abierto"; diasParaCierre: number; fin: string }
  | { tipo: "proximo"; diasParaApertura: number; inicio: string }
  | { tipo: "cerrado" }
  | { tipo: "sinPlazo" };

export function estadoPlazo(tramite: Tramite, hoy: Date): EstadoPlazo {
  if (!tramite.plazo) return { tipo: "sinPlazo" };
  const diasParaApertura = diasEntre(hoy, desdeIso(tramite.plazo.inicio));
  const diasParaCierre = diasEntre(hoy, desdeIso(tramite.plazo.fin));
  if (diasParaApertura > 0) return { tipo: "proximo", diasParaApertura, inicio: tramite.plazo.inicio };
  if (diasParaCierre < 0) return { tipo: "cerrado" };
  return { tipo: "abierto", diasParaCierre, fin: tramite.plazo.fin };
}

const PRIORIDAD_PLAZO: Record<EstadoPlazo["tipo"], number> = {
  abierto: 0,
  sinPlazo: 1,
  proximo: 2,
  cerrado: 3,
};

/** Orden del carrusel: plazo abierto primero (el que antes cierra delante), luego sin plazo, próximos y cerrados. */
export function tramitesOrdenados(hoy: Date): Tramite[] {
  const claveOrden = (tramite: Tramite): [number, number] => {
    const estado = estadoPlazo(tramite, hoy);
    const desempate = estado.tipo === "abierto" ? estado.diasParaCierre : 0;
    return [PRIORIDAD_PLAZO[estado.tipo], desempate];
  };
  return [...TRAMITES].sort((a, b) => {
    const [prioridadA, desempateA] = claveOrden(a);
    const [prioridadB, desempateB] = claveOrden(b);
    return prioridadA - prioridadB || desempateA - desempateB;
  });
}

// ---------- Cita previa ----------

export interface FranjaCita {
  /** "HH:MM" */
  hora: string;
  libre: boolean;
}

export interface DiaCita {
  /** "AAAA-MM-DD" */
  fecha: string;
  franjas: FranjaCita[];
}

export interface CitaReservada {
  fecha: string;
  hora: string;
  /** Número de la TUI con la que se confirmó. */
  tui: string;
}

/** Citas confirmadas en esta sesión del tótem: sus franjas pasan a ocupadas. */
export const citasReservadas = crearAlmacen<CitaReservada[]>([]);

export function reservarCita(cita: CitaReservada): void {
  citasReservadas.actualizar((previas) => [...previas, cita]);
}

const DIAS_DE_CITA = 5;
/** Horas de cita: 9:00 a 13:30 cada 30 min. */
const HORAS_DE_CITA = Array.from({ length: 10 }, (_, i) => {
  const minutos = 9 * 60 + i * 30;
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
});
/** Porcentaje de franjas que salen ocupadas "por otros estudiantes". */
const PORCENTAJE_OCUPADAS = 40;

function minutosDelDia(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Próximos 5 días laborables (empezando hoy) con sus franjas. Ocupación determinista por fecha y hora;
 * las franjas de hoy que ya han pasado y las de `reservadas` salen ocupadas.
 */
export function franjasDeLaSemana(ahora: Date, reservadas: readonly CitaReservada[] = []): DiaCita[] {
  const dias: DiaCita[] = [];
  const hoy = fechaIso(ahora);
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  for (let fecha = inicioDelDia(ahora); dias.length < DIAS_DE_CITA; fecha.setDate(fecha.getDate() + 1)) {
    if (!esLaborable(fecha)) continue;
    const iso = fechaIso(fecha);
    const franjas = HORAS_DE_CITA.map((hora) => {
      const pasada = iso === hoy && minutosDelDia(hora) <= minutosAhora;
      const reservada = reservadas.some((cita) => cita.fecha === iso && cita.hora === hora);
      const ocupadaPorOtros = hashTexto(`${iso} ${hora}`) % 100 < PORCENTAJE_OCUPADAS;
      return { hora, libre: !pasada && !reservada && !ocupadaPorOtros };
    });
    dias.push({ fecha: iso, franjas });
  }
  return dias;
}

/** Primer hueco libre (atajo de "mantén el puño"), o null si la semana está llena. */
export function primerHuecoLibre(dias: readonly DiaCita[]): { fecha: string; hora: string } | null {
  for (const dia of dias) {
    const franja = dia.franjas.find((f) => f.libre);
    if (franja) return { fecha: dia.fecha, hora: franja.hora };
  }
  return null;
}

// ---------- Ventanilla ----------

export interface EstadoVentanilla {
  abierta: boolean;
  /** Horario de hoy ("HH:MM"), o null si hoy no abre. */
  horarioHoy: { apertura: string; cierre: string } | null;
  personasEsperando: number;
}

const HORARIO_VENTANILLA = { apertura: "09:00", cierre: "14:00" };
const MAX_PERSONAS_ESPERANDO = 8;

/** Estado de la ventanilla: abre L–V de 9:00 a 14:00; la cola cambia cada 15 min de forma determinista. */
export function estadoVentanilla(ahora: Date): EstadoVentanilla {
  if (!esLaborable(ahora)) return { abierta: false, horarioHoy: null, personasEsperando: 0 };
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();
  const abierta =
    minutos >= minutosDelDia(HORARIO_VENTANILLA.apertura) && minutos < minutosDelDia(HORARIO_VENTANILLA.cierre);
  const tramoDeCuartoDeHora = `${fechaIso(ahora)} ${Math.floor(minutos / 15)}`;
  return {
    abierta,
    horarioHoy: HORARIO_VENTANILLA,
    personasEsperando: abierta ? hashTexto(tramoDeCuartoDeHora) % (MAX_PERSONAS_ESPERANDO + 1) : 0,
  };
}

// ---------- Asistente "¿Qué trámite necesito?" (T10) ----------

/** Pregunta de sí/no; cada respuesta lleva a otra pregunta o al trámite que necesitas. */
export interface PreguntaAsistente {
  texto: Texto;
  si: PreguntaAsistente | IdTramite;
  no: PreguntaAsistente | IdTramite;
}

/** Raíz del árbol: 4 niveles como mucho y cada trámite aparece en una hoja. */
export const ASISTENTE_TRAMITES: PreguntaAsistente = {
  texto: { es: "¿Es sobre tu matrícula?", en: "Is it about your enrolment?" },
  si: {
    texto: { es: "¿Quieres anularla o dejar asignaturas?", en: "Do you want to cancel it or drop subjects?" },
    si: "anulacion-matricula",
    no: {
      texto: { es: "¿Ya estás matriculado este curso?", en: "Are you already enrolled this year?" },
      si: {
        texto: { es: "¿Quieres cambiar de grupo?", en: "Do you want to change group?" },
        si: "cambio-grupo",
        no: "modificacion-matricula",
      },
      no: "automatricula",
    },
  },
  no: {
    texto: { es: "¿Es sobre exámenes?", en: "Is it about exams?" },
    si: {
      texto: { es: "¿Te quedan pocas asignaturas para terminar?", en: "Do you have few subjects left to finish?" },
      si: "convocatoria-especial",
      no: "evaluacion-unica",
    },
    no: {
      texto: { es: "¿Quieres que te reconozcan créditos?", en: "Do you want credits recognised?" },
      si: {
        texto: { es: "¿Vienen de otros estudios (grado, FP)?", en: "Do they come from other studies (degree, VET)?" },
        si: "reconocimiento-creditos",
        no: "creditos-actividades",
      },
      no: {
        texto: { es: "¿Has terminado la carrera?", en: "Have you finished your degree?" },
        si: "titulo-grado",
        no: "certificado-academico",
      },
    },
  },
};
