import { useSyncExternalStore } from "react";

/**
 * Estado en memoria que comparten varias pantallas (reservas, citas) y que
 * sobrevive a salir y entrar de la sección. Se pierde al recargar la página.
 */
export function crearAlmacen<T>(inicial: T) {
  let estado = inicial;
  const oyentes = new Set<() => void>();

  const suscribir = (oyente: () => void) => {
    oyentes.add(oyente);
    return () => {
      oyentes.delete(oyente);
    };
  };
  const leer = () => estado;

  return {
    leer,
    /** Cambia el estado con una función pura y repinta a quien lo use. */
    actualizar(cambio: (previo: T) => T) {
      estado = cambio(estado);
      oyentes.forEach((oyente) => oyente());
    },
    /** Hook: valor actual del almacén. */
    useValor: () => useSyncExternalStore(suscribir, leer),
  };
}
