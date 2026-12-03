import type { CSSProperties } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { SECTION_THEME_MAP } from "../data/sections";
import { useGestureTarget, useWaveGoodbye } from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { SectionIcon, WaveGlyph } from "./SectionIcons";
import { MapSection } from "./MapSection";
import { ActivitiesSection } from "./ActivitiesSection";
import { AsignaturasSection } from "./AsignaturasSection";
import { ProfesoradoSection } from "./ProfesoradoSection";
import { SecretariaSection } from "./secretaria/SecretariaSection";
import { BibliotecaSection } from "./biblioteca/BibliotecaSection";

interface SectionViewProps {
  sectionId: SectionId;
  onBack: () => void;
  onNavigateSection: (id: SectionId) => void;
}

/**
 * Vista de cada sección del tótem.
 * Incluye el gesto "Adiós ×3" para volver al menú y el botón de regreso.
 */
export function SectionView({
  sectionId,
  onBack,
  onNavigateSection,
}: SectionViewProps) {
  const { t } = useAccessibility();
  const theme = SECTION_THEME_MAP[sectionId];
  const copy = t.sections[sectionId];

  // Gesto reutilizable "Adiós ×3" para volver al menú principal
  const { waveProgress } = useWaveGoodbye(onBack);

  const { ref: backRef, isHovered: backHovered } =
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
  } as CSSProperties;

  return (
    <main className="section-view" style={style}>
      {/* Barra superior con botón de regreso e indicador Adiós ×3 (oculta en mapa para maximizar espacio) */}
      {sectionId !== "mapa" && (
        <div className="section-view-topbar">
          <button
            ref={backRef}
            type="button"
            className={`back-pill-btn ${backHovered ? "is-hovered" : ""}`}
            onClick={onBack}
          >
            <span aria-hidden="true">←</span>
            <span>{t.gestures.backToMenu}</span>
          </button>

          <div
            className={`wave-return-chip ${waveProgress > 0 ? "wave-active" : ""}`}
          >
            <WaveGlyph className="wave-chip-svg" />
            <span>
              {waveProgress > 0
                ? `${t.gestures.waveProgress} ${waveProgress}/3`
                : t.gestures.waveBack}
            </span>
          </div>
        </div>
      )}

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
        <ActivitiesSection />
      ) : sectionId === "profesorado" ? (
        <ProfesoradoSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "asignaturas" ? (
        <AsignaturasSection />
      ) : sectionId === "secretaria" ? (
        <SecretariaSection />
      ) : sectionId === "biblioteca" ? (
        <BibliotecaSection onNavigateSection={onNavigateSection} />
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
