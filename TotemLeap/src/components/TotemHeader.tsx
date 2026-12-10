import { useEffect, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  useGestureTarget,
  useTwoHandZoom,
  useLanguageFinger,
} from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { GlobeGlyph } from "./SectionIcons";

/**
 * Cabecera del tótem con marca "ETSIIT Go", reloj/fecha en directo,
 * y botones de accesibilidad para idioma y tamaño de letra.
 */
export function TotemHeader({
  sectionId = null,
  gestureActionsEnabled = true,
}: {
  sectionId?: SectionId | null;
  gestureActionsEnabled?: boolean;
}) {
  const {
    language,
    setLanguage,
    toggleLanguage,
    fontScale,
    cycleFontScale,
    decreaseFontScale,
    t,
  } = useAccessibility();

  // Cambiar idioma mostrando 1 dedo (espanol) o 2 dedos (ingles).
  const canChangeLanguageByFingers =
    sectionId !== "actividades" &&
    sectionId !== "faq" &&
    sectionId !== "mapa" &&
    sectionId !== "comedor";

  useLanguageFinger((fingers) => {
    setLanguage(fingers === 1 ? "es" : "en");
  }, canChangeLanguageByFingers && gestureActionsEnabled);

  // Aumentar/reducir tamaño de letra con el gesto de dos manos (solo cuando hay 2 manos en el sensor)
  useTwoHandZoom((direction) => {
    if (direction === "in") {
      cycleFontScale();
    } else if (direction === "out") {
      decreaseFontScale();
    }
  }, gestureActionsEnabled);

  const [now, setNow] = useState(() => new Date());

  // Actualiza el reloj cada 15 segundos
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  // Botón de idioma controlable también mediante gesto de mano + puño
  const { ref: langRef, isHovered: langHovered } =
    useGestureTarget<HTMLButtonElement>({
      id: "header-lang-toggle",
      onSelect: toggleLanguage,
      priority: 2,
      disabled: !gestureActionsEnabled,
    });

  // Botón de tamaño de letra controlable también mediante gesto de mano + puño
  const { ref: fontRef, isHovered: fontHovered } =
    useGestureTarget<HTMLButtonElement>({
      id: "header-font-toggle",
      onSelect: cycleFontScale,
      priority: 2,
      disabled: !gestureActionsEnabled,
    });

  const locale = language === "es" ? "es-ES" : "en-GB";
  const timeText = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const dateText = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  const fontBadgeLabel =
    fontScale === "normal" ? "Aa" : fontScale === "large" ? "Aa+" : "Aa++";

  return (
    <header className="totem-header">
      <div className="brand-block">
        <div className="brand-title">
          <span className="brand-etsiit">ETSIIT</span>{" "}
          <span className="brand-go">Go</span>
        </div>
        <div className="brand-subtitle">{t.brandSubtitle}</div>
      </div>

      <div className="clock-block" aria-live="off">
        <div className="clock-time">{timeText}</div>
        <div className="clock-date">{dateText}</div>
      </div>

      <div className="accessibility-controls">
        <button
          ref={langRef}
          type="button"
          disabled={!gestureActionsEnabled}
          className={`pill-btn lang-btn ${langHovered ? "gesture-hovered" : ""}`}
          onClick={toggleLanguage}
          aria-label={t.accessibility.languageLabel}
          title={t.accessibility.languageLabel}
        >
          <span
            key={`ring-lang-${language}`}
            className="pill-pulse-ring"
            aria-hidden="true"
          />
          <GlobeGlyph className="pill-globe-svg" />
          <span key={language} className="pill-label pill-flip-anim">
            {language.toUpperCase()}
          </span>
        </button>

        <button
          ref={fontRef}
          type="button"
          disabled={!gestureActionsEnabled}
          className={`pill-btn font-btn ${fontScale !== "normal" ? "active-scale" : ""} ${fontHovered ? "gesture-hovered" : ""}`}
          onClick={cycleFontScale}
          aria-label={`${t.accessibility.fontScaleLabel}: ${t.accessibility.fontScaleNames[fontScale]}`}
          title={`${t.accessibility.fontScaleLabel}: ${t.accessibility.fontScaleNames[fontScale]}`}
        >
          <span
            key={`ring-font-${fontScale}`}
            className="pill-pulse-ring"
            aria-hidden="true"
          />
          <span key={fontScale} className="pill-label pill-pop-anim">
            {fontBadgeLabel}
          </span>
        </button>
      </div>
    </header>
  );
}
