import type { SectionId } from "../../i18n/translations";
import { irAlMapa } from "../comunes/irAlMapa";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { AulasEstudio } from "./AulasEstudio";
import "./BibliotecaSection.css";

interface BibliotecaSectionProps {
  onNavigateSection: (seccion: SectionId) => void;
}

/** Sección Biblioteca del tótem: salas de estudio arriba (libros abajo, T8). Se reinicia sola si nadie la usa. */
export function BibliotecaSection({ onNavigateSection }: BibliotecaSectionProps) {
  return (
    <ReinicioPorInactividad>
      <div className="biblio">
        <AulasEstudio onLlevame={(destino) => irAlMapa(onNavigateSection, destino)} />
      </div>
    </ReinicioPorInactividad>
  );
}
