import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { CitaPrevia } from "./CitaPrevia";
import "./SecretariaSection.css";

/** Sección Secretaria del tótem: cita previa arriba (y trámites abajo, T5). Se reinicia sola si nadie la usa. */
export function SecretariaSection() {
  return (
    <ReinicioPorInactividad>
      <div className="secre">
        <CitaPrevia />
      </div>
    </ReinicioPorInactividad>
  );
}
