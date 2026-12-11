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
    /** Nombre del idioma al que se cambia al pulsar (se enseña el otro, no el actual). */
    otherLanguage: string;
    helpLabel: string;
    helpHide: string;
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
    barSelectCategory: string;
    barFilterMode: string;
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
    barSelectMarker: string;
    barZoom: string;
    barSwipeVertical: string;
    indexPanActive: string;
    mapModeActive: string;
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
    barSelectCategory: string;
    barFilterMode: string;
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
    scheduleTitle: string;
    theory: string;
    practice: string;
    professorsTitle: string;
    professorSub: string;
    availableShort: string;
    unavailableShort: string;
    recommendedBookTitle: string;
    libraryFloor: string;
    pinchQr: string;
    qrTitle: string;
    qrSubtitle: string;
    qrClose: string;
    barSwipeH: string;
    barPinch: string;
    barBack: string;
  };
  /** Textos de Profesorado (Ramón). */
  profesoradoUi: {
    changeCourse: string;
    backToProfile: string;
    empty: string;
    office: string;
    department: string;
    tutoringHours: string;
    modality: string;
    research: string;
    subjectsTitle: string;
    availableNow: string;
    unavailableNow: string;
    bookTutoring: string;
    bookTutoringSub: string;
    unavailableSub: string;
    takeMeToOffice: string;
    takeMeToOfficeSub: string;
    selectSlotTitle: string;
    freeSlot: string;
    occupied: string;
    bookedByYou: string;
    modalityInPerson: string;
    modalityOnline: string;
    tuiSummary: (nombre: string, dia: string, hora: string) => string;
    bookedTitle: string;
    bookedHolder: string;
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
      otherLanguage: "English",
      helpLabel: "Ayuda",
      helpHide: "Ocultar ayuda",
    },
    gestures: {
      moveHand: "Mueve la mano abierta para llevar el cursor",
      closeFist: "Señala una tarjeta y mantén para abrirla",
      waveBack: "Saluda con la mano 3 veces para volver al menú",
      fistBadge: "Señala",
      waveDetected: "Volviendo al menú...",
      fistDetected: "Selección activada",
      waveProgress: "Adiós",
      backToMenu: "Volver al menú",
      swipeLanguage: "Mantén 1 dedo: español · 2 dedos: inglés",
      zoomFont: "Separa las palmas para aumentar el texto · júntalas para reducirlo",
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
      barSwipeH: "Desliza la palma a los lados para cambiar de pregunta",
      barSelectCategory: "Señala los filtros y mantén 1–5 dedos para elegir",
      barFilterMode: "Mantén 1–5 dedos para elegir categoría · desliza la palma abierta a la izquierda para salir",
      barPinch: "Haz pinza con pulgar e índice para abrir o cerrar el QR",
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
      barSelectMarker: "Mantén la palma abierta sobre la etiqueta",
      barZoom: "Separa o junta las manos para acercar o alejar",
      barSwipeVertical: "Desliza la palma arriba o abajo para cambiar de planta",
      indexPanActive: "Moviendo mapa",
      mapModeActive: "DENTRO DEL MAPA",
      barIndexPan: "Desliza el índice para mover el mapa",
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
      barSwipeH: "Desliza la palma a los lados para cambiar de actividad",
      barSelectCategory: "Señala los filtros y mantén 1–5 dedos para elegir",
      barFilterMode: "Mantén 1–5 dedos para elegir categoría · desliza la palma abierta a la izquierda para salir",
      barPinch: "Haz pinza con pulgar e índice para abrir o cerrar el QR",
    },
    ruletaUi: {
      selectDegreeTitle: "Elige una titulación",
      selectDegreeHint: "Señala con el dedo y mantén para continuar",
      coursesCount: "{n} cursos",
      changeDegree: "Cambiar titulación",
      wheelTitle: "Selecciona el curso",
      wheelHint: "Gira la mano en círculo para rotar la ruleta y señala el centro para entrar",
      courseLabel: "{n}º Curso",
      enterCourse: "Entrar",
      fistToEnter: "Señala para entrar",
    },
    asignaturasUi: {
      changeCourse: "Cambiar curso",
      empty: "No hay asignaturas registradas para este curso",
      semester: "Cuatrimestre {n}",
      ects: "{n} ECTS",
      obligatoria: "Obligatoria",
      optativa: "Optativa",
      scheduleTitle: "Horario semanal de clases",
      theory: "Teoría",
      practice: "Prácticas",
      professorsTitle: "Profesorado de la asignatura",
      professorSub: "Pulsa para ver ficha y tutorías",
      availableShort: "En despacho",
      unavailableShort: "Fuera",
      recommendedBookTitle: "Bibliografía recomendada en Biblioteca",
      libraryFloor: "Planta {p} · Estantería {e}",
      pinchQr: "Haz la pinza para desplegar el QR de la guía docente",
      qrTitle: "Guía docente oficial",
      qrSubtitle: "Escanéalo con el móvil para abrir la guía docente",
      qrClose: "Pinza otra vez para cerrar",
      barSwipeH: "Desliza la palma a los lados para cambiar de asignatura",
      barPinch: "Haz pinza con pulgar e índice para ver la guía QR",
      barBack: "Desliza ambas manos a la izquierda para volver",
    },
    profesoradoUi: {
      changeCourse: "Cambiar curso",
      backToProfile: "Volver a la ficha",
      empty: "No hay profesorado registrado para este curso",
      office: "Despacho",
      department: "Departamento",
      tutoringHours: "Horario de tutorías",
      modality: "Modalidad",
      research: "Área de investigación",
      subjectsTitle: "Docencia destacada",
      availableNow: "Disponible en despacho ahora",
      unavailableNow: "No disponible en despacho ahora",
      bookTutoring: "Reservar tutoría",
      bookTutoringSub: "Elige día y hora con tu TUI",
      unavailableSub: "Solo disponible en horario de atención",
      takeMeToOffice: "Llévame al despacho",
      takeMeToOfficeSub: "Ver ruta guiada en el mapa",
      selectSlotTitle: "Elige un tramo horario esta semana",
      freeSlot: "Libre · Pulsa para confirmar con TUI",
      occupied: "Ocupado",
      bookedByYou: "Reservada",
      modalityInPerson: "Presencial",
      modalityOnline: "Online",
      tuiSummary: (nombre, dia, hora) => `Tutoría con ${nombre} · ${dia} ${hora}`,
      bookedTitle: "¡Tutoría confirmada!",
      bookedHolder: "Titular TUI: {titular}",
      bookedBack: "Volver a la ficha",
      barSwipeH: "Desliza la palma a los lados para cambiar de profesor",
      barFist: "Señala una ficha y mantén para seleccionarla",
      barBack: "Desliza ambas manos a la izquierda para volver",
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
      otherLanguage: "Español",
      helpLabel: "Help",
      helpHide: "Hide help",
    },
    gestures: {
      moveHand: "Move your open hand to steer the cursor",
      closeFist: "Point at a card and hold to open it",
      waveBack: "Wave 3 times to return to the menu",
      fistBadge: "Point",
      waveDetected: "Returning to menu...",
      fistDetected: "Selection triggered",
      waveProgress: "Wave",
      backToMenu: "Back to menu",
      swipeLanguage: "Hold 1 finger: Spanish · 2 fingers: English",
      zoomFont: "Move your palms apart to enlarge text · together to reduce it",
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
      barSwipeH: "Swipe your palm sideways to change question",
      barSelectCategory: "Point at the filters and hold 1–5 fingers to choose",
      barFilterMode: "Hold 1–5 fingers to choose a category · swipe your open palm left to exit",
      barPinch: "Pinch your thumb and index finger to open or close the QR",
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
      barSelectMarker: "Hold your open palm over the label",
      barZoom: "Move your hands apart or together to zoom",
      barSwipeVertical: "Swipe your palm up or down to change floors",
      indexPanActive: "Panning map",
      mapModeActive: "INSIDE THE MAP",
      barIndexPan: "Drag with your index finger to move the map",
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
      barSwipeH: "Swipe your palm sideways to change activity",
      barSelectCategory: "Point at the filters and hold 1–5 fingers to choose",
      barFilterMode: "Hold 1–5 fingers to choose a category · swipe your open palm left to exit",
      barPinch: "Pinch your thumb and index finger to open or close the QR",
    },
    ruletaUi: {
      selectDegreeTitle: "Choose a degree",
      selectDegreeHint: "Point with your finger and hold to continue",
      coursesCount: "{n} years",
      changeDegree: "Change degree",
      wheelTitle: "Select academic year",
      wheelHint: "Move your hand in a circle to spin the wheel and point at the centre to enter",
      courseLabel: "Year {n}",
      enterCourse: "Enter",
      fistToEnter: "Point to enter",
    },
    asignaturasUi: {
      changeCourse: "Change year",
      empty: "No courses registered for this year",
      semester: "Semester {n}",
      ects: "{n} ECTS",
      obligatoria: "Mandatory",
      optativa: "Elective",
      scheduleTitle: "Weekly class schedule",
      theory: "Lectures",
      practice: "Lab / Practice",
      professorsTitle: "Course faculty",
      professorSub: "Select to view profile & tutoring",
      availableShort: "In office",
      unavailableShort: "Away",
      recommendedBookTitle: "Recommended reading in Library",
      libraryFloor: "Floor {p} · Shelf {e}",
      pinchQr: "Pinch to display the official syllabus QR code",
      qrTitle: "Official course syllabus",
      qrSubtitle: "Scan with your phone to open the syllabus",
      qrClose: "Pinch again to close",
      barSwipeH: "Swipe your palm sideways to change subject",
      barPinch: "Pinch your thumb and index finger for the syllabus QR",
      barBack: "Swipe both hands left to go back",
    },
    profesoradoUi: {
      changeCourse: "Change year",
      backToProfile: "Back to profile",
      empty: "No faculty registered for this year",
      office: "Office",
      department: "Department",
      tutoringHours: "Office hours",
      modality: "Format",
      research: "Research area",
      subjectsTitle: "Key courses",
      availableNow: "Available in office now",
      unavailableNow: "Unavailable in office now",
      bookTutoring: "Book tutoring",
      bookTutoringSub: "Pick a day & time with your TUI",
      unavailableSub: "Only available during office hours",
      takeMeToOffice: "Take me to office",
      takeMeToOfficeSub: "View guided route on map",
      selectSlotTitle: "Choose an available slot this week",
      freeSlot: "Available · Select to confirm with TUI",
      occupied: "Booked",
      bookedByYou: "Booked",
      modalityInPerson: "In person",
      modalityOnline: "Online",
      tuiSummary: (nombre, dia, hora) => `Tutoring with ${nombre} · ${dia} ${hora}`,
      bookedTitle: "Tutoring confirmed!",
      bookedHolder: "TUI holder: {titular}",
      bookedBack: "Back to profile",
      barSwipeH: "Swipe your palm sideways to change professor",
      barFist: "Point at a profile and hold to select it",
      barBack: "Swipe both hands left to go back",
    },
  },
};
