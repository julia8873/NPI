import { useAccessibility } from "../../context/AccessibilityContext";
import type { CitaReservada } from "../../data/secretaria";
import { formatearDia } from "../../i18n/comun";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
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
      <h2 className="secre-tarjeta-titulo">{textos.citaConfirmada}</h2>
      <p className="secre-justificante-cuando">
        {formatearDia(cita.fecha, language)} · {cita.hora}
      </p>
      <QrPatternSvg seed={`cita-${cita.fecha}-${cita.hora}-${cita.tui}`} className="secre-justificante-qr" />
      <p className="secre-justificante-ayuda">{textos.justificanteAyuda}</p>
      <BotonGesto id="secre-cita-hecho" className="comun-boton secre-hecho" onSelect={onHecho}>
        {textos.hecho}
      </BotonGesto>
    </div>
  );
}
