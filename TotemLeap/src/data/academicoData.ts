import { crearAlmacen } from "../components/comunes/crearAlmacen";
import type { Language } from "../i18n/translations";

/** Texto bilingüe en los dos idiomas soportados por el tótem. */
export type Texto = Record<Language, string>;

export type GradoId = "gii" | "gitt" | "dgiim" | "mii";

/** Definición de una titulación de la ETSIIT seleccionable antes de la ruleta de cursos. */
export interface Grado {
  id: GradoId;
  siglas: string;
  nombre: Texto;
  cursos: number;
  colorAccent: string;
  icono: string;
}

/** Relación de una asignatura con un grado y curso concreto (equivale a ASIGNATURA_GRADO). */
export interface AsignaturaGrado {
  gradoId: GradoId;
  curso: number;
  tipo: "obligatoria" | "optativa";
}

/** Sesión semanal de clase para el bloque de horario de cada asignatura. */
export interface SesionClase {
  tipo: "teoria" | "practicas";
  dia: Texto;
  horaInicio: string;
  horaFin: string;
  aula: string;
  grupo: string;
}

/** Ficha de una asignatura de la ETSIIT (equivale a ASIGNATURA). */
export interface Asignatura {
  codigo: string;
  nombre: Texto;
  descripcion: Texto;
  cuatrimestre: 1 | 2;
  creditosECTS: number;
  departamento: Texto;
  areaIcono: string;
  areaColor: string;
  /** Ruta opcional de imagen horizontal en `public/asignaturas/` (si existe). */
  imagen?: string;
  /** ISBN de un manual recomendado de `biblioteca.ts` (usa `/portadas/{isbn}.jpg`). */
  libroIsbn?: string;
  horario: SesionClase[];
  enlaceGuiaDocente: string;
  grados: AsignaturaGrado[];
  profesoresIds: string[];
}

/** Tramo horario semanal disponible para reservar una tutoría con un profesor. */
export interface TramoTutoria {
  id: string;
  dia: Texto;
  horaInicio: string;
  horaFin: string;
  modalidad: "presencial" | "online";
  disponible: boolean;
}

/** Ficha de un profesor/a de la ETSIIT con despacho, tutorías y disponibilidad. */
export interface Profesor {
  id: string;
  nombre: string;
  correo: string;
  /** Ruta opcional de retrato en `public/profesores/` (si no existe, se muestra avatar). */
  foto?: string;
  avatarColor: string;
  departamento: Texto;
  areaInvestigacion: Texto;
  despacho: string;
  planta: Texto;
  /** ID del marcador en `mapData.ts` si existe para abrir la ruta directa en el mapa. */
  mapMarkerId?: string;
  horarioTutorias: Texto;
  tutoriaModalidad: Texto;
  /** Días de tutoría (1=Lunes .. 5=Viernes) y franja horaria, compatible con `mapData.ts`. */
  tutoringDays: number[];
  startHour: number;
  endHour: number;
  /**
   * Simula el estado en tiempo real recibido del sistema externo de control de presencia.
   * Si es `boolean`, prevalece sobre el cálculo por hora para poder probar reservas en cualquier momento.
   */
  estadoExternoAhora?: boolean;
  /** Grados y cursos en los que imparte docencia para el filtrado tras la ruleta. */
  docencia: Array<{ gradoId: GradoId; curso: number }>;
  asignaturasNombres: Texto[];
  tramosSemana: TramoTutoria[];
}

/** Reservas de tutoría confirmadas en la sesión actual (idTramo -> titular abreviado). */
export const tutoriasReservadas = crearAlmacen<Record<string, string>>({});

export function registrarReservaTutoria(tramoId: string, titular: string): void {
  tutoriasReservadas.actualizar((actual) => ({
    ...actual,
    [tramoId]: titular,
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// GRADOS DE LA ETSIIT
// ─────────────────────────────────────────────────────────────────────────────

export const GRADOS: Grado[] = [
  {
    id: "gii",
    siglas: "GII",
    nombre: {
      es: "Grado en Ingeniería Informática",
      en: "BSc in Computer Engineering",
    },
    cursos: 4,
    colorAccent: "#2563eb",
    icono: "💻",
  },
  {
    id: "gitt",
    siglas: "GITT",
    nombre: {
      es: "Grado en Ing. de Tecnologías de Telecomunicación",
      en: "BSc in Telecommunication Technologies",
    },
    cursos: 4,
    colorAccent: "#0d9488",
    icono: "📡",
  },
  {
    id: "dgiim",
    siglas: "DGIIM",
    nombre: {
      es: "Doble Grado en Ing. Informática y Matemáticas",
      en: "Double BSc in Computer Eng. & Mathematics",
    },
    cursos: 5,
    colorAccent: "#7c3aed",
    icono: "📐",
  },
  {
    id: "mii",
    siglas: "MII",
    nombre: {
      es: "Máster Universitario en Ingeniería Informática",
      en: "MSc in Computer Engineering",
    },
    cursos: 2,
    colorAccent: "#db2777",
    icono: "🎓",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// PROFESORADO
// ─────────────────────────────────────────────────────────────────────────────

export const PROFESORES: Profesor[] = [
  {
    id: "elena-morales",
    nombre: "Dra. Elena Morales",
    correo: "emorales@ugr.es",
    foto: "/profesores/elena-morales.jpg",
    avatarColor: "#db2777",
    departamento: {
      es: "Lenguajes y Sistemas Informáticos",
      en: "Computer Languages & Systems",
    },
    areaInvestigacion: {
      es: "Interacción Persona-Ordenador, NUI y Accesibilidad",
      en: "Human-Computer Interaction, NUI & Accessibility",
    },
    despacho: "D-2.14",
    planta: { es: "Planta 2", en: "2nd Floor" },
    mapMarkerId: "despacho-214",
    horarioTutorias: {
      es: "Lunes, Miércoles y Viernes · 10:00 – 13:00",
      en: "Mon, Wed & Fri · 10:00 – 13:00",
    },
    tutoriaModalidad: {
      es: "Presencial en despacho y videollamada",
      en: "In-office and video call",
    },
    tutoringDays: [1, 3, 5],
    startHour: 10,
    endHour: 13,
    estadoExternoAhora: true,
    docencia: [
      { gradoId: "gii", curso: 4 },
      { gradoId: "gii", curso: 3 },
      { gradoId: "dgiim", curso: 5 },
      { gradoId: "mii", curso: 1 },
    ],
    asignaturasNombres: [
      { es: "Nuevos Paradigmas de Interacción", en: "New Interaction Paradigms" },
      { es: "Ingeniería del Software", en: "Software Engineering" },
    ],
    tramosSemana: [
      {
        id: "em-1",
        dia: { es: "Lunes", en: "Monday" },
        horaInicio: "10:00",
        horaFin: "10:30",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "em-2",
        dia: { es: "Miércoles", en: "Wednesday" },
        horaInicio: "11:00",
        horaFin: "11:30",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "em-3",
        dia: { es: "Miércoles", en: "Wednesday" },
        horaInicio: "11:30",
        horaFin: "12:00",
        modalidad: "presencial",
        disponible: false,
      },
      {
        id: "em-4",
        dia: { es: "Viernes", en: "Friday" },
        horaInicio: "12:00",
        horaFin: "12:30",
        modalidad: "online",
        disponible: true,
      },
    ],
  },
  {
    id: "carlos-navarro",
    nombre: "Dr. Carlos Navarro",
    correo: "cnavarro@ugr.es",
    foto: "/profesores/carlos-navarro.jpg",
    avatarColor: "#7c3aed",
    departamento: {
      es: "Ciencias de la Computación e IA",
      en: "Computer Science & AI",
    },
    areaInvestigacion: {
      es: "Aprendizaje Profundo, Visión por Computador y Agentes",
      en: "Deep Learning, Computer Vision & Intelligent Agents",
    },
    despacho: "D-4.08",
    planta: { es: "Planta 4", en: "4th Floor" },
    mapMarkerId: "despacho-408",
    horarioTutorias: {
      es: "Lunes, Martes y Jueves · 16:00 – 20:00",
      en: "Mon, Tue & Thu · 16:00 – 20:00",
    },
    tutoriaModalidad: {
      es: "Presencial en D-4.08 y Google Meet",
      en: "In-office (D-4.08) & Google Meet",
    },
    tutoringDays: [1, 2, 4],
    startHour: 16,
    endHour: 20,
    estadoExternoAhora: true,
    docencia: [
      { gradoId: "gii", curso: 3 },
      { gradoId: "gii", curso: 4 },
      { gradoId: "dgiim", curso: 4 },
      { gradoId: "mii", curso: 1 },
    ],
    asignaturasNombres: [
      { es: "Inteligencia Artificial", en: "Artificial Intelligence" },
      { es: "Aprendizaje Automático Avanzado", en: "Advanced Machine Learning" },
    ],
    tramosSemana: [
      {
        id: "cn-1",
        dia: { es: "Martes", en: "Tuesday" },
        horaInicio: "16:30",
        horaFin: "17:00",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "cn-2",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "17:30",
        horaFin: "18:00",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "cn-3",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "18:30",
        horaFin: "19:00",
        modalidad: "online",
        disponible: true,
      },
    ],
  },
  {
    id: "lucia-fernandez",
    nombre: "Dra. Lucía Fernández",
    correo: "lfernandez@ugr.es",
    foto: "/profesores/lucia-fernandez.jpg",
    avatarColor: "#0d9488",
    departamento: {
      es: "Arquitectura y Tecnología de Computadores",
      en: "Computer Architecture & Technology",
    },
    areaInvestigacion: {
      es: "Sistemas Empotrados, Cachés y Computación Paralela",
      en: "Embedded Systems, Cache Hierarchy & Parallel Computing",
    },
    despacho: "D-1.12",
    planta: { es: "Planta 1", en: "1st Floor" },
    horarioTutorias: {
      es: "Martes y Miércoles · 10:30 – 13:30",
      en: "Tue & Wed · 10:30 – 13:30",
    },
    tutoriaModalidad: {
      es: "Presencial en despacho D-1.12",
      en: "In-office (D-1.12)",
    },
    tutoringDays: [2, 3],
    startHour: 10.5,
    endHour: 13.5,
    estadoExternoAhora: false,
    docencia: [
      { gradoId: "gii", curso: 1 },
      { gradoId: "gii", curso: 2 },
      { gradoId: "gitt", curso: 2 },
      { gradoId: "dgiim", curso: 2 },
    ],
    asignaturasNombres: [
      { es: "Fundamentos de Programación", en: "Programming Fundamentals" },
      { es: "Arquitectura de Computadores", en: "Computer Architecture" },
    ],
    tramosSemana: [
      {
        id: "lf-1",
        dia: { es: "Martes", en: "Tuesday" },
        horaInicio: "11:00",
        horaFin: "11:30",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "lf-2",
        dia: { es: "Miércoles", en: "Wednesday" },
        horaInicio: "12:00",
        horaFin: "12:30",
        modalidad: "presencial",
        disponible: true,
      },
    ],
  },
  {
    id: "javier-ruiz",
    nombre: "Dr. Javier Ruiz",
    correo: "jruiz@ugr.es",
    foto: "/profesores/javier-ruiz.jpg",
    avatarColor: "#2563eb",
    departamento: {
      es: "Teoría de la Señal, Telemática y Comunicaciones",
      en: "Signal Theory, Telematics & Communications",
    },
    areaInvestigacion: {
      es: "Redes de Próxima Generación, 5G y Protocolos IoT",
      en: "Next-Gen Networks, 5G & IoT Protocols",
    },
    despacho: "D-3.05",
    planta: { es: "Planta 3", en: "3rd Floor" },
    horarioTutorias: {
      es: "Lunes y Jueves · 11:00 – 14:00",
      en: "Mon & Thu · 11:00 – 14:00",
    },
    tutoriaModalidad: {
      es: "Presencial y consulta online",
      en: "In-office & online consultation",
    },
    tutoringDays: [1, 4],
    startHour: 11,
    endHour: 14,
    estadoExternoAhora: true,
    docencia: [
      { gradoId: "gitt", curso: 1 },
      { gradoId: "gitt", curso: 2 },
      { gradoId: "gitt", curso: 3 },
      { gradoId: "gii", curso: 2 },
    ],
    asignaturasNombres: [
      { es: "Redes de Computadores", en: "Computer Networks" },
      { es: "Sistemas de Transmisión", en: "Transmission Systems" },
    ],
    tramosSemana: [
      {
        id: "jr-1",
        dia: { es: "Lunes", en: "Monday" },
        horaInicio: "11:30",
        horaFin: "12:00",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "jr-2",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "12:30",
        horaFin: "13:00",
        modalidad: "presencial",
        disponible: true,
      },
    ],
  },
  {
    id: "marta-sanchez",
    nombre: "Dra. Marta Sánchez",
    correo: "msanchez@ugr.es",
    foto: "/profesores/marta-sanchez.jpg",
    avatarColor: "#ea580c",
    departamento: {
      es: "Lenguajes y Sistemas Informáticos",
      en: "Computer Languages & Systems",
    },
    areaInvestigacion: {
      es: "Ciberseguridad Aplicada y Diseño de Interfaces Seguras",
      en: "Applied Cybersecurity & Secure UI Design",
    },
    despacho: "D-2.09",
    planta: { es: "Planta 2", en: "2nd Floor" },
    horarioTutorias: {
      es: "Martes y Viernes · 09:30 – 12:30",
      en: "Tue & Fri · 09:30 – 12:30",
    },
    tutoriaModalidad: {
      es: "Presencial en D-2.09 y videollamada",
      en: "In-office (D-2.09) & video call",
    },
    tutoringDays: [2, 5],
    startHour: 9.5,
    endHour: 12.5,
    estadoExternoAhora: true,
    docencia: [
      { gradoId: "gii", curso: 1 },
      { gradoId: "gii", curso: 4 },
      { gradoId: "dgiim", curso: 1 },
      { gradoId: "dgiim", curso: 3 },
      { gradoId: "mii", curso: 2 },
    ],
    asignaturasNombres: [
      { es: "Nuevos Paradigmas de Interacción", en: "New Interaction Paradigms" },
      { es: "Seguridad en Sistemas", en: "Systems Security" },
    ],
    tramosSemana: [
      {
        id: "ms-1",
        dia: { es: "Martes", en: "Tuesday" },
        horaInicio: "10:00",
        horaFin: "10:30",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "ms-2",
        dia: { es: "Viernes", en: "Friday" },
        horaInicio: "11:00",
        horaFin: "11:30",
        modalidad: "online",
        disponible: true,
      },
    ],
  },
  {
    id: "antonio-lopez",
    nombre: "Dr. Antonio López",
    correo: "alopez@ugr.es",
    foto: "/profesores/antonio-lopez.jpg",
    avatarColor: "#0891b2",
    departamento: {
      es: "Teoría de la Señal, Telemática y Comunicaciones",
      en: "Signal Theory, Telematics & Communications",
    },
    areaInvestigacion: {
      es: "Sistemas Distribuidos, Tolerancia a Fallos y Cloud",
      en: "Distributed Systems, Fault Tolerance & Cloud",
    },
    despacho: "D-3.18",
    planta: { es: "Planta 3", en: "3rd Floor" },
    horarioTutorias: {
      es: "Miércoles y Jueves · 17:00 – 19:30",
      en: "Wed & Thu · 17:00 – 19:30",
    },
    tutoriaModalidad: {
      es: "Presencial en despacho D-3.18",
      en: "In-office (D-3.18)",
    },
    tutoringDays: [3, 4],
    startHour: 17,
    endHour: 19.5,
    estadoExternoAhora: false,
    docencia: [
      { gradoId: "gitt", curso: 3 },
      { gradoId: "gitt", curso: 4 },
      { gradoId: "gii", curso: 3 },
      { gradoId: "mii", curso: 2 },
    ],
    asignaturasNombres: [
      { es: "Sistemas Distribuidos", en: "Distributed Systems" },
      { es: "Computación en la Nube", en: "Cloud Computing" },
    ],
    tramosSemana: [
      {
        id: "al-1",
        dia: { es: "Miércoles", en: "Wednesday" },
        horaInicio: "17:30",
        horaFin: "18:00",
        modalidad: "presencial",
        disponible: true,
      },
      {
        id: "al-2",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "18:00",
        horaFin: "18:30",
        modalidad: "presencial",
        disponible: true,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// ASIGNATURAS
// ─────────────────────────────────────────────────────────────────────────────

export const ASIGNATURAS: Asignatura[] = [
  {
    codigo: "2961114",
    nombre: {
      es: "Fundamentos de Programación",
      en: "Programming Fundamentals",
    },
    descripcion: {
      es: "Introducción a la algoritmia, tipos de datos estructurados, modularidad y programación orientada a objetos en C++.",
      en: "Introduction to algorithms, structured data types, modularity and object-oriented programming in C++.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Ciencias de la Computación e IA",
      en: "Computer Science & AI",
    },
    areaIcono: "⌨️",
    areaColor: "#2563eb",
    imagen: "/asignaturas/2961114.jpg",
    libroIsbn: "9780321563842",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Lunes y Miércoles", en: "Mon & Wed" },
        horaInicio: "08:30",
        horaFin: "10:30",
        aula: "Aula 0.5",
        grupo: "Grupo C",
      },
      {
        tipo: "practicas",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "10:30",
        horaFin: "12:30",
        aula: "Lab 1.2",
        grupo: "C1",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961114",
    grados: [
      { gradoId: "gii", curso: 1, tipo: "obligatoria" },
      { gradoId: "dgiim", curso: 1, tipo: "obligatoria" },
    ],
    profesoresIds: ["lucia-fernandez", "marta-sanchez"],
  },
  {
    codigo: "2961123",
    nombre: {
      es: "Arquitectura de Computadores",
      en: "Computer Architecture",
    },
    descripcion: {
      es: "Diseño de procesadores segmentados, jerarquía de memoria caché, paralelismo a nivel de instrucción y rendimiento.",
      en: "Pipelined processor design, cache memory hierarchy, instruction-level parallelism and performance.",
    },
    cuatrimestre: 2,
    creditosECTS: 6,
    departamento: {
      es: "Arquitectura y Tecnología de Computadores",
      en: "Computer Architecture & Technology",
    },
    areaIcono: "🖥️",
    areaColor: "#0d9488",
    imagen: "/asignaturas/2961123.jpg",
    libroIsbn: "9780124077263",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Martes y Jueves", en: "Tue & Thu" },
        horaInicio: "12:30",
        horaFin: "14:30",
        aula: "Aula 0.5",
        grupo: "Grupo A",
      },
      {
        tipo: "practicas",
        dia: { es: "Viernes", en: "Friday" },
        horaInicio: "09:30",
        horaFin: "11:30",
        aula: "Lab 2.3",
        grupo: "A2",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961123",
    grados: [
      { gradoId: "gii", curso: 2, tipo: "obligatoria" },
      { gradoId: "dgiim", curso: 2, tipo: "obligatoria" },
    ],
    profesoresIds: ["lucia-fernandez"],
  },
  {
    codigo: "2971121",
    nombre: {
      es: "Redes de Computadores",
      en: "Computer Networks",
    },
    descripcion: {
      es: "Arquitectura TCP/IP, protocolos de enlace, encaminamiento en Internet, control de congestión y servicios de red.",
      en: "TCP/IP architecture, link layer protocols, Internet routing, congestion control and network services.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Teoría de la Señal, Telemática y Comunicaciones",
      en: "Signal Theory, Telematics & Communications",
    },
    areaIcono: "🌐",
    areaColor: "#0284c7",
    imagen: "/asignaturas/2971121.jpg",
    libroIsbn: "9780132126953",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Lunes y Miércoles", en: "Mon & Wed" },
        horaInicio: "09:30",
        horaFin: "11:30",
        aula: "Aula 2.1",
        grupo: "Grupo A",
      },
      {
        tipo: "practicas",
        dia: { es: "Martes", en: "Tuesday" },
        horaInicio: "16:30",
        horaFin: "18:30",
        aula: "Lab Redes",
        grupo: "A1",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2971121",
    grados: [
      { gradoId: "gitt", curso: 2, tipo: "obligatoria" },
      { gradoId: "gii", curso: 2, tipo: "obligatoria" },
    ],
    profesoresIds: ["javier-ruiz"],
  },
  {
    codigo: "2961131",
    nombre: {
      es: "Ingeniería del Software",
      en: "Software Engineering",
    },
    descripcion: {
      es: "Ciclo de vida del software, especificación de requisitos, modelado UML, patrones de diseño y pruebas automatizadas.",
      en: "Software lifecycle, requirements specification, UML modeling, design patterns and automated testing.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Lenguajes y Sistemas Informáticos",
      en: "Computer Languages & Systems",
    },
    areaIcono: "🧩",
    areaColor: "#16a34a",
    imagen: "/asignaturas/2961131.jpg",
    libroIsbn: "9780133943030",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Martes y Jueves", en: "Tue & Thu" },
        horaInicio: "11:30",
        horaFin: "13:30",
        aula: "Aula 0.4",
        grupo: "Grupo B",
      },
      {
        tipo: "practicas",
        dia: { es: "Viernes", en: "Friday" },
        horaInicio: "11:30",
        horaFin: "13:30",
        aula: "Lab 0.2",
        grupo: "B1",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961131",
    grados: [
      { gradoId: "gii", curso: 3, tipo: "obligatoria" },
      { gradoId: "dgiim", curso: 3, tipo: "obligatoria" },
    ],
    profesoresIds: ["elena-morales"],
  },
  {
    codigo: "2961135",
    nombre: {
      es: "Inteligencia Artificial",
      en: "Artificial Intelligence",
    },
    descripcion: {
      es: "Búsqueda heurística, juegos adversarios, representación del conocimiento, lógica y agentes inteligentes.",
      en: "Heuristic search, adversarial games, knowledge representation, logic and intelligent agents.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Ciencias de la Computación e IA",
      en: "Computer Science & AI",
    },
    areaIcono: "🤖",
    areaColor: "#7c3aed",
    imagen: "/asignaturas/2961135.jpg",
    libroIsbn: "9780136042594",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Lunes y Miércoles", en: "Mon & Wed" },
        horaInicio: "10:30",
        horaFin: "12:30",
        aula: "Aula 1.4",
        grupo: "Grupo A",
      },
      {
        tipo: "practicas",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "15:30",
        horaFin: "17:30",
        aula: "Lab 3.1",
        grupo: "A2",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961135",
    grados: [
      { gradoId: "gii", curso: 3, tipo: "obligatoria" },
      { gradoId: "dgiim", curso: 4, tipo: "obligatoria" },
    ],
    profesoresIds: ["carlos-navarro"],
  },
  {
    codigo: "2961138",
    nombre: {
      es: "Sistemas Distribuidos",
      en: "Distributed Systems",
    },
    descripcion: {
      es: "Comunicación entre procesos, sincronización de relojes, tolerancia a fallos, replicación y arquitecturas cliente-servidor.",
      en: "Inter-process communication, clock synchronization, fault tolerance, replication and client-server architectures.",
    },
    cuatrimestre: 2,
    creditosECTS: 6,
    departamento: {
      es: "Lenguajes y Sistemas Informáticos",
      en: "Computer Languages & Systems",
    },
    areaIcono: "🔗",
    areaColor: "#0891b2",
    imagen: "/asignaturas/2961138.jpg",
    libroIsbn: "9780133591620",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Martes y Jueves", en: "Tue & Thu" },
        horaInicio: "10:30",
        horaFin: "12:30",
        aula: "Aula 1.2",
        grupo: "Grupo A",
      },
      {
        tipo: "practicas",
        dia: { es: "Miércoles", en: "Wednesday" },
        horaInicio: "16:30",
        horaFin: "18:30",
        aula: "Aula 0.4",
        grupo: "Prácticas",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961138",
    grados: [
      { gradoId: "gii", curso: 3, tipo: "obligatoria" },
      { gradoId: "gitt", curso: 3, tipo: "optativa" },
    ],
    profesoresIds: ["antonio-lopez"],
  },
  {
    codigo: "2961144",
    nombre: {
      es: "Nuevos Paradigmas de Interacción",
      en: "New Interaction Paradigms",
    },
    descripcion: {
      es: "Interfaces naturales de usuario (NUI): interacción móvil por sensores, control gestual sin contacto, voz y accesibilidad.",
      en: "Natural User Interfaces (NUI): mobile sensor interaction, touchless gesture control, speech and accessibility.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Lenguajes y Sistemas Informáticos",
      en: "Computer Languages & Systems",
    },
    areaIcono: "🖐️",
    areaColor: "#db2777",
    imagen: "/asignaturas/2961144.jpg",
    libroIsbn: "9780465050659",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Martes y Jueves", en: "Tue & Thu" },
        horaInicio: "09:30",
        horaFin: "11:30",
        aula: "Aula 0.4",
        grupo: "Grupo A",
      },
      {
        tipo: "practicas",
        dia: { es: "Miércoles", en: "Wednesday" },
        horaInicio: "17:30",
        horaFin: "19:30",
        aula: "Aula 1.4",
        grupo: "Lab NUI",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961144",
    grados: [
      { gradoId: "gii", curso: 4, tipo: "obligatoria" },
      { gradoId: "dgiim", curso: 5, tipo: "optativa" },
    ],
    profesoresIds: ["elena-morales", "marta-sanchez"],
  },
  {
    codigo: "2961147",
    nombre: {
      es: "Seguridad en Sistemas",
      en: "Systems Security",
    },
    descripcion: {
      es: "Criptografía aplicada, autenticación, seguridad en redes, auditoría de vulnerabilidades y gestión de incidentes.",
      en: "Applied cryptography, authentication, network security, vulnerability auditing and incident response.",
    },
    cuatrimestre: 2,
    creditosECTS: 6,
    departamento: {
      es: "Teoría de la Señal, Telemática y Comunicaciones",
      en: "Signal Theory, Telematics & Communications",
    },
    areaIcono: "🛡️",
    areaColor: "#ea580c",
    imagen: "/asignaturas/2961147.jpg",
    libroIsbn: "9780134444284",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Lunes y Miércoles", en: "Mon & Wed" },
        horaInicio: "12:30",
        horaFin: "14:30",
        aula: "Aula 2.1",
        grupo: "Grupo B",
      },
      {
        tipo: "practicas",
        dia: { es: "Viernes", en: "Friday" },
        horaInicio: "12:30",
        horaFin: "14:30",
        aula: "Lab Seg.",
        grupo: "B1",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2961147",
    grados: [
      { gradoId: "gii", curso: 4, tipo: "optativa" },
      { gradoId: "gitt", curso: 4, tipo: "obligatoria" },
    ],
    profesoresIds: ["marta-sanchez", "antonio-lopez"],
  },
  {
    codigo: "2971112",
    nombre: {
      es: "Sistemas de Transmisión",
      en: "Transmission Systems",
    },
    descripcion: {
      es: "Análisis de señales, modulación digital, medios guiados y radioenlaces en sistemas de telecomunicación.",
      en: "Signal analysis, digital modulation, guided media and radio links in telecommunication systems.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Teoría de la Señal, Telemática y Comunicaciones",
      en: "Signal Theory, Telematics & Communications",
    },
    areaIcono: "📡",
    areaColor: "#0d9488",
    imagen: "/asignaturas/2971112.jpg",
    libroIsbn: "9780138147570",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Lunes y Jueves", en: "Mon & Thu" },
        horaInicio: "10:30",
        horaFin: "12:30",
        aula: "Aula 3.2",
        grupo: "Grupo A",
      },
      {
        tipo: "practicas",
        dia: { es: "Martes", en: "Tuesday" },
        horaInicio: "12:30",
        horaFin: "14:30",
        aula: "Lab RF",
        grupo: "A1",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2971112",
    grados: [{ gradoId: "gitt", curso: 1, tipo: "obligatoria" }],
    profesoresIds: ["javier-ruiz"],
  },
  {
    codigo: "2981101",
    nombre: {
      es: "Aprendizaje Automático Avanzado",
      en: "Advanced Machine Learning",
    },
    descripcion: {
      es: "Redes neuronales profundas, modelos generativos, aprendizaje por refuerzo y despliegue en producción.",
      en: "Deep neural networks, generative models, reinforcement learning and production deployment.",
    },
    cuatrimestre: 1,
    creditosECTS: 6,
    departamento: {
      es: "Ciencias de la Computación e IA",
      en: "Computer Science & AI",
    },
    areaIcono: "🧠",
    areaColor: "#7c3aed",
    imagen: "/asignaturas/2981101.jpg",
    libroIsbn: "9780262035613",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Martes y Jueves", en: "Tue & Thu" },
        horaInicio: "16:30",
        horaFin: "18:30",
        aula: "Aula 4.1",
        grupo: "Máster",
      },
      {
        tipo: "practicas",
        dia: { es: "Viernes", en: "Friday" },
        horaInicio: "17:30",
        horaFin: "19:30",
        aula: "Lab GPU",
        grupo: "M1",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2981101",
    grados: [{ gradoId: "mii", curso: 1, tipo: "obligatoria" }],
    profesoresIds: ["carlos-navarro", "elena-morales"],
  },
  {
    codigo: "2981108",
    nombre: {
      es: "Computación en la Nube",
      en: "Cloud Computing",
    },
    descripcion: {
      es: "Virtualización, contenedores, orquestación con Kubernetes y arquitecturas escalables de microservicios.",
      en: "Virtualization, containers, Kubernetes orchestration and scalable microservice architectures.",
    },
    cuatrimestre: 2,
    creditosECTS: 6,
    departamento: {
      es: "Arquitectura y Tecnología de Computadores",
      en: "Computer Architecture & Technology",
    },
    areaIcono: "☁️",
    areaColor: "#2563eb",
    imagen: "/asignaturas/2981108.jpg",
    libroIsbn: "9780262033848",
    horario: [
      {
        tipo: "teoria",
        dia: { es: "Lunes y Miércoles", en: "Mon & Wed" },
        horaInicio: "17:30",
        horaFin: "19:30",
        aula: "Aula 3.4",
        grupo: "Máster",
      },
      {
        tipo: "practicas",
        dia: { es: "Jueves", en: "Thursday" },
        horaInicio: "18:30",
        horaFin: "20:30",
        aula: "Lab Cloud",
        grupo: "M2",
      },
    ],
    enlaceGuiaDocente: "https://etsiit.ugr.es/guia/2981108",
    grados: [{ gradoId: "mii", curso: 2, tipo: "obligatoria" }],
    profesoresIds: ["antonio-lopez", "marta-sanchez"],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// UTILIDADES DE CONSULTA
// ─────────────────────────────────────────────────────────────────────────────

/** Devuelve las asignaturas filtradas por grado y curso. */
export function asignaturasDe(gradoId: GradoId, curso: number): Asignatura[] {
  return ASIGNATURAS.filter((asig) =>
    asig.grados.some((g) => g.gradoId === gradoId && g.curso === curso),
  );
}

/**
 * Devuelve el profesorado asociado a un grado y curso.
 * Si un curso concreto no tuviera profesores específicos, devuelve todo el claustro del grado.
 */
export function profesoresDe(gradoId: GradoId, curso: number): Profesor[] {
  const exactos = PROFESORES.filter((p) =>
    p.docencia.some((d) => d.gradoId === gradoId && d.curso === curso),
  );
  if (exactos.length > 0) return exactos;
  return PROFESORES.filter((p) => p.docencia.some((d) => d.gradoId === gradoId));
}

/** Busca un profesor por su identificador único. */
export function buscarProfesorPorId(id: string): Profesor | undefined {
  return PROFESORES.find((p) => p.id === id);
}

/**
 * Indica si el profesor está disponible en su despacho en este momento
 * (prioriza el estado simulado del sistema externo y, si no, calcula por horario).
 */
export function estaProfesorDisponibleAhora(
  profesor: Profesor,
  now: Date = new Date(),
): boolean {
  if (typeof profesor.estadoExternoAhora === "boolean") {
    return profesor.estadoExternoAhora;
  }
  const day = now.getDay();
  const hour = now.getHours() + now.getMinutes() / 60;
  return (
    profesor.tutoringDays.includes(day) &&
    hour >= profesor.startHour &&
    hour < profesor.endHour
  );
}
