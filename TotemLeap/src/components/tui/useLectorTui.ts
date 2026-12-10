import { useEffect, useRef } from "react";
import { TUI_SIMULADA } from "../../data/tui";
import { BUFFER_VACIO, esCifraHex, leerTecla, MAX_ENTRE_TECLAS_MS } from "./lectorTui";

/** Tecla que simula pasar la TUI de prueba (no es hex, así que el lector real nunca la escribe). */
const TECLA_SIMULAR = "t";

const TECLAS_MODIFICADORAS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);

/** Copias que el propio hook vuelve a lanzar: no deben pasar otra vez por el lector. */
const teclasDevueltas = new WeakSet<Event>();

/** Vuelve a lanzar una tecla retenida (keydown o keyup) para que la reciban el simulador y el resto de la página. */
function devolverTecla(original: KeyboardEvent) {
  const copia = new KeyboardEvent(original.type, {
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
 * ni la primera letra del UID llega al simulador (A, D, F son gestos). La de una persona se devuelve con ese retraso,
 * antes que cualquier otra tecla posterior y con su keyup detrás (si se suelta antes, se retiene también).
 */
export function useLectorTui(alLeer: (uid: string) => void, activo = true) {
  const alLeerRef = useRef(alLeer);
  useEffect(() => { alLeerRef.current = alLeer; }, [alLeer]);

  useEffect(() => {
    if (!activo) return;
    let buffer = BUFFER_VACIO;
    let retenida: { tecla: KeyboardEvent; soltada: KeyboardEvent | null; temporizador: number } | null = null;

    const soltarRetenida = (devolver: boolean) => {
      if (!retenida) return;
      const { tecla, soltada, temporizador } = retenida;
      window.clearTimeout(temporizador);
      retenida = null;
      if (!devolver) return;
      devolverTecla(tecla);
      if (soltada) devolverTecla(soltada);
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
          retenida = {
            tecla: e,
            soltada: null,
            temporizador: window.setTimeout(() => soltarRetenida(true), MAX_ENTRE_TECLAS_MS),
          };
        } else {
          soltarRetenida(false);
        }
        return;
      }
      if (!lectura.uid) {
        // Otra tecla (o un Enter suelto): la retenida va primero, para no invertir el orden. Los modificadores no
        // cuentan: algunos lectores mandan Shift antes de cada letra mayúscula del UID.
        if (!TECLAS_MODIFICADORAS.has(e.key)) soltarRetenida(true);
        return;
      }
      soltarRetenida(false);
      // El Enter del lector no debe pulsar el botón que tenga el foco.
      e.stopPropagation();
      e.preventDefault();
      alLeerRef.current(lectura.uid);
    };

    // Soltar la tecla retenida antes de devolverla: se retiene también, para que llegue después del keydown.
    const alSoltar = (e: KeyboardEvent) => {
      if (teclasDevueltas.has(e) || !retenida || e.code !== retenida.tecla.code || retenida.soltada) return;
      e.stopPropagation();
      e.preventDefault();
      retenida.soltada = e;
    };

    window.addEventListener("keydown", alPulsar, { capture: true });
    window.addEventListener("keyup", alSoltar, { capture: true });
    return () => {
      window.removeEventListener("keydown", alPulsar, { capture: true });
      window.removeEventListener("keyup", alSoltar, { capture: true });
      soltarRetenida(false);
    };
  }, [activo]);
}
