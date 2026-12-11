import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { GRADOS, type Grado } from "../data/academicoData";
import {
  useCursorPosition,
  useFistListener,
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
 *  1. Selección de grado mediante puntero + cerrar puño.
 *  2. Ruleta de cursos controlada girando la mano circularmente en pantalla
 *     y cerrando el puño para confirmar el curso activo.
 *  3. Barrido con dos manos hacia la izquierda para volver a los grados.
 */
export function RuletaCursos({
  gradoSeleccionado,
  onCambiarGrado,
  onConfirmarCurso,
}: RuletaCursosProps) {
  const { language, t } = useAccessibility();
  const ui = t.ruletaUi;

  const [cursoActivo, setCursoActivo] = useState(1);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);
  const rotationRef = useRef(0);
  const prevAngleRef = useRef<number | null>(null);
  const cursoActivoRef = useRef(1);

  const cursos = useMemo(() => {
    if (!gradoSeleccionado) return [];
    return Array.from({ length: gradoSeleccionado.cursos }, (_, i) => i + 1);
  }, [gradoSeleccionado]);

  // Reinicia las referencias de la ruleta al cambiar de grado
  useEffect(() => {
    rotationRef.current = 0;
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
      rotationRef.current = nextDeg;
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

  // Seguimiento circular de la mano a 60+ FPS sin re-renders por fotograma
  useCursorPosition(
    ({ x, y }) => {
      const wheelEl = wheelRef.current;
      if (!wheelEl || !gradoSeleccionado) return;

      const rect = wheelEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      // Zona muerta central para evitar saltos bruscos al cruzar el centro exacto
      if (dist < 28) {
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

      // Filtro suave de pequeños saltos
      if (Math.abs(delta) < 0.35) return;

      applyWheelRotation(rotationRef.current + delta, gradoSeleccionado.cursos);
    },
    gradoSeleccionado !== null,
  );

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

      <div className="ruleta-wheel-area">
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

          <BotonGesto
            id="ruleta-confirm-center"
            className="ruleta-center-hub"
            onSelect={() => onConfirmarCurso(gradoSeleccionado, cursoActivo)}
          >
            <span className="ruleta-center-curso">
              {ui.courseLabel.replace("{n}", String(cursoActivo))}
            </span>
            <span className="ruleta-center-cta">☝️ {ui.fistToEnter}</span>
          </BotonGesto>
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
