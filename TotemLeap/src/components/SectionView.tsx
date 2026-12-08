import type { CSSProperties } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { SECTION_THEME_MAP } from "../data/sections";
import { useGestureTarget, useWaveGoodbye } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { SectionIcon } from "./SectionIcons";
import { MapSection } from "./MapSection";
import { ActivitiesSection } from "./ActivitiesSection";
import { AsignaturasSection } from "./AsignaturasSection";
import { ProfesoradoSection } from "./ProfesoradoSection";
import { SecretariaSection } from "./secretaria/SecretariaSection";
import { BibliotecaSection } from "./biblioteca/BibliotecaSection";
import { FaqSection } from "./FaqSection";
import { ComedorSection } from "./comedor/ComedorSection";

export type SectionTransitionMode = "from-card" | "between-sections";

interface SectionViewProps {
  sectionId: SectionId;
  transitionMode?: SectionTransitionMode;
  enterOffset?: { dx: number; dy: number };
  onBack: () => void;
  onNavigateSection: (id: SectionId) => void;
}

/**
 * Vista de cada sección del tótem.
 * Incluye el gesto "Adiós ×3" para volver al menú y el botón de regreso.
 */
export function SectionView({
  sectionId,
  transitionMode = "from-card",
  enterOffset = { dx: 0, dy: 0 },
  onBack,
  onNavigateSection,
}: SectionViewProps) {
  const { t } = useAccessibility();
  const theme = SECTION_THEME_MAP[sectionId];
  const copy = t.sections[sectionId];

  // Gesto reutilizable "Adiós ×3" para volver al menú principal
  useWaveGoodbye(onBack);

  const { ref: backRef, isHovered: backHovered, fistProgress: backFist } =
    useGestureTarget<HTMLButtonElement>({
      id: "section-back-btn",
      onSelect: onBack,
      priority: 2,
    });

  const style = {
    "--card-bg": theme.cardBg,
    "--icon-bg": theme.iconBg,
    "--accent-color": theme.accentColor,
    "--border-color": theme.borderColor,
    "--glow-color": theme.glowColor,
    "--enter-dx": `${enterOffset.dx}px`,
    "--enter-dy": `${enterOffset.dy}px`,
  } as CSSProperties;

  return (
    <main className={`section-view enter-${transitionMode}`} style={style}>
      {/* Barra superior con botón de regreso */}
      <div className="section-view-topbar">
        <button
          ref={backRef}
          type="button"
          style={
            {
              "--btn-press": backHovered ? `${(backFist * 3).toFixed(1)}px` : "0px",
              "--btn-bevel": backHovered ? `${(4 - backFist * 3).toFixed(1)}px` : "4px",
            } as CSSProperties
          }
          className={`back-pill-btn ${backHovered ? "is-hovered" : ""}`}
          onClick={onBack}
        >
          <span aria-hidden="true">←</span>
          <span>{t.gestures.backToMenu}</span>
        </button>
      </div>

      {/* Cabecera grande de la sección (oculta en mapa para dar máximo espacio al plano) */}
      {sectionId !== "mapa" && (
        <div className="section-hero-card">
          <div className="section-icon-badge large">
            <SectionIcon id={sectionId} />
          </div>
          <div>
            <h1 className="section-hero-title">{copy.title}</h1>
            <p className="section-hero-subtitle">{copy.subtitle}</p>
          </div>
        </div>
      )}

      {/* Contenido real de la sección o placeholder para el resto */}
      {sectionId === "mapa" ? (
        <MapSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "actividades" ? (
        <ActivitiesSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "profesorado" ? (
        <ProfesoradoSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "asignaturas" ? (
        <AsignaturasSection />
      ) : sectionId === "secretaria" ? (
        <SecretariaSection />
      ) : sectionId === "biblioteca" ? (
        <BibliotecaSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "comedor" ? (
        <ComedorSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "faq" ? (
        <FaqSection onNavigateSection={onNavigateSection} />
      ) : (
        <div className="section-placeholder">
          <div className="placeholder-icon" aria-hidden="true">
            🚧
          </div>
          <p className="placeholder-text">
            {t.sections[sectionId].placeholderText}
          </p>
        </div>
      )}
    </main>
  );
}
