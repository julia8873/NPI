import type { CSSProperties } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import type { SectionTheme } from "../data/sections";
import { TIEMPO_SENALAR_MENU_MS } from "../gestures/detectors";
import { useGestureTarget } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { SectionIcon } from "./SectionIcons";

interface SectionCardProps {
  theme: SectionTheme;
  index?: number;
  isReturning?: boolean;
  onEnter: (id: SectionId) => void;
}

/**
 * Tarjeta individual de una sección del menú principal.
 * Se registra como objetivo gestual para ampliarse al pasar la mano encima
 * y abrir la sección al realizar el gesto "Cerrar puño".
 */
export function SectionCard({
  theme,
  index = 0,
  isReturning = false,
  onEnter,
}: SectionCardProps) {
  const { t } = useAccessibility();
  const copy = t.sections[theme.id];

  const { ref, isHovered, fistProgress } = useGestureTarget<HTMLButtonElement>({
    id: `section-${theme.id}`,
    onSelect: () => onEnter(theme.id),
    holdMs: TIEMPO_SENALAR_MENU_MS,
  });

  const style = {
    "--card-bg": theme.cardBg,
    "--card-hover-bg": theme.cardHoverBg,
    "--icon-bg": theme.iconBg,
    "--accent-color": theme.accentColor,
    "--border-color": theme.borderColor,
    "--glow-color": theme.glowColor,
    "--card-index": index,
    "--card-press": isHovered ? `${(-fistProgress * 10).toFixed(1)}px` : "0px",
    "--card-bevel": isHovered
      ? `${(5 - fistProgress * 4).toFixed(1)}px`
      : "5px",
  } as CSSProperties;

  return (
    <button
      ref={ref}
      type="button"
      data-section-id={`section-${theme.id}`}
      style={style}
      className={`section-card ${isHovered ? "is-hovered" : ""} ${
        isReturning ? "is-returning" : ""
      }`.trim()}
      onClick={() => onEnter(theme.id)}
    >
      <div className="section-card-top">
        <div className="section-icon-badge">
          <SectionIcon id={theme.id} />
        </div>
      </div>

      <div className="section-card-body">
        <h3 className="section-card-title">{copy.title}</h3>
        <p className="section-card-subtitle">{copy.subtitle}</p>
      </div>
    </button>
  );
}
