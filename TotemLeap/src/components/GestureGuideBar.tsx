import { useAccessibility } from "../context/AccessibilityContext";
import { useLeap } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import {
  FistGlyph,
  HandGlyph,
  PinchGlyph,
  SwipeGlyph,
  VerticalSwipeGlyph,
  WaveGlyph,
} from "./SectionIcons";

interface GestureGuideBarProps {
  /** Indica si el usuario está dentro de una sección para destacar el gesto de regreso. */
  inSection?: boolean;
  /** Sección activa actual para adaptar los gestos mostrados en la barra inferior. */
  sectionId?: SectionId | null;
}

/**
 * Barra inferior reutilizable que muestra los gestos disponibles y la
 * retroalimentación en tiempo real (por ejemplo, progreso del saludo Adiós 1/3 -> 3/3).
 */
export function GestureGuideBar({
  inSection = false,
  sectionId = null,
}: GestureGuideBarProps) {
  const { t } = useAccessibility();
  const { waveProgress, lastGestureFeedback, telemetry } = useLeap();

  const isMap = sectionId === "mapa";
  const isActivities = sectionId === "actividades";
  const isProfesorado = sectionId === "profesorado";
  const isAsignaturas = sectionId === "asignaturas";

  return (
    <footer className="gesture-guide-bar" aria-live="polite">
      {isMap ? (
        <>
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "fist" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{t.mapUi.barSelectFist}</span>
          </div>

          <div
            className={`gesture-hint ${
              telemetry.indexHorizontal ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>{t.mapUi.barIndexPan}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "zoom" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.mapUi.barZoom}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <VerticalSwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.mapUi.barSwipeVertical}</span>
          </div>
        </>
      ) : isActivities ? (
        /* Ayuda gestual del Tablón de Actividades (Miguel) */
        <>
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "fist" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{t.activitiesUi.barArrows}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap gesture-icon-vertical">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.activitiesUi.barSwipeV}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "pinch" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>{t.activitiesUi.barPinch}</span>
          </div>
        </>
      ) : isProfesorado ? (
        <>
          <div className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><SwipeGlyph className="gesture-svg" /></span>
            <span>{t.profesoradoUi.barSwipeH}</span>
          </div>
          <div className={`gesture-hint ${lastGestureFeedback === "fist" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><FistGlyph className="gesture-svg" /></span>
            <span>{t.profesoradoUi.barFist}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap"><HandGlyph className="gesture-svg" /></span>
            <span>{t.profesoradoUi.barBack}</span>
          </div>
        </>
      ) : isAsignaturas ? (
        <>
          <div className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><SwipeGlyph className="gesture-svg" /></span>
            <span>{t.asignaturasUi.barSwipeH}</span>
          </div>
          <div className={`gesture-hint ${lastGestureFeedback === "pinch" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><PinchGlyph className="gesture-svg" /></span>
            <span>{t.asignaturasUi.barPinch}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap"><HandGlyph className="gesture-svg" /></span>
            <span>{t.asignaturasUi.barBack}</span>
          </div>
        </>
      ) : (
        <>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{t.gestures.moveHand}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "fist" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{t.gestures.closeFist}</span>
          </div>
        </>
      )}

      <div
        className={`gesture-hint ${inSection ? "hint-emphasized" : ""} ${
          waveProgress > 0 || lastGestureFeedback === "wave"
            ? "hint-wave-active"
            : ""
        }`}
      >
        <span className="gesture-icon-wrap">
          <WaveGlyph className="gesture-svg" />
        </span>
        <span>
          {lastGestureFeedback === "wave"
            ? t.gestures.waveDetected
            : waveProgress > 0
              ? `${t.gestures.waveProgress} ${waveProgress}/3`
              : t.gestures.waveBack}
        </span>
      </div>
    </footer>
  );
}
