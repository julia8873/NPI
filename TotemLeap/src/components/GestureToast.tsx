import { useAccessibility } from "../context/AccessibilityContext";
import { useLeap } from "../gestures/hooks";

const GESTURE_LABELS = {
  es: {
    fist: "✊ Puño cerrado",
    pinch: "🤏 Pinza (pellizco)",
    swipe: "↕ Swipe / Barrido",
    "swipe-up": "⬆️ Palma arriba (subir planta)",
    "swipe-down": "⬇️ Palma abajo (bajar planta)",
    zoom: "↔ Zoom 2 manos",
    wave: "👋 Adiós ×3",
  },
  en: {
    fist: "✊ Closed fist",
    pinch: "🤏 Pinch",
    swipe: "↕ Swipe",
    "swipe-up": "⬆️ Palm up (floor up)",
    "swipe-down": "⬇️ Palm down (floor down)",
    zoom: "↔ 2-hand zoom",
    wave: "👋 Wave ×3",
  },
} as const;

/**
 * Toast flotante que muestra en tiempo real cada gesto o estado reconocido por Leap Motion.
 */
export function GestureToast() {
  const { language } = useAccessibility();
  const {
    handsCount,
    lastGestureFeedback,
    floorSelectorLocked,
    mapLocked,
    map3dLocked,
    fistProgress,
    pinchProgress,
    waveProgress,
    telemetry,
  } = useLeap();

  if (!lastGestureFeedback && handsCount === 0) return null;

  let label: string;
  if (lastGestureFeedback) {
    label = GESTURE_LABELS[language][lastGestureFeedback];
  } else if (floorSelectorLocked) {
    label =
      language === "es"
        ? telemetry.palmUp
          ? "🔒 Selector · 🖐️ Palma arriba (bajar)"
          : "🔒 Selector · 🖐️ Palma abajo (subir)"
        : telemetry.palmUp
          ? "🔒 Selector · 🖐️ Palm up (down)"
          : "🔒 Selector · 🖐️ Palm down (up)";
  } else if (telemetry.indexHorizontal) {
    label =
      language === "es"
        ? "👍 Pulgar (moviendo mapa)"
        : "👍 Thumb (panning map)";
  } else if (map3dLocked) {
    label =
      language === "es"
        ? "🔒 Mapa 3D fijo (mueve mano · ✊ 2D · ← sale)"
        : "🔒 3D map locked (move hand · ✊ 2D · ← exits)";
  } else if (mapLocked) {
    label =
      language === "es"
        ? "🔒 Mapa fijo (pulgar · zoom · ← sale)"
        : "🔒 Map locked (thumb · zoom · ← exits)";
  } else if (fistProgress > 0) {
    const pct = Math.round(fistProgress * 100);
    label =
      language === "es"
        ? `✊ Cerrando puño (${pct}%)`
        : `✊ Closing fist (${pct}%)`;
  } else if (pinchProgress > 0) {
    const pct = Math.round(pinchProgress * 100);
    label =
      language === "es"
        ? `🤏 Pinza (${pct}%)`
        : `🤏 Pinch (${pct}%)`;
  } else if (waveProgress > 0) {
    label =
      language === "es"
        ? `👋 Adiós (${waveProgress}/3)`
        : `👋 Wave (${waveProgress}/3)`;
  } else if (handsCount >= 2) {
    label =
      language === "es" ? "🙌 2 manos detectadas" : "🙌 2 hands detected";
  } else {
    label =
      language === "es" ? "✋ Mano detectada" : "✋ Hand detected";
  }

  return (
    <div className="gesture-toast" role="status" aria-live="polite">
      <span className="gesture-toast-label">{label}</span>
      <span className="gesture-toast-metrics">
        vy {telemetry.vy} · vx {telemetry.vx} · grab {telemetry.grab.toFixed(2)} · pinch{" "}
        {telemetry.pinch.toFixed(2)}
      </span>
    </div>
  );
}
