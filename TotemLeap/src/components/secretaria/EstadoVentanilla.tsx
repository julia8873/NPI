import { useAccessibility } from "../../context/AccessibilityContext";
import type { EstadoVentanilla as Ventanilla } from "../../data/secretaria";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";

/** Cabecera de la cita: si la ventanilla está abierta, su horario de hoy y cuánta gente espera. */
export function EstadoVentanilla({ estado }: { estado: Ventanilla }) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const { abierta, horarioHoy, personasEsperando } = estado;

  return (
    <p className={`secre-ventanilla ${abierta ? "is-abierta" : "is-cerrada"}`}>
      <span className="secre-ventanilla-punto" aria-hidden="true" />
      <strong>{abierta ? textos.ventanillaAbierta : textos.ventanillaCerrada}</strong>
      <span>{horarioHoy ? textos.horario(horarioHoy.apertura, horarioHoy.cierre) : textos.hoyNoAbre}</span>
      {abierta && <span>{textos.esperando(personasEsperando)}</span>}
    </p>
  );
}
