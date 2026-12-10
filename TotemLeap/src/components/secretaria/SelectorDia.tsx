import { useAccessibility } from "../../context/AccessibilityContext";
import type { DiaCita } from "../../data/secretaria";
import { partesDia } from "../../i18n/comun";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { PistaGesto } from "../comunes/PistaGesto";

interface SelectorDiaProps {
  dias: DiaCita[];
  onElegir: (fecha: string) => void;
}

/** Próximos días laborables en filas, con una barra de huecos libres; el puño sobre uno abre sus horas. */
export function SelectorDia({ dias, onElegir }: SelectorDiaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];

  return (
    <div className="secre-selector">
      <div className="secre-dias">
        {dias.map((dia) => {
          const libres = dia.franjas.filter((f) => f.libre).length;
          const { semana, numero } = partesDia(dia.fecha, language);
          return (
            <BotonGesto
              key={dia.fecha}
              id={`secre-cita-dia-${dia.fecha}`}
              className="secre-dia"
              disabled={libres === 0}
              onSelect={() => onElegir(dia.fecha)}
            >
              <span className="secre-dia-fecha">
                <small>{semana}</small>
                {numero}
              </span>
              <span className="secre-dia-medidor" aria-hidden="true">
                <span style={{ width: `${(libres / dia.franjas.length) * 100}%` }} />
              </span>
              <span className="secre-dia-huecos">{textos.huecos(libres)}</span>
            </BotonGesto>
          );
        })}
      </div>
      <PistaGesto texto={textos.pistaElegir} destacada />
    </div>
  );
}
