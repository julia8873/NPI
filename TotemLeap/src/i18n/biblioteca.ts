import type { EstadoEnPlano } from "../data/biblioteca";
import type { Language } from "./translations";

/** Textos de la sección Biblioteca. */
export interface TextosBiblioteca {
  aulasTitulo: string;
  aulasSubtitulo: string;
  pistaPlano: string;
  estados: Record<EstadoEnPlano, string>;
  planta: (numero: number) => string;
  patio: string;
  entrada: string;
  salasCerradas: (apertura: string, cierre: string) => string;
  plazas: (numero: number) => string;
  libreHasta: (hora: string) => string;
  seLiberaA: (hora: string) => string;
  ocupadaHastaCierre: string;
  cerradaAhora: string;
  tuya: (desde: string, hasta: string) => string;
  elegirHora: string;
  ahora: string;
  pistaHora: string;
  cuantasHoras: string;
  horas: (numero: number) => string;
  pistaDedos: (maximo: number) => string;
  unaHoraMenos: string;
  unaHoraMas: string;
  reservar: (desde: string, hasta: string) => string;
  resumenReserva: (sala: string, desde: string, hasta: string) => string;
  yaNoLibre: string;
  horaPasada: string;
  llevame: string;
  volver: string;
  pistaVolver: string;
  destacadosTitulo: string;
  destacadosPestana: string;
  pistaDeslizarLibros: string;
  pistaAbrirLibro: string;
  pistaMasLibros: string;
  ejemplares: (disponibles: number, totales: number) => string;
  prestadoHasta: (dia: string) => string;
  estanteria: (numero: number) => string;
  signatura: (signatura: string) => string;
  llevameLibro: string;
}

/** Hora entera como "14:00". */
export function formatearHora(hora: number): string {
  return `${hora}:00`;
}

/** Textos de Biblioteca por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_BIBLIOTECA: Record<Language, TextosBiblioteca> = {
  es: {
    aulasTitulo: "Salas de estudio",
    aulasSubtitulo: "Pasa la mano por el plano para ver cada sala",
    pistaPlano: "Cierra el puño sobre una sala para abrirla",
    estados: { libre: "Libre", pocoRato: "Libre poco rato", ocupada: "Ocupada", tuya: "Tu reserva", cerrada: "Cerrada" },
    planta: (numero) => `Planta ${numero}`,
    patio: "Patio",
    entrada: "Entrada",
    salasCerradas: (apertura, cierre) => `Las salas abren de lunes a viernes, de ${apertura} a ${cierre}`,
    plazas: (numero) => `${numero} plazas`,
    libreHasta: (hora) => `Libre hasta las ${hora}`,
    seLiberaA: (hora) => `Se libera a las ${hora}`,
    ocupadaHastaCierre: "Ocupada hasta el cierre",
    cerradaAhora: "Cerrada ahora",
    tuya: (desde, hasta) => `Reservada para ti de ${desde} a ${hasta}`,
    elegirHora: "¿A qué hora?",
    ahora: "Ahora",
    pistaHora: "Cierra el puño sobre una hora libre",
    cuantasHoras: "¿Cuántas horas?",
    horas: (numero) => (numero === 1 ? "1 hora" : `${numero} horas`),
    pistaDedos: (maximo) =>
      maximo === 1 ? "Después hay alguien: solo 1 hora" : `Enseña de 1 a ${maximo} dedos para elegir las horas`,
    unaHoraMenos: "Una hora menos",
    unaHoraMas: "Una hora más",
    reservar: (desde, hasta) => `Reservar de ${desde} a ${hasta}`,
    resumenReserva: (sala, desde, hasta) => `${sala} · de ${desde} a ${hasta}`,
    yaNoLibre: "Alguien la ha reservado antes que tú: prueba con otra hora o sala",
    horaPasada: "Esa hora ya ha pasado: elige otra",
    llevame: "Llévame a la sala",
    volver: "Volver",
    pistaVolver: "Desliza las dos manos a la izquierda para volver",
    destacadosTitulo: "Destacados de la semana",
    destacadosPestana: "Destacados",
    pistaDeslizarLibros: "Desliza la mano para pasar",
    pistaAbrirLibro: "Cierra el puño sobre un libro",
    pistaMasLibros: "Junta y abre los dedos para ver más libros",
    ejemplares: (disponibles, totales) => `Disponible: ${disponibles} de ${totales}`,
    prestadoHasta: (dia) => `Prestado hasta el ${dia}`,
    estanteria: (numero) => `Estantería ${numero}`,
    signatura: (signatura) => `Signatura ${signatura}`,
    llevameLibro: "Llévame a la biblioteca",
  },
  en: {
    aulasTitulo: "Study rooms",
    aulasSubtitulo: "Move your hand over the plan to see each room",
    pistaPlano: "Close your fist over a room to open it",
    estados: { libre: "Free", pocoRato: "Free briefly", ocupada: "Taken", tuya: "Your booking", cerrada: "Closed" },
    planta: (numero) => `Floor ${numero}`,
    patio: "Courtyard",
    entrada: "Entrance",
    salasCerradas: (apertura, cierre) => `Rooms open Monday to Friday, ${apertura} to ${cierre}`,
    plazas: (numero) => `${numero} seats`,
    libreHasta: (hora) => `Free until ${hora}`,
    seLiberaA: (hora) => `Free from ${hora}`,
    ocupadaHastaCierre: "Taken until closing time",
    cerradaAhora: "Closed now",
    tuya: (desde, hasta) => `Booked for you from ${desde} to ${hasta}`,
    elegirHora: "What time?",
    ahora: "Now",
    pistaHora: "Close your fist over a free time",
    cuantasHoras: "How many hours?",
    horas: (numero) => (numero === 1 ? "1 hour" : `${numero} hours`),
    pistaDedos: (maximo) =>
      maximo === 1 ? "Someone has it next: 1 hour only" : `Show 1 to ${maximo} fingers to choose the hours`,
    unaHoraMenos: "One hour less",
    unaHoraMas: "One hour more",
    reservar: (desde, hasta) => `Book from ${desde} to ${hasta}`,
    resumenReserva: (sala, desde, hasta) => `${sala} · ${desde} to ${hasta}`,
    yaNoLibre: "Someone booked it just before you: try another time or room",
    horaPasada: "That time has already passed: choose another",
    llevame: "Take me to the room",
    volver: "Back",
    pistaVolver: "Swipe both hands left to go back",
    destacadosTitulo: "This week's picks",
    destacadosPestana: "Picks",
    pistaDeslizarLibros: "Swipe your hand to browse",
    pistaAbrirLibro: "Close your fist over a book",
    pistaMasLibros: "Pinch and open your fingers to see more books",
    ejemplares: (disponibles, totales) => `Available: ${disponibles} of ${totales}`,
    prestadoHasta: (dia) => `On loan until ${dia}`,
    estanteria: (numero) => `Shelf ${numero}`,
    signatura: (signatura) => `Call number ${signatura}`,
    llevameLibro: "Take me to the library",
  },
};
