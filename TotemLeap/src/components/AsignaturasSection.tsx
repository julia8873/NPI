import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  asignaturasDe,
  buscarProfesorPorId,
  estaProfesorDisponibleAhora,
  type Asignatura,
  type Grado,
  type Profesor,
} from "../data/academicoData";
import { LIBROS } from "../data/biblioteca";
import {
  useHorizontalSwipe,
  usePinch,
  useTwoHandSwipe,
} from "../gestures/hooks";
import { BotonGesto } from "./BotonGesto";
import { PanelQr } from "./comunes/PanelQr";
import { RuletaCursos } from "./RuletaCursos";
import "./AsignaturasSection.css";

interface AsignaturasSectionProps {
  onOpenProfesor?: (profesorId: string) => void;
}

/**
 * Sección de Asignaturas (Ramón):
 * - Grado → Ruleta de curso → Ficha a pantalla completa navegable con swipe horizontal
 * - Muestra horario semanal, profesores con botones grandes (enlazan a Profesorado) y bibliografía
 * - Pinza (Pinch) para desplegar el QR de la guía docente usando <PanelQr />
 * - Dos manos hacia la izquierda para retroceder a la ruleta
 */
export function AsignaturasSection({ onOpenProfesor }: AsignaturasSectionProps) {
  const { language, t } = useAccessibility();
  const ui = t.asignaturasUi;

  const [grado, setGrado] = useState<Grado | null>(null);
  const [curso, setCurso] = useState<number | null>(null);
  const [indice, setIndice] = useState(0);
  const [qrAbierto, setQrAbierto] = useState(false);
  const [imagenesFallidas, setImagenesFallidas] = useState<Record<string, boolean>>({});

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
  }, enFichas && !qrAbierto);

  usePinch(() => {
    if (actual) setQrAbierto((v) => !v);
  }, enFichas);

  useTwoHandSwipe((direction) => {
    if (direction === "left" && !qrAbierto) {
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

  const profesoresAsignatura: Profesor[] = actual
    ? actual.profesoresIds
        .map((id) => buscarProfesorPorId(id))
        .filter((p): p is Profesor => p !== undefined)
    : [];

  const libroRecomendado = actual?.libroIsbn
    ? LIBROS.find((l) => l.isbn === actual.libroIsbn) ?? null
    : null;

  const mostrarImagen = actual?.imagen && !imagenesFallidas[actual.codigo];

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
          <article
            className="acad-card"
            style={{ "--area-color": actual.areaColor } as CSSProperties}
          >
            {/* Cabecera visual temática + título + badges */}
            <div className="acad-hero">
              <div className="acad-visual-box">
                {mostrarImagen ? (
                  <img
                    src={actual.imagen}
                    alt={actual.nombre[language]}
                    className="acad-visual-img"
                    onError={() =>
                      setImagenesFallidas((prev) => ({
                        ...prev,
                        [actual.codigo]: true,
                      }))
                    }
                  />
                ) : (
                  <span className="acad-visual-icon" aria-hidden="true">
                    {actual.areaIcono}
                  </span>
                )}
              </div>

              <div className="acad-hero-copy">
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
                <div className="acad-card-dept">🏛️ {actual.departamento[language]}</div>
              </div>
            </div>

            <p className="acad-card-desc">{actual.descripcion[language]}</p>

            {/* Horario semanal de clases */}
            <div className="acad-block">
              <span className="acad-block-title">{ui.scheduleTitle}</span>
              <div className="acad-schedule-grid">
                {actual.horario.map((ses, idx) => (
                  <div key={idx} className="acad-schedule-item">
                    <span className={`acad-ses-tag ${ses.tipo}`}>
                      {ses.tipo === "teoria" ? ui.theory : ui.practice} · {ses.grupo}
                    </span>
                    <strong className="acad-ses-time">
                      {ses.dia[language]} · {ses.horaInicio} – {ses.horaFin}
                    </strong>
                    <span className="acad-ses-room">📍 {ses.aula}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Profesorado en botones grandes (saltan a su ficha en Profesorado) */}
            {profesoresAsignatura.length > 0 && (
              <div className="acad-block">
                <span className="acad-block-title">{ui.professorsTitle}</span>
                <div className="acad-profs-grid">
                  {profesoresAsignatura.map((prof) => {
                    const disponible = estaProfesorDisponibleAhora(prof);
                    return (
                      <BotonGesto
                        key={prof.id}
                        id={`asig-prof-${prof.id}`}
                        className="acad-prof-btn"
                        onSelect={() => onOpenProfesor?.(prof.id)}
                      >
                        <div className="acad-prof-top">
                          <strong className="acad-prof-name">{prof.nombre}</strong>
                          <span
                            className={`acad-prof-dot ${disponible ? "online" : "offline"}`}
                          >
                            {disponible ? `🟢 ${ui.availableShort}` : `🔴 ${ui.unavailableShort}`}
                          </span>
                        </div>
                        <span className="acad-prof-meta">
                          🏢 {prof.despacho} · {ui.professorSub} →
                        </span>
                      </BotonGesto>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bibliografía recomendada usando las portadas reales de Biblioteca */}
            {libroRecomendado && (
              <div className="acad-book-strip">
                <img
                  src={`/portadas/${libroRecomendado.isbn}.jpg`}
                  alt={libroRecomendado.titulo}
                  className="acad-book-cover"
                />
                <div className="acad-book-info">
                  <span className="acad-book-kicker">📚 {ui.recommendedBookTitle}</span>
                  <strong className="acad-book-title">{libroRecomendado.titulo}</strong>
                  <span className="acad-book-meta">
                    {libroRecomendado.autores} ·{" "}
                    {ui.libraryFloor
                      .replace("{p}", String(libroRecomendado.planta))
                      .replace("{e}", String(libroRecomendado.estanteria))}
                  </span>
                </div>
              </div>
            )}

            <p className="acad-pinch-hint">🤏 {ui.pinchQr}</p>

            {/* Panel QR compartido con Secretaría y Biblioteca */}
            <PanelQr
              id="asig-qr-panel"
              abierto={qrAbierto}
              semilla={actual.enlaceGuiaDocente}
              titulo={ui.qrTitle}
              ayuda={ui.qrSubtitle}
              onCerrar={() => setQrAbierto(false)}
            />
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
