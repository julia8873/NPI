import { useLeap } from "../gestures/hooks";

/**
 * Cursor virtual flotante controlado por la mano en Leap Motion (o por el simulador).
 * Se mueve directamente mediante `transform` en el DOM para mantener 60+ FPS sin re-renders.
 */
export function GestureCursor({ hidden = false }: { hidden?: boolean }) {
  const {
    cursorRef,
    handActive,
    fistProgress,
    pointProgress,
    pointing,
    hoveredTargetId,
    lastGestureFeedback,
  } = useLeap();

  const ringScale = 1 + fistProgress * 0.25;
  const ringOpacity = hoveredTargetId || pointing ? 0.95 : 0.45;

  return (
    <div
      ref={cursorRef}
      className={`leap-cursor ${handActive ? "visible" : ""} ${
        hidden ? "is-hidden" : ""
      } ${
        hoveredTargetId ? "hovering" : ""
      } ${lastGestureFeedback === "fist" ? "fist-flash" : ""} ${
        pointing ? "pointing" : ""
      }`}
      aria-hidden="true"
    >
      <div
        className="leap-cursor-ring"
        style={{
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
        }}
      />
      {/* Anillo de "señalar y mantener": se llena hasta pulsar */}
      <svg className="leap-cursor-progress" viewBox="0 0 52 52" aria-hidden="true">
        <circle
          cx="26"
          cy="26"
          r="23"
          pathLength={100}
          style={{ strokeDashoffset: 100 - pointProgress * 100 }}
        />
      </svg>
      <div className="leap-cursor-core" />
    </div>
  );
}
