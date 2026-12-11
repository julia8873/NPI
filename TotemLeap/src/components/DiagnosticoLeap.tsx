import { useEffect, useState } from "react";
import { useLeap } from "../gestures/hooks";

const NOMBRES = ["Pulgar", "Índice", "Corazón", "Anular", "Meñique"];

/**
 * Panel de diagnóstico (tecla I): qué dedos ve estirados el Leap y si eso cuenta como "señalar".
 * Sirve para ajustar el gesto con el sensor real; no se ve si no se pulsa la tecla.
 */
export function DiagnosticoLeap() {
  const { diagnostico, handsCount, pointProgress, hoveredTargetId } = useLeap();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "i" && !e.repeat) setVisible((v) => !v);
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  if (!visible) return null;
  return (
    <div className="diagnostico-leap" aria-hidden="true">
      <strong>Leap · manos: {handsCount}</strong>
      <div className="diagnostico-leap-dedos">
        {NOMBRES.map((nombre, i) => (
          <span key={nombre} className={diagnostico.dedos[i] ? "es-estirado" : ""}>
            {nombre}
          </span>
        ))}
      </div>
      <div className={diagnostico.senala ? "diagnostico-leap-si" : "diagnostico-leap-no"}>
        {diagnostico.senala ? "☝️ Señalando" : "✋ No señala"}
        {hoveredTargetId ? ` · sobre: ${hoveredTargetId}` : " · sin botón"}
        {pointProgress > 0 ? ` · ${Math.round(pointProgress * 100)} %` : ""}
      </div>
    </div>
  );
}
