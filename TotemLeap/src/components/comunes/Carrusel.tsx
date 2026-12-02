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
  pintar: (elemento: T) => ReactNode;
  /** Escucha el swipe horizontal solo mientras se ve (false con un modal encima). */
  activo?: boolean;
}

/**
 * Fichas de una en una. Se pasan con swipe horizontal de una mano o con el puño
 * sobre las flechas ‹ ›; la ficha nueva entra desde el lado hacia el que se avanza.
 */
export function Carrusel<T>({
  idBase,
  elementos,
  navegacion,
  clave,
  pintar,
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
      <div className="comun-carrusel-escenario">
        <BotonGesto
          id={`${idBase}-anterior`}
          className="comun-carrusel-flecha"
          ariaLabel={textos.anterior}
          disabled={!sePuedePasar}
          onSelect={() => mover("anterior")}
        >
          ‹
        </BotonGesto>

        {actual !== undefined && (
          <div key={`${clave(actual)}-${paso}`} className={`comun-carrusel-ficha entra-${sentido}`}>
            {pintar(actual)}
          </div>
        )}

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

      {sePuedePasar && (
        <div className="comun-carrusel-puntos" aria-label={`${indice + 1} / ${elementos.length}`}>
          {elementos.map((elemento, i) => (
            <span key={clave(elemento)} className={i === indice ? "is-activo" : ""} />
          ))}
        </div>
      )}
    </div>
  );
}
