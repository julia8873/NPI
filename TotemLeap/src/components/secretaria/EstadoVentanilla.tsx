import { useAccessibility } from "../../context/AccessibilityContext";
import type { EstadoVentanilla as Ventanilla } from "../../data/secretaria";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";

/** Estado de la ventanilla en datos grandes: abierta/cerrada, horario de hoy y (si abre) cuánta gente espera. */
export function EstadoVentanilla({ estado }: { estado: Ventanilla }) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const { abierta, horarioHoy, personasEsperando } = estado;

  return (
    <dl className={`secre-ventanilla ${abierta ? "is-abierta" : "is-cerrada"}`}>
      <div className="secre-dato">
        <dt>{textos.etiquetaVentanilla}</dt>
        <dd>
          <span className="secre-ventanilla-punto" aria-hidden="true" />
          {abierta ? textos.ventanillaAbierta : textos.ventanillaCerrada}
        </dd>
      </div>
      <div className="secre-dato">
        <dt>{textos.etiquetaHorario}</dt>
        <dd>{horarioHoy ? textos.horario(horarioHoy.apertura, horarioHoy.cierre) : textos.hoyNoAbre}</dd>
      </div>
      {abierta && (
        <div className="secre-dato">
          <dt>{textos.etiquetaEsperando}</dt>
          <dd>{textos.esperando(personasEsperando)}</dd>
        </div>
      )}
    </dl>
  );
}
