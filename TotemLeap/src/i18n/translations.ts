export type Language = "es" | "en";
export type FontScale = "normal" | "large" | "xlarge";

export type SectionId =
  | "actividades"
  | "biblioteca"
  | "mapa"
  | "profesorado"
  | "asignaturas"
  | "secretaria"
  | "comedor"
  | "faq";

export interface NewsSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  qrLabel: string;
  qrValue: string;
}

/** Textos mínimos de cada sección: título visible en la tarjeta y placeholder temporal. */
export interface SectionTranslation {
  title: string;
  subtitle: string;
  placeholderText: string;
}

export interface TranslationDictionary {
  brandSubtitle: string;
  accessibility: {
    languageLabel: string;
    fontScaleLabel: string;
    fontScaleNames: Record<FontScale, string>;
    sensorConnected: string;
    sensorWaiting: string;
    sensorSimulated: string;
  };
  gestures: {
    moveHand: string;
    closeFist: string;
    waveBack: string;
    fistBadge: string;
    waveDetected: string;
    fistDetected: string;
    waveProgress: string;
    backToMenu: string;
  };
  simulator: {
    title: string;
    statusConnected: string;
    statusDisconnected: string;
    handsLabel: string;
    toggleLabel: string;
    hint: string;
    simulateFist: string;
    simulateWave: string;
    simulatePinch: string;
    simulateSwipeLeft: string;
    simulateSwipeRight: string;
  };
  newsSlides: NewsSlide[];
  sections: Record<SectionId, SectionTranslation>;
  mapUi: {
    totemHere: string;
    stairsHere: string;
    quickDestinations: string;
    noMarkersFloor: string;
    originLabel: string;
    originValue: string;
    destinationLabel: string;
    cancelRoute: string;
    qrTitle: string;
    qrSubtitle: string;
    zoomIn: string;
    zoomOut: string;
    zoomReset: string;
    pinchOpenSchedule: string;
    pinchOpenOffice: string;
    pinchGoSection: string;
    closeDetail: string;
    classroomScheduleTitle: string;
    officeProfessorLabel: string;
    officeDeptLabel: string;
    officeTutoringLabel: string;
    officeInNow: string;
    officeOutNow: string;
    barFist: string;
    barPinch: string;
    barZoom: string;
    barSwipeVertical: string;
    photoStepLabel: string;
    photoPrev: string;
    photoNext: string;
    photoWalkSteps: string;
    photoTurn: string;
    photoArrived: string;
    originSelectorLabel: string;
    youAreHere: string;
  };
  /** Textos del Tablón de actividades (Miguel). */
  activitiesUi: {
    filters: {
      todas: string;
      charlas: string;
      talleres: string;
      cursos: string;
      deportes: string;
    };
    viewing: string;
    today: string;
    tomorrow: string;
    placesLeft: string;
    full: string;
    noLimit: string;
    credits: string;
    pinchQr: string;
    qrTitle: string;
    qrHow: string;
    qrClose: string;
    empty: string;
    previous: string;
    next: string;
    barArrows: string;
    barSwipeV: string;
    barPinch: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  es: {
    brandSubtitle: "TÓTEM INTERACTIVO",
    accessibility: {
      languageLabel: "Cambiar idioma",
      fontScaleLabel: "Tamaño de letra",
      fontScaleNames: {
        normal: "Normal",
        large: "Grande",
        xlarge: "Muy grande",
      },
      sensorConnected: "Leap conectado",
      sensorWaiting: "Esperando Leap",
      sensorSimulated: "Modo simulación",
    },
    gestures: {
      moveHand: "Mueve la mano para elegir",
      closeFist: "Cierra el puño para entrar",
      waveBack: "Adiós para volver al menú",
      fistBadge: "Puño",
      waveDetected: "Volviendo al menú...",
      fistDetected: "Selección activada",
      waveProgress: "Adiós",
      backToMenu: "Volver al menú",
    },
    simulator: {
      title: "Estado Leap Motion",
      statusConnected: "Conectado (puerto 6437)",
      statusDisconnected: "Sin sensor físico",
      handsLabel: "Manos",
      toggleLabel: "Simular mano con ratón",
      hint: "Atajos: F = Puño · W = Adiós ×3 · P = Pellizco · ← → = Barrido 2 manos",
      simulateFist: "Simular Puño (F)",
      simulateWave: "Simular Adiós ×3 (W)",
      simulatePinch: "Simular Pellizco (P)",
      simulateSwipeLeft: "Barrido ← (flecha izq.)",
      simulateSwipeRight: "Barrido → (flecha dcha.)",
    },
    newsSlides: [
      {
        id: "gamejam",
        badge: "NOTICIAS",
        title: "GameJam ETSIIT: ¡crea videojuegos en la UGR!",
        subtitle: "Fin de semana de creatividad y desarrollo · Inscríbete ya",
        qrLabel: "Escanea",
        qrValue: "https://etsiit.ugr.es/gamejam",
      },
      {
        id: "hackaton",
        badge: "EVENTOS",
        title: "Jornadas de Software Libre e IA en la ETSIIT",
        subtitle: "Charlas abiertas y talleres prácticos en el Salón de Actos",
        qrLabel: "Escanea",
        qrValue: "https://etsiit.ugr.es/jornadas",
      },
      {
        id: "becas",
        badge: "AVISOS",
        title: "Abierto el plazo de prácticas en empresa 2026/27",
        subtitle: "Consulta ofertas disponibles y fechas clave en Secretaría",
        qrLabel: "Escanea",
        qrValue: "https://etsiit.ugr.es/practicas",
      },
    ],
    sections: {
      actividades: {
        title: "Tablón de actividades",
        subtitle: "Eventos, talleres y charlas de hoy",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      biblioteca: {
        title: "Biblioteca",
        subtitle: "Reserva aula de estudio y libros destacados",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      mapa: {
        title: "Mapa",
        subtitle: "Modelo 3D, plantas y rutas guiadas",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      profesorado: {
        title: "Profesorado",
        subtitle: "Fichas, disponibilidad y tutorías",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      asignaturas: {
        title: "Asignaturas",
        subtitle: "Busca por grado y curso",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      secretaria: {
        title: "Secretaría",
        subtitle: "Pide cita y consulta trámites",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      comedor: {
        title: "Comedor",
        subtitle: "Menú semanal y opción vegetariana",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
      faq: {
        title: "Preguntas frecuentes",
        subtitle: "Respuestas rápidas a lo más común",
        placeholderText: "Contenido en desarrollo por el equipo.",
      },
    },
    mapUi: {
      totemHere: "Tótem (Hall)",
      stairsHere: "Escaleras / Ascensor",
      quickDestinations: "Puntos de interés",
      noMarkersFloor: "Sin puntos destacados en esta planta",
      originLabel: "Estás en",
      originValue: "Hall de entrada (Tótem · Planta Baja)",
      destinationLabel: "Destino",
      cancelRoute: "Quitar guía",
      qrTitle: "Llévate la ruta",
      qrSubtitle: "Escanea el QR",
      zoomIn: "Acercar",
      zoomOut: "Alejar",
      zoomReset: "Encajar",
      pinchOpenSchedule: "Pinza: ver horario",
      pinchOpenOffice: "Pinza: ver tutorías",
      pinchGoSection: "Abrir sección →",
      closeDetail: "Cerrar ficha",
      classroomScheduleTitle: "Clases de hoy en el aula",
      officeProfessorLabel: "Profesor/a",
      officeDeptLabel: "Departamento",
      officeTutoringLabel: "Horario de tutorías",
      officeInNow: "En despacho ahora",
      officeOutNow: "Fuera de tutorías ahora",
      barFist: "Puño: iniciar guía",
      barPinch: "Pinza: ver ficha",
      barZoom: "2 manos ↔: zoom",
      barSwipeVertical: "Palma ↕: planta",
      photoStepLabel: "Paso",
      photoPrev: "← Anterior",
      photoNext: "Siguiente →",
      photoWalkSteps: "Avanza",
      photoTurn: "Gira rumbo",
      photoArrived: "¡Has llegado al destino!",
      originSelectorLabel: "Tu ubicación:",
      youAreHere: "Estás aquí",
    },
    activitiesUi: {
      filters: {
        todas: "Todas",
        charlas: "Charlas",
        talleres: "Talleres",
        cursos: "Cursos",
        deportes: "Deportes",
      },
      viewing: "Estás viendo:",
      today: "Hoy",
      tomorrow: "Mañana",
      placesLeft: "Quedan {n} plazas",
      full: "Completo",
      noLimit: "Entrada libre",
      credits: "créditos AbiertaUGR",
      pinchQr: "Haz la pinza para ver el QR y apuntarte desde el móvil",
      qrTitle: "Escanéalo con tu móvil",
      qrHow: "ETSIIT Go → Actividades → Escanear",
      qrClose: "Pinza otra vez para cerrar",
      empty: "No hay actividades en este filtro",
      previous: "Actividad anterior",
      next: "Actividad siguiente",
      barArrows: "Puño en ‹ ›: cartel",
      barSwipeV: "Palma ↕: filtro",
      barPinch: "Pinza: QR",
    },
  },
  en: {
    brandSubtitle: "INTERACTIVE KIOSK",
    accessibility: {
      languageLabel: "Switch language",
      fontScaleLabel: "Text size",
      fontScaleNames: {
        normal: "Normal",
        large: "Large",
        xlarge: "Extra large",
      },
      sensorConnected: "Leap connected",
      sensorWaiting: "Waiting for Leap",
      sensorSimulated: "Simulation mode",
    },
    gestures: {
      moveHand: "Move hand to choose",
      closeFist: "Close fist to enter",
      waveBack: "Wave to return to menu",
      fistBadge: "Fist",
      waveDetected: "Returning to menu...",
      fistDetected: "Selection triggered",
      waveProgress: "Wave",
      backToMenu: "Back to menu",
    },
    simulator: {
      title: "Leap Motion Status",
      statusConnected: "Connected (port 6437)",
      statusDisconnected: "No physical sensor",
      handsLabel: "Hands",
      toggleLabel: "Simulate hand with mouse",
      hint: "Shortcuts: F = Fist · W = Wave ×3 · P = Pinch · ← → = Two-hand swipe",
      simulateFist: "Simulate Fist (F)",
      simulateWave: "Simulate Wave ×3 (W)",
      simulatePinch: "Simulate Pinch (P)",
      simulateSwipeLeft: "Swipe ← (left arrow)",
      simulateSwipeRight: "Swipe → (right arrow)",
    },
    newsSlides: [
      {
        id: "gamejam",
        badge: "NEWS",
        title: "ETSIIT GameJam: build video games at UGR!",
        subtitle: "Weekend of creativity & development · Register now",
        qrLabel: "Scan QR",
        qrValue: "https://etsiit.ugr.es/gamejam",
      },
      {
        id: "hackaton",
        badge: "EVENTS",
        title: "Open Source & AI Symposium at ETSIIT",
        subtitle: "Open talks and hands-on workshops at the Main Hall",
        qrLabel: "Scan QR",
        qrValue: "https://etsiit.ugr.es/jornadas",
      },
      {
        id: "becas",
        badge: "NOTICES",
        title: "2026/27 Company Internships now open",
        subtitle: "Check available positions and deadlines at Registrar Office",
        qrLabel: "Scan QR",
        qrValue: "https://etsiit.ugr.es/practicas",
      },
    ],
    sections: {
      actividades: {
        title: "Activity Board",
        subtitle: "Today's events, workshops and talks",
        placeholderText: "Content under development by the team.",
      },
      biblioteca: {
        title: "Library",
        subtitle: "Book study rooms and featured books",
        placeholderText: "Content under development by the team.",
      },
      mapa: {
        title: "Campus Map",
        subtitle: "3D model, floors and guided routes",
        placeholderText: "Content under development by the team.",
      },
      profesorado: {
        title: "Faculty",
        subtitle: "Profiles, availability and office hours",
        placeholderText: "Content under development by the team.",
      },
      asignaturas: {
        title: "Courses",
        subtitle: "Search by degree and academic year",
        placeholderText: "Content under development by the team.",
      },
      secretaria: {
        title: "Secretary  Office",
        subtitle: "Book an appointment and check procedures",
        placeholderText: "Content under development by the team.",
      },
      comedor: {
        title: "Dining Hall",
        subtitle: "Weekly menu and vegetarian option",
        placeholderText: "Content under development by the team.",
      },
      faq: {
        title: "FAQ",
        subtitle: "Quick answers to common questions",
        placeholderText: "Content under development by the team.",
      },
    },
    mapUi: {
      totemHere: "Kiosk (Hall)",
      stairsHere: "Stairs / Lift",
      quickDestinations: "Points of interest",
      noMarkersFloor: "No highlighted points on this floor",
      originLabel: "You are at",
      originValue: "Main Hall (Kiosk · Ground Floor)",
      destinationLabel: "Destination",
      cancelRoute: "Clear guide",
      qrTitle: "Take route",
      qrSubtitle: "Scan QR",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomReset: "Fit",
      pinchOpenSchedule: "Pinch: view classes",
      pinchOpenOffice: "Pinch: view tutoring",
      pinchGoSection: "Open section →",
      closeDetail: "Close card",
      classroomScheduleTitle: "Today's classes in this room",
      officeProfessorLabel: "Professor",
      officeDeptLabel: "Department",
      officeTutoringLabel: "Office hours",
      officeInNow: "In office now",
      officeOutNow: "Outside office hours",
      barFist: "Fist: start guide",
      barPinch: "Pinch: view details",
      barZoom: "2 hands ↔: zoom",
      barSwipeVertical: "Palm ↕: floor",
      photoStepLabel: "Step",
      photoPrev: "← Prev",
      photoNext: "Next →",
      photoWalkSteps: "Walk",
      photoTurn: "Turn",
      photoArrived: "You have arrived!",
      originSelectorLabel: "Your location:",
      youAreHere: "You are here",
    },
    activitiesUi: {
      filters: {
        todas: "All",
        charlas: "Talks",
        talleres: "Workshops",
        cursos: "Courses",
        deportes: "Sports",
      },
      viewing: "You are viewing:",
      today: "Today",
      tomorrow: "Tomorrow",
      placesLeft: "{n} places left",
      full: "Full",
      noLimit: "Free entry",
      credits: "AbiertaUGR credits",
      pinchQr: "Pinch to see the QR and sign up from your phone",
      qrTitle: "Scan it with your phone",
      qrHow: "ETSIIT Go → Activities → Scan",
      qrClose: "Pinch again to close",
      empty: "No activities in this filter",
      previous: "Previous activity",
      next: "Next activity",
      barArrows: "Fist on ‹ ›: poster",
      barSwipeV: "Palm ↕: filter",
      barPinch: "Pinch: QR",
    },
  },
};
