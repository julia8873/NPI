import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  GRADOS,
  buscarProfesorPorId,
  estaProfesorDisponibleAhora,
  profesoresDe,
  registrarReservaTutoria,
  tutoriasReservadas,
  type Grado,
  type Profesor,
  type TramoTutoria,
} from "../data/academicoData";
import { useHorizontalSwipe, useTwoHandSwipe } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { BotonGesto } from "./BotonGesto";
import { irAlMapa } from "./comunes/irAlMapa";
import { RuletaCursos } from "./RuletaCursos";
import { ConfirmarConTui, type Tui } from "./tui/ConfirmarConTui";
import { abreviarTitular } from "./tui/lectorTui";
import "./ProfesoradoSection.css";

interface ProfesoradoSectionProps {
  initialProfesorId?: string | null;
  onNavigateSection?: (id: SectionId) => void;
}

type PasoReserva = "ficha" | "franjas" | "confirmada";

/** Resuelve el estado inicial si se llega desde una asignatura con un profesor preseleccionado. */
function estadoInicialDesdeProfesor(initialProfesorId?: string | null): {
  grado: Grado | null;
  curso: number | null;
  indice: number;
} {
  if (!initialProfesorId) return { grado: null, curso: null, indice: 0 };
  const prof = buscarProfesorPorId(initialProfesorId);
  const primeraDocencia = prof?.docencia[0];
  const grado = primeraDocencia
    ? GRADOS.find((g) => g.id === primeraDocencia.gradoId) ?? null
    : null;
  if (!prof || !primeraDocencia || !grado) {
    return { grado: null, curso: null, indice: 0 };
  }
  const lista = profesoresDe(grado.id, primeraDocencia.curso);
  const idx = Math.max(
    0,
    lista.findIndex((p) => p.id === prof.id),
  );
  return { grado, curso: primeraDocencia.curso, indice: idx };
}

/** Iniciales limpias del nombre omitiendo tratamientos académicos ("Dr.", "Dra."). */
function obtenerIniciales(nombre: string): string {
  const palabras = nombre
    .replace(/^(Dr\.|Dra\.)\s+/i, "")
    .trim()
    .split(/\s+/);
  return palabras
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Sección de Profesorado (Ramón):
 * - Grado → Ruleta de curso → Ficha a pantalla completa navegable con swipe horizontal
 * - Consulta de disponibilidad en despacho, datos de docencia y botón grande "Llévame al despacho"
 * - Reserva de tutoría con selección de tramo horario + modal animado compartido <ConfirmarConTui />
 * - Dos manos hacia la izquierda para retroceder paso a paso
 */
export function ProfesoradoSection({
  initialProfesorId = null,
  onNavigateSection,
}: ProfesoradoSectionProps) {
  const { language, t } = useAccessibility();
  const ui = t.profesoradoUi;

  const inicial = useMemo(
    () => estadoInicialDesdeProfesor(initialProfesorId),
    [initialProfesorId],
  );

  const [grado, setGrado] = useState<Grado | null>(inicial.grado);
  const [curso, setCurso] = useState<number | null>(inicial.curso);
  const [indice, setIndice] = useState(inicial.indice);
  const [paso, setPaso] = useState<PasoReserva>("ficha");
  const [tramoPendiente, setTramoPendiente] = useState<TramoTutoria | null>(null);
  const [tramoConfirmado, setTramoConfirmado] = useState<TramoTutoria | null>(null);
  const [titularTui, setTitularTui] = useState("");
  const [fotosFallidas, setFotosFallidas] = useState<Record<string, boolean>>({});

  const reservadas = tutoriasReservadas.useValor();

  const lista = useMemo<Profesor[]>(() => {
    if (!grado || curso === null) return [];
    return profesoresDe(grado.id, curso);
  }, [grado, curso]);

  const actual: Profesor | null = lista[indice] ?? null;
  const enFichas = grado !== null && curso !== null;

  const pasar = useCallback(
    (sentido: "siguiente" | "anterior") => {
      if (lista.length < 2 || paso !== "ficha" || tramoPendiente !== null) return;
      setIndice((i) =>
        sentido === "siguiente"
          ? (i + 1) % lista.length
          : (i - 1 + lista.length) % lista.length,
      );
    },
    [lista.length, paso, tramoPendiente],
  );

  useHorizontalSwipe((direction) => {
    pasar(direction === "right" ? "siguiente" : "anterior");
  }, enFichas && paso === "ficha" && tramoPendiente === null);

  useTwoHandSwipe((direction) => {
    if (direction !== "left" || tramoPendiente !== null) return;
    if (paso === "franjas" || paso === "confirmada") setPaso("ficha");
    else {
      setCurso(null);
      setPaso("ficha");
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
          setPaso("ficha");
        }}
        onConfirmarCurso={(g, c) => {
          setGrado(g);
          setCurso(c);
          setIndice(0);
          setPaso("ficha");
        }}
      />
    );
  }

  const disponibleAhora = actual ? estaProfesorDisponibleAhora(actual) : false;
  const mostrarFoto = actual?.foto && !fotosFallidas[actual.id];

  const volverUnPaso = () => {
    if (paso === "franjas" || paso === "confirmada") setPaso("ficha");
    else setCurso(null);
  };

  const confirmarReservaConTui = (tui: Tui) => {
    if (!tramoPendiente) return;
    const titular = abreviarTitular(tui.titular);
    registrarReservaTutoria(tramoPendiente.id, titular);
    setTitularTui(titular);
    setTramoConfirmado(tramoPendiente);
    setTramoPendiente(null);
    setPaso("confirmada");
  };

  return (
    <div className="prof-stage">
      <div className="prof-topbar">
        <BotonGesto
          id="prof-back-btn"
          className="prof-back-btn"
          onSelect={volverUnPaso}
        >
          ← {paso === "ficha" ? ui.changeCourse : ui.backToProfile}
        </BotonGesto>

        <div className="prof-filter-pill">
          <span>{grado.icono}</span>
          <strong>
            {grado.siglas} · {curso}º
          </strong>
        </div>
      </div>

      {paso === "ficha" && (
        <>
          <div className="prof-carousel">
            <BotonGesto
              id="prof-prev"
              className="prof-arrow"
              disabled={lista.length < 2}
              onSelect={() => pasar("anterior")}
            >
              ‹
            </BotonGesto>

            {actual ? (
              <article
                className="prof-card"
                style={{ "--prof-accent": actual.avatarColor } as CSSProperties}
              >
                {/* Cabecera con retrato/avatar, nombre y disponibilidad en tiempo real */}
                <div className="prof-hero">
                  <div className="prof-avatar">
                    {mostrarFoto ? (
                      <img
                        src={actual.foto}
                        alt={actual.nombre}
                        className="prof-avatar-img"
                        onError={() =>
                          setFotosFallidas((prev) => ({ ...prev, [actual.id]: true }))
                        }
                      />
                    ) : (
                      <span className="prof-avatar-initials">
                        {obtenerIniciales(actual.nombre)}
                      </span>
                    )}
                  </div>

                  <div className="prof-hero-text">
                    <div
                      className={`prof-status-badge ${disponibleAhora ? "online" : "offline"}`}
                    >
                      {disponibleAhora ? `🟢 ${ui.availableNow}` : `🔴 ${ui.unavailableNow}`}
                    </div>
                    <h2 className="prof-name">{actual.nombre}</h2>
                    <p className="prof-dept">{actual.departamento[language]}</p>
                    <p className="prof-email">✉️ {actual.correo}</p>
                  </div>
                </div>

                {/* Datos estructurados en rejilla de tarjetas */}
                <div className="prof-details-grid">
                  <div className="prof-detail-box">
                    <span className="prof-detail-label">🏢 {ui.office}</span>
                    <strong className="prof-detail-value">
                      {actual.despacho} · {actual.planta[language]}
                    </strong>
                  </div>

                  <div className="prof-detail-box">
                    <span className="prof-detail-label">🕒 {ui.tutoringHours}</span>
                    <strong className="prof-detail-value">
                      {actual.horarioTutorias[language]}
                    </strong>
                  </div>

                  <div className="prof-detail-box">
                    <span className="prof-detail-label">💬 {ui.modality}</span>
                    <strong className="prof-detail-value">
                      {actual.tutoriaModalidad[language]}
                    </strong>
                  </div>

                  <div className="prof-detail-box">
                    <span className="prof-detail-label">🔬 {ui.research}</span>
                    <strong className="prof-detail-value">
                      {actual.areaInvestigacion[language]}
                    </strong>
                  </div>
                </div>

                {/* Asignaturas que imparte */}
                <div className="prof-subjects-block">
                  <span className="prof-subjects-title">{ui.subjectsTitle}</span>
                  <div className="prof-subjects-chips">
                    {actual.asignaturasNombres.map((asig, idx) => (
                      <span key={idx} className="prof-subject-chip">
                        📘 {asig[language]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Botones grandes abajo (misma ergonomía de 2 columnas que Secretaría) */}
                <div className="prof-actions-grid">
                  <BotonGesto
                    id="prof-book-btn"
                    className="prof-big-btn is-primary"
                    disabled={!disponibleAhora}
                    onSelect={() => setPaso("franjas")}
                  >
                    <span className="prof-big-icon" aria-hidden="true">
                      📅
                    </span>
                    <strong className="prof-big-title">{ui.bookTutoring}</strong>
                    <span className="prof-big-sub">
                      {disponibleAhora ? ui.bookTutoringSub : ui.unavailableSub}
                    </span>
                  </BotonGesto>

                  {onNavigateSection && (
                    <BotonGesto
                      id="prof-map-btn"
                      className="prof-big-btn is-secondary"
                      onSelect={() =>
                        irAlMapa(onNavigateSection, actual.mapMarkerId ?? actual.id)
                      }
                    >
                      <span className="prof-big-icon" aria-hidden="true">
                        🗺️
                      </span>
                      <strong className="prof-big-title">{ui.takeMeToOffice}</strong>
                      <span className="prof-big-sub">{ui.takeMeToOfficeSub}</span>
                    </BotonGesto>
                  )}
                </div>
              </article>
            ) : (
              <div className="prof-empty">{ui.empty}</div>
            )}

            <BotonGesto
              id="prof-next"
              className="prof-arrow"
              disabled={lista.length < 2}
              onSelect={() => pasar("siguiente")}
            >
              ›
            </BotonGesto>
          </div>

          {lista.length > 0 && (
            <div className="prof-counter">
              {indice + 1} / {lista.length}
            </div>
          )}
        </>
      )}

      {paso === "franjas" && actual && (
        <div className="prof-subpanel">
          <div className="prof-subpanel-header">
            <h3>{ui.selectSlotTitle}</h3>
            <p className="prof-subpanel-name">
              {actual.nombre} · {actual.despacho} ({actual.planta[language]})
            </p>
          </div>

          <div className="prof-slots-list">
            {actual.tramosSemana.map((tramo) => {
              const reservadaEnSesion = Boolean(reservadas[tramo.id]);
              const deshabilitada = !tramo.disponible || reservadaEnSesion;
              const modalidadTexto =
                tramo.modalidad === "presencial" ? ui.modalityInPerson : ui.modalityOnline;

              return (
                <BotonGesto
                  key={tramo.id}
                  id={`prof-slot-${tramo.id}`}
                  className="prof-slot-btn"
                  disabled={deshabilitada}
                  onSelect={() => setTramoPendiente(tramo)}
                >
                  <div className="prof-slot-main">
                    <strong className="prof-slot-day">
                      {tramo.dia[language]} · {tramo.horaInicio} – {tramo.horaFin}
                    </strong>
                    <span className="prof-slot-sub">
                      {reservadaEnSesion
                        ? `✅ ${ui.bookedByYou}`
                        : tramo.disponible
                          ? ui.freeSlot
                          : ui.occupied}
                    </span>
                  </div>
                  <span
                    className={`prof-slot-pill ${deshabilitada ? "is-busy" : "is-free"}`}
                  >
                    {deshabilitada ? ui.occupied : modalidadTexto}
                  </span>
                </BotonGesto>
              );
            })}
          </div>

          <BotonGesto
            id="prof-slots-cancel"
            className="prof-big-btn is-secondary prof-subpanel-back"
            onSelect={() => setPaso("ficha")}
          >
            <strong className="prof-big-title">← {ui.backToProfile}</strong>
          </BotonGesto>
        </div>
      )}

      {paso === "confirmada" && actual && tramoConfirmado && (
        <div className="prof-subpanel is-confirmed">
          <div className="prof-confirmed-badge" aria-hidden="true">
            ✅
          </div>
          <h3>{ui.bookedTitle}</h3>
          <div className="prof-confirmed-card">
            <strong>{actual.nombre}</strong>
            <span>
              {tramoConfirmado.dia[language]} · {tramoConfirmado.horaInicio} –{" "}
              {tramoConfirmado.horaFin}
            </span>
            <span>
              {actual.despacho} · {actual.planta[language]}
            </span>
            {titularTui && (
              <span className="prof-confirmed-holder">
                {ui.bookedHolder.replace("{titular}", titularTui)}
              </span>
            )}
          </div>

          <div className="prof-actions-grid">
            <BotonGesto
              id="prof-booked-back"
              className="prof-big-btn is-primary"
              onSelect={() => setPaso("ficha")}
            >
              <strong className="prof-big-title">← {ui.bookedBack}</strong>
            </BotonGesto>

            {onNavigateSection && (
              <BotonGesto
                id="prof-booked-map"
                className="prof-big-btn is-secondary"
                onSelect={() =>
                  irAlMapa(onNavigateSection, actual.mapMarkerId ?? actual.id)
                }
              >
                <strong className="prof-big-title">🗺️ {ui.takeMeToOffice}</strong>
              </BotonGesto>
            )}
          </div>
        </div>
      )}

      {/* Modal animado compartido con Secretaría y Biblioteca para leer la TUI */}
      <ConfirmarConTui
        abierto={tramoPendiente !== null}
        resumen={
          actual &&
          tramoPendiente &&
          ui.tuiSummary(
            actual.nombre,
            tramoPendiente.dia[language],
            `${tramoPendiente.horaInicio} – ${tramoPendiente.horaFin}`,
          )
        }
        onConfirmada={confirmarReservaConTui}
        onCancelar={() => setTramoPendiente(null)}
        gestoCancelar="dosManos"
      />
    </div>
  );
}
