import type { ReactNode } from "react";
import { BotonGesto } from "../BotonGesto";
import "./Boton.css";
import "./CabeceraVolver.css";

interface CabeceraVolverProps {
  /** Id gestual del botón "Volver". */
  id: string;
  textoVolver: string;
  /** Pista del gesto de volver (p. ej. "Desliza las dos manos a la izquierda para volver"). */
  pista: string;
  onVolver: () => void;
  /** Título de la pantalla, junto al botón; sin él solo sale la pista. */
  titulo?: ReactNode;
  /** Título y pista en una sola línea (pantallas con poco alto, como "Mis préstamos"). */
  enLinea?: boolean;
  /** Oculta el botón cuando la pantalla se navega mediante un gesto de regreso. */
  mostrarBoton?: boolean;
  /** Botón opcional a la derecha (p. ej. "Llévame a la sala"), para no gastar una fila más abajo. */
  accion?: ReactNode;
}

/** Cabecera de una pantalla interna: botón opcional "Volver" (puño) y título con la pista del gesto debajo. */
export function CabeceraVolver({
  id,
  textoVolver,
  pista,
  onVolver,
  titulo,
  enLinea = false,
  mostrarBoton = true,
  accion,
}: CabeceraVolverProps) {
  const pistaVolver = <p className="comun-pista-volver">{pista}</p>;

  return (
    <div className={`comun-cabecera${enLinea ? " is-en-linea" : ""}`}>
      {mostrarBoton && (
        <BotonGesto id={id} className="comun-boton" onSelect={onVolver}>
          ‹ {textoVolver}
        </BotonGesto>
      )}
      {titulo === undefined ? (
        pistaVolver
      ) : (
        <div className="comun-cabecera-textos">
          <h2>{titulo}</h2>
          {pistaVolver}
        </div>
      )}
      {accion}
    </div>
  );
}
