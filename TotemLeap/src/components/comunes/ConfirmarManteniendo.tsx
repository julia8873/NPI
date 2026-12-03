import { useCallback, useEffect, useRef, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { useGestureTarget, useLeap } from "../../gestures/hooks";
import { TEXTOS_COMUNES } from "../../i18n/comun";
import "./ConfirmarManteniendo.css";

interface ConfirmarManteniendoProps {
  id: string;
  texto: string;
  onConfirmar: () => void;
  /** Sustituye a "Mantén el puño cerrado" (p. ej. "Mantén: primer hueco libre"). */
  ayuda?: string;
  /** Puño (o pulsación) soltado antes de llenar el anillo: permite una segunda acción con el puño corto. */
  onPulsacionCorta?: () => void;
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
}

/**
 * El puño solo cuenta si se cierra ENCIMA del botón (llegar con él ya cerrado no) y solo se da por soltado
 * al abrirse de verdad: histéresis, porque el grabStrength oscila cerca del umbral con el puño mantenido.
 */
function siguienteEstadoPuno(previo: EstadoPuno, isHovered: boolean, fistProgress: number): EstadoPuno {
  const entradas = { isHovered, fistProgress };
  if (!isHovered) return { cerrado: false, armado: false, ...entradas };
  if (fistProgress <= PROGRESO_PUNO_ABIERTO) return { cerrado: false, armado: true, ...entradas };
  if (fistProgress >= 1 && previo.armado) return { cerrado: true, armado: false, ...entradas };
  return { ...previo, ...entradas };
}

/** El puño instantáneo no debe confirmar: solo se usa el hover del objetivo. */
const sinAccion = () => {};

/**
 * Botón para acciones sin vuelta atrás (reservar, confirmar cita): un anillo se
 * llena mientras se mantiene el puño cerrado encima (~1 s, `--confirmar-duracion`)
 * y solo al completarse confirma. Con ratón o teclado, mantener pulsado; con el simulador, mantener la tecla F.
 */
export function ConfirmarManteniendo({
  id,
  texto,
  onConfirmar,
  ayuda,
  onPulsacionCorta,
}: ConfirmarManteniendoProps) {
  const { language } = useAccessibility();
  const { simulatorEnabled } = useLeap();
  const { ref, isHovered, fistProgress } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect: sinAccion,
  });
  const [pulsado, setPulsado] = useState(false);
  const [puno, setPuno] = useState<EstadoPuno>({ cerrado: false, armado: false, isHovered, fistProgress });
  if (puno.isHovered !== isHovered || puno.fistProgress !== fistProgress) {
    setPuno(siguienteEstadoPuno(puno, isHovered, fistProgress));
  }
  const punoCerrado = puno.cerrado;
  const llenando = pulsado || punoCerrado;
  const confirmadoRef = useRef(false);
  const pulsadoRef = useRef(false);
  const onPulsacionCortaRef = useRef(onPulsacionCorta);
  useEffect(() => { onPulsacionCortaRef.current = onPulsacionCorta; }, [onPulsacionCorta]);

  /** Ratón, teclado o tecla F del simulador (la mano real va por `fistProgress`, abajo). */
  const empezar = useCallback(() => {
    confirmadoRef.current = false;
    pulsadoRef.current = true;
    setPulsado(true);
  }, []);
  const soltar = useCallback((cuentaComoCorta: boolean) => {
    if (cuentaComoCorta && pulsadoRef.current && !confirmadoRef.current) onPulsacionCortaRef.current?.();
    pulsadoRef.current = false;
    setPulsado(false);
  }, []);

  // Con la mano: solo cuenta como corta si el puño se abre encima (salir del botón con él cerrado no).
  const punoCerradoAntesRef = useRef(false);
  useEffect(() => {
    if (punoCerrado) confirmadoRef.current = false;
    else if (punoCerradoAntesRef.current && isHovered && !confirmadoRef.current) onPulsacionCortaRef.current?.();
    punoCerradoAntesRef.current = punoCerrado;
  }, [punoCerrado, isHovered]);

  // La F del simulador es un puño instantáneo sin progreso: aquí se escucha cuánto se mantiene.
  useEffect(() => {
    if (!simulatorEnabled || !isHovered) return;
    const esF = (e: KeyboardEvent) => e.key.toLowerCase() === "f";
    const bajar = (e: KeyboardEvent) => esF(e) && !e.repeat && empezar();
    const subir = (e: KeyboardEvent) => esF(e) && soltar(true);
    window.addEventListener("keydown", bajar);
    window.addEventListener("keyup", subir);
    return () => {
      window.removeEventListener("keydown", bajar);
      window.removeEventListener("keyup", subir);
      soltar(false);
    };
  }, [simulatorEnabled, isHovered, empezar, soltar]);

  const confirmar = () => {
    confirmadoRef.current = true;
    onConfirmar();
  };
  const esTeclaDePulsar = (tecla: string) => tecla === " " || tecla === "Enter";

  return (
    <button
      ref={ref}
      type="button"
      className={`comun-confirmar ${isHovered ? "is-hovered" : ""} ${llenando ? "is-llenando" : ""}`}
      onPointerDown={empezar}
      onPointerUp={() => soltar(true)}
      onPointerLeave={() => soltar(false)}
      onPointerCancel={() => soltar(false)}
      onBlur={() => soltar(false)}
      onKeyDown={(e) => esTeclaDePulsar(e.key) && !e.repeat && empezar()}
      onKeyUp={(e) => esTeclaDePulsar(e.key) && soltar(true)}
    >
      <svg className="comun-confirmar-anillo" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" pathLength={100} />
        <circle
          className="comun-confirmar-progreso"
          cx="20"
          cy="20"
          r="17"
          pathLength={100}
          onAnimationEnd={confirmar}
        />
      </svg>
      <span className="comun-confirmar-textos">
        <span className="comun-confirmar-texto">{texto}</span>
        <span className="comun-confirmar-ayuda">{ayuda ?? TEXTOS_COMUNES[language].mantenPuno}</span>
      </span>
    </button>
  );
}
