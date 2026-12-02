import { useCallback, useMemo, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  asignaturasDe,
  type Asignatura,
  type Grado,
} from "../data/academicoData";
import {
  useHorizontalSwipe,
  usePinch,
  useTwoHandSwipe,
} from "../gestures/hooks";
import { BotonGesto } from "./BotonGesto";
import { QrPatternSvg } from "./QrCode";
import { RuletaCursos } from "./RuletaCursos";
import "./AsignaturasSection.css";

/**
 * Sección de Asignaturas (Ramón):
 * - Grado (puño) → Ruleta de curso (giro de mano + puño)
 * - Fichas de asignaturas navegables con swipe horizontal (y flechas ‹ ›)
 * - Pinza (Pinch) para desplegar el QR de la guía docente
 * - Dos manos hacia la izquierda para retroceder a la ruleta
 */
export function AsignaturasSection() {
  const { language, t } = useAccessibility();
  const ui = t.asignaturasUi;

  const [grado, setGrado] = useState<Grado | null>(null);
  const [curso, setCurso] = useState<number | null>(null);
  const [indice, setIndice] = useState(0);
  const [qrAbierto, setQrAbierto] = useState(false);

  const lista = useMemo<Asignatura[]>(() => {
    if (!grado || curso === null) return [];
    return asignaturasDe(grado.id, curso);
  }, [grado, curso]);

  const actual: Asignatura | null = lista[indice] ?? null;
  const enFichas = grado !== null && curso !== null;

  const pasar = useCallback(
    (sentido: "siguiente" | "anterior") => {
      if (lista.length < 2) return;
      setQrAbierto(false);
      setIndice((i) =>
        sentido === "siguiente"
          ? (i + 1) % lista.length
          : (i - 1 + lista.length) % lista.length,
      );
    },
    [lista.length],
  );

  useHorizontalSwipe((direction) => {
    pasar(direction === "right" ? "siguiente" : "anterior");
  }, enFichas);

  usePinch(() => {
    if (actual) setQrAbierto((v) => !v);
  }, enFichas);

  useTwoHandSwipe((direction) => {
    if (direction === "left") {
      setQrAbierto(false);
      setCurso(null);
    }
  }, enFichas);

  if (!grado || curso === null) {
    return (
      <RuletaCursos
        gradoSeleccionado={grado}
        onCambiarGrado={(g) => {
          setGrado(g);
          setCurso(null);
          setIndice(0);
        }}
        onConfirmarCurso={(g, c) => {
          setGrado(g);
          setCurso(c);
          setIndice(0);
          setQrAbierto(false);
        }}
      />
    );
  }

  const tipoGrado = actual?.grados.find(
    (g) => g.gradoId === grado.id && g.curso === curso,
  )?.tipo;

  return (
    <div className="acad-stage">
      <div className="acad-topbar">
        <BotonGesto
          id="asig-back-curso"
          className="acad-back-btn"
          onSelect={() => {
            setQrAbierto(false);
            setCurso(null);
          }}
        >
          ← {ui.changeCourse}
        </BotonGesto>

        <div className="acad-filter-pill">
          <span>{grado.icono}</span>
          <strong>
            {grado.siglas} · {curso}º
          </strong>
        </div>
      </div>

      <div className="acad-carousel">
        <BotonGesto
          id="asig-prev"
          className="acad-arrow"
          disabled={lista.length < 2}
          onSelect={() => pasar("anterior")}
        >
          ‹
        </BotonGesto>

        {actual ? (
          <article className="acad-card">
            <div className="acad-card-badges">
              <span className="acad-badge">{actual.codigo}</span>
              <span className="acad-badge">
                {ui.semester.replace("{n}", String(actual.cuatrimestre))}
              </span>
              <span className="acad-badge">
                {ui.ects.replace("{n}", String(actual.creditosECTS))}
              </span>
              {tipoGrado && (
                <span className="acad-badge accent">
                  {tipoGrado === "obligatoria" ? ui.obligatoria : ui.optativa}
                </span>
              )}
            </div>

            <h2 className="acad-card-title">{actual.nombre[language]}</h2>
            <p className="acad-card-desc">{actual.descripcion[language]}</p>

            <div className="acad-card-meta">
              <div>🏛️ {actual.departamento[language]}</div>
            </div>

            <p className="acad-pinch-hint">🤏 {ui.pinchQr}</p>

            {qrAbierto && (
              <div className="acad-qr-overlay" role="dialog" aria-label={ui.qrTitle}>
                <QrPatternSvg seed={actual.enlaceGuiaDocente} className="acad-qr-svg" />
                <strong>{ui.qrTitle}</strong>
                <span>{actual.enlaceGuiaDocente}</span>
                <small>{ui.qrClose}</small>
              </div>
            )}
          </article>
        ) : (
          <div className="acad-empty">{ui.empty}</div>
        )}

        <BotonGesto
          id="asig-next"
          className="acad-arrow"
          disabled={lista.length < 2}
          onSelect={() => pasar("siguiente")}
        >
          ›
        </BotonGesto>
      </div>

      {lista.length > 0 && (
        <div className="acad-counter">
          {indice + 1} / {lista.length}
        </div>
      )}
    </div>
  );
}
