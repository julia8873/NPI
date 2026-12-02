import { useAccessibility } from "../../context/AccessibilityContext";
import type { EstadoVentanilla as Ventanilla } from "../../data/secretaria";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { EstadoVentanilla } from "./EstadoVentanilla";

interface TarjetaCitaProps {
  ventanilla: Ventanilla;
  /** False si la semana está llena: entonces no hay atajo ni selector. */
  hayHuecos: boolean;
  onElegirDia: () => void;
  onPrimerHueco: () => void;
}

/**
 * Portada de la cita previa: un único objetivo grande. Puño corto → elegir día; puño mantenido → primer hueco libre.
 * La pinza (a CIGES) la escucha `CitaPrevia` en toda la mitad.
 */
export function TarjetaCita({ ventanilla, hayHuecos, onElegirDia, onPrimerHueco }: TarjetaCitaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];

  return (
    <div className="secre-tarjeta">
      <h2 className="secre-tarjeta-titulo">{textos.pideCita}</h2>
      <p className="secre-tarjeta-subtitulo">{hayHuecos ? textos.subtituloCita : textos.semanaLlena}</p>
      <EstadoVentanilla estado={ventanilla} />
      {hayHuecos && (
        <ConfirmarManteniendo
          id="secre-cita-tarjeta"
          texto={textos.cierraPuno}
          ayuda={textos.paraElegirDia}
          onPulsacionCorta={onElegirDia}
          onConfirmar={onPrimerHueco}
        />
      )}
      <p className="secre-otros-gestos">
        {hayHuecos && <span>{textos.mantenPrimerHueco}</span>}
        <span>{textos.pistaSinTui}</span>
      </p>
    </div>
  );
}
