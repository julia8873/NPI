import { useCallback, useMemo, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  estaProfesorDisponibleAhora,
  profesoresDe,
  type Grado,
  type Profesor,
  type TramoTutoria,
} from "../data/academicoData";
import { useHorizontalSwipe, useTwoHandSwipe } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { BotonGesto } from "./BotonGesto";
import { RuletaCursos } from "./RuletaCursos";
import "./ProfesoradoSection.css";

interface ProfesoradoSectionProps {
  onNavigateSection?: (id: SectionId) => void;
}

type PasoReserva = "ficha" | "franjas" | "nfc" | "confirmada";

/**
 * Sección de Profesorado (Ramón):
 * - Grado (puño) → Ruleta de curso (giro de mano + puño)
 * - Fichas navegables con swipe horizontal (y flechas ‹ ›)
 * - Consulta de disponibilidad en tiempo real, reserva de tutoría (tramos + TUI/NFC)
 * - Botón "Llévame al despacho" para abrir el mapa
 * - Dos manos hacia la izquierda para retroceder paso a paso
 */
export function ProfesoradoSection({ onNavigateSection }: ProfesoradoSectionProps) {
  const { language, t } = useAccessibility();
  const ui = t.profesoradoUi;

  const [grado, setGrado] = useState<Grado | null>(null);
  const [curso, setCurso] = useState<number | null>(null);
  const [indice, setIndice] = useState(0);
  const [paso, setPaso] = useState<PasoReserva>("ficha");
  const [tramoSeleccionado, setTramoSeleccionado] = useState<TramoTutoria | null>(null);

  const lista = useMemo<Profesor[]>(() => {
    if (!grado || curso === null) return [];
    return profesoresDe(grado.id, curso);
  }, [grado, curso]);

  const actual: Profesor | null = lista[indice] ?? null;
  const enFichas = grado !== null && curso !== null;

  const pasar = useCallback(
    (sentido: "siguiente" | "anterior") => {
      if (lista.length < 2 || paso !== "ficha") return;
      setIndice((i) =>
        sentido === "siguiente"
          ? (i + 1) % lista.length
          : (i - 1 + lista.length) % lista.length,
      );
    },
    [lista.length, paso],
  );

  useHorizontalSwipe((direction) => {
    pasar(direction === "right" ? "siguiente" : "anterior");
  }, enFichas && paso === "ficha");

  useTwoHandSwipe((direction) => {
    if (direction !== "left") return;
    if (paso === "nfc") setPaso("franjas");
    else if (paso === "franjas" || paso === "confirmada") setPaso("ficha");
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

  return (
    <div className="prof-stage">
      <div className="prof-topbar">
        <BotonGesto
          id="prof-back-btn"
          className="prof-back-btn"
          onSelect={() => {
            if (paso === "nfc") setPaso("franjas");
            else if (paso === "franjas" || paso === "confirmada") setPaso("ficha");
            else setCurso(null);
          }}
        >
          ← {ui.changeCourse}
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
              <article className="prof-card">
                <div
                  className={`prof-status-badge ${disponibleAhora ? "online" : "offline"}`}
                >
                  {disponibleAhora ? `🟢 ${ui.availableNow}` : `🔴 ${ui.unavailableNow}`}
                </div>

                <h2 className="prof-name">{actual.nombre}</h2>
                <p className="prof-dept">{actual.departamento[language]}</p>

                <div className="prof-info-list">
                  <div>
                    <strong>{ui.office}:</strong> {actual.despacho} ({actual.planta[language]})
                  </div>
                  <div>
                    <strong>{ui.tutoringHours}:</strong> {actual.horarioTutorias[language]}
                  </div>
                </div>

                <div className="prof-actions">
                  {disponibleAhora && (
                    <BotonGesto
                      id="prof-book-btn"
                      className="prof-action-primary"
                      onSelect={() => setPaso("franjas")}
                    >
                      📅 {ui.bookTutoring}
                    </BotonGesto>
                  )}

                  {onNavigateSection && (
                    <BotonGesto
                      id="prof-map-btn"
                      className="prof-action-secondary"
                      onSelect={() => onNavigateSection("mapa")}
                    >
                      🗺️ {ui.takeMeToOffice}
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
          <h3>{ui.selectSlotTitle}</h3>
          <p className="prof-subpanel-name">{actual.nombre}</p>
          <div className="prof-slots-list">
            {actual.tramosSemana.map((tramo) => (
              <BotonGesto
                key={tramo.id}
                id={`prof-slot-${tramo.id}`}
                className="prof-slot-btn"
                disabled={!tramo.disponible}
                onSelect={() => {
                  setTramoSeleccionado(tramo);
                  setPaso("nfc");
                }}
              >
                <span>
                  {tramo.dia[language]} · {tramo.horaInicio} – {tramo.horaFin} ({tramo.modalidad})
                </span>
                {!tramo.disponible && <strong>{ui.occupied}</strong>}
              </BotonGesto>
            ))}
          </div>
        </div>
      )}

      {paso === "nfc" && actual && tramoSeleccionado && (
        <div className="prof-subpanel">
          <div className="prof-nfc-icon" aria-hidden="true">
            💳
          </div>
          <h3>{ui.nfcTitle}</h3>
          <p>{ui.nfcSubtitle}</p>
          <p className="prof-nfc-summary">
            {actual.nombre} · {tramoSeleccionado.dia[language]} {tramoSeleccionado.horaInicio}
          </p>
          <div className="prof-actions">
            <BotonGesto
              id="prof-nfc-confirm"
              className="prof-action-primary"
              onSelect={() => setPaso("confirmada")}
            >
              {ui.nfcSimulate}
            </BotonGesto>
            <BotonGesto
              id="prof-nfc-cancel"
              className="prof-action-secondary"
              onSelect={() => setPaso("franjas")}
            >
              {ui.nfcCancel}
            </BotonGesto>
          </div>
        </div>
      )}

      {paso === "confirmada" && actual && tramoSeleccionado && (
        <div className="prof-subpanel">
          <div className="prof-nfc-icon" aria-hidden="true">
            ✅
          </div>
          <h3>{ui.bookedTitle}</h3>
          <p>
            {actual.nombre} · {tramoSeleccionado.dia[language]} {tramoSeleccionado.horaInicio} –{" "}
            {tramoSeleccionado.horaFin}
          </p>
          <BotonGesto
            id="prof-booked-back"
            className="prof-action-primary"
            onSelect={() => setPaso("ficha")}
          >
            {ui.bookedBack}
          </BotonGesto>
        </div>
      )}
    </div>
  );
}
