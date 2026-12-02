import { Fragment, useState, type ReactNode } from "react";
import { useInactividad } from "./useInactividad";

/**
 * Vuelve a montar su contenido cuando nadie usa el tótem: así se vacía la pila
 * de vistas y se cierran modales y flujos a medias sin que cada pantalla lo gestione.
 * Solo se reinicia el estado que vive dentro de `children` (no el del componente que lo envuelve);
 * lo guardado en un `crearAlmacen` se conserva.
 */
export function ReinicioPorInactividad({ children }: { children: ReactNode }) {
  const [ciclo, setCiclo] = useState(0);
  useInactividad(() => setCiclo((c) => c + 1));

  return <Fragment key={ciclo}>{children}</Fragment>;
}
