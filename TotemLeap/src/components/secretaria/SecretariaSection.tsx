import { useAccessibility } from "../../context/AccessibilityContext";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { PistaGesto } from "../comunes/PistaGesto";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import "./SecretariaSection.css";

/** Sección Secretaria del tótem. Se reinicia sola si nadie la usa. */
export function SecretariaSection() {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];

  return (
    <ReinicioPorInactividad>
      <div className="secre">
        <PistaGesto icono="✊" texto={textos.pistaInicio} />
      </div>
    </ReinicioPorInactividad>
  );
}
