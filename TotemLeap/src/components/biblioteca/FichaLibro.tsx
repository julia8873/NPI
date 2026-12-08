import { useAccessibility } from "../../context/AccessibilityContext";
import { proximaDevolucion, type Libro } from "../../data/biblioteca";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { formatearDia } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { useAhora } from "../comunes/useAhora";
import { SimboloEstado } from "./EstadoSala";
import { PortadaLibro } from "./PortadaLibro";

interface FichaLibroProps {
  idBase: string;
  libro: Libro;
  onLlevame: () => void;
  onVolver: () => void;
}

/** Ficha de un libro: portada, si está disponible (o cuándo lo devuelven) y dónde está. Atrás con el botón o las dos manos. */
export function FichaLibro({ idBase, libro, onLlevame, onVolver }: FichaLibroProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const devolucion = proximaDevolucion(libro, useAhora());
  const estado = devolucion === null ? "libre" : "ocupada";

  return (
    <div className="biblio-ficha">
      <div className="biblio-cabecera">
        <BotonGesto id={`${idBase}-volver`} className="biblio-boton" onSelect={onVolver}>
          ‹ {textos.volver}
        </BotonGesto>
        <p className="biblio-pista-volver">{textos.pistaVolver}</p>
      </div>

      <div className="biblio-ficha-libro">
        <PortadaLibro libro={libro} />
        <div className="biblio-ficha-libro-datos">
          <h2>{libro.titulo}</h2>
          <p className="biblio-ficha-datos">
            {libro.autores} · {libro.editorial}, {libro.anio}
          </p>
          <p className={`biblio-estado is-${estado}`}>
            <SimboloEstado estado={estado} />
            {devolucion === null
              ? textos.ejemplares(libro.ejemplaresDisponibles, libro.ejemplaresTotales)
              : textos.prestadoHasta(formatearDia(devolucion, language))}
          </p>
          <p className="biblio-ficha-hasta">
            {textos.planta(libro.planta)} · {textos.estanteria(libro.estanteria)}
          </p>
          <p className="biblio-ficha-datos">{textos.signatura(libro.signatura)}</p>
          <BotonGesto id={`${idBase}-llevame`} className="biblio-boton" onSelect={onLlevame}>
            {textos.llevameLibro}
          </BotonGesto>
        </div>
      </div>
    </div>
  );
}
