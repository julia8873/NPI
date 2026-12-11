import type { ScreenPoint } from "./detectors";

/** Atributo que convierte un elemento en imán del cursor (p. ej. el carrusel de trámites). */
export const ATRIBUTO_IMAN = "data-iman-cursor";

/**
 * A cuánto (fracción del alto de pantalla) por encima o por debajo de la zona empieza a atraer.
 * Era 0.08 (~150 px en el tótem): el cursor saltaba dentro del carrusel sin estar la mano encima y dejaba
 * de coincidir con la palma, que es lo que pidió el profesor. Ahora solo actúa estando ya dentro.
 */
const MARGEN_ATRACCION = 0;
/** Separación del borde de la zona para que el cursor no quede justo en el filo. */
const HOLGURA_BORDE = 12;

/** Zona en la que estaba el cursor en el fotograma anterior: esa lo retiene aunque pase por encima de un botón. */
let zonaRetenida: HTMLElement | null = null;

/** True si en `pos` hay un botón que no es de la zona (el cursor del Leap no recibe eventos, no estorba). */
function sobreBotonDeFuera(pos: ScreenPoint, zona: HTMLElement): boolean {
  const boton = document.elementFromPoint(pos.x, pos.y)?.closest("button");
  return boton !== null && boton !== undefined && !zona.contains(boton);
}

/**
 * Si el cursor de la mano está dentro de una zona imán o cerca en vertical, lo mete en ella (como el selector de
 * plantas, pero el cursor sigue moviéndose dentro): al deslizar la mano a los lados para pasar fichas, el cursor no
 * se escapa. Desde cerca no atrae si la mano está sobre un botón de fuera (salvo que el cursor ya estuviera dentro),
 * para no robárselo a los vecinos, y con un modal abierto (`aria-modal`) que no contiene la zona no hace nada.
 * Devuelve la posición en la que pintar el cursor.
 */
export function atraerCursorAZonas(pos: ScreenPoint): ScreenPoint {
  const margen = window.innerHeight * MARGEN_ATRACCION;
  const modal = document.querySelector('[aria-modal="true"]');
  for (const zona of document.querySelectorAll<HTMLElement>(`[${ATRIBUTO_IMAN}]`)) {
    const r = zona.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue; // oculta
    if (modal && !modal.contains(zona)) continue;
    const dentro = pos.y >= r.top && pos.y <= r.bottom;
    const cerca = pos.y >= r.top - margen && pos.y <= r.bottom + margen;
    if (!dentro && !(cerca && (zona === zonaRetenida || !sobreBotonDeFuera(pos, zona)))) continue;
    zonaRetenida = zona;
    return {
      x: Math.min(Math.max(pos.x, r.left + HOLGURA_BORDE), r.right - HOLGURA_BORDE),
      y: Math.min(Math.max(pos.y, r.top + HOLGURA_BORDE), r.bottom - HOLGURA_BORDE),
    };
  }
  zonaRetenida = null;
  return pos;
}
