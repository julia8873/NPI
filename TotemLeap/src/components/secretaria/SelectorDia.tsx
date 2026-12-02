import { useAccessibility } from "../../context/AccessibilityContext";
import type { DiaCita } from "../../data/secretaria";
import { formatearDia, TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { PistaGesto } from "../comunes/PistaGesto";

interface SelectorDiaProps {
  dias: DiaCita[];
  onElegir: (fecha: string) => void;
}

/** Próximos días laborables con sus huecos libres; el puño sobre uno abre sus horas. */
export function SelectorDia({ dias, onElegir }: SelectorDiaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];

  return (
    <div className="secre-selector">
      <h3 className="secre-selector-titulo">{textos.eligeDia}</h3>
      <div className="secre-dias">
        {dias.map((dia) => {
          const libres = dia.franjas.filter((f) => f.libre).length;
          return (
            <BotonGesto
              key={dia.fecha}
              id={`secre-cita-dia-${dia.fecha}`}
              className="secre-opcion secre-dia"
              disabled={libres === 0}
              onSelect={() => onElegir(dia.fecha)}
            >
              <span className="secre-dia-nombre">{formatearDia(dia.fecha, language)}</span>
              <span className="secre-dia-huecos">{textos.huecos(libres)}</span>
            </BotonGesto>
          );
        })}
      </div>
      <PistaGesto icono="✊" texto={textos.pistaElegir} destacada />
    </div>
  );
}
