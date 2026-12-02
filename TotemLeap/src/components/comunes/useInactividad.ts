import { useEffect, useRef } from "react";
import { useLeap } from "../../gestures/hooks";

/** Sin mano delante del sensor durante este tiempo, el siguiente usuario empieza de cero. */
const ESPERA_SIN_MANO_MS = 20_000;

/**
 * Llama a `alSaltar` una vez cuando no hay ninguna mano delante del sensor durante ~20 s.
 * shortcut: con el simulador activo `handActive` siempre es true y nunca salta; probarlo con el Leap real (T9).
 */
export function useInactividad(alSaltar: () => void, activo = true) {
  const { handActive } = useLeap();
  const alSaltarRef = useRef(alSaltar);
  useEffect(() => { alSaltarRef.current = alSaltar; }, [alSaltar]);

  useEffect(() => {
    if (!activo || handActive) return;
    const espera = setTimeout(() => alSaltarRef.current(), ESPERA_SIN_MANO_MS);
    return () => clearTimeout(espera);
  }, [activo, handActive]);
}
