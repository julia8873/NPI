import { useAccessibility } from "../../context/AccessibilityContext";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { PistaGesto } from "../comunes/PistaGesto";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import "./BibliotecaSection.css";

/** Sección Biblioteca del tótem. Se reinicia sola si nadie la usa. */
export function BibliotecaSection() {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];

  return (
    <ReinicioPorInactividad>
      <div className="biblio">
        <PistaGesto icono="✊" texto={textos.pistaInicio} />
      </div>
    </ReinicioPorInactividad>
  );
}
