import type { ReactNode } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { BotonGesto } from "./BotonGesto";
import { GlobeGlyph } from "./SectionIcons";
import "./BarraInferior.css";

interface BarraInferiorProps {
  /** Si la ayuda de gestos está desplegada encima de la barra. */
  ayudaAbierta: boolean;
  onToggleAyuda: () => void;
  /** Ayuda de gestos de la pantalla actual (la barra de antes), solo se pinta si está abierta. */
  ayuda: ReactNode;
  /** En modo filtro (dentro de una fila) los botones no deben pulsarse. */
  enabled?: boolean;
}

/**
 * Barra de abajo (Miguel, tras la revisión del profesor): idioma, tamaño de letra y "?" grandes,
 * a la altura de la mano para pulsarlos señalando. La ayuda de gestos ya no está siempre puesta:
 * sale al pulsar "?" y se oculta sola (ver App).
 */
export function BarraInferior({
  ayudaAbierta,
  onToggleAyuda,
  ayuda,
  enabled = true,
}: BarraInferiorProps) {
  const { language, toggleLanguage, fontScale, cycleFontScale, t } = useAccessibility();
  const a = t.accessibility;

  return (
    <div className="barra-inferior">
      {ayudaAbierta && <div className="barra-inferior-ayuda">{ayuda}</div>}

      <div className="barra-inferior-botones">
        <BotonGesto
          id="barra-idioma"
          className="barra-boton"
          disabled={!enabled}
          priority={2}
          ariaLabel={a.languageLabel}
          onSelect={toggleLanguage}
        >
          <GlobeGlyph className="barra-boton-icono" />
          <span key={language} className="barra-boton-texto pill-flip-anim">
            {a.otherLanguage}
          </span>
        </BotonGesto>

        <BotonGesto
          id="barra-letra"
          className={`barra-boton ${fontScale !== "normal" ? "es-grande" : ""}`}
          disabled={!enabled}
          priority={2}
          ariaLabel={`${a.fontScaleLabel}: ${a.fontScaleNames[fontScale]}`}
          onSelect={cycleFontScale}
        >
          <span className="barra-boton-aa" aria-hidden="true">
            A<small>A</small>
          </span>
          <span key={fontScale} className="barra-boton-texto pill-pop-anim">
            {a.fontScaleNames[fontScale]}
          </span>
        </BotonGesto>

        <BotonGesto
          id="barra-ayuda"
          className="barra-boton barra-boton-ayuda"
          active={ayudaAbierta}
          disabled={!enabled}
          priority={2}
          onSelect={onToggleAyuda}
        >
          <span className="barra-boton-interrogacion" aria-hidden="true">
            {ayudaAbierta ? "✕" : "?"}
          </span>
          <span className="barra-boton-texto">{ayudaAbierta ? a.helpHide : a.helpLabel}</span>
        </BotonGesto>
      </div>
    </div>
  );
}
