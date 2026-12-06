import { useCallback, useEffect, useRef } from "react";
import { SECTIONS } from "../data/sections";
import { useCursorPosition, useLeap } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { SectionCard } from "./SectionCard";

interface SectionsBoardProps {
  onEnterSection: (id: SectionId) => void;
}

const MAX_TILT_X_DEG = 7.5;
const MAX_TILT_Y_DEG = 8.5;
const HIT_MARGIN_PX = 18;

/**
 * Tablero interactivo 3D con las 8 secciones del menú principal.
 * Al situar la mano (Leap Motion o ratón) sobre una sección o punto del tablero,
 * el conjunto se inclina hacia atrás en ese punto con perspectiva 3D y brillo direccional.
 */
export function SectionsBoard({ onEnterSection }: SectionsBoardProps) {
  const boardRef = useRef<HTMLElement | null>(null);
  const { handActive, hoveredTargetId, fistProgress } = useLeap();

  const resetTilt = useCallback(() => {
    const el = boardRef.current;
    if (el) {
      el.classList.remove("is-tilted");
      el.style.setProperty("--board-rx", "0deg");
      el.style.setProperty("--board-ry", "0deg");
      el.style.setProperty("--board-tz", "0px");
      el.style.setProperty("--board-glow-x", "50%");
      el.style.setProperty("--board-glow-y", "50%");
    }
  }, []);

  const applyTiltAt = useCallback(
    (clientX: number, clientY: number, pressRatio = 0) => {
      const el = boardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const inside =
        clientX >= rect.left - HIT_MARGIN_PX &&
        clientX <= rect.right + HIT_MARGIN_PX &&
        clientY >= rect.top - HIT_MARGIN_PX &&
        clientY <= rect.bottom + HIT_MARGIN_PX;

      if (!inside) {
        resetTilt();
        return;
      }

      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

      // Regla de la mano derecha en CSS 3D:
      // - arriba (ny < 0) -> rotateX > 0 inclina la parte superior hacia atrás (-Z)
      // - derecha (nx > 0) -> rotateY > 0 inclina el lado derecho hacia atrás (-Z)
      const rx = (-ny * MAX_TILT_X_DEG).toFixed(2);
      const ry = (nx * MAX_TILT_Y_DEG).toFixed(2);
      const tz = (-8 - pressRatio * 10).toFixed(1);
      const gx = (((nx + 1) / 2) * 100).toFixed(1);
      const gy = (((ny + 1) / 2) * 100).toFixed(1);

      el.classList.add("is-tilted");
      el.style.setProperty("--board-rx", `${rx}deg`);
      el.style.setProperty("--board-ry", `${ry}deg`);
      el.style.setProperty("--board-tz", `${tz}px`);
      el.style.setProperty("--board-glow-x", `${gx}%`);
      el.style.setProperty("--board-glow-y", `${gy}%`);
    },
    [resetTilt],
  );

  // Seguimiento en tiempo real del cursor virtual de Leap Motion (60+ FPS sin re-renders)
  useCursorPosition((pos) => {
    applyTiltAt(pos.x, pos.y, fistProgress);
  }, handActive);

  // Al desaparecer la mano del sensor o salir del tablero, recupera la posición plana
  useEffect(() => {
    if (!handActive && !hoveredTargetId?.startsWith("section-")) {
      const id = window.requestAnimationFrame(resetTilt);
      return () => window.cancelAnimationFrame(id);
    }
  }, [handActive, hoveredTargetId, resetTilt]);

  // Refuerza la profundidad cuando el usuario está cerrando el puño sobre una sección
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    if (hoveredTargetId?.startsWith("section-")) {
      el.style.setProperty("--board-tz", `${(-8 - fistProgress * 10).toFixed(1)}px`);
    }
  }, [fistProgress, hoveredTargetId]);

  return (
    <div className="sections-board-stage">
      <main
        ref={boardRef}
        className="sections-grid"
        aria-label="Secciones principales"
        onPointerMove={(e) => {
          if (!handActive) applyTiltAt(e.clientX, e.clientY, 0);
        }}
        onPointerLeave={() => {
          if (!handActive) resetTilt();
        }}
      >
        {SECTIONS.map((theme, index) => (
          <SectionCard
            key={theme.id}
            theme={theme}
            index={index}
            onEnter={onEnterSection}
          />
        ))}
      </main>
    </div>
  );
}
