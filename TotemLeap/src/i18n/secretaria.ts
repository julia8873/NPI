import { desdeIso } from "../data/simulacion";
import type { Language } from "./translations";

/** Textos de la sección Secretaria. */
export interface TextosSecretaria {
  pideCita: string;
  subtituloCita: string;
  pistaElegir: string;
  pistaSinTui: string;
  mantenPrimerHueco: string;
  semanaLlena: string;
  huecoYaNoLibre: string;
  ventanillaAbierta: string;
  ventanillaCerrada: string;
  horario: (apertura: string, cierre: string) => string;
  hoyNoAbre: string;
  esperando: (personas: number) => string;
  etiquetaVentanilla: string;
  etiquetaHorario: string;
  etiquetaEsperando: string;
  cierraPuno: string;
  paraElegirDia: string;
  eligeDia: string;
  huecos: (libres: number) => string;
  eligeHora: (dia: string) => string;
  pistaHora: string;
  confirmarHora: (hora: string) => string;
  resumenCita: (dia: string, hora: string) => string;
  citaConfirmada: string;
  justificanteAyuda: string;
  hecho: string;
  volver: string;
  pistaVolver: string;
  qrCigesTitulo: string;
  qrCigesAyuda: string;
  tramitesTitulo: string;
  pistaDeslizar: string;
  pistaQrTramite: string;
  queLlevar: string;
  cierraEn: (dias: number) => string;
  abiertoHasta: (dia: string) => string;
  abreEl: (dia: string) => string;
  plazoCerrado: string;
  sinPlazo: string;
  noSabesCual: string;
  asistenteSubtitulo: string;
  qrTramiteAyuda: string;
  respuestaSi: string;
  respuestaNo: string;
  pistaSi: string;
  pistaNo: string;
  pistaDeshacer: string;
  deshacer: string;
  salirAsistente: string;
  barraTramite: string;
  barraPuno: string;
  barraPinza: string;
}

/** Textos de Secretaria por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_SECRETARIA: Record<Language, TextosSecretaria> = {
  es: {
    pideCita: "Pide cita en Secretaría",
    subtituloCita: "Sin colas: elige día y hora",
    pistaElegir: "Cierra el puño para elegir día",
    pistaSinTui: "¿Sin TUI? Pellizca",
    mantenPrimerHueco: "Mantén el puño: primer hueco libre",
    semanaLlena: "No quedan huecos esta semana",
    huecoYaNoLibre: "Esa hora ya no está libre: no se ha guardado la cita. Elige otra",
    ventanillaAbierta: "Abierta",
    ventanillaCerrada: "Cerrada",
    horario: (apertura, cierre) => `${apertura}–${cierre}`,
    hoyNoAbre: "Hoy no abre",
    esperando: (personas) => `~${personas}`,
    etiquetaVentanilla: "ventanilla",
    etiquetaHorario: "horario de hoy",
    etiquetaEsperando: "esperando",
    cierraPuno: "Cierra el puño",
    paraElegirDia: "para elegir día",
    eligeDia: "Elige el día",
    huecos: (libres) => (libres === 1 ? "1 hueco" : `${libres} huecos`),
    eligeHora: (dia) => `Elige la hora · ${dia}`,
    pistaHora: "Cierra el puño sobre una hora",
    confirmarHora: (hora) => `Confirmar a las ${hora}`,
    resumenCita: (dia, hora) => `Cita en Secretaría · ${dia}, ${hora}`,
    citaConfirmada: "¡Cita confirmada!",
    justificanteAyuda: "Escanea el justificante con el móvil",
    hecho: "Hecho",
    volver: "Volver",
    pistaVolver: "Desliza la mano a la izquierda para volver",
    qrCigesTitulo: "Pide cita en CIGES",
    qrCigesAyuda: "Escanéalo con el móvil para pedir cita sin la TUI",
    tramitesTitulo: "Trámites",
    pistaDeslizar: "Desliza la mano para pasar",
    pistaQrTramite: "Pellizca: llévatelo al móvil",
    queLlevar: "Qué llevar",
    cierraEn: (dias) => (dias === 0 ? "Cierra hoy" : dias === 1 ? "Cierra mañana" : `Cierra en ${dias} días`),
    abiertoHasta: (dia) => `Abierto hasta el ${dia}`,
    abreEl: (dia) => `Abre el ${dia}`,
    plazoCerrado: "Plazo cerrado",
    sinPlazo: "Todo el año",
    noSabesCual: "¿No sabes cuál es?",
    asistenteSubtitulo: "Te ayudo con unas preguntas de sí o no",
    qrTramiteAyuda: "Escanéalo con el móvil para hacerlo en la sede electrónica",
    respuestaSi: "Sí",
    respuestaNo: "No",
    pistaSi: "Desliza a la derecha: sí",
    pistaNo: "Desliza a la izquierda: no",
    pistaDeshacer: "Dos manos a la izquierda: deshacer",
    deshacer: "Deshacer",
    salirAsistente: "Ver todos",
    barraTramite: "Palma ↔: trámite",
    barraPuno: "Puño: elegir",
    barraPinza: "Pinza: QR",
  },
  en: {
    pideCita: "Book an appointment",
    subtituloCita: "No queues: pick a day and time",
    pistaElegir: "Close your fist to pick a day",
    pistaSinTui: "No student card? Pinch",
    mantenPrimerHueco: "Hold your fist: first free slot",
    semanaLlena: "No free slots this week",
    huecoYaNoLibre: "That time is no longer free: the appointment was not saved. Pick another one",
    ventanillaAbierta: "Open",
    ventanillaCerrada: "Closed",
    horario: (apertura, cierre) => `${apertura}–${cierre}`,
    hoyNoAbre: "Closed today",
    esperando: (personas) => `~${personas}`,
    etiquetaVentanilla: "desk",
    etiquetaHorario: "today's hours",
    etiquetaEsperando: "waiting",
    cierraPuno: "Close your fist",
    paraElegirDia: "to pick a day",
    eligeDia: "Pick a day",
    huecos: (libres) => (libres === 1 ? "1 slot" : `${libres} slots`),
    eligeHora: (dia) => `Pick a time · ${dia}`,
    pistaHora: "Close your fist over a time",
    confirmarHora: (hora) => `Confirm at ${hora}`,
    resumenCita: (dia, hora) => `Student Office appointment · ${dia}, ${hora}`,
    citaConfirmada: "Appointment confirmed!",
    justificanteAyuda: "Scan your receipt with your phone",
    hecho: "Done",
    volver: "Back",
    pistaVolver: "Swipe your hand left to go back",
    qrCigesTitulo: "Book on CIGES",
    qrCigesAyuda: "Scan it with your phone to book without your student card",
    tramitesTitulo: "Procedures",
    pistaDeslizar: "Swipe your hand to browse",
    pistaQrTramite: "Pinch: take it to your phone",
    queLlevar: "What to bring",
    cierraEn: (dias) => (dias === 0 ? "Closes today" : dias === 1 ? "Closes tomorrow" : `Closes in ${dias} days`),
    abiertoHasta: (dia) => `Open until ${dia}`,
    abreEl: (dia) => `Opens on ${dia}`,
    plazoCerrado: "Deadline passed",
    sinPlazo: "All year round",
    noSabesCual: "Not sure which one?",
    asistenteSubtitulo: "A few yes/no questions will tell you",
    qrTramiteAyuda: "Scan it with your phone to do it online",
    respuestaSi: "Yes",
    respuestaNo: "No",
    pistaSi: "Swipe right: yes",
    pistaNo: "Swipe left: no",
    pistaDeshacer: "Both hands left: undo",
    deshacer: "Undo",
    salirAsistente: "See all",
    barraTramite: "Palm ↔: procedure",
    barraPuno: "Fist: select",
    barraPinza: "Pinch: QR",
  },
};

/** "lunes, 7 dic" / "Monday, 7 Dec" a partir de "AAAA-MM-DD". */
export function formatearDia(fechaIso: string, language: Language): string {
  return new Intl.DateTimeFormat(language === "es" ? "es-ES" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(desdeIso(fechaIso));
}

/** Día de la semana abreviado y número ("Lun", "7") a partir de "AAAA-MM-DD", para las filas del selector. */
export function partesDia(fechaIso: string, language: Language): { semana: string; numero: string } {
  const fecha = desdeIso(fechaIso);
  const semana = new Intl.DateTimeFormat(language === "es" ? "es-ES" : "en-GB", { weekday: "short" }).format(fecha);
  return { semana: semana.replace(".", ""), numero: String(fecha.getDate()) };
}

/** "22 dic" / "22 Dec" a partir de "AAAA-MM-DD", para fechas que deben caber en una etiqueta. */
export function formatearFechaCorta(fechaIso: string, language: Language): string {
  return new Intl.DateTimeFormat(language === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "short" })
    .format(desdeIso(fechaIso))
    .replace(".", "");
}
