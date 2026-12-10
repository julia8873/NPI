import { useState } from "react";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { CarruselTramites } from "./CarruselTramites";
import { CitaPrevia } from "./CitaPrevia";
import "../comunes/Boton.css";
import "./SecretariaSection.css";

/**
 * Sección Secretaria del tótem: cita previa arriba y carrusel de trámites abajo. Mientras se elige día u hora,
 * trámites se oculta (modo concentrado) y el swipe es solo para volver. Se reinicia sola si nadie la usa.
 */
export function SecretariaSection() {
  const [eligiendoCita, setEligiendoCita] = useState(false);

  return (
    <ReinicioPorInactividad>
      <div className={`secre ${eligiendoCita ? "is-eligiendo" : ""}`}>
        <CitaPrevia onEligiendo={setEligiendoCita} />
        <CarruselTramites activo={!eligiendoCita} />
      </div>
    </ReinicioPorInactividad>
  );
}
