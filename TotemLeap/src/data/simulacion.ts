/**
 * Utilidades para simular el "sistema externo" sin backend (Secretaría, Biblioteca):
 * fechas locales en "AAAA-MM-DD" y un hash estable para que la demo salga igual cada vez.
 */

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Fecha local en formato "AAAA-MM-DD" (no usa toISOString, que pasa a UTC). */
export function fechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** "AAAA-MM-DD" → fecha local a las 0:00. */
export function desdeIso(iso: string): Date {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

/** La misma fecha a las 0:00. */
export function inicioDelDia(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

/** La misma fecha `dias` días después (o antes, si es negativo), a las 0:00. */
export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
}

/** Días naturales de `desde` a `hasta` (negativo si `hasta` es anterior). */
export function diasEntre(desde: Date, hasta: Date): number {
  return Math.round((inicioDelDia(hasta).getTime() - inicioDelDia(desde).getTime()) / MS_POR_DIA);
}

/** Festivos nacionales y de Andalucía del curso 2026-27 (Secretaría y salas cierran). */
const FESTIVOS = new Set(["2026-12-08", "2026-12-25", "2027-01-01", "2027-01-06", "2027-03-01", "2027-03-25", "2027-03-26"]);

/** De lunes a viernes y no festivo. */
export function esLaborable(fecha: Date): boolean {
  const dia = fecha.getDay();
  return dia !== 0 && dia !== 6 && !FESTIVOS.has(fechaIso(fecha));
}

/** Número pseudoaleatorio estable a partir de un texto: misma entrada, mismo resultado. */
export function hashTexto(texto: string): number {
  let hash = 0;
  for (const caracter of texto) hash = (Math.imul(hash, 31) + caracter.charCodeAt(0)) >>> 0;
  // Mezcla final (murmur3): textos casi iguales ("…09:00", "…09:30") no deben dar resultados parecidos.
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}
