import { useEffect, useRef } from "react";
import { TUI_SIMULADA } from "../../data/tui";
import { BUFFER_VACIO, esCifraHex, leerTecla, MAX_ENTRE_TECLAS_MS } from "./lectorTui";

/** Tecla que simula pasar la TUI de prueba (no es hex, así que el lector real nunca la escribe). */
const TECLA_SIMULAR = "t";

/** Copias que el propio hook vuelve a lanzar: no deben pasar otra vez por el lector. */
const teclasDevueltas = new WeakSet<Event>();

/** Vuelve a lanzar la tecla retenida para que la reciban el simulador y el resto de la página. */
function devolverTecla(original: KeyboardEvent) {
  const copia = new KeyboardEvent("keydown", {
    key: original.key,
    code: original.code,
    shiftKey: original.shiftKey,
    bubbles: true,
    cancelable: true,
  });
  teclasDevueltas.add(copia);
  (original.target ?? window).dispatchEvent(copia);
}

/**
 * Escucha el lector NFC (teclado) mientras `activo` y llama a `alLeer` con el UID
 * de cada tarjeta. La tecla T simula pasar `TUI_SIMULADA`.
 * Cada cifra hex se retiene hasta saber si es del lector (llega otra en < 50 ms) o de una persona: así
 * ni la primera letra del UID llega al simulador (A, D, F son gestos). La de una persona se devuelve con ese retraso.
 */
export function useLectorTui(alLeer: (uid: string) => void, activo = true) {
  const alLeerRef = useRef(alLeer);
  useEffect(() => { alLeerRef.current = alLeer; }, [alLeer]);

  useEffect(() => {
    if (!activo) return;
    let buffer = BUFFER_VACIO;
    let retenida: { tecla: KeyboardEvent; temporizador: number } | null = null;

    const soltarRetenida = (devolver: boolean) => {
      if (!retenida) return;
      window.clearTimeout(retenida.temporizador);
      if (devolver) devolverTecla(retenida.tecla);
      retenida = null;
    };

    const alPulsar = (e: KeyboardEvent) => {
      // Las repeticiones al mantener una tecla también llegan seguidas: son de una persona, no del lector.
      if (teclasDevueltas.has(e) || e.repeat) return;
      if (e.key.toLowerCase() === TECLA_SIMULAR) {
        alLeerRef.current(TUI_SIMULADA.numero);
        return;
      }
      const lectura = leerTecla(buffer, e.key, e.timeStamp);
      buffer = lectura.buffer;

      if (esCifraHex(e.key)) {
        e.stopPropagation();
        e.preventDefault();
        if (buffer.texto.length === 1) {
          // Primera cifra: puede ser el lector o una persona; se sabrá con la siguiente
          soltarRetenida(true);
          retenida = { tecla: e, temporizador: window.setTimeout(() => soltarRetenida(true), MAX_ENTRE_TECLAS_MS) };
        } else {
          soltarRetenida(false);
        }
        return;
      }
      if (!lectura.uid) return;
      // El Enter del lector no debe pulsar el botón que tenga el foco.
      e.stopPropagation();
      e.preventDefault();
      alLeerRef.current(lectura.uid);
    };

    window.addEventListener("keydown", alPulsar, { capture: true });
    return () => {
      window.removeEventListener("keydown", alPulsar, { capture: true });
      soltarRetenida(false);
    };
  }, [activo]);
}
