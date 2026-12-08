import { useEffect, useRef } from "react";
import { useLeap } from "../../gestures/hooks";
import type { LeapFrame } from "../../gestures/types";

/** Mismo servicio que usa `LeapProvider`: el servicio de Leap admite varios clientes, así no se toca el núcleo. */
const LEAP_WS_URL = "ws://127.0.0.1:6437/v6.json";
const MS_RECONECTAR = 2500;
/** El número tiene que mantenerse este tiempo: al estirar o cerrar la mano se pasa por otros números. */
const MS_ESTABLE = 500;
/** Por encima, la mano se está cerrando (puño para confirmar): no se cuentan sus dedos. */
const PUNO_MAXIMO = 0.4;
/** Por encima (mm/s), la mano se está moviendo para apuntar: no se cuentan sus dedos. */
const VELOCIDAD_MAXIMA = 180;

/** Dedos estirados de la primera mano si está quieta y abierta (pulgar incluido); null si no cuenta. */
function dedosEstirados(frame: LeapFrame): number | null {
  const mano = frame.hands?.[0];
  if (!mano || mano.grabStrength > PUNO_MAXIMO || Math.hypot(...mano.palmVelocity) > VELOCIDAD_MAXIMA) return null;
  return (frame.pointables ?? []).filter((dedo) => dedo.handId === mano.id && dedo.extended).length;
}

/**
 * Gesto propio de Biblioteca: enseñar de 1 a `max` dedos con la mano quieta elige ese número (p. ej. horas de
 * reserva). Llama a `onContar` una vez cada vez que un número se mantiene `MS_ESTABLE`; la mano abierta (más de
 * `max`), el puño y la mano en movimiento no cuentan, así se puede seguir apuntando y confirmando. Con `activo`
 * a false se ignora la mano sin cerrar la conexión. En el simulador, teclas 1…`max`.
 */
export function useContarDedos(max: number, onContar: (dedos: number) => void, activo = true) {
  const { simulatorEnabled } = useLeap();
  const onContarRef = useRef(onContar);
  const activoRef = useRef(activo);
  useEffect(() => {
    onContarRef.current = onContar;
    activoRef.current = activo;
  }, [onContar, activo]);

  useEffect(() => {
    if (simulatorEnabled) {
      const alPulsar = (evento: KeyboardEvent) => {
        const numero = Number(evento.key);
        if (activoRef.current && !evento.repeat && Number.isInteger(numero) && numero >= 1 && numero <= max) {
          onContarRef.current(numero);
        }
      };
      window.addEventListener("keydown", alPulsar);
      return () => window.removeEventListener("keydown", alPulsar);
    }

    let socket: WebSocket | null = null;
    let reconexion: number | undefined;
    let cerrado = false;
    let candidato: number | null = null;
    let desde = 0;
    let avisado = false;

    const conectar = () => {
      socket = new WebSocket(LEAP_WS_URL);
      // Igual que `LeapProvider`: pedir frames aunque la ventana no tenga el foco.
      socket.onopen = () => socket?.send(JSON.stringify({ background: true }));
      socket.onclose = () => {
        if (!cerrado) reconexion = window.setTimeout(conectar, MS_RECONECTAR);
      };
      socket.onerror = () => socket?.close();
      socket.onmessage = (evento) => {
        const dedos = activoRef.current ? dedosEstirados(JSON.parse(evento.data) as LeapFrame) : null;
        const ahora = performance.now();
        if (dedos !== candidato) {
          // Cada número nuevo se avisa una vez, aunque sea el mismo que antes (p. ej. tras tocar −/+).
          candidato = dedos;
          desde = ahora;
          avisado = false;
          return;
        }
        if (!avisado && candidato !== null && candidato >= 1 && candidato <= max && ahora - desde >= MS_ESTABLE) {
          avisado = true;
          onContarRef.current(candidato);
        }
      };
    };
    conectar();

    return () => {
      cerrado = true;
      window.clearTimeout(reconexion);
      socket?.close();
    };
  }, [max, simulatorEnabled]);
}
