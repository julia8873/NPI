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
      <svg
        className="leap-cursor-hand leap-cursor-hand-open"
        viewBox="0 0 48 48"
        aria-hidden="true"
      >
        <path d="M12 24V12a3 3 0 0 1 6 0v11V9a3 3 0 0 1 6 0v14V11a3 3 0 0 1 6 0v14V15a3 3 0 0 1 6 0v13a12 12 0 0 1-2 6.7L30 40H18a6 6 0 0 1-4.8-2.4L8 29a3 3 0 0 1 4.2-4.2l3.8 3.1V24Z" />
      </svg>
      <svg
        className="leap-cursor-hand leap-cursor-hand-pointing"
        viewBox="0 0 48 48"
        aria-hidden="true"
      >
        <path d="M18 40V10a3.5 3.5 0 0 1 7 0v17l4-4a3 3 0 0 1 4 0 3 3 0 0 1 4-1 3 3 0 0 1 3 3v7a9 9 0 0 1-9 9h-5a9 9 0 0 1-7-3l-7-8a3 3 0 0 1 4-4l2 2Z" />
      </svg>
    </div>
  );
}
