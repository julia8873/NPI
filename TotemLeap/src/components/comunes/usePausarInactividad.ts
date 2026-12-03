import { createContext, useContext, useEffect } from "react";

/** Suma (+1) o quita (−1) una pausa al `ReinicioPorInactividad` que envuelve al componente. Fuera de él no hace nada. */
export const PausaInactividadContext = createContext<(cambio: 1 | -1) => void>(() => {});

/**
 * Mientras `pausar` sea true, el `ReinicioPorInactividad` que lo envuelve no reinicia la sección.
 * Lo usa el modal TUI: buscar la tarjeta lleva tiempo con la mano fuera del sensor, y un reinicio a mitad
 * de la confirmación perdería una reserva que ya se ha dado por hecha.
 */
export function usePausarInactividad(pausar: boolean) {
  const cambiarPausas = useContext(PausaInactividadContext);
  useEffect(() => {
    if (!pausar) return;
    cambiarPausas(1);
    return () => cambiarPausas(-1);
  }, [pausar, cambiarPausas]);
}
