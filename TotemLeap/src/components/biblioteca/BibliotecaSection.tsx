import { useCallback, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import type { SectionId } from "../../i18n/translations";
import { irAlMapa } from "../comunes/irAlMapa";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { ConfirmarConTui, type Tui } from "../tui/ConfirmarConTui";
import { AulasEstudio } from "./AulasEstudio";
import { LibrosBiblioteca } from "./LibrosBiblioteca";
import { MisPrestamos } from "./MisPrestamos";
import "../comunes/Boton.css";
import "./BibliotecaSection.css";

interface BibliotecaSectionProps {
  onNavigateSection: (seccion: SectionId) => void;
  onBookDetailGuideChange: (open: boolean, canReserve: boolean) => void;
  onRoomDetailChange: (open: boolean) => void;
}

/** Sección Biblioteca del tótem. Se reinicia sola si nadie la usa (también cierra los préstamos de quien se fue). */
export function BibliotecaSection(props: BibliotecaSectionProps) {
  return (
    <ReinicioPorInactividad>
      <ContenidoBiblioteca {...props} />
    </ReinicioPorInactividad>
  );
}

/**
 * Salas de estudio arriba y libros abajo. Con la ficha de una sala abierta, los libros se ocultan; "Mis préstamos"
 * (puño + TUI) oculta las dos mitades sin desmontarlas, para no perder las reservas propias.
 */
function ContenidoBiblioteca({
  onNavigateSection,
  onBookDetailGuideChange,
  onRoomDetailChange,
}: BibliotecaSectionProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const [salaAbierta, setSalaAbierta] = useState(false);
  const [pidiendoTui, setPidiendoTui] = useState(false);
  const [tuiPrestamos, setTuiPrestamos] = useState<Tui | null>(null);
  const llevame = (destino: string) => irAlMapa(onNavigateSection, destino);
  const reportRoomOpen = useCallback(
    (open: boolean) => {
      setSalaAbierta(open);
      onRoomDetailChange(open);
    },
    [onRoomDetailChange],
  );

  const abrirPrestamos = (tui: Tui) => {
    setPidiendoTui(false);
    setTuiPrestamos(tui);
  };

  return (
    <div className={`biblio ${salaAbierta ? "is-sala-abierta" : ""} ${tuiPrestamos ? "is-prestamos" : ""}`}>
      <AulasEstudio onLlevame={llevame} onFichaAbierta={reportRoomOpen} activo={!tuiPrestamos} />
      <LibrosBiblioteca
        // Con el modal de la TUI encima tampoco: los destacados no rotan detrás.
        activo={!salaAbierta && !tuiPrestamos && !pidiendoTui}
        onLlevame={llevame}
        onMisPrestamos={() => setPidiendoTui(true)}
        onBookDetailGuideChange={onBookDetailGuideChange}
      />
      {tuiPrestamos && <MisPrestamos tui={tuiPrestamos} onVolver={() => setTuiPrestamos(null)} />}

      <ConfirmarConTui
        abierto={pidiendoTui}
        resumen={textos.misPrestamos}
        onConfirmada={abrirPrestamos}
        onCancelar={() => setPidiendoTui(false)}
      />
    </div>
  );
}
