import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import type { DiaCita } from "../../data/secretaria";
import { formatearDia, TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { PistaGesto } from "../comunes/PistaGesto";

interface SelectorHoraProps {
  dia: DiaCita;
  onConfirmar: (hora: string) => void;
}

/** Franjas de un día: el puño marca una hora libre y mantenerlo sobre "Confirmar" la reserva. */
export function SelectorHora({ dia, onConfirmar }: SelectorHoraProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const [horaElegida, setHoraElegida] = useState<string | null>(null);

  return (
    <div className="secre-selector">
      <h3 className="secre-selector-titulo">{textos.eligeHora(formatearDia(dia.fecha, language))}</h3>
      <div className="secre-horas">
        {dia.franjas.map((franja) => (
          <BotonGesto
            key={franja.hora}
            id={`secre-cita-hora-${franja.hora}`}
            className="secre-opcion secre-hora"
            disabled={!franja.libre}
            active={franja.hora === horaElegida}
            onSelect={() => setHoraElegida(franja.hora)}
          >
            {franja.hora}
          </BotonGesto>
        ))}
      </div>
      {horaElegida ? (
        <ConfirmarManteniendo
          id="secre-cita-confirmar"
          texto={textos.confirmarHora(horaElegida)}
          onConfirmar={() => onConfirmar(horaElegida)}
        />
      ) : (
        <PistaGesto icono="✊" texto={textos.pistaHora} destacada />
      )}
    </div>
  );
}
