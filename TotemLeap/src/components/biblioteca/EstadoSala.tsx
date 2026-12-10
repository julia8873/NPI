import { useAccessibility } from "../../context/AccessibilityContext";
import type { EstadoEnPlano } from "../../data/biblioteca";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";

/** Símbolo de texto (no emoji) por estado: así el estado no depende solo del color. */
const SIMBOLO_ESTADO: Record<EstadoEnPlano, string> = {
  libre: "✓",
  pocoRato: "!",
  ocupada: "✕",
  tuya: "★",
  cerrada: "–",
};

/** Solo el símbolo del estado, en su círculo de color (las salas del plano; el texto lo da la leyenda). */
export function SimboloEstado({ estado }: { estado: EstadoEnPlano }) {
  return (
    <span className="biblio-estado-simbolo" aria-hidden="true">
      {SIMBOLO_ESTADO[estado]}
    </span>
  );
}

/** Etiqueta de estado de una sala (símbolo + texto, con el color del estado): plano, leyenda y ficha. */
export function EstadoSala({ estado }: { estado: EstadoEnPlano }) {
  const { language } = useAccessibility();

  return (
    <span className={`biblio-estado is-${estado}`}>
      <SimboloEstado estado={estado} />
      {TEXTOS_BIBLIOTECA[language].estados[estado]}
    </span>
  );
}
