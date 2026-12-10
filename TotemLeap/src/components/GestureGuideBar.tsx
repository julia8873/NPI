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
  /** Oculta el resto de gestos mientras se elige una categoría con los dedos. */
  filterSelectionMode?: boolean;
  /** Adapta las indicaciones a las acciones disponibles en la ficha de un libro. */
  bookDetailOpen?: boolean;
  bookCanReserve?: boolean;
  /** Sustituye las indicaciones de libros por la navegación de la ficha de sala. */
  roomDetailOpen?: boolean;
}

/**
 * Barra inferior reutilizable que muestra los gestos disponibles y la
 * retroalimentación en tiempo real (por ejemplo, progreso del saludo Adiós 1/3 -> 3/3).
 */
export function GestureGuideBar({
  inSection = false,
  sectionId = null,
  filterSelectionMode = false,
  bookDetailOpen = false,
  bookCanReserve = false,
  roomDetailOpen = false,
}: GestureGuideBarProps) {
  const { language, t } = useAccessibility();
  const {
    waveProgress,
    lastGestureFeedback,
    telemetry,
    floorSelectorLocked,
    mapLocked,
  } = useLeap();

  const isMap = sectionId === "mapa";
  const isMapSubLock = isMap && (floorSelectorLocked || mapLocked);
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
              <HandGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "Junta los dedos y desliza arriba/abajo: cambia de planta"
                : "Keep fingers together and swipe up/down: change floor"}
            </span>
          </div>

          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>
              {language === "es"
                ? "👍 Sótano · 👍+☝️ planta baja · 1–5 dedos: plantas 1–5"
                : "👍 Basement · 👍+☝️ ground floor · 1–5 fingers: floors 1–5"}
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
              {language === "es"
                ? "Desliza la palma abierta a la izquierda para salir"
                : "Swipe your open palm left to exit"}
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
                ? "Pulgar + puño: desplaza el mapa"
                : "Thumb + fist: move the map"}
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
                ? "Mantén 1–5 dedos quietos para ajustar el zoom"
                : "Hold 1–5 fingers still to adjust the zoom"}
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
              {language === "es"
                ? "Desliza la palma abierta a la izquierda para salir"
                : "Swipe your open palm left to exit"}
            </span>
          </div>
        </>
      ) : isMap ? (
        <>
          <div
            className="gesture-hint"
          >
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{t.mapUi.barSelectMarker}</span>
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
                ? "Pulgar + puño: fija el mapa para moverlo"
                : "Thumb + fist: lock the map to move it"}
            </span>
          </div>
        </>
      ) : isActivities && filterSelectionMode ? (
        <div className="gesture-hint hint-emphasized">
          <span className="gesture-icon-wrap">
            <HandGlyph className="gesture-svg" />
          </span>
          <span>{t.activitiesUi.barFilterMode}</span>
        </div>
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

          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{t.activitiesUi.barSelectCategory}</span>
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
      ) : isComedor && floorSelectorLocked ? (
        <div className="gesture-hint hint-emphasized">
          <span className="gesture-icon-wrap">
            <HandGlyph className="gesture-svg" />
          </span>
          <span>
            {language === "es"
              ? "Mantén 1–5 dedos para elegir el día · desliza la palma abierta a la izquierda para salir"
              : "Hold 1–5 fingers to choose a day · swipe your open palm left to exit"}
          </span>
        </div>
      ) : isComedor ? (
        /* Ayuda gestual del Comedor (Miguel) */
        <>
          <div
            className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_COMEDOR[language].barraDia}</span>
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
            <span>{TEXTOS_COMEDOR[language].barraMenu}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_COMEDOR[language].barraDedos}</span>
          </div>
        </>
      ) : isSecretaria ? (
        /* Ayuda gestual de Secretaría (Izaro) */
        <>
          <div
            className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_SECRETARIA[language].barraTramite}</span>
          </div>
          <div
            className={`gesture-hint ${lastGestureFeedback === "fist" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_SECRETARIA[language].barraPuno}</span>
          </div>
          <div
            className={`gesture-hint ${lastGestureFeedback === "pinch" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_SECRETARIA[language].barraPinza}</span>
          </div>
        </>
      ) : isBiblioteca && roomDetailOpen ? (
        <div
          className={`gesture-hint hint-emphasized ${
            lastGestureFeedback === "swipe" ? "hint-active" : ""
          }`}
        >
          <span className="gesture-icon-wrap">
            <SwipeGlyph className="gesture-svg" />
          </span>
          <span>{TEXTOS_BIBLIOTECA[language].pistaVolver}</span>
        </div>
      ) : isBiblioteca && bookDetailOpen ? (
        <>
          <div
            className={`gesture-hint hint-emphasized ${
              lastGestureFeedback === "swipe" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_BIBLIOTECA[language].barraVolverLibro}</span>
          </div>
          {bookCanReserve && (
            <div className="gesture-hint">
              <span className="gesture-icon-wrap">
                <HandGlyph className="gesture-svg" />
              </span>
              <span>{TEXTOS_BIBLIOTECA[language].barraReservarLibro}</span>
            </div>
          )}
          <div
            className={`gesture-hint ${
              lastGestureFeedback === "fist" ? "hint-active" : ""
            }`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_BIBLIOTECA[language].barraLlevameLibro}</span>
          </div>
        </>
      ) : isBiblioteca ? (
        /* Ayuda gestual de Biblioteca (Izaro) */
        <>
          <div
            className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_BIBLIOTECA[language].barraLibro}</span>
          </div>
          <div
            className={`gesture-hint ${lastGestureFeedback === "fist" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_BIBLIOTECA[language].barraPuno}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{TEXTOS_BIBLIOTECA[language].barraAbrirDedos}</span>
          </div>
        </>
      ) : isProfesorado ? (
        <>
          <div
            className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.profesoradoUi.barSwipeH}</span>
          </div>
          <div
            className={`gesture-hint ${lastGestureFeedback === "fist" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <FistGlyph className="gesture-svg" />
            </span>
            <span>{t.profesoradoUi.barFist}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{t.profesoradoUi.barBack}</span>
          </div>
        </>
      ) : isAsignaturas ? (
        <>
          <div
            className={`gesture-hint ${lastGestureFeedback === "swipe" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <SwipeGlyph className="gesture-svg" />
            </span>
            <span>{t.asignaturasUi.barSwipeH}</span>
          </div>
          <div
            className={`gesture-hint ${lastGestureFeedback === "pinch" ? "hint-active" : ""}`}
          >
            <span className="gesture-icon-wrap">
              <PinchGlyph className="gesture-svg" />
            </span>
            <span>{t.asignaturasUi.barPinch}</span>
          </div>
          <div className="gesture-hint">
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{t.asignaturasUi.barBack}</span>
          </div>
        </>
      ) : isFaq && filterSelectionMode ? (
        <div className="gesture-hint hint-emphasized">
          <span className="gesture-icon-wrap">
            <HandGlyph className="gesture-svg" />
          </span>
          <span>{t.faqUi.barFilterMode}</span>
        </div>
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
            <span className="gesture-icon-wrap">
              <HandGlyph className="gesture-svg" />
            </span>
            <span>{t.faqUi.barSelectCategory}</span>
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

      {!isMapSubLock &&
        !(isComedor && floorSelectorLocked) &&
        inSection &&
        !filterSelectionMode && (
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
