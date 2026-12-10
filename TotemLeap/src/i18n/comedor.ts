import type { Language } from "./translations";

/** Textos de la sección Comedor (Miguel). */
export interface TextosComedor {
  dias: string[];
  hoy: string;
  menuNormal: string;
  menuVeg: string;
  primero: string;
  segundo: string;
  postre: string;
  horario: string;
  pago: string;
  abierto: (minutos: number) => string;
  antes: (minutos: number) => string;
  cerradoHoy: string;
  finde: string;
  pistaDedos: string;
  llevame: string;
  barraDia: string;
  barraMenu: string;
  barraDedos: string;
}

/** 95 → "1 h 35 min"; 20 → "20 min". */
function duracion(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return h === 0 ? `${m} min` : `${h} h ${m} min`;
}

export const TEXTOS_COMEDOR: Record<Language, TextosComedor> = {
  es: {
    dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
    hoy: "Hoy",
    menuNormal: "Menú del día",
    menuVeg: "Vegetariano",
    primero: "Primero",
    segundo: "Segundo",
    postre: "Postre",
    horario: "De lunes a viernes, 13:00 – 15:30",
    pago: "Pago con tarjeta · Entra con tu TUI",
    abierto: (min) => `Abierto ahora · cierra en ${duracion(min)}`,
    antes: (min) => `Abre hoy a las 13:00 · en ${duracion(min)}`,
    cerradoHoy: "Cerrado por hoy · mañana de 13:00 a 15:30",
    finde: "Cerrado hasta el lunes · abre a las 13:00",
    pistaDedos: "Con la mano sobre los días, enseña de 1 a 5 dedos",
    llevame: "Llévame al comedor",
    barraDia: "Desliza la palma a los lados para cambiar de día",
    barraMenu: "Desliza la palma arriba o abajo para cambiar el menú",
    barraDedos: "Señala un día y mantén 1–5 dedos para elegir",
  },
  en: {
    dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    hoy: "Today",
    menuNormal: "Daily menu",
    menuVeg: "Vegetarian",
    primero: "Starter",
    segundo: "Main course",
    postre: "Dessert",
    horario: "Monday to Friday, 1:00 – 3:30 pm",
    pago: "Card payment · Enter with your TUI card",
    abierto: (min) => `Open now · closes in ${duracion(min)}`,
    antes: (min) => `Opens today at 1:00 pm · in ${duracion(min)}`,
    cerradoHoy: "Closed for today · tomorrow 1:00 – 3:30 pm",
    finde: "Closed until Monday · opens at 1:00 pm",
    pistaDedos: "Hand over the days: show 1 to 5 fingers",
    llevame: "Take me to the dining hall",
    barraDia: "Swipe your palm sideways to change day",
    barraMenu: "Swipe your palm up or down to change the menu",
    barraDedos: "Point at a day and hold 1–5 fingers to choose",
  },
};
