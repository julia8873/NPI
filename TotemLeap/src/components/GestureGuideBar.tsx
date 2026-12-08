import { useAccessibility } from "../context/AccessibilityContext";
import { useLeap } from "../gestures/hooks";
import { TEXTOS_BIBLIOTECA } from "../i18n/biblioteca";
import { TEXTOS_COMEDOR } from "../i18n/comedor";
import { TEXTOS_SECRETARIA } from "../i18n/secretaria";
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
  const { language, t } = useAccessibility();
  const {
    waveProgress,
    lastGestureFeedback,
    telemetry,
    floorSelectorLocked,
    mapLocked,
    map3dLocked,
  } = useLeap();

  const isMap = sectionId === "mapa";
  const isMapSubLock = isMap && (floorSelectorLocked || mapLocked || map3dLocked);
  const isActivities = sectionId === "actividades";
  const isProfesorado = sectionId === "profesorado";
  const isAsignaturas = sectionId === "asignaturas";
  const isFaq = sectionId === "faq";
  const isComedor = sectionId === "comedor";
  const isSecretaria = sectionId === "secretaria";
  const isBiblioteca = sectionId === "biblioteca";

  return (
    <footer className="gesture-guide-bar" aria-live="polite">
      {isMap && floorSelectorLocked ? (
        <>
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe-up" ||
              lastGestureFeedback === "swipe-down"
                ? "hint-active"
                : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <VerticalSwipeGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Dedos juntos ↑↓: subir/bajar"
                : "Fingers together ↑↓: floor"}
            </span>
          </div>

          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "👍 Sótano · 👍☝️ PB · 1–5 dedos: P1–5"
                : "👍 B1 · 👍☝️ GF · 1–5 fingers: F1–5"}
            </span>
          </div>

          <div
            className={`gesture-hint hint-emphasized ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es" ? "Palma izq.: salir" : "Swipe left: exit"}
            </span>
          </div>
        </>
      ) : isMap && mapLocked ? (
        <>
          <div
            className={`gesture-hint ${
              telemetry.indexHorizontal ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Pulgar + puño: mover mapa"
                : "Thumb + fist: pan map"}
            </span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "zoom" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "1–5 dedos quietos: zoom"
                : "1–5 steady fingers: zoom"}
            </span>
          </div>

          <div
            className={`gesture-hint hint-emphasized ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es" ? "Palma izq.: salir" : "Swipe left: exit"}
            </span>
          </div>
        </>
      ) : isMap && map3dLocked ? (
        <>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Mueve mano: girar 3D"
                : "Move hand: rotate 3D"}
            </span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "fist" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Mantén puño: planos 2D"
                : "Hold fist: 2D plans"}
            </span>
          </div>

          <div
            className={`gesture-hint hint-emphasized ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es" ? "Palma izq.: salir" : "Swipe left: exit"}
            </span>
          </div>
        </>
      ) : isMap ? (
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
              lastGestureFeedback === "fist" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Mantén puño: 2D / 3D"
                : "Hold fist: 2D / 3D"}
            </span>
          </div>

          <div
            className={`gesture-hint ${
              telemetry.indexHorizontal ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Pulgar + puño: fijar mapa"
                : "Thumb + fist: lock map"}
            </span>
          </div>
        </>
      ) : isActivities ? (
        /* Ayuda gestual del Tablón de Actividades (Miguel) */
        <>
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.activitiesUi.barSwipeH}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe-up" ||
              lastGestureFeedback === "swipe-down"
                ? "hint-active"
                : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <VerticalSwipeGlyph className="gesture-svg" />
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
      ) : isComedor ? (
        /* Ayuda gestual del Comedor (Miguel) */
        <>
          <div className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><SwipeGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_COMEDOR[language].barraDia}</span>
          </div>
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe-up" || lastGestureFeedback === "swipe-down" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap"><VerticalSwipeGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_COMEDOR[language].barraMenu}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap"><HandGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_COMEDOR[language].barraDedos}</span>
          </div>
        </>
      ) : isSecretaria ? (
        /* Ayuda gestual de Secretaría (Izaro) */
        <>
          <div className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><SwipeGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_SECRETARIA[language].barraTramite}</span>
          </div>
          <div className={`gesture-hint ${lastGestureFeedback === "fist" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><FistGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_SECRETARIA[language].barraPuno}</span>
          </div>
          <div className={`gesture-hint ${lastGestureFeedback === "pinch" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><PinchGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_SECRETARIA[language].barraPinza}</span>
          </div>
        </>
      ) : isBiblioteca ? (
        /* Ayuda gestual de Biblioteca (Izaro) */
        <>
          <div className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><SwipeGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_BIBLIOTECA[language].barraLibro}</span>
          </div>
          <div className={`gesture-hint ${lastGestureFeedback === "fist" ? "hint-active" : ""}`}>
            <span className="gesture-icon-wrap"><FistGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_BIBLIOTECA[language].barraPuno}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap"><HandGlyph className="gesture-svg" /></span>
            <span>{TEXTOS_BIBLIOTECA[language].barraAbrirDedos}</span>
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
      ) : isFaq ? (
        <>
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.faqUi.barSwipeH}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "swipe-up" ||
              lastGestureFeedback === "swipe-down"
                ? "hint-active"
                : ""
            }`}
          >
            <span className="gesture-icon-wrap gesture-icon-vertical">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.faqUi.barSwipeV}</span>
          </div>

          <div
            className={`gesture-hint ${
              lastGestureFeedback === "pinch" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>{t.faqUi.barPinch}</span>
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

          {!inSection && (
            <>
              <div
                className={`gesture-hint ${
                  lastGestureFeedback === "swipe-down" ? "hint-active" : ""
                }`}
              >
                <span className="gesture-icon-wrap">
                  <VerticalSwipeGlyph className="gesture-svg" />
                </span>
                <span>{t.gestures.swipeLanguage}</span>
              </div>

              <div
                className={`gesture-hint ${
                  lastGestureFeedback === "zoom" ? "hint-active" : ""
                }`}
              >
                <span className="gesture-icon-wrap">
                  <SwipeGlyph className="gesture-svg" />
                </span>
                <span>{t.gestures.zoomFont}</span>
              </div>
            </>
          )}
        </>
      )}

      {!isMapSubLock && inSection && (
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
      )}
    </footer>
  );
}
