import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { useGestureTarget, useLeap } from "../../gestures/hooks";
import { TEXTOS_COMUNES } from "../../i18n/comun";
import { sinAccion } from "./sinAccion";
import "./ConfirmarManteniendo.css";

interface ConfirmarManteniendoProps {
  id: string;
  texto: string;
  onConfirmar: () => void;
  /** Sustituye a "Mantén el puño cerrado" (p. ej. "Mantén: primer hueco libre"). */
  ayuda?: string;
  /** Clases extra (p. ej. para hacerlo cuadrado). */
  className?: string;
  /** Confirma al mantener una mano quieta sobre el botón, sin cerrar el puño. */
  confirmarPorHover?: boolean;
}

/** Por debajo de este progreso del puño (0..1) la mano cuenta como abierta. */
const PROGRESO_PUNO_ABIERTO = 0.3;

/** Puño de la mano real sobre el botón, más las entradas con que se calculó (para recalcular al cambiar). */
interface EstadoPuno {
  cerrado: boolean;
  /** La mano se ha visto abierta encima: el siguiente cierre cuenta. */
  armado: boolean;
  isHovered: boolean;
  fistProgress: number;
  unaMano: boolean;
}

type EntradasPuno = Pick<EstadoPuno, "isHovered" | "fistProgress" | "unaMano">;

/**
 * El puño solo cuenta si se cierra ENCIMA del botón (llegar con él ya cerrado no) y solo se da por soltado
 * al abrirse de verdad: histéresis, porque el grabStrength oscila cerca del umbral con el puño mantenido.
 * Si entra otra mano, el núcleo deja de medir el puño: se cancela y hay que abrirlo para volver a empezar.
 */
function siguienteEstadoPuno(previo: EstadoPuno, entradas: EntradasPuno): EstadoPuno {
  const { isHovered, fistProgress, unaMano } = entradas;
  if (!isHovered || !unaMano) return { cerrado: false, armado: false, ...entradas };
  if (fistProgress <= PROGRESO_PUNO_ABIERTO) return { cerrado: false, armado: true, ...entradas };
  if (fistProgress >= 1 && previo.armado) return { cerrado: true, armado: false, ...entradas };
  return { ...previo, ...entradas };
}

/** El puño instantáneo no debe confirmar: solo se usa el hover del objetivo. */

/**
 * Botón para acciones sin vuelta atrás: un anillo se llena mientras se mantiene el puño cerrado encima
 * o, en modo hover, mientras una mano permanece sobre el botón. Con ratón o teclado, mantener pulsado.
 */
export function ConfirmarManteniendo({
  id,
  texto,
  onConfirmar,
  ayuda,
  className = "",
  confirmarPorHover = false,
}: ConfirmarManteniendoProps) {
  const { language } = useAccessibility();
  const { simulatorEnabled, handsCount, pointing } = useLeap();
  const unaMano = simulatorEnabled || handsCount === 1;
  const { ref, isHovered, fistProgress } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect: sinAccion,
    // El anillo lo mide este botón (señalar y mantener más tiempo): el núcleo no debe pulsarlo
    selectionMode: "manteniendo",
  });
  const [pulsado, setPulsado] = useState(false);
  const [puno, setPuno] = useState<EstadoPuno>({ cerrado: false, armado: false, isHovered, fistProgress, unaMano });
  if (puno.isHovered !== isHovered || puno.fistProgress !== fistProgress || puno.unaMano !== unaMano) {
    setPuno(siguienteEstadoPuno(puno, { isHovered, fistProgress, unaMano }));
  }
  const punoCerrado = puno.cerrado;
  // "Mantener encima" también exige señalar con el índice (como todo el tótem); con el ratón del simulador basta encima
  const manoSobreBoton =
    confirmarPorHover && isHovered && unaMano && (pointing || simulatorEnabled);
  // Con la mano real se confirma SEÑALANDO el botón y manteniendo; la F del simulador sigue como puño
  const senalandoBoton = isHovered && unaMano && pointing;
  const llenando =
    pulsado || (confirmarPorHover ? manoSobreBoton : punoCerrado || senalandoBoton);
  const textoAyuda = ayuda ?? (confirmarPorHover
    ? TEXTOS_COMUNES[language].mantenerMano
    : TEXTOS_COMUNES[language].mantenPuno);

  /** Ratón o teclado (la mano y la tecla F del simulador van por `fistProgress`). */
  const empezar = () => setPulsado(true);
  const soltar = () => setPulsado(false);
  const esTeclaDePulsar = (tecla: string) => tecla === " " || tecla === "Enter";

  return (
    <button
      ref={ref}
      type="button"
      className={`comun-confirmar ${className} ${isHovered ? "is-hovered" : ""} ${llenando ? "is-llenando" : ""} ${manoSobreBoton ? "is-hover-confirmando" : ""}`}
      onPointerDown={empezar}
      onPointerUp={soltar}
      onPointerLeave={soltar}
      onPointerCancel={soltar}
      onBlur={soltar}
      onKeyDown={(e) => esTeclaDePulsar(e.key) && !e.repeat && empezar()}
      onKeyUp={(e) => esTeclaDePulsar(e.key) && soltar()}
    >
      <svg className="comun-confirmar-anillo" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" pathLength={100} />
        <circle
          className="comun-confirmar-progreso"
          cx="20"
          cy="20"
          r="17"
          pathLength={100}
          onAnimationEnd={onConfirmar}
        />
      </svg>
      <span className="comun-confirmar-textos">
        <span className="comun-confirmar-texto">{texto}</span>
        {textoAyuda && <span className="comun-confirmar-ayuda">{textoAyuda}</span>}
      </span>
    </button>
  );
}
