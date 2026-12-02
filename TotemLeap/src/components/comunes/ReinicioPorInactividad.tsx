import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useLeap } from "../../gestures/hooks";

/** Sin mano delante del sensor durante este tiempo, el siguiente usuario empieza de cero. */
const ESPERA_SIN_MANO_MS = 20_000;

/**
 * Vuelve a montar su contenido cuando nadie usa el tótem: así se vacía la pila
 * de vistas y se cierran modales y flujos a medias sin que cada pantalla lo gestione.
 * Solo se reinicia el estado que vive dentro de `children` (no el del componente que lo envuelve);
 * lo guardado en un `crearAlmacen` se conserva.
 * shortcut: con el simulador activo `handActive` siempre es true y nunca salta; probarlo con el Leap real (T9).
 */
export function ReinicioPorInactividad({ children }: { children: ReactNode }) {
  const { handActive } = useLeap();
  const [ciclo, setCiclo] = useState(0);

  useEffect(() => {
    if (handActive) return;
    const espera = setTimeout(() => setCiclo((c) => c + 1), ESPERA_SIN_MANO_MS);
    return () => clearTimeout(espera);
  }, [handActive]);

  return <Fragment key={ciclo}>{children}</Fragment>;
}
