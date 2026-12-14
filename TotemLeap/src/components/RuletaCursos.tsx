import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { GRADOS, type Grado } from "../data/academicoData";
import {
  useCursorPosition,
  useFistListener,
  useGestureTarget,
  useLeap,
  useTwoHandSwipe,
} from "../gestures/hooks";
import { BotonGesto } from "./BotonGesto";
import "./RuletaCursos.css";

interface RuletaCursosProps {
  gradoSeleccionado: Grado | null;
  onCambiarGrado: (grado: Grado | null) => void;
  onConfirmarCurso: (grado: Grado, curso: number) => void;
}

/**
 * Componente compartido entre Profesorado y Asignaturas:
 *  1. Selección de grado mediante puntero + mantener señalando.
 *  2. Ruleta de cursos controlada girando la mano circularmente en pantalla
 *     y señalando en cualquier punto de la ruleta para confirmar el curso activo.
 *  3. Barrido con dos manos hacia la izquierda para volver a los grados.
 */
export function RuletaCursos({
  gradoSeleccionado,
  onCambiarGrado,
  onConfirmarCurso,
}: RuletaCursosProps) {
  const { language, t } = useAccessibility();
  const { pointing } = useLeap();
  const ui = t.ruletaUi;

  const [cursoActivo, setCursoActivo] = useState(1);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);
  const targetRotationRef = useRef(0);
  const displayRotationRef = useRef(0);
  const prevAngleRef = useRef<number | null>(null);
  const cursoActivoRef = useRef(1);
  const pointingRef = useRef(pointing);

  useEffect(() => {
    pointingRef.current = pointing;
    if (pointing) {
      prevAngleRef.current = null;
    }
  }, [pointing]);

  const cursos = useMemo(() => {
    if (!gradoSeleccionado) return [];
    return Array.from({ length: gradoSeleccionado.cursos }, (_, i) => i + 1);
  }, [gradoSeleccionado]);

  // Reinicia las referencias de la ruleta al cambiar de grado
  useEffect(() => {
    targetRotationRef.current = 0;
    displayRotationRef.current = 0;
    prevAngleRef.current = null;
    cursoActivoRef.current = 1;
    if (dialRef.current) {
      dialRef.current.style.setProperty("--wheel-rot", "0deg");
    }
  }, [gradoSeleccionado]);

  const handleCambiarGrado = useCallback(
    (grado: Grado | null) => {
      setCursoActivo(1);
      onCambiarGrado(grado);
    },
    [onCambiarGrado],
  );

  // Sincroniza el ángulo visual y calcula el curso que queda bajo el puntero superior
  const applyWheelRotation = useCallback(
    (nextDeg: number, totalCursos: number) => {
      displayRotationRef.current = nextDeg;
      if (dialRef.current) {
        dialRef.current.style.setProperty("--wheel-rot", `${nextDeg.toFixed(2)}deg`);
      }
      if (totalCursos <= 0) return;
      const step = 360 / totalCursos;
      const norm = ((-nextDeg % 360) + 360) % 360;
      const idx = Math.round(norm / step) % totalCursos;
      const nextCurso = idx + 1;
      if (nextCurso !== cursoActivoRef.current) {
        cursoActivoRef.current = nextCurso;
        setCursoActivo(nextCurso);
      }
    },
    [],
  );

  // Interpolación continua por fotograma para suavizar el giro y absorber temblores del sensor
  useEffect(() => {
    if (!gradoSeleccionado) return;
    let rafId = 0;
    const totalCursos = gradoSeleccionado.cursos;

    const tick = () => {
      const diff = targetRotationRef.current - displayRotationRef.current;
      if (Math.abs(diff) > 0.04) {
        applyWheelRotation(
          displayRotationRef.current + diff * 0.18,
          totalCursos,
        );
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [gradoSeleccionado, applyWheelRotation]);

  // Seguimiento circular de la mano: acumula el ángulo objetivo cuando la mano está abierta
  useCursorPosition(
    ({ x, y }) => {
      const wheelEl = wheelRef.current;
      if (!wheelEl || !gradoSeleccionado || pointingRef.current) return;

      const rect = wheelEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      // Zona muerta central para evitar saltos bruscos al cruzar el centro exacto
      if (dist < 40) {
        prevAngleRef.current = null;
        return;
      }

      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (prevAngleRef.current === null) {
        prevAngleRef.current = angle;
        return;
      }

      let delta = angle - prevAngleRef.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      prevAngleRef.current = angle;

      // Suavizado cerca del centro y límite por fotograma para evitar saltos
      const radialGain = Math.min(1, (dist - 40) / 80);
      const clampedDelta = Math.max(-14, Math.min(14, delta * 0.85 * radialGain));
      targetRotationRef.current += clampedDelta;
    },
    gradoSeleccionado !== null,
  );

  const confirmarCursoActivo = useCallback(() => {
    if (!gradoSeleccionado) return;
    onConfirmarCurso(gradoSeleccionado, cursoActivoRef.current);
  }, [gradoSeleccionado, onConfirmarCurso]);

  // Permite confirmar el curso señalando cualquier parte del área de la ruleta (no solo el centro)
  const { ref: wheelAreaRef, isHovered: wheelHovered } =
    useGestureTarget<HTMLDivElement>({
      id: "ruleta-confirm-center",
      onSelect: confirmarCursoActivo,
      disabled: gradoSeleccionado === null,
      priority: 1,
    });

  // Cerrar el puño en la ruleta entra al curso activo (salvo si se apunta a otro botón concreto)
  useFistListener(
    (hoveredTargetId) => {
      if (!gradoSeleccionado) return;
      if (hoveredTargetId && hoveredTargetId !== "ruleta-confirm-center") return;
      onConfirmarCurso(gradoSeleccionado, cursoActivoRef.current);
    },
    gradoSeleccionado !== null,
  );

  // Dos manos hacia la izquierda: retroceder a la selección de grado
  useTwoHandSwipe(
    (direction) => {
      if (direction === "left") {
        handleCambiarGrado(null);
      }
    },
    gradoSeleccionado !== null,
  );

  // Paso 1: Selección de Grado
  if (!gradoSeleccionado) {
    return (
      <div className="ruleta-stage">
        <div className="ruleta-header-block">
          <h2 className="ruleta-title">{ui.selectDegreeTitle}</h2>
          <p className="ruleta-subtitle">{ui.selectDegreeHint}</p>
        </div>

        <div className="grados-grid">
          {GRADOS.map((grado) => (
            <BotonGesto
              key={grado.id}
              id={`grado-${grado.id}`}
              className="grado-card"
              onSelect={() => handleCambiarGrado(grado)}
            >
              <span className="grado-icono" aria-hidden="true">
                {grado.icono}
              </span>
              <span
                className="grado-siglas"
                style={{ color: grado.colorAccent }}
              >
                {grado.siglas}
              </span>
              <span className="grado-nombre">{grado.nombre[language]}</span>
              <span className="grado-cursos-pill">
                {ui.coursesCount.replace("{n}", String(grado.cursos))}
              </span>
            </BotonGesto>
          ))}
        </div>
      </div>
    );
  }

  // Paso 2: Ruleta de Cursos
  const stepDeg = 360 / cursos.length;

  return (
    <div className="ruleta-stage">
      <div className="ruleta-topbar">
        <BotonGesto
          id="ruleta-back-grado"
          className="ruleta-back-btn"
          onSelect={() => handleCambiarGrado(null)}
        >
          ← {ui.changeDegree}
        </BotonGesto>

        <div className="ruleta-grado-badge">
          <span>{gradoSeleccionado.icono}</span>
          <strong>{gradoSeleccionado.siglas}</strong>
        </div>
      </div>

      <div className="ruleta-header-block">
        <h2 className="ruleta-title">{ui.wheelTitle}</h2>
        <p className="ruleta-subtitle">{ui.wheelHint}</p>
      </div>

      <div
        ref={wheelAreaRef}
        className={`ruleta-wheel-area ${wheelHovered ? "is-hovered" : ""}`}
      >
        <div className="ruleta-pointer" aria-hidden="true">
          ▼
        </div>

        <div ref={wheelRef} className="ruleta-wheel">
          <div ref={dialRef} className="ruleta-dial">
            <div className="ruleta-ring-track" />
            {cursos.map((curso, idx) => {
              const nodeAngle = idx * stepDeg;
              const isSelected = curso === cursoActivo;
              return (
                <div
                  key={curso}
                  className={`ruleta-node ${isSelected ? "is-selected" : ""}`}
                  style={
                    {
                      "--node-angle": `${nodeAngle}deg`,
                    } as React.CSSProperties
                  }
                >
                  <span>{curso}º</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className={`ruleta-center-hub ${wheelHovered ? "is-hovered" : ""}`}
            onClick={confirmarCursoActivo}
          >
            <span className="ruleta-center-curso">
              {ui.courseLabel.replace("{n}", String(cursoActivo))}
            </span>
            <span className="ruleta-center-cta">☝️ {ui.fistToEnter}</span>
          </button>
        </div>
      </div>

      {/* Acceso rápido alternativo por si se desea pulsar directamente un curso */}
      <div className="ruleta-quick-row">
        {cursos.map((curso) => (
          <BotonGesto
            key={curso}
            id={`ruleta-chip-${curso}`}
            className={`ruleta-quick-chip ${curso === cursoActivo ? "is-active" : ""}`}
            active={curso === cursoActivo}
            onSelect={() => onConfirmarCurso(gradoSeleccionado, curso)}
          >
            {curso}º
          </BotonGesto>
        ))}
      </div>
    </div>
  );
}
