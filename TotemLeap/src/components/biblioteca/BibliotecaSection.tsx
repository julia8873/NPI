import { useState } from "react";
import type { SectionId } from "../../i18n/translations";
import { irAlMapa } from "../comunes/irAlMapa";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { AulasEstudio } from "./AulasEstudio";
import { LibrosBiblioteca } from "./LibrosBiblioteca";
import "./BibliotecaSection.css";

interface BibliotecaSectionProps {
  onNavigateSection: (seccion: SectionId) => void;
}

/**
 * Sección Biblioteca del tótem: salas de estudio arriba y libros abajo. Con la ficha de una sala abierta, los libros
 * se ocultan. Se reinicia sola si nadie la usa.
 */
export function BibliotecaSection({ onNavigateSection }: BibliotecaSectionProps) {
  const [salaAbierta, setSalaAbierta] = useState(false);
  const llevame = (destino: string) => irAlMapa(onNavigateSection, destino);

  return (
    <ReinicioPorInactividad>
      <div className={`biblio ${salaAbierta ? "is-sala-abierta" : ""}`}>
        <AulasEstudio onLlevame={llevame} onFichaAbierta={setSalaAbierta} />
        <LibrosBiblioteca activo={!salaAbierta} onLlevame={llevame} />
      </div>
    </ReinicioPorInactividad>
  );
}
