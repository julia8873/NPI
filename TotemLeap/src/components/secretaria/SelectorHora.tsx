import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import type { DiaCita } from "../../data/secretaria";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { PistaGesto } from "../comunes/PistaGesto";

interface SelectorHoraProps {
  dia: DiaCita;
  onConfirmar: (hora: string) => void;
}

/** Franjas de un día: el puño marca una hora libre y mantener la palma sobre "Confirmar" la reserva. */
export function SelectorHora({ dia, onConfirmar }: SelectorHoraProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const [eleccion, setEleccion] = useState<string | null>(null);
  // Si la hora elegida deja de estar libre (pasa la hora o la reservan), se deja de ofrecer confirmarla.
  const horaElegida = dia.franjas.some((franja) => franja.hora === eleccion && franja.libre) ? eleccion : null;

  return (
    <div className="secre-selector">
      <div className="secre-horas">
        {dia.franjas.map((franja) => (
          <BotonGesto
            key={franja.hora}
            id={`secre-cita-hora-${franja.hora}`}
            className="secre-opcion"
            disabled={!franja.libre}
            active={franja.hora === horaElegida}
            onSelect={() => setEleccion(franja.hora)}
          >
            {franja.hora}
          </BotonGesto>
        ))}
      </div>
      {horaElegida ? (
        <ConfirmarManteniendo
          id="secre-cita-confirmar"
          texto={textos.confirmarHora(horaElegida)}
          confirmarPorHover
          onConfirmar={() => onConfirmar(horaElegida)}
        />
      ) : (
        <PistaGesto texto={textos.pistaHora} destacada />
      )}
    </div>
  );
}
