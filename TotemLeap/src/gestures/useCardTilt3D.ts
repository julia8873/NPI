import {
  useCallback,
  useEffect,
  type PointerEvent,
  type RefObject,
} from "react";
import { useCursorPosition, useLeap } from "./hooks";

interface UseCardTilt3DOptions {
  enabled?: boolean;
  maxTiltX?: number;
  maxTiltY?: number;
}

/**
 * Añade inclinación 3D sutil y brillo cristalino (--tilt-rx, --tilt-ry, --sheen-x, --sheen-y)
 * siguiendo el cursor de Leap Motion o el puntero sobre una tarjeta grande.
 */
export function useCardTilt3D<T extends HTMLElement>(
  elementRef: RefObject<T | null>,
  { enabled = true, maxTiltX = 3.5, maxTiltY = 4.5 }: UseCardTilt3DOptions = {},
) {
  const { handActive } = useLeap();

  const resetTilt = useCallback(() => {
    const el = elementRef.current;
    if (!el) return;
    el.classList.remove("is-tilting-3d");
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-ry", "0deg");
    el.style.setProperty("--sheen-x", "50%");
    el.style.setProperty("--sheen-y", "50%");
  }, [elementRef]);

  const applyTilt = useCallback(
    (clientX: number, clientY: number) => {
      if (!enabled) {
        resetTilt();
        return;
      }
      const el = elementRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (!inside) {
        resetTilt();
        return;
      }

      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;

      el.classList.add("is-tilting-3d");
      el.style.setProperty("--tilt-rx", `${(-ny * maxTiltX).toFixed(2)}deg`);
      el.style.setProperty("--tilt-ry", `${(nx * maxTiltY).toFixed(2)}deg`);
      el.style.setProperty(
        "--sheen-x",
        `${(((nx + 1) / 2) * 100).toFixed(1)}%`,
      );
      el.style.setProperty(
        "--sheen-y",
        `${(((ny + 1) / 2) * 100).toFixed(1)}%`,
      );
    },
    [elementRef, enabled, maxTiltX, maxTiltY, resetTilt],
  );

  useCursorPosition((pos) => applyTilt(pos.x, pos.y), enabled && handActive);

  useEffect(() => {
    if (!enabled || !handActive) {
      const id = window.requestAnimationFrame(resetTilt);
      return () => window.cancelAnimationFrame(id);
    }
  }, [enabled, handActive, resetTilt]);

  return {
    onPointerMove: (e: PointerEvent<T>) => {
      if (!handActive) applyTilt(e.clientX, e.clientY);
    },
    onPointerLeave: () => {
      if (!handActive) resetTilt();
    },
  };
}
