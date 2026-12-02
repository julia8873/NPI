import { useEffect, useRef } from "react";
import { TUI_SIMULADA } from "../../data/tui";
import { BUFFER_VACIO, leerTecla, MAX_ENTRE_TECLAS_MS } from "./lectorTui";

/** Tecla que simula pasar la TUI de prueba (no es hex, así que el lector real nunca la escribe). */
const TECLA_SIMULAR = "t";

/**
 * Escucha el lector NFC (teclado) mientras `activo` y llama a `alLeer` con el UID
 * de cada tarjeta. La tecla T simula pasar `TUI_SIMULADA`.
 */
export function useLectorTui(alLeer: (uid: string) => void, activo = true) {
  const alLeerRef = useRef(alLeer);
  useEffect(() => { alLeerRef.current = alLeer; }, [alLeer]);

  useEffect(() => {
    if (!activo) return;
    let buffer = BUFFER_VACIO;

    const alPulsar = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === TECLA_SIMULAR && !e.repeat) {
        alLeerRef.current(TUI_SIMULADA.numero);
        return;
      }
      // Las teclas seguidas son del lector: que no lleguen al simulador (A, D, F son gestos).
      if (e.timeStamp - buffer.ultimaTeclaMs <= MAX_ENTRE_TECLAS_MS) e.stopPropagation();
      const lectura = leerTecla(buffer, e.key, e.timeStamp);
      buffer = lectura.buffer;
      if (!lectura.uid) return;
      // El Enter del lector no debe pulsar el botón que tenga el foco.
      e.preventDefault();
      alLeerRef.current(lectura.uid);
    };

    window.addEventListener("keydown", alPulsar, { capture: true });
    return () => window.removeEventListener("keydown", alPulsar, { capture: true });
  }, [activo]);
}
