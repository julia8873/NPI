import type { ReactNode } from "react";
import { useGestureTarget } from "../gestures/hooks";

interface BotonGestoProps {
  id: string;
  onSelect: () => void;
  className?: string;
  active?: boolean;
  disabled?: boolean;
  priority?: number;
  ariaLabel?: string;
  children: ReactNode;
}

/**
 * Botón que responde a la mano (se resalta al pasar por encima) y se pulsa
 * cerrando el puño, igual que las tarjetas del menú. También funciona con clic.
 */
export function BotonGesto({
  id,
  onSelect,
  className = "",
  active = false,
  disabled = false,
  priority = 2,
  ariaLabel,
  children,
}: BotonGestoProps) {
  const { ref, isHovered } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect,
    disabled,
    priority,
  });

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={active}
      disabled={disabled}
      className={`${className} ${active ? "is-active" : ""} ${
        isHovered ? "is-hovered" : ""
      }`.trim()}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}
