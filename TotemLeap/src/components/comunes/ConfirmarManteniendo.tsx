import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { useGestureTarget } from "../../gestures/hooks";
import { TEXTOS_COMUNES } from "../../i18n/comun";
import "./ConfirmarManteniendo.css";

interface ConfirmarManteniendoProps {
  id: string;
  texto: string;
  onConfirmar: () => void;
}

/** El puño instantáneo no debe confirmar: solo se usa el hover del objetivo. */
const sinAccion = () => {};

/**
 * Botón para acciones sin vuelta atrás (reservar, confirmar cita): un anillo se
 * llena mientras se mantiene el puño cerrado encima (~1 s, `--confirmar-duracion`)
 * y solo al completarse confirma. Con ratón o teclado, mantener pulsado.
 */
export function ConfirmarManteniendo({ id, texto, onConfirmar }: ConfirmarManteniendoProps) {
  const { language } = useAccessibility();
  const { ref, isHovered, fistProgress } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect: sinAccion,
  });
  const [pulsado, setPulsado] = useState(false);
  const llenando = pulsado || (isHovered && fistProgress >= 1);

  const soltar = () => setPulsado(false);
  const esTeclaDePulsar = (tecla: string) => tecla === " " || tecla === "Enter";

  return (
    <button
      ref={ref}
      type="button"
      className={`comun-confirmar ${isHovered ? "is-hovered" : ""} ${llenando ? "is-llenando" : ""}`}
      onPointerDown={() => setPulsado(true)}
      onPointerUp={soltar}
      onPointerLeave={soltar}
      onPointerCancel={soltar}
      onBlur={soltar}
      onKeyDown={(e) => esTeclaDePulsar(e.key) && setPulsado(true)}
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
      <span className="comun-confirmar-texto">{texto}</span>
      <span className="comun-confirmar-ayuda">✊ {TEXTOS_COMUNES[language].mantenPuno}</span>
    </button>
  );
}
