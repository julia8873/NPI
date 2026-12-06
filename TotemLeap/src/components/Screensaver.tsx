import { useEffect, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  SLIDES_SALVAPANTALLAS,
  type PlantillaSalvapantallas,
  type SlideSalvapantallas,
} from "../data/salvapantallas";
import { QrPatternSvg } from "./QrCode";
import "./Screensaver.css";

interface ScreensaverProps {
  closing?: boolean;
  onWake: () => void;
}

/** Duración de cada noticia/actividad a pantalla completa antes de pasar a la siguiente. */
const SLIDE_DURATION_MS = 6_500;

/**
 * Ilustración SVG decorativa propia de cada cartel (sin imágenes raster).
 */
function PosterArtwork({ plantilla }: { plantilla: PlantillaSalvapantallas }) {
  switch (plantilla) {
    case "clash-royale":
      return (
        <div className="ss-art ss-art-clash" aria-hidden="true">
          <div className="ss-clash-split" />
          <svg className="ss-clash-svg" viewBox="0 0 220 220" fill="none">
            {/* Silueta geométrica estilo caballero con chistera y copa */}
            <rect x="64" y="28" width="92" height="58" rx="8" fill="#1e293b" />
            <rect x="44" y="78" width="132" height="14" rx="7" fill="#0f172a" />
            <rect x="64" y="66" width="92" height="12" fill="#6ef3a5" />
            <path d="M56 92h108v88c0 16-14 28-30 28H86c-16 0-30-12-30-28V92z" fill="#293548" />
            <path d="M78 112c0-8 64-8 64 0v28c0 14-14 24-32 24s-32-10-32-24v-28z" fill="#141e2e" />
            <ellipse cx="110" cy="134" rx="22" ry="11" fill="#5ce1e6" />
            <path d="M22 108l26 32-14 14-24-28z" fill="#5ce1e6" />
            <path d="M18 144h30l-8 24H26z" fill="#e2e8f0" />
            <ellipse cx="33" cy="144" rx="15" ry="5" fill="#6ef3a5" />
          </svg>
        </div>
      );

    case "deiitea":
      return (
        <div className="ss-art ss-art-tea" aria-hidden="true">
          <div className="ss-tea-rays" />
          <svg className="ss-tea-svg" viewBox="0 0 220 200" shapeRendering="crispEdges">
            {/* Vapor pixelado */}
            <rect x="76" y="18" width="10" height="10" fill="#1e293b" />
            <rect x="66" y="28" width="10" height="16" fill="#1e293b" />
            <rect x="76" y="44" width="10" height="10" fill="#1e293b" />
            <rect x="110" y="14" width="10" height="10" fill="#1e293b" />
            <rect x="100" y="24" width="10" height="16" fill="#1e293b" />
            <rect x="110" y="40" width="10" height="10" fill="#1e293b" />
            <rect x="144" y="18" width="10" height="10" fill="#1e293b" />
            <rect x="134" y="28" width="10" height="16" fill="#1e293b" />
            <rect x="144" y="44" width="10" height="10" fill="#1e293b" />
            {/* Taza pixel-art */}
            <rect x="44" y="66" width="112" height="84" fill="#1e293b" />
            <rect x="54" y="76" width="92" height="64" fill="#67b3e8" />
            <rect x="62" y="84" width="10" height="44" fill="#e0f2fe" />
            {/* Asa */}
            <rect x="156" y="82" width="32" height="48" fill="#1e293b" />
            <rect x="156" y="92" width="22" height="28" fill="#67b3e8" />
            <rect x="156" y="98" width="12" height="16" fill="#fbf6ea" />
            {/* Etiquetas de té */}
            <rect x="86" y="88" width="22" height="22" fill="#ffffff" />
            <rect x="90" y="92" width="14" height="14" fill="#f9844a" />
            <rect x="114" y="88" width="22" height="22" fill="#ffffff" />
            <polygon points="125,92 132,106 118,106" fill="#1e293b" />
            {/* Platillo */}
            <rect x="26" y="150" width="148" height="16" fill="#1e293b" />
            <rect x="36" y="156" width="128" height="6" fill="#67b3e8" />
            <rect x="44" y="166" width="112" height="10" fill="#1e293b" />
          </svg>
        </div>
      );

    case "game-jam":
      return (
        <div className="ss-art ss-art-jam" aria-hidden="true">
          <div className="ss-jam-clouds" />
          <div className="ss-jam-hearts">♥ ♥ ♥ ♥ ♥</div>
          <div className="ss-jam-ground">
            <span className="ss-jam-coin" />
            <span className="ss-jam-coin" />
            <span className="ss-jam-coin" />
          </div>
          <div className="ss-jam-arcade-deck">
            <div className="ss-jam-stick">
              <span className="ss-jam-ball" />
            </div>
            <div className="ss-jam-buttons">
              <span className="ss-arcade-btn is-red" />
              <span className="ss-arcade-btn is-yellow" />
              <span className="ss-arcade-btn is-blue" />
            </div>
          </div>
        </div>
      );

    case "dia-etsiit":
      return (
        <div className="ss-art ss-art-dia" aria-hidden="true">
          <div className="ss-dia-binary">
            01011001 01000101 01010100 01010011 01001001 01001001 01010100{" "}
            01010101 01000111 01010010 00110010 00110000 00110010 00110110
          </div>
          <svg className="ss-dia-sat" viewBox="0 0 140 140" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3">
            <rect x="50" y="48" width="38" height="44" rx="6" transform="rotate(-35 69 70)" />
            <rect x="14" y="42" width="26" height="52" rx="4" transform="rotate(-35 27 68)" />
            <rect x="96" y="42" width="26" height="52" rx="4" transform="rotate(-35 109 68)" />
            <path d="M84 44c14-14 28-6 26 12" />
            <circle cx="102" cy="36" r="4" fill="rgba(255,255,255,0.5)" />
          </svg>
          <svg className="ss-dia-drone" viewBox="0 0 140 140" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3">
            <circle cx="34" cy="38" r="18" />
            <circle cx="106" cy="38" r="18" />
            <circle cx="34" cy="102" r="18" />
            <circle cx="106" cy="102" r="18" />
            <rect x="52" y="48" width="36" height="44" rx="10" />
            <path d="M46 50l10 10M94 50L84 60M46 90l10-10M94 90L84 80" />
          </svg>
        </div>
      );

    case "jornadas-ia":
    case "practicas":
      return (
        <div className="ss-art ss-art-tech" aria-hidden="true">
          <div className="ss-tech-grid" />
          <div className="ss-tech-orb ss-orb-1" />
          <div className="ss-tech-orb ss-orb-2" />
        </div>
      );
  }
}

/**
 * Salvapantallas a pantalla completa cuando el sensor Leap Motion no detecta personas.
 * Renderiza cada noticia/actividad como un cartel propio a pantalla completa que rota
 * automáticamente cada cierto tiempo. Al detectar presencia en Leap Motion, vuelve al menú.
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
      <div key={slide.id} className="ss-slide-stage">
        <article className={`ss-cartel-full ss-theme-${slide.plantilla}`}>
          <PosterArtwork plantilla={slide.plantilla} />

          <div className="ss-cartel-inner">
            <span className="ss-cartel-badge">{slide.badge[language]}</span>

            <h1 className="ss-cartel-title">{slide.title[language]}</h1>
            <p className="ss-cartel-subtitle">{slide.subtitle[language]}</p>

            <div className="ss-cartel-info-grid">
              {slide.highlights[language].map((item) => (
                <div key={item} className="ss-cartel-info-pill">
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="ss-cartel-qr-row">
              <div className="ss-cartel-qr-box">
                <QrPatternSvg seed={slide.qrValue} />
              </div>
              <div className="ss-cartel-qr-text">
                <strong>{slide.organizers}</strong>
                <span>{slide.metaLine[language]}</span>
                <small>
                  {language === "es"
                    ? "Escanea el QR para más información"
                    : "Scan QR for more information"}
                </small>
              </div>
            </div>
          </div>
        </article>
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
