/**
 * Lógica pura del lector NFC de mostrador: funciona como un teclado que escribe
 * el UID de la tarjeta muy deprisa y termina con Enter.
 */

/** Más lento que esto entre teclas ya es una persona tecleando, no el lector. */
export const MAX_ENTRE_TECLAS_MS = 50;
/** Un UID de MIFARE tiene 8 o 14 cifras hex; menos es basura del teclado. */
const LONGITUD_MINIMA_UID = 8;
const ES_CIFRA_HEX = /^[0-9a-f]$/i;

/** Tecla que el lector puede escribir como parte de un UID. */
export function esCifraHex(tecla: string): boolean {
  return ES_CIFRA_HEX.test(tecla);
}

/** Lo que el lector lleva escrito y cuándo llegó su última tecla. */
export interface BufferLector {
  texto: string;
  ultimaTeclaMs: number;
}

/** Buffer sin nada leído: la próxima tecla empieza una lectura nueva. */
export const BUFFER_VACIO: BufferLector = { texto: "", ultimaTeclaMs: -Infinity };

/**
 * Procesa una tecla (`KeyboardEvent.key`) en el instante `ahoraMs`. Devuelve el buffer
 * nuevo y, si con esa tecla se completa una lectura, el UID en mayúsculas.
 */
export function leerTecla(
  buffer: BufferLector,
  tecla: string,
  ahoraMs: number,
): { buffer: BufferLector; uid: string | null } {
  const seguida = ahoraMs - buffer.ultimaTeclaMs <= MAX_ENTRE_TECLAS_MS;

  if (tecla === "Enter") {
    const completo = seguida && buffer.texto.length >= LONGITUD_MINIMA_UID;
    return { buffer: BUFFER_VACIO, uid: completo ? buffer.texto.toUpperCase() : null };
  }
  // Shift y demás modificadores (el lector los manda antes de cada letra) no cortan la lectura.
  if (tecla.length > 1) return { buffer, uid: null };
  if (!esCifraHex(tecla)) return { buffer: BUFFER_VACIO, uid: null };

  const texto = seguida ? buffer.texto + tecla : tecla;
  return { buffer: { texto, ultimaTeclaMs: ahoraMs }, uid: null };
}

/**
 * Nombre que se puede enseñar en un tótem público: nombre de pila e inicial
 * del primer apellido ("Izaro Cuerdo" → "Izaro C.").
 */
export function abreviarTitular(titular: string): string {
  const [nombre = "", apellido] = titular.trim().split(/\s+/);
  return apellido ? `${nombre} ${apellido[0].toUpperCase()}.` : nombre;
}
