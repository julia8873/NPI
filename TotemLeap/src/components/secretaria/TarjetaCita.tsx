import { useAccessibility } from "../../context/AccessibilityContext";
import type { EstadoVentanilla as Ventanilla } from "../../data/secretaria";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { EstadoVentanilla } from "./EstadoVentanilla";

interface TarjetaCitaProps {
  ventanilla: Ventanilla;
  /** False si la semana está llena: entonces no hay atajo ni selector. */
  hayHuecos: boolean;
  onElegirDia: () => void;
  onPrimerHueco: () => void;
  /** Abre el QR de CIGES (alternativa con puño a la pinza). */
  onSinTui: () => void;
}

/**
 * Portada de la cita previa: dos objetivos grandes y casi cuadrados, uno por acción (en el tótem, un solo botón
 * con puño corto y mantenido confundía): puño → elegir día; puño mantenido → primer hueco libre. La pinza
 * (a CIGES) la escucha `CitaPrevia` en toda la mitad; "¿Sin TUI?" es su alternativa con puño.
 */
export function TarjetaCita({ ventanilla, hayHuecos, onElegirDia, onPrimerHueco, onSinTui }: TarjetaCitaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];

  return (
    <div className="secre-tarjeta">
      <h2 className="secre-tarjeta-titulo">{textos.pideCita}</h2>
      <p className="secre-tarjeta-subtitulo">{hayHuecos ? textos.subtituloCita : textos.semanaLlena}</p>
      <EstadoVentanilla estado={ventanilla} />
      {hayHuecos && (
        <div className="secre-tarjeta-opciones">
          <BotonGesto id="secre-cita-elegir-dia" className="comun-confirmar secre-opcion-grande" onSelect={onElegirDia}>
            {/* Calendario en SVG (sin emojis), del mismo tamaño que el anillo del botón de al lado */}
            <svg className="secre-opcion-grande-icono" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="5" y="9" width="38" height="34" rx="6" stroke="currentColor" strokeWidth="3.5" />
              <path d="M5 19h38M16 4v10M32 4v10" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M14 27h4M22 27h4M30 27h4M14 34h4M22 34h4" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            <span className="comun-confirmar-texto">{textos.elegirDia}</span>
            <span className="comun-confirmar-ayuda">{textos.cierraPuno}</span>
          </BotonGesto>
          <ConfirmarManteniendo
            id="secre-cita-primer-hueco"
            className="secre-opcion-grande"
            texto={textos.primerHueco}
            onConfirmar={onPrimerHueco}
          />
        </div>
      )}
      <BotonGesto id="secre-cita-sin-tui" className="secre-otros-gestos" onSelect={onSinTui}>
        {textos.pistaSinTui}
      </BotonGesto>
    </div>
  );
}
