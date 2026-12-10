import { desdeIso } from "../data/simulacion";
import type { Language } from "./translations";

/** Textos de los componentes de `components/comunes/`. */
export interface TextosComunes {
  anterior: string;
  siguiente: string;
  pellizcaParaCerrar: string;
  mantenPuno: string;
  mantenerMano: string;
  cerrar: string;
}

/** Textos comunes por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_COMUNES: Record<Language, TextosComunes> = {
  es: {
    anterior: "Anterior",
    siguiente: "Siguiente",
    pellizcaParaCerrar: "Pellizca otra vez para cerrar",
    mantenPuno: "Mantén el puño cerrado",
    mantenerMano: "Mantén la mano sobre el botón",
    cerrar: "Cerrar",
  },
  en: {
    anterior: "Previous",
    siguiente: "Next",
    pellizcaParaCerrar: "Pinch again to close",
    mantenPuno: "Keep your fist closed",
    mantenerMano: "Keep your hand over the button",
    cerrar: "Close",
  },
};

/** Formato de fechas de cada idioma. */
const LOCALE: Record<Language, string> = { es: "es-ES", en: "en-GB" };

/** "lunes, 7 dic" / "Monday, 7 Dec" a partir de "AAAA-MM-DD". */
export function formatearDia(fechaIso: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALE[language], {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(desdeIso(fechaIso));
}

/** Día de la semana abreviado y número ("Lun", "7") a partir de "AAAA-MM-DD", para las filas del selector. */
export function partesDia(fechaIso: string, language: Language): { semana: string; numero: string } {
  const fecha = desdeIso(fechaIso);
  const semana = new Intl.DateTimeFormat(LOCALE[language], { weekday: "short" }).format(fecha);
  return { semana: semana.replace(".", ""), numero: String(fecha.getDate()) };
}

/** "22 dic" / "22 Dec" a partir de "AAAA-MM-DD", para fechas que deben caber en una etiqueta. */
export function formatearFechaCorta(fechaIso: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALE[language], { day: "numeric", month: "short" })
    .format(desdeIso(fechaIso))
    .replace(".", "");
}
