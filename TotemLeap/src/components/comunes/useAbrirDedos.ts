import { useEffect, useRef } from "react";
import { useLeap, usePinch } from "../../gestures/hooks";
import type { PinchListener } from "../../gestures/types";

/** Por debajo de esta fuerza de pinza, los dedos ya están separados. */
const PINZA_ABIERTA = 0.35;
/** Por encima, la mano se está cerrando en un puño: no es este gesto. */
const PUNO_MAXIMO = 0.6;
/** Los dedos tienen que abrirse antes de este tiempo desde que se juntaron. */
const MS_PARA_ABRIR = 1500;

/**
 * Gesto propio de Biblioteca: juntar índice y pulgar y volver a abrirlos. La pinza del núcleo solo lo arma; `onAbrir`
 * se llama al separar los dedos, con el id del objetivo que había bajo el cursor al juntarlos. Se desarma si se tarda
 * demasiado, se cierra el puño o deja de haber una sola mano. En el simulador, `P` hace el gesto completo.
 */
export function useAbrirDedos(onAbrir: PinchListener, activo = true) {
  const { telemetry, handsCount, simulatorEnabled } = useLeap();
  const onAbrirRef = useRef(onAbrir);
  useEffect(() => { onAbrirRef.current = onAbrir; }, [onAbrir]);
  const pinzaRef = useRef<{ idObjetivo: string | null; desde: number } | null>(null);

  usePinch((idObjetivo) => {
    if (simulatorEnabled) onAbrirRef.current(idObjetivo);
    else pinzaRef.current = { idObjetivo, desde: performance.now() };
  }, activo);

  useEffect(() => {
    const pinza = pinzaRef.current;
    if (!pinza) return;
    const caducada = performance.now() - pinza.desde > MS_PARA_ABRIR;
    if (!activo || caducada || handsCount !== 1 || telemetry.grab > PUNO_MAXIMO) {
      pinzaRef.current = null;
    } else if (telemetry.pinch < PINZA_ABIERTA) {
      pinzaRef.current = null;
      onAbrirRef.current(pinza.idObjetivo);
    }
  }, [telemetry, handsCount, activo]);
}
