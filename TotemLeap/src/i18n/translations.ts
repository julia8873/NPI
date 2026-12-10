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
    swipeLanguage: string;
    zoomFont: string;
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
    simulateZoomIn: string;
    previewScreensaver: string;
  };
  faqUi: {
    categories: {
      todas: string;
      ti: string;
      tramites: string;
      biblioteca: string;
      campus: string;
    };
    viewing: string;
    questionCounter: string;
    openRelated: string;
    pinchQr: string;
    qrTitle: string;
    qrHelp: string;
    previous: string;
    next: string;
    empty: string;
    barSwipeH: string;
    barSwipeV: string;
    barPinch: string;
  };
  screensaverUi: {
    standbyBadge: string;
    headline: string;
    newsHeading: string;
    activitiesHeading: string;
    activityBadge: string;
    wakeHint: string;
    today: string;
    tomorrow: string;
    noLimit: string;
    placesLeft: string;
    full: string;
  };
  newsSlides: NewsSlide[];
  sections: Record<SectionId, SectionTranslation>;
  mapUi: {
    totemHere: string;
    stairsHere: string;
    quickDestinations: string;
    noMarkersFloor: string;
    zoomIn: string;
    zoomOut: string;
    zoomReset: string;
    closeDetail: string;
    qrTitle: string;
    qrSubtitle: string;
    classroomScheduleTitle: string;
    officeProfessorLabel: string;
    officeDeptLabel: string;
    officeTutoringLabel: string;
    officeInNow: string;
    officeOutNow: string;
    openSection: string;
    barSelectFist: string;
    barZoom: string;
    barSwipeVertical: string;
    indexPanActive: string;
    barIndexPan: string;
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
    takeMe: string;
    qrTitle: string;
    qrHow: string;
    qrClose: string;
    empty: string;
    previous: string;
    next: string;
    barSwipeH: string;
    barSwipeV: string;
    barPinch: string;
  };
  /** Textos de la ruleta compartida de grados y cursos (Ramón). */
  ruletaUi: {
    selectDegreeTitle: string;
    selectDegreeHint: string;
    coursesCount: string;
    changeDegree: string;
    wheelTitle: string;
    wheelHint: string;
    courseLabel: string;
    enterCourse: string;
    fistToEnter: string;
  };
  /** Textos de Asignaturas (Ramón). */
  asignaturasUi: {
    changeCourse: string;
    empty: string;
    semester: string;
    ects: string;
    obligatoria: string;
    optativa: string;
    pinchQr: string;
    qrTitle: string;
    qrClose: string;
    barSwipeH: string;
    barPinch: string;
    barBack: string;
  };
  /** Textos de Profesorado (Ramón). */
  profesoradoUi: {
    changeCourse: string;
    empty: string;
    office: string;
    tutoringHours: string;
    availableNow: string;
    unavailableNow: string;
    bookTutoring: string;
    takeMeToOffice: string;
    selectSlotTitle: string;
    occupied: string;
    nfcTitle: string;
    nfcSubtitle: string;
    nfcSimulate: string;
    nfcCancel: string;
    bookedTitle: string;
    bookedBack: string;
    barSwipeH: string;
    barFist: string;
    barBack: string;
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
      swipeLanguage: "1 dedo: español · 2 dedos: inglés",
      zoomFont: "2 manos ↔: letra",
    },
    simulator: {
      title: "Estado Leap Motion",
      statusConnected: "Conectado (puerto 6437)",
      statusDisconnected: "Sin sensor físico",
      handsLabel: "Manos",
      toggleLabel: "Simular mano con ratón",
      hint: "Atajos: F = Puño · W = Adiós ×3 · P = Pellizco · A D = Barrido 1 mano · ← → = Barrido 2 manos · 1 = Español · 2 = Inglés · + = Aumentar letra",
      simulateFist: "Simular Puño (F)",
      simulateWave: "Simular Adiós ×3 (W)",
      simulatePinch: "Simular Pellizco (P)",
      simulateSwipeLeft: "Barrido ← (flecha izq.)",
      simulateSwipeRight: "Barrido → (flecha dcha.)",
      simulateZoomIn: "Aumentar letra (+)",
      previewScreensaver: "Probar salvapantallas",
    },
    faqUi: {
      categories: {
        todas: "Todas",
        ti: "WiFi y TI",
        tramites: "Secretaría",
        biblioteca: "Biblioteca",
        campus: "Campus",
      },
      viewing: "Tema:",
      questionCounter: "Pregunta {n} de {total}",
      openRelated: "Ir a {section} →",
      pinchQr: "Haz la pinza para ver el QR con el enlace oficial",
      qrTitle: "Enlace e información oficial",
      qrHelp: "Escanea el código con tu móvil para abrir la página",
      previous: "Pregunta anterior",
      next: "Siguiente pregunta",
      empty: "No hay preguntas en esta categoría",
      barSwipeH: "Palma ↔: pregunta",
      barSwipeV: "Palma ↕: tema",
      barPinch: "Pinza: enlace QR",
    },
    screensaverUi: {
      standbyBadge: "En espera · Noticias y actividades",
      headline: "Actualidad y agenda ETSIIT",
      newsHeading: "Noticias destacadas",
      activitiesHeading: "Próximas actividades",
      activityBadge: "Actividad",
      wakeHint: "Acerca tu mano al sensor Leap Motion (o toca la pantalla) para ir al menú",
      today: "Hoy",
      tomorrow: "Mañana",
      noLimit: "Entrada libre",
      placesLeft: "{n} plazas",
      full: "Completo",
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
      zoomIn: "Acercar",
      zoomOut: "Alejar",
      zoomReset: "Encajar",
      closeDetail: "Cerrar",
      qrTitle: "Ver en móvil",
      qrSubtitle: "Escanea el QR",
      classroomScheduleTitle: "Clases de hoy en el aula",
      officeProfessorLabel: "Profesor/a",
      officeDeptLabel: "Departamento",
      officeTutoringLabel: "Horario de tutorías",
      officeInNow: "En despacho ahora",
      officeOutNow: "Fuera de tutorías ahora",
      openSection: "Abrir sección →",
      barSelectFist: "Puño: seleccionar",
      barZoom: "2 manos ↔: zoom",
      barSwipeVertical: "Palma ↕: planta",
      indexPanActive: "Moviendo mapa",
      barIndexPan: "Índice: mover mapa",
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
      takeMe: "Llévame a {lugar}",
      qrTitle: "Escanéalo con tu móvil",
      qrHow: "ETSIIT Go → Actividades → Escanear",
      qrClose: "Pinza otra vez para cerrar",
      empty: "No hay actividades en este filtro",
      previous: "Actividad anterior",
      next: "Actividad siguiente",
      barSwipeH: "Palma ↔: cartel",
      barSwipeV: "Palma ↕: filtro",
      barPinch: "Pinza: QR",
    },
    ruletaUi: {
      selectDegreeTitle: "Elige una titulación",
      selectDegreeHint: "Señala con la mano y cierra el puño para continuar",
      coursesCount: "{n} cursos",
      changeDegree: "Cambiar titulación",
      wheelTitle: "Selecciona el curso",
      wheelHint: "Gira la mano en círculo para rotar la ruleta y cierra el puño para entrar",
      courseLabel: "{n}º Curso",
      enterCourse: "Entrar",
      fistToEnter: "Puño para entrar",
    },
    asignaturasUi: {
      changeCourse: "Cambiar curso",
      empty: "No hay asignaturas registradas para este curso",
      semester: "Cuatrimestre {n}",
      ects: "{n} ECTS",
      obligatoria: "Obligatoria",
      optativa: "Optativa",
      pinchQr: "Haz la pinza para ver el QR de la guía docente",
      qrTitle: "Guía docente",
      qrClose: "Pinza otra vez para cerrar",
      barSwipeH: "Palma ↔: asignatura",
      barPinch: "Pinza: guía QR",
      barBack: "2 manos ←: atrás",
    },
    profesoradoUi: {
      changeCourse: "Cambiar curso",
      empty: "No hay profesorado registrado para este curso",
      office: "Despacho",
      tutoringHours: "Horario de tutorías",
      availableNow: "Disponible en despacho ahora",
      unavailableNow: "No disponible ahora",
      bookTutoring: "Reservar tutoría",
      takeMeToOffice: "Llévame al despacho",
      selectSlotTitle: "Elige un tramo horario esta semana",
      occupied: "Ocupado",
      nfcTitle: "Confirma con tu TUI",
      nfcSubtitle: "Acerca tu tarjeta universitaria al lector NFC junto a la pantalla",
      nfcSimulate: "Simular lectura TUI",
      nfcCancel: "Cancelar",
      bookedTitle: "¡Tutoría reservada!",
      bookedBack: "Volver a la ficha",
      barSwipeH: "Palma ↔: profesor",
      barFist: "Puño: seleccionar",
      barBack: "2 manos ←: atrás",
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
      swipeLanguage: "1 finger: Spanish · 2 fingers: English",
      zoomFont: "2 hands ↔: text size",
    },
    simulator: {
      title: "Leap Motion Status",
      statusConnected: "Connected (port 6437)",
      statusDisconnected: "No physical sensor",
      handsLabel: "Hands",
      toggleLabel: "Simulate hand with mouse",
      hint: "Shortcuts: F = Fist · W = Wave ×3 · P = Pinch · A D = One-hand swipe · ← → = Two-hand swipe · 1 = Spanish · 2 = English · + = Larger text",
      simulateFist: "Simulate Fist (F)",
      simulateWave: "Simulate Wave ×3 (W)",
      simulatePinch: "Simulate Pinch (P)",
      simulateSwipeLeft: "Swipe ← (left arrow)",
      simulateSwipeRight: "Swipe → (right arrow)",
      simulateZoomIn: "Increase text (+)",
      previewScreensaver: "Preview screensaver",
    },
    faqUi: {
      categories: {
        todas: "All",
        ti: "WiFi & IT",
        tramites: "Registrar",
        biblioteca: "Library",
        campus: "Campus",
      },
      viewing: "Topic:",
      questionCounter: "Question {n} of {total}",
      openRelated: "Open {section} →",
      pinchQr: "Pinch to view the official link QR code",
      qrTitle: "Official link & info",
      qrHelp: "Scan this code with your phone to open the page",
      previous: "Previous question",
      next: "Next question",
      empty: "No questions in this category",
      barSwipeH: "Palm ↔: question",
      barSwipeV: "Palm ↕: topic",
      barPinch: "Pinch: link QR",
    },
    screensaverUi: {
      standbyBadge: "Standby · News & activities",
      headline: "ETSIIT News & Events",
      newsHeading: "Featured news",
      activitiesHeading: "Upcoming activities",
      activityBadge: "Activity",
      wakeHint: "Place your hand over the Leap Motion sensor (or tap screen) to open the menu",
      today: "Today",
      tomorrow: "Tomorrow",
      noLimit: "Free entry",
      placesLeft: "{n} spots",
      full: "Full",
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
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomReset: "Fit",
      closeDetail: "Close",
      qrTitle: "Open on mobile",
      qrSubtitle: "Scan QR",
      classroomScheduleTitle: "Today's classes in this room",
      officeProfessorLabel: "Professor",
      officeDeptLabel: "Department",
      officeTutoringLabel: "Office hours",
      officeInNow: "In office now",
      officeOutNow: "Outside office hours",
      openSection: "Open section →",
      barSelectFist: "Fist: select",
      barZoom: "2 hands ↔: zoom",
      barSwipeVertical: "Palm ↕: floor",
      indexPanActive: "Panning map",
      barIndexPan: "Index: pan map",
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
      takeMe: "Take me to {lugar}",
      qrTitle: "Scan it with your phone",
      qrHow: "ETSIIT Go → Activities → Scan",
      qrClose: "Pinch again to close",
      empty: "No activities in this filter",
      previous: "Previous activity",
      next: "Next activity",
      barSwipeH: "Palm ↔: poster",
      barSwipeV: "Palm ↕: filter",
      barPinch: "Pinch: QR",
    },
    ruletaUi: {
      selectDegreeTitle: "Choose a degree",
      selectDegreeHint: "Point with your hand and close your fist to continue",
      coursesCount: "{n} years",
      changeDegree: "Change degree",
      wheelTitle: "Select academic year",
      wheelHint: "Move your hand in a circle to spin the wheel and close your fist to enter",
      courseLabel: "Year {n}",
      enterCourse: "Enter",
      fistToEnter: "Fist to enter",
    },
    asignaturasUi: {
      changeCourse: "Change year",
      empty: "No courses registered for this year",
      semester: "Semester {n}",
      ects: "{n} ECTS",
      obligatoria: "Mandatory",
      optativa: "Elective",
      pinchQr: "Pinch to view the syllabus QR code",
      qrTitle: "Course syllabus",
      qrClose: "Pinch again to close",
      barSwipeH: "Palm ↔: subject",
      barPinch: "Pinch: syllabus QR",
      barBack: "2 hands ←: back",
    },
    profesoradoUi: {
      changeCourse: "Change year",
      empty: "No faculty registered for this year",
      office: "Office",
      tutoringHours: "Office hours",
      availableNow: "Available in office now",
      unavailableNow: "Unavailable now",
      bookTutoring: "Book tutoring",
      takeMeToOffice: "Take me to office",
      selectSlotTitle: "Choose an available slot this week",
      occupied: "Booked",
      nfcTitle: "Confirm with your TUI",
      nfcSubtitle: "Hold your university card near the NFC reader next to the screen",
      nfcSimulate: "Simulate TUI scan",
      nfcCancel: "Cancel",
      bookedTitle: "Tutoring booked!",
      bookedBack: "Back to profile",
      barSwipeH: "Palm ↔: professor",
      barFist: "Fist: select",
      barBack: "2 hands ←: back",
    },
  },
};
