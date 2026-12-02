import { useAccessibility } from "../context/AccessibilityContext";
import { useLeap } from "../gestures/hooks";

const GESTURE_LABELS = {
  es: {
    fist: "✊ Puño cerrado",
    pinch: "🤏 Pinza (pellizco)",
    swipe: "↕ Swipe / Barrido",
    zoom: "↔ Zoom 2 manos",
    wave: "👋 Adiós ×3",
  },
  en: {
    fist: "✊ Closed fist",
    pinch: "🤏 Pinch",
    swipe: "↕ Swipe",
    zoom: "↔ 2-hand zoom",
    wave: "👋 Wave ×3",
  },
} as const;

/**
 * Toast flotante que muestra en tiempo real cada gesto reconocido por Leap Motion.
 */
export function GestureToast() {
  const { language } = useAccessibility();
  const { lastGestureFeedback, telemetry } = useLeap();

  if (!lastGestureFeedback) return null;

  const label = GESTURE_LABELS[language][lastGestureFeedback];

  return (
    <div className="gesture-toast" role="status" aria-live="polite">
      <span className="gesture-toast-label">{label}</span>
      <span className="gesture-toast-metrics">
        pinch {telemetry.pinch.toFixed(2)} · grab {telemetry.grab.toFixed(2)}
      </span>
    </div>
  );
}
