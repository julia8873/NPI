import { useEffect, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { useTwoHandZoom } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";

/**
 * Cabecera del tótem con marca "ETSIIT Go" y reloj/fecha en directo.
 */
export function TotemHeader({
  gestureActionsEnabled = true,
}: {
  sectionId?: SectionId | null;
  gestureActionsEnabled?: boolean;
}) {
  const { language, cycleFontScale, decreaseFontScale, t } = useAccessibility();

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

  // Idioma y tamaño de letra se han bajado a la barra inferior (BarraInferior), más grandes
  // y a la altura de la mano, como pidió el profesor.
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
    </header>
  );
}
