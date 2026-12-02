import { desdeIso } from "../data/secretaria";
import type { Language } from "./translations";

/** Textos de la sección Secretaria. */
export interface TextosSecretaria {
  pideCita: string;
  subtituloCita: string;
  pistaElegir: string;
  pistaSinTui: string;
  mantenPrimerHueco: string;
  semanaLlena: string;
  ventanillaAbierta: string;
  ventanillaCerrada: string;
  horario: (apertura: string, cierre: string) => string;
  hoyNoAbre: string;
  esperando: (personas: number) => string;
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
  qrCigesTitulo: string;
  qrCigesAyuda: string;
}

/** Textos de Secretaria por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_SECRETARIA: Record<Language, TextosSecretaria> = {
  es: {
    pideCita: "Pide cita en Secretaría",
    subtituloCita: "Sin colas: elige día y hora",
    pistaElegir: "Cierra el puño para elegir día",
    pistaSinTui: "¿Sin TUI? Pellizca",
    mantenPrimerHueco: "Mantén: primer hueco libre",
    semanaLlena: "No quedan huecos esta semana",
    ventanillaAbierta: "Abierta",
    ventanillaCerrada: "Cerrada",
    horario: (apertura, cierre) => `${apertura}–${cierre}`,
    hoyNoAbre: "Hoy no abre",
    esperando: (personas) => `~${personas} esperando`,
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
    qrCigesTitulo: "Pide cita en CIGES",
    qrCigesAyuda: "Escanéalo con el móvil para pedir cita sin la TUI",
  },
  en: {
    pideCita: "Book an appointment",
    subtituloCita: "No queues: pick a day and time",
    pistaElegir: "Close your fist to pick a day",
    pistaSinTui: "No TUI? Pinch",
    mantenPrimerHueco: "Hold: first free slot",
    semanaLlena: "No free slots this week",
    ventanillaAbierta: "Open",
    ventanillaCerrada: "Closed",
    horario: (apertura, cierre) => `${apertura}–${cierre}`,
    hoyNoAbre: "Closed today",
    esperando: (personas) => `~${personas} waiting`,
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
    qrCigesTitulo: "Book on CIGES",
    qrCigesAyuda: "Scan it with your phone to book without your TUI",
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
