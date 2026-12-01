import type { SectionId } from "../i18n/translations";

export type FloorId =
  | "sotano"
  | "planta0"
  | "planta1"
  | "planta2"
  | "planta3"
  | "planta4"
  | "planta5";

export type MarkerKind = "classroom" | "office" | "service";

export interface FloorDef {
  id: FloorId;
  image: string;
  shortEs: string;
  shortEn: string;
  nameEs: string;
  nameEn: string;
}

export interface ClassroomScheduleItem {
  time: string;
  subjectEs: string;
  subjectEn: string;
  group: string;
}

export interface OfficeInfo {
  professor: string;
  departmentEs: string;
  departmentEn: string;
  /** Días de tutoría (1=Lunes .. 5=Viernes). */
  tutoringDays: number[];
  startHour: number;
  endHour: number;
  scheduleEs: string;
  scheduleEn: string;
}

export interface MapMarkerDef {
  id: string;
  kind: MarkerKind;
  icon: string;
  titleEs: string;
  titleEn: string;
  floor: FloorId;
  /** Posición horizontal en porcentaje (0-100) sobre la imagen del plano. */
  xPct: number;
  /** Posición vertical en porcentaje (0-100) sobre la imagen del plano. */
  yPct: number;
  /** Puntos [x%, y%] para dibujar la ruta en el plano de la planta destino. */
  routePoints: Array<[number, number]>;
  stepsEs: string[];
  stepsEn: string[];
  qrValue: string;
  /** Solo para servicios que redirigen a otra sección del tótem. */
  targetSection?: SectionId;
  /** Solo para aulas: clases y horarios del día. */
  classes?: ClassroomScheduleItem[];
  /** Solo para despachos: profesor, tutorías y disponibilidad actual. */
  officeInfo?: OfficeInfo;
  /** Ruta fotográfica paso a paso (como VisorRuta en Android). */
  photoRoute?: {
    originEs: string;
    originEn: string;
    count: number;
    basePath: string;
    ext: string;
    stepsPerPhoto: number[];
    turnsPerPhoto: number[];
  };
}

/**
 * Plantas del edificio ETSIIT ordenadas de abajo a arriba,
 * reutilizando los planos del proyecto Android.
 */
export const FLOORS: FloorDef[] = [
  {
    id: "sotano",
    image: "/planos/sotano.jpg",
    shortEs: "Sótano",
    shortEn: "B1",
    nameEs: "Sótano",
    nameEn: "Basement",
  },
  {
    id: "planta0",
    image: "/planos/planta0.png",
    shortEs: "Baja",
    shortEn: "G",
    nameEs: "Planta Baja",
    nameEn: "Ground Floor",
  },
  {
    id: "planta1",
    image: "/planos/planta1.jpg",
    shortEs: "P1",
    shortEn: "F1",
    nameEs: "Planta 1",
    nameEn: "1st Floor",
  },
  {
    id: "planta2",
    image: "/planos/planta2.jpg",
    shortEs: "P2",
    shortEn: "F2",
    nameEs: "Planta 2",
    nameEn: "2nd Floor",
  },
  {
    id: "planta3",
    image: "/planos/planta3.jpg",
    shortEs: "P3",
    shortEn: "F3",
    nameEs: "Planta 3",
    nameEn: "3rd Floor",
  },
  {
    id: "planta4",
    image: "/planos/planta4.jpg",
    shortEs: "P4",
    shortEn: "F4",
    nameEs: "Planta 4",
    nameEn: "4th Floor",
  },
  {
    id: "planta5",
    image: "/planos/planta5.jpg",
    shortEs: "P5",
    shortEn: "F5",
    nameEs: "Planta 5",
    nameEn: "5th Floor",
  },
];

/** Posición fija del tótem en el hall de entrada (Planta Baja) y núcleo de escaleras. */
export const TOTEM_ORIGIN = {
  floor: "planta0" as FloorId,
  xPct: 56.5,
  yPct: 48.0,
};

export interface OriginPreset {
  id: string;
  floor: FloorId;
  xPct: number;
  yPct: number;
  shortEs: string;
  shortEn: string;
  labelEs: string;
  labelEn: string;
}

/**
 * Ubicaciones de origen seleccionables manualmente (por defecto el Tótem en el Hall).
 */
export const ORIGIN_PRESETS: OriginPreset[] = [
  {
    id: "totem-hall",
    floor: "planta0",
    xPct: 56.5,
    yPct: 48.0,
    shortEs: "📍 Tótem Hall",
    shortEn: "📍 Hall Kiosk",
    labelEs: "Hall de entrada (Tótem · Planta Baja)",
    labelEn: "Main Hall (Kiosk · Ground Floor)",
  },
  {
    id: "aula-05",
    floor: "planta0",
    xPct: 94.5,
    yPct: 68.4,
    shortEs: "💻 Aula 0.5",
    shortEn: "💻 Room 0.5",
    labelEs: "Aula 0.5 (Planta Baja)",
    labelEn: "Room 0.5 (Ground Floor)",
  },
  {
    id: "aula-04",
    floor: "planta0",
    xPct: 91.5,
    yPct: 62.8,
    shortEs: "💻 Aula 0.4",
    shortEn: "💻 Room 0.4",
    labelEs: "Aula 0.4 (Planta Baja)",
    labelEn: "Room 0.4 (Ground Floor)",
  },
  {
    id: "biblioteca",
    floor: "planta1",
    xPct: 62.8,
    yPct: 53.4,
    shortEs: "📚 Biblioteca",
    shortEn: "📚 Library",
    labelEs: "Biblioteca (Planta 1)",
    labelEn: "Library (1st Floor)",
  },
];

/**
 * Todos los puntos de interés interiores: servicios con redirección,
 * aulas con horario y despachos de profesorado con tutorías.
 */
export const MAP_MARKERS: MapMarkerDef[] = [
  {
    id: "comedor",
    kind: "service",
    icon: "☕",
    titleEs: "Comedor / Cafetería",
    titleEn: "Dining Hall / Café",
    floor: "sotano",
    xPct: 65.6,
    yPct: 78.1,
    routePoints: [
      [56.5, 48.0],
      [56.5, 68.0],
      [65.6, 68.0],
      [65.6, 78.1],
    ],
    stepsEs: [
      "Salida desde el Aula 0.5 (Planta Baja) hacia el pasillo central.",
      "Baja 1 planta al Sótano por las escaleras y sigue las fotos hasta el Comedor.",
    ],
    stepsEn: [
      "Start from Room 0.5 (Ground Floor) toward the central corridor.",
      "Go down 1 floor to the Basement via stairs and follow the photos to the Dining Hall.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?origen=aula_0_5&destino=comedor",
    targetSection: "comedor",
    photoRoute: {
      originEs: "Aula 0.5 (Planta Baja)",
      originEn: "Room 0.5 (Ground Floor)",
      count: 33,
      basePath: "/rutas/comedor/ruta_comedor_",
      ext: ".jpg",
      stepsPerPhoto: [
        3, 0, 6, 7, 0, 5, 0, 4, 0, 5,
        0, 7, 0, 6, 6, 8, 4, 0, 6, 8,
        0, 3, 7, 8, 0, 4, 6, 0, 5, 5,
        0, 6, 0,
      ],
      turnsPerPhoto: [
        0, 90, 0, 0, 180, 0, 135, 0, 180, 0,
        135, 0, 180, 0, 0, 0, 0, 270, 0, 0,
        180, 0, 0, 0, 270, 0, 0, 0, 0, 0,
        90, 0, 0,
      ],
    },
  },
  {
    id: "secretaria",
    kind: "service",
    icon: "🚪",
    titleEs: "Secretaría",
    titleEn: "Registrar Office",
    floor: "planta0",
    xPct: 62.7,
    yPct: 57.2,
    routePoints: [
      [56.5, 48.0],
      [56.5, 57.2],
      [62.7, 57.2],
    ],
    stepsEs: [
      "Permanece en la Planta Baja desde el Hall de entrada.",
      "Avanza unos metros hacia el mostrador administrativo de Secretaría.",
    ],
    stepsEn: [
      "Stay on the Ground Floor from the main Hall.",
      "Walk a few meters to the Registrar Office counter.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=secretaria",
    targetSection: "secretaria",
  },
  {
    id: "aula-04",
    kind: "classroom",
    icon: "💻",
    titleEs: "Aula 0.4",
    titleEn: "Room 0.4",
    floor: "planta0",
    xPct: 91.5,
    yPct: 62.8,
    routePoints: [
      [56.5, 48.0],
      [76.0, 48.0],
      [76.0, 62.8],
      [91.5, 62.8],
    ],
    stepsEs: [
      "Permanece en la Planta Baja y dirígete hacia el ala este (pasillo 0.x).",
      "Continúa hasta el tramo final del pasillo derecho para entrar al Aula 0.4.",
    ],
    stepsEn: [
      "Stay on the Ground Floor and head to the east wing (0.x corridor).",
      "Continue to the end of the right corridor to enter Room 0.4.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=aula-04",
    classes: [
      {
        time: "09:30 – 11:30",
        subjectEs: "Nuevos Paradigmas de Interacción",
        subjectEn: "New Interaction Paradigms",
        group: "4º GII · Grupo A",
      },
      {
        time: "11:30 – 13:30",
        subjectEs: "Ingeniería del Software",
        subjectEn: "Software Engineering",
        group: "3º GII · Grupo B",
      },
      {
        time: "16:30 – 18:30",
        subjectEs: "Sistemas Distribuidos",
        subjectEn: "Distributed Systems",
        group: "3º GII · Prácticas",
      },
    ],
  },
  {
    id: "aula-05",
    kind: "classroom",
    icon: "💻",
    titleEs: "Aula 0.5",
    titleEn: "Room 0.5",
    floor: "planta0",
    xPct: 94.5,
    yPct: 68.4,
    routePoints: [
      [56.5, 48.0],
      [76.0, 48.0],
      [76.0, 68.4],
      [94.5, 68.4],
    ],
    stepsEs: [
      "Permanece en la Planta Baja y sigue el pasillo hacia el ala este.",
      "El Aula 0.5 se encuentra justo a continuación del Aula 0.4.",
    ],
    stepsEn: [
      "Stay on the Ground Floor and follow the corridor toward the east wing.",
      "Room 0.5 is right next to Room 0.4.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=aula-05",
    classes: [
      {
        time: "08:30 – 10:30",
        subjectEs: "Fundamentos de Programación",
        subjectEn: "Programming Fundamentals",
        group: "1º GII · Grupo C",
      },
      {
        time: "12:30 – 14:30",
        subjectEs: "Arquitectura de Computadores",
        subjectEn: "Computer Architecture",
        group: "2º GII · Grupo A",
      },
    ],
  },
  {
    id: "biblioteca",
    kind: "service",
    icon: "📚",
    titleEs: "Biblioteca",
    titleEn: "Library",
    floor: "planta1",
    xPct: 62.8,
    yPct: 53.4,
    routePoints: [
      [56.5, 48.0],
      [62.8, 48.0],
      [62.8, 53.4],
    ],
    stepsEs: [
      "Sube a la Planta 1 por las escaleras principales o el ascensor del Hall.",
      "Dirígete hacia la zona central-oeste donde está el acceso a la Biblioteca.",
    ],
    stepsEn: [
      "Go up to the 1st Floor using the main stairs or Hall lift.",
      "Head toward the central-west area to find the Library entrance.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=biblioteca",
    targetSection: "biblioteca",
  },
  {
    id: "aula-14",
    kind: "classroom",
    icon: "💻",
    titleEs: "Aula 1.4",
    titleEn: "Room 1.4",
    floor: "planta1",
    xPct: 92.0,
    yPct: 55.3,
    routePoints: [
      [56.5, 48.0],
      [76.0, 48.0],
      [76.0, 55.3],
      [92.0, 55.3],
    ],
    stepsEs: [
      "Sube a la Planta 1 desde el Hall de entrada.",
      "Recorre el pasillo del ala este hasta localizar el Aula 1.4.",
    ],
    stepsEn: [
      "Go up to the 1st Floor from the main Hall.",
      "Walk along the east wing corridor until you reach Room 1.4.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=aula-14",
    classes: [
      {
        time: "10:30 – 12:30",
        subjectEs: "Inteligencia Artificial",
        subjectEn: "Artificial Intelligence",
        group: "3º GII · Grupo A",
      },
      {
        time: "17:30 – 19:30",
        subjectEs: "Diseño de Interfaces",
        subjectEn: "Interface Design",
        group: "4º GII · Optativa",
      },
    ],
  },
  {
    id: "aula-21",
    kind: "classroom",
    icon: "💻",
    titleEs: "Aula 2.1",
    titleEn: "Room 2.1",
    floor: "planta2",
    xPct: 81.3,
    yPct: 36.2,
    routePoints: [
      [56.5, 48.0],
      [72.0, 48.0],
      [72.0, 36.2],
      [81.3, 36.2],
    ],
    stepsEs: [
      "Sube dos plantas hasta la Planta 2 por las escaleras o ascensor.",
      "Gira hacia el ala noreste para llegar al Aula 2.1.",
    ],
    stepsEn: [
      "Go up two levels to the 2nd Floor via stairs or lift.",
      "Turn toward the northeast wing to reach Room 2.1.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=aula-21",
    classes: [
      {
        time: "09:30 – 11:30",
        subjectEs: "Redes de Computadores",
        subjectEn: "Computer Networks",
        group: "2º GITT · Grupo A",
      },
      {
        time: "12:30 – 14:30",
        subjectEs: "Seguridad en Sistemas",
        subjectEn: "Systems Security",
        group: "4º GII · Grupo B",
      },
    ],
  },
  {
    id: "despacho-214",
    kind: "office",
    icon: "👩‍🏫",
    titleEs: "Despacho D-2.14",
    titleEn: "Office D-2.14",
    floor: "planta2",
    xPct: 38.0,
    yPct: 44.0,
    routePoints: [
      [56.5, 48.0],
      [38.0, 48.0],
      [38.0, 44.0],
    ],
    stepsEs: [
      "Sube a la Planta 2 desde el Hall.",
      "Cruza hacia el pasillo de despachos del ala oeste hasta el D-2.14.",
    ],
    stepsEn: [
      "Go up to the 2nd Floor from the Hall.",
      "Walk toward the west wing offices corridor to D-2.14.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=despacho-214",
    officeInfo: {
      professor: "Dra. Elena Morales",
      departmentEs: "Lenguajes y Sistemas Informáticos",
      departmentEn: "Computer Languages & Systems",
      tutoringDays: [1, 3, 5],
      startHour: 10,
      endHour: 13,
      scheduleEs: "Lunes, Miércoles y Viernes · 10:00 – 13:00",
      scheduleEn: "Mon, Wed & Fri · 10:00 – 13:00",
    },
  },
  {
    id: "despacho-408",
    kind: "office",
    icon: "👨‍🏫",
    titleEs: "Despacho D-4.08",
    titleEn: "Office D-4.08",
    floor: "planta4",
    xPct: 44.0,
    yPct: 38.0,
    routePoints: [
      [56.5, 48.0],
      [44.0, 48.0],
      [44.0, 38.0],
    ],
    stepsEs: [
      "Sube a la Planta 4 en ascensor o escaleras.",
      "Gira a la izquierda hacia la zona de departamentos hasta el despacho D-4.08.",
    ],
    stepsEn: [
      "Go up to the 4th Floor by lift or stairs.",
      "Turn left toward the department offices to reach D-4.08.",
    ],
    qrValue: "https://etsiit.ugr.es/mapa/ruta?destino=despacho-408",
    officeInfo: {
      professor: "Dr. Carlos Navarro",
      departmentEs: "Ciencias de la Computación e IA",
      departmentEn: "Computer Science & AI",
      tutoringDays: [1, 2, 4],
      startHour: 16,
      endHour: 20,
      scheduleEs: "Lunes, Martes y Jueves · 16:00 – 20:00",
      scheduleEn: "Mon, Tue & Thu · 16:00 – 20:00",
    },
  },
];

/** Calcula si un profesor está actualmente en horario de tutorías. */
export function isProfessorInOfficeNow(
  info: OfficeInfo,
  now: Date = new Date(),
): boolean {
  const day = now.getDay(); // 0=Dom, 1=Lun..5=Vie
  const hour = now.getHours() + now.getMinutes() / 60;
  return (
    info.tutoringDays.includes(day) &&
    hour >= info.startHour &&
    hour < info.endHour
  );
}
