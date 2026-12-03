import { Fragment, useCallback, useState, type ReactNode } from "react";
import { useInactividad } from "./useInactividad";
import { PausaInactividadContext } from "./usePausarInactividad";

/**
 * Vuelve a montar su contenido cuando nadie usa el tótem: así se vacía la pila
 * de vistas y se cierran modales y flujos a medias sin que cada pantalla lo gestione.
 * Solo se reinicia el estado que vive dentro de `children` (no el del componente que lo envuelve);
 * lo guardado en un `crearAlmacen` se conserva. Un hijo puede pausarlo con `usePausarInactividad`.
 */
export function ReinicioPorInactividad({ children }: { children: ReactNode }) {
  const [ciclo, setCiclo] = useState(0);
  const [pausas, setPausas] = useState(0);
  const cambiarPausas = useCallback((cambio: 1 | -1) => setPausas((p) => p + cambio), []);
  useInactividad(() => setCiclo((c) => c + 1), pausas === 0);

  return (
    <PausaInactividadContext.Provider value={cambiarPausas}>
      <Fragment key={ciclo}>{children}</Fragment>
    </PausaInactividadContext.Provider>
  );
}
