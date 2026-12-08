import { useEffect, useState, type CSSProperties } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { SECTION_THEME_MAP } from "../data/sections";
import {
  useGestureTarget,
  useLeap,
  useTwoHandZoom,
  useVerticalSwipe,
} from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { GlobeGlyph, SectionIcon } from "./SectionIcons";

/**
 * Cabecera del tótem con marca "ETSIIT Go", título de sección (en mapa), reloj/fecha en directo,
 * botones de accesibilidad (idioma y tamaño de letra) e indicador de sensor Leap Motion.
 */
export function TotemHeader({
  sectionId = null,
  onOpenScreensaver,
}: {
  sectionId?: SectionId | null;
  onOpenScreensaver?: () => void;
}) {
  const {
    language,
    toggleLanguage,
    fontScale,
    cycleFontScale,
    decreaseFontScale,
    t,
  } = useAccessibility();
  const {
    connected,
    handsCount,
    simulatorEnabled,
    setSimulatorEnabled,
    triggerSimulatedFist,
    setSimulatedFistHold,
    triggerSimulatedWave,
    triggerSimulatedPinch,
    triggerSimulatedSwipe,
    triggerSimulatedZoom,
    telemetry,
  } = useLeap();

  // Cambiar idioma con swipe hacia abajo (activo donde el swipe vertical no navega filtros/plantas)
  const canSwipeLanguage =
    sectionId !== "actividades" &&
    sectionId !== "faq" &&
    sectionId !== "mapa" &&
    sectionId !== "comedor";

  useVerticalSwipe((direction) => {
    if (direction === "down") {
      toggleLanguage();
    }
  }, canSwipeLanguage);

  // Aumentar/reducir tamaño de letra con el gesto de dos manos (solo cuando hay 2 manos en el sensor)
  useTwoHandZoom((direction) => {
    if (direction === "in") {
      cycleFontScale();
    } else if (direction === "out") {
      decreaseFontScale();
    }
  });

  const [now, setNow] = useState(() => new Date());
  const [popoverOpen, setPopoverOpen] = useState(false);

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
    });

  // Botón de tamaño de letra controlable también mediante gesto de mano + puño
  const { ref: fontRef, isHovered: fontHovered } =
    useGestureTarget<HTMLButtonElement>({
      id: "header-font-toggle",
      onSelect: cycleFontScale,
      priority: 2,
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

  const sensorStatusTitle = connected
    ? t.accessibility.sensorConnected
    : simulatorEnabled
      ? t.accessibility.sensorSimulated
      : t.accessibility.sensorWaiting;

  const mapTheme = SECTION_THEME_MAP.mapa;
  const mapPillStyle = {
    "--card-bg": mapTheme.cardBg,
    "--icon-bg": mapTheme.iconBg,
    "--glow-color": mapTheme.glowColor,
  } as CSSProperties;

  return (
    <header className="totem-header">
      <div className="brand-block">
        <div className="brand-title">
          <span className="brand-etsiit">ETSIIT</span>{" "}
          <span className="brand-go">Go</span>
        </div>
        <div className="brand-subtitle">{t.brandSubtitle}</div>
      </div>

      {sectionId === "mapa" && (
        <div className="header-section-pill" style={mapPillStyle}>
          <span className="section-compact-icon">
            <SectionIcon id="mapa" />
          </span>
          <span>{t.sections.mapa.title}</span>
        </div>
      )}

      <div className="clock-block" aria-live="off">
        <div className="clock-time">{timeText}</div>
        <div className="clock-date">{dateText}</div>
      </div>

      <div className="accessibility-controls">
        <button
          ref={langRef}
          type="button"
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

        <div className="sensor-popover-anchor">
          <button
            type="button"
            className={`pill-btn sensor-btn ${connected ? "online" : simulatorEnabled ? "sim" : "waiting"}`}
            onClick={() => setPopoverOpen((v) => !v)}
            aria-label={sensorStatusTitle}
            title={sensorStatusTitle}
            aria-expanded={popoverOpen}
          >
            <span className="sensor-dot" />
          </button>

          {popoverOpen && (
            <div
              className="sensor-popover"
              role="dialog"
              aria-label={t.simulator.title}
            >
              <div className="sensor-popover-header">
                <strong>{t.simulator.title}</strong>
                <button
                  type="button"
                  className="popover-close"
                  onClick={() => setPopoverOpen(false)}
                  aria-label="Cerrar"
                >
                  ×
                </button>
              </div>
              <p className="sensor-status-line">
                {connected
                  ? `● ${t.simulator.statusConnected}`
                  : `○ ${t.simulator.statusDisconnected}`}
              </p>
              <p className="sensor-status-line">
                {t.simulator.handsLabel}: <strong>{handsCount}</strong>
                {connected && (
                  <>
                    {" "}
                    · Puño: <strong>{telemetry.grab}</strong>
                  </>
                )}
              </p>

              <label className="sim-toggle-row">
                <input
                  type="checkbox"
                  checked={simulatorEnabled}
                  onChange={(e) => setSimulatorEnabled(e.target.checked)}
                />
                <span>{t.simulator.toggleLabel}</span>
              </label>

              <p className="sim-hint">{t.simulator.hint}</p>

              <div className="sim-actions">
                <button
                  type="button"
                  className="sim-action-btn"
                  onPointerDown={() => setSimulatedFistHold(true)}
                  onPointerUp={() => setSimulatedFistHold(false)}
                  onPointerLeave={() => setSimulatedFistHold(false)}
                  onPointerCancel={() => setSimulatedFistHold(false)}
                  onBlur={() => setSimulatedFistHold(false)}
                  onClick={triggerSimulatedFist}
                >
                  {t.simulator.simulateFist}
                </button>
                <button
                  type="button"
                  className="sim-action-btn"
                  onClick={triggerSimulatedWave}
                >
                  {t.simulator.simulateWave}
                </button>
                <button
                  type="button"
                  className="sim-action-btn"
                  onClick={triggerSimulatedPinch}
                >
                  {t.simulator.simulatePinch}
                </button>
                <button
                  type="button"
                  className="sim-action-btn"
                  onClick={() => triggerSimulatedSwipe("left")}
                >
                  {t.simulator.simulateSwipeLeft}
                </button>
                <button
                  type="button"
                  className="sim-action-btn"
                  onClick={() => triggerSimulatedSwipe("right")}
                >
                  {t.simulator.simulateSwipeRight}
                </button>
                <button
                  type="button"
                  className="sim-action-btn sim-action-full"
                  onClick={() => triggerSimulatedZoom("in")}
                >
                  {t.simulator.simulateZoomIn}
                </button>
                {onOpenScreensaver && (
                  <button
                    type="button"
                    className="sim-action-btn sim-action-full"
                    onClick={() => {
                      setPopoverOpen(false);
                      onOpenScreensaver();
                    }}
                  >
                    {t.simulator.previewScreensaver}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
