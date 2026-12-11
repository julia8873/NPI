import { useCallback, useState, type CSSProperties } from "react";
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
  profesorInicialId?: string | null;
  transitionMode?: SectionTransitionMode;
  enterOffset?: { dx: number; dy: number };
  onBack: () => void;
  onNavigateSection: (id: SectionId) => void;
  onNavigateProfesor?: (profesorId: string) => void;
  onFilterSelectionModeChange: (active: boolean) => void;
  onBookDetailGuideChange: (open: boolean, canReserve: boolean) => void;
  onRoomDetailChange: (open: boolean) => void;
}

/**
 * Vista de cada sección del tótem.
 * Incluye el gesto "Adiós ×3" para volver al menú y el botón de regreso.
 */
export function SectionView({
  sectionId,
  profesorInicialId = null,
  transitionMode = "from-card",
  enterOffset = { dx: 0, dy: 0 },
  onBack,
  onNavigateSection,
  onNavigateProfesor,
  onFilterSelectionModeChange,
  onBookDetailGuideChange,
  onRoomDetailChange,
}: SectionViewProps) {
  const { t } = useAccessibility();
  const [filterSelectionMode, setFilterSelectionMode] = useState(false);
  const theme = SECTION_THEME_MAP[sectionId];
  const copy = t.sections[sectionId];
  const reportFilterSelectionMode = useCallback(
    (active: boolean) => {
      setFilterSelectionMode(active);
      onFilterSelectionModeChange(active);
    },
    [onFilterSelectionModeChange],
  );

  // Gesto reutilizable "Adiós ×3" para volver al menú principal
  useWaveGoodbye(onBack, !filterSelectionMode);

  const { ref: backRef, isHovered: backHovered, fistProgress: backFist } =
    useGestureTarget<HTMLButtonElement>({
      id: "section-back-btn",
      onSelect: onBack,
      priority: 2,
      disabled: filterSelectionMode,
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

  const backButton = (
    <button
      ref={backRef}
      type="button"
      disabled={filterSelectionMode}
      style={
        {
          "--btn-press": backHovered ? `${(backFist * 3).toFixed(1)}px` : "0px",
          "--btn-bevel": backHovered ? `${(4 - backFist * 3).toFixed(1)}px` : "4px",
        } as CSSProperties
      }
      className={`back-pill-btn section-back-btn ${backHovered ? "is-hovered" : ""}`}
      onClick={onBack}
    >
      <span aria-hidden="true">←</span>
      <span>{t.gestures.backToMenu}</span>
    </button>
  );

  const sectionHeading = (
    <div className={`section-view-heading ${sectionId === "mapa" ? "is-map" : ""}`}>
      {sectionId !== "mapa" && (
        <div className="section-icon-badge large">
          <SectionIcon id={sectionId} />
        </div>
      )}
      <div className="section-view-heading-copy">
        <div className="section-view-title-row">
          <h1 className="section-hero-title">{copy.title}</h1>
        </div>
        {sectionId !== "mapa" && (
          <p className="section-hero-subtitle">{copy.subtitle}</p>
        )}
      </div>
    </div>
  );

  return (
    <main className={`section-view enter-${transitionMode}`} style={style}>
      <div className="section-view-topbar">{backButton}</div>
      {sectionHeading}

      {/* Contenido real de la sección o placeholder para el resto */}
      {sectionId === "mapa" ? (
        <MapSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "actividades" ? (
        <ActivitiesSection
          onNavigateSection={onNavigateSection}
          onFilterModeChange={reportFilterSelectionMode}
        />
      ) : sectionId === "profesorado" ? (
        <ProfesoradoSection
          initialProfesorId={profesorInicialId}
          onNavigateSection={onNavigateSection}
        />
      ) : sectionId === "asignaturas" ? (
        <AsignaturasSection onOpenProfesor={onNavigateProfesor} />
      ) : sectionId === "secretaria" ? (
        <SecretariaSection />
      ) : sectionId === "biblioteca" ? (
        <BibliotecaSection
          onNavigateSection={onNavigateSection}
          onBookDetailGuideChange={onBookDetailGuideChange}
          onRoomDetailChange={onRoomDetailChange}
        />
      ) : sectionId === "comedor" ? (
        <ComedorSection onNavigateSection={onNavigateSection} />
      ) : sectionId === "faq" ? (
        <FaqSection
          onNavigateSection={onNavigateSection}
          onFilterModeChange={reportFilterSelectionMode}
        />
      ) : (
        <div className="section-placeholder">
          <div className="placeholder-icon" aria-hidden="true">
            🚧
          </div>
          <p className="placeholder-text">
            {/* Ya no queda ninguna sección sin hacer: TypeScript ve aquí "never" y rompía `npm run build` */}
            {t.sections[sectionId as SectionId].placeholderText}
          </p>
        </div>
      )}
    </main>
  );
}
