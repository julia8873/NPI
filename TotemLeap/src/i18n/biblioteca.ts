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
  tuya: (desde: string, hasta: string) => string;
  elegirHora: string;
  ahora: string;
  pistaHora: string;
  sinHorasLibres: string;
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
  prestadoYReservado: (dia: string) => string;
  yaLoTienes: string;
  reservarLibro: string;
  resumenReservaLibro: (titulo: string) => string;
  libroGuardado: (dia: string) => string;
  libroEnEspera: (dia: string) => string;
  estanteria: (numero: number) => string;
  signatura: (signatura: string) => string;
  llevameLibro: string;
  barraVolverLibro: string;
  barraReservarLibro: string;
  barraLlevameLibro: string;
  misPrestamos: string;
  prestamosDe: (titular: string) => string;
  devolverEn: (dias: number) => string;
  renovar: (dias: number) => string;
  renovado: (dias: number) => string;
  sinRenovaciones: string;
  barraLibro: string;
  barraPuno: string;
  barraAbrirDedos: string;
}

/** Hora entera como "14:00". */
export function formatearHora(hora: number): string {
  return `${hora}:00`;
}

/** Textos de Biblioteca por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_BIBLIOTECA: Record<Language, TextosBiblioteca> = {
  es: {
    aulasTitulo: "Salas de estudio",
    aulasSubtitulo: "Elige una sala del plano",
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
    tuya: (desde, hasta) => `Reservada para ti de ${desde} a ${hasta}`,
    elegirHora: "¿A qué hora?",
    ahora: "Ahora",
    pistaHora: "Cierra el puño sobre una hora libre",
    sinHorasLibres: "Hoy no quedan horas libres",
    cuantasHoras: "¿Cuántas horas?",
    horas: (numero) => (numero === 1 ? "1 hora" : `${numero} horas`),
    pistaDedos: (maximo) =>
      maximo === 1 ? "Solo queda 1 hora libre" : `Enseña de 1 a ${maximo} dedos para elegir las horas`,
    unaHoraMenos: "Una hora menos",
    unaHoraMas: "Una hora más",
    reservar: (desde, hasta) => `Reservar de ${desde} a ${hasta}`,
    resumenReserva: (sala, desde, hasta) => `${sala} · de ${desde} a ${hasta}`,
    yaNoLibre: "Alguien la ha reservado antes que tú: prueba con otra hora o sala",
    horaPasada: "Esa hora ya ha pasado: elige otra",
    llevame: "Llévame a la sala",
    volver: "Volver",
    pistaVolver: "Desliza la palma abierta a la izquierda para volver al plano",
    destacadosTitulo: "Destacados de la semana",
    destacadosPestana: "Destacados",
    pistaDeslizarLibros: "Desliza la mano para pasar",
    pistaAbrirLibro: "Cierra el puño sobre un libro",
    pistaMasLibros: "Junta y abre los dedos para ver más libros",
    ejemplares: (disponibles, totales) => `Disponible: ${disponibles} de ${totales}`,
    prestadoHasta: (dia) => `Prestado hasta el ${dia}`,
    prestadoYReservado: (dia) => `Prestado hasta el ${dia} y ya reservado`,
    yaLoTienes: "Ya tienes este libro en préstamo",
    reservarLibro: "Reservar libro",
    resumenReservaLibro: (titulo) => `Reservar: ${titulo}`,
    libroGuardado: (dia) => `Te lo guardamos en el mostrador hasta el ${dia}`,
    libroEnEspera: (dia) => `Reservado para ti: recógelo a partir del ${dia}`,
    estanteria: (numero) => `Estantería ${numero}`,
    signatura: (signatura) => `Signatura ${signatura}`,
    llevameLibro: "Llévame a la biblioteca",
    barraVolverLibro: "Desliza la palma abierta a la izquierda para volver a los libros",
    barraReservarLibro: "Mantén la mano sobre «Reservar libro» para reservarlo",
    barraLlevameLibro: "Cierra el puño sobre «Llévame a la biblioteca» para ir",
    misPrestamos: "Mis préstamos",
    prestamosDe: (titular) => `Préstamos de ${titular}`,
    devolverEn: (dias) =>
      dias <= 0 ? "Devuélvelo hoy" : dias === 1 ? "Devuélvelo mañana" : `Quedan ${dias} días`,
    renovar: (dias) => `Renovar ${dias} días más`,
    renovado: (dias) => `Renovado: ${dias} días más`,
    sinRenovaciones: "Ya no se puede renovar más",
    barraLibro: "Desliza la palma a los lados para cambiar de libro",
    barraPuno: "Cierra el puño sobre un libro para elegirlo",
    barraAbrirDedos: "Junta y abre los dedos para ver más libros",
  },
  en: {
    aulasTitulo: "Study rooms",
    aulasSubtitulo: "Pick a room on the floor plan",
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
    tuya: (desde, hasta) => `Booked for you from ${desde} to ${hasta}`,
    elegirHora: "What time?",
    ahora: "Now",
    pistaHora: "Close your fist over a free time",
    sinHorasLibres: "No free times left today",
    cuantasHoras: "How many hours?",
    horas: (numero) => (numero === 1 ? "1 hour" : `${numero} hours`),
    pistaDedos: (maximo) =>
      maximo === 1 ? "Only 1 free hour left" : `Show 1 to ${maximo} fingers to choose the hours`,
    unaHoraMenos: "One hour less",
    unaHoraMas: "One hour more",
    reservar: (desde, hasta) => `Book from ${desde} to ${hasta}`,
    resumenReserva: (sala, desde, hasta) => `${sala} · ${desde} to ${hasta}`,
    yaNoLibre: "Someone booked it just before you: try another time or room",
    horaPasada: "That time has already passed: choose another",
    llevame: "Take me to the room",
    volver: "Back",
    pistaVolver: "Swipe your open palm left to return to the floor plan",
    destacadosTitulo: "This week's picks",
    destacadosPestana: "Picks",
    pistaDeslizarLibros: "Swipe your hand to browse",
    pistaAbrirLibro: "Close your fist over a book",
    pistaMasLibros: "Pinch and open your fingers to see more books",
    ejemplares: (disponibles, totales) => `Available: ${disponibles} of ${totales}`,
    prestadoHasta: (dia) => `On loan until ${dia}`,
    prestadoYReservado: (dia) => `On loan until ${dia} and already reserved`,
    yaLoTienes: "You already have this book on loan",
    reservarLibro: "Reserve book",
    resumenReservaLibro: (titulo) => `Reserve: ${titulo}`,
    libroGuardado: (dia) => `We'll keep it at the desk for you until ${dia}`,
    libroEnEspera: (dia) => `Reserved for you: pick it up from ${dia}`,
    estanteria: (numero) => `Shelf ${numero}`,
    signatura: (signatura) => `Call number ${signatura}`,
    llevameLibro: "Take me to the library",
    barraVolverLibro: "Swipe your open palm left to return to the books",
    barraReservarLibro: "Hold your hand over “Reserve book” to reserve it",
    barraLlevameLibro: "Close your fist over “Take me to the library” to go there",
    misPrestamos: "My loans",
    prestamosDe: (titular) => `${titular}'s loans`,
    devolverEn: (dias) => (dias <= 0 ? "Return it today" : dias === 1 ? "Return it tomorrow" : `${dias} days left`),
    renovar: (dias) => `Renew for ${dias} more days`,
    renovado: (dias) => `Renewed: ${dias} more days`,
    sinRenovaciones: "No renewals left",
    barraLibro: "Swipe your palm sideways to change book",
    barraPuno: "Close your fist over a book to select it",
    barraAbrirDedos: "Pinch and open your fingers to see more books",
  },
};
