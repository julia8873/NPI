import { useAccessibility } from "../../context/AccessibilityContext";
import type { CitaReservada } from "../../data/secretaria";
import { formatearDia, TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { QrPatternSvg } from "../QrCode";

interface JustificanteCitaProps {
  cita: CitaReservada;
  onHecho: () => void;
}

/** Resumen de la cita recién confirmada con el QR del justificante; el puño en "Hecho" vuelve al inicio. */
export function JustificanteCita({ cita, onHecho }: JustificanteCitaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];

  return (
    <div className="secre-justificante">
      <h3 className="secre-selector-titulo">✅ {textos.citaConfirmada}</h3>
      <p className="secre-justificante-cuando">
        {formatearDia(cita.fecha, language)} · {cita.hora}
      </p>
      <QrPatternSvg seed={`cita-${cita.fecha}-${cita.hora}-${cita.tui}`} className="secre-justificante-qr" />
      <p className="secre-justificante-ayuda">{textos.justificanteAyuda}</p>
      <BotonGesto id="secre-cita-hecho" className="secre-boton" onSelect={onHecho}>
        ✊ {textos.hecho}
      </BotonGesto>
    </div>
  );
}
