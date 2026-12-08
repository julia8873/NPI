import type { ReactNode } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { useHorizontalSwipe } from "../../gestures/hooks";
import { TEXTOS_COMUNES } from "../../i18n/comun";
import { BotonGesto } from "../BotonGesto";
import type { NavegacionCiclica } from "./useNavegacionCiclica";
import "./Carrusel.css";

interface CarruselProps<T> {
  /** Prefijo de los ids gestuales de las flechas (p. ej. "secre-tramite"). */
  idBase: string;
  elementos: T[];
  /** Estado de `useNavegacionCiclica(elementos.length)`; lo tiene el padre para saber qué ficha se ve. */
  navegacion: NavegacionCiclica;
  clave: (elemento: T) => string;
  /** Pinta la ficha actual; no hace falta si se pasa `children`. */
  pintar?: (elemento: T) => ReactNode;
  /** Vista propia de todos los elementos a la vez (p. ej. una estantería) en lugar de una ficha cada vez. */
  children?: ReactNode;
  titulo: string;
  /** Botón opcional de la cabecera, junto al título, a mano desde cualquier ficha. */
  accion?: ReactNode;
  /** Textos de gesto del pie, a los lados de los puntos (p. ej. "Desliza la mano para pasar"). */
  pistas?: [string, string];
  /** Escucha el swipe horizontal solo mientras se ve (false con un modal encima). */
  activo?: boolean;
}

/**
 * Fichas de una en una con título, flechas ‹ › y contador en la cabecera. Se pasan con swipe horizontal
 * de una mano o con el puño sobre las flechas; la ficha nueva entra desde el lado hacia el que se avanza.
 */
export function Carrusel<T>({
  idBase,
  elementos,
  navegacion,
  clave,
  pintar,
  children,
  titulo,
  accion,
  pistas,
  activo = true,
}: CarruselProps<T>) {
  const { language } = useAccessibility();
  const textos = TEXTOS_COMUNES[language];
  const { indice, sentido, paso, mover } = navegacion;
  const actual = elementos[indice];
  const sePuedePasar = elementos.length > 1;

  useHorizontalSwipe((direccion) => {
    mover(direccion === "right" ? "siguiente" : "anterior");
  }, activo);

  return (
    <div className="comun-carrusel">
      <div className="comun-carrusel-cabecera">
        <h3>{titulo}</h3>
        {accion}
        <BotonGesto
          id={`${idBase}-anterior`}
          className="comun-carrusel-flecha"
          ariaLabel={textos.anterior}
          disabled={!sePuedePasar}
          onSelect={() => mover("anterior")}
        >
          ‹
        </BotonGesto>
        <span className="comun-carrusel-contador">
          {indice + 1}/{elementos.length}
        </span>
        <BotonGesto
          id={`${idBase}-siguiente`}
          className="comun-carrusel-flecha"
          ariaLabel={textos.siguiente}
          disabled={!sePuedePasar}
          onSelect={() => mover("siguiente")}
        >
          ›
        </BotonGesto>
      </div>

      {children}
      {pintar && actual !== undefined && (
        <div key={`${clave(actual)}-${paso}`} className={`comun-carrusel-ficha entra-${sentido}`}>
          {pintar(actual)}
        </div>
      )}

      <div className="comun-carrusel-pie">
        <span>{pistas?.[0]}</span>
        {sePuedePasar && (
          <div className="comun-carrusel-puntos" aria-hidden="true">
            {elementos.map((elemento, i) => (
              <span key={clave(elemento)} className={i === indice ? "is-activo" : ""} />
            ))}
          </div>
        )}
        <span>{pistas?.[1]}</span>
      </div>
    </div>
  );
}
