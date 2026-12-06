import { useEffect, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { SLIDES_SALVAPANTALLAS, type SlideSalvapantallas } from "../data/salvapantallas";
import { QrPatternSvg } from "./QrCode";
import "./Screensaver.css";

interface ScreensaverProps {
  closing?: boolean;
  onWake: () => void;
}

/** Duración de cada noticia/cartel a pantalla completa antes de pasar al siguiente. */
const SLIDE_DURATION_MS = 6_500;

/**
 * Salvapantallas a pantalla completa cuando el sensor Leap Motion no detecta personas.
 * Cada noticia o actividad ocupa toda la pantalla y va rotando automáticamente cada cierto tiempo.
 * En cuanto se detecta presencia en el Leap Motion (o se toca la pantalla), vuelve al menú principal.
 */
export function Screensaver({ closing = false, onWake }: ScreensaverProps) {
  const { language, t } = useAccessibility();
  const ui = t.screensaverUi;
  const [index, setIndex] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const clockId = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(clockId);
  }, []);

  useEffect(() => {
    const slideId = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES_SALVAPANTALLAS.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(slideId);
  }, []);

  useEffect(() => {
    if (closing) return;
    const handleKeyDown = () => onWake();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closing, onWake]);

  const locale = language === "es" ? "es-ES" : "en-GB";
  const timeText = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const dateText = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(now);

  const slide: SlideSalvapantallas =
    SLIDES_SALVAPANTALLAS[index % SLIDES_SALVAPANTALLAS.length];

  return (
    <div
      className={`screensaver-fullscreen ${closing ? "is-closing" : ""}`}
      onPointerDown={closing ? undefined : onWake}
      role="region"
      aria-label={ui.headline}
    >
      {/* Contenido de la noticia/actividad ocupando toda la pantalla */}
      <div key={slide.id} className="ss-slide-stage">
        {slide.kind === "poster" ? (
          <div
            className="ss-poster-full"
            style={{ backgroundColor: slide.backdrop }}
          >
            <img
              src={slide.imageSrc}
              alt=""
              aria-hidden="true"
              className="ss-poster-backdrop"
            />
            <img
              src={slide.imageSrc}
              alt={slide.alt[language]}
              className="ss-poster-image"
            />
          </div>
        ) : (
          <article
            className="ss-cartel-full"
            style={{ background: slide.gradient }}
          >
            <div className="ss-cartel-inner">
              <span className="ss-cartel-badge">{slide.badge[language]}</span>
              <h1 className="ss-cartel-title">{slide.title[language]}</h1>
              <p className="ss-cartel-subtitle">{slide.subtitle[language]}</p>

              <div className="ss-cartel-info-grid">
                <div className="ss-cartel-info-pill">
                  <span aria-hidden="true">📍</span>
                  <span>{slide.location[language]}</span>
                </div>
                <div className="ss-cartel-info-pill">
                  <span aria-hidden="true">ℹ️</span>
                  <span>{slide.detail[language]}</span>
                </div>
              </div>

              <div className="ss-cartel-qr-row">
                <div className="ss-cartel-qr-box">
                  <QrPatternSvg seed={slide.qrValue} />
                </div>
                <div className="ss-cartel-qr-text">
                  <strong>ETSIIT Go · UGR</strong>
                  <span>
                    {language === "es"
                      ? "Escanea el QR para más información"
                      : "Scan QR for more information"}
                  </span>
                </div>
              </div>
            </div>
          </article>
        )}
      </div>

      {/* Superposición flotante discreta: reloj arriba + aviso Leap abajo */}
      <div className="ss-hud-top">
        <div className="ss-hud-brand">
          <span className="ss-hud-etsiit">ETSIIT</span>{" "}
          <span className="ss-hud-go">Go</span>
        </div>

        <div className="ss-hud-dots" aria-hidden="true">
          {SLIDES_SALVAPANTALLAS.map((s, i) => (
            <span
              key={s.id}
              className={`ss-hud-dot ${i === index ? "is-active" : ""}`}
            />
          ))}
        </div>

        <div className="ss-hud-clock">
          <strong>{timeText}</strong>
          <span>{dateText}</span>
        </div>
      </div>

      <div className="ss-hud-bottom">
        <div className="ss-wake-pill">
          <span className="ss-pulse-dot" aria-hidden="true" />
          <span>{ui.wakeHint}</span>
        </div>
        <div className="ss-progress-track" aria-hidden="true">
          <div
            key={`progress-${slide.id}`}
            className="ss-progress-bar"
            style={{ animationDuration: `${SLIDE_DURATION_MS}ms` }}
          />
        </div>
      </div>
    </div>
  );
}
