import type { CSSProperties } from "react";
import type { Libro } from "../../data/biblioteca";
import { BotonGesto } from "../BotonGesto";
import { PortadaLibro } from "./PortadaLibro";

interface EstanteriaProps {
  idBase: string;
  libros: Libro[];
  /** Libro que sale del estante enseñando la portada; siempre queda en el centro. */
  indice: number;
  onAbrir: (indice: number) => void;
}

/** Puesto de cada libro respecto al central (0), dando la vuelta: siempre hay libros a los dos lados. */
function puestoEnEstante(posicion: number, indice: number, total: number): number {
  const mitad = Math.floor(total / 2);
  return ((posicion - indice + mitad + total) % total) - mitad;
}

/**
 * Estante de lomos con el libro central inclinado hacia fuera. El puño sobre cualquiera (lomo o portada) abre su ficha.
 * Los extremos no se deslizan: son los que saltan de un lado al otro al dar la vuelta.
 */
export function Estanteria({ idBase, libros, indice, onAbrir }: EstanteriaProps) {
  const primerPuesto = -Math.floor(libros.length / 2);

  return (
    <ul className="biblio-estante">
      {libros.map((libro, posicion) => {
        const puesto = puestoEnEstante(posicion, indice, libros.length);
        const esExtremo = puesto === primerPuesto || puesto === primerPuesto + libros.length - 1;
        return (
          <li
            key={libro.isbn}
            className={esExtremo ? "is-extremo" : ""}
            style={{ "--puesto": puesto, "--lado": Math.sign(puesto) } as CSSProperties}
          >
            <BotonGesto
              id={`${idBase}-${libro.isbn}`}
              className={puesto === 0 ? "biblio-libro is-central" : "biblio-libro"}
              ariaLabel={libro.titulo}
              onSelect={() => onAbrir(posicion)}
            >
              {puesto === 0 ? (
                <PortadaLibro libro={libro} />
              ) : (
                <span className="biblio-lomo" style={{ backgroundColor: libro.color }}>
                  <span>{libro.titulo}</span>
                </span>
              )}
            </BotonGesto>
          </li>
        );
      })}
    </ul>
  );
}
