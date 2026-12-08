import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import {
  buscarLibro,
  DIAS_AVISO_VENCIMIENTO,
  DIAS_POR_RENOVACION,
  diasParaDevolver,
  prestamosDe,
  puedeRenovar,
  renovacionesHechas,
  renovar,
  type Prestamo,
} from "../../data/biblioteca";
import type { Tui } from "../../data/tui";
import { useTwoHandSwipe } from "../../gestures/hooks";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { formatearDia } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { useAhora } from "../comunes/useAhora";
import { abreviarTitular } from "../tui/lectorTui";
import { SimboloEstado } from "./EstadoSala";
import { PortadaLibro } from "./PortadaLibro";
import "./MisPrestamos.css";

interface MisPrestamosProps {
  tui: Tui;
  onVolver: () => void;
}

/**
 * Préstamos del titular de la TUI, con su fecha de devolución. Puño mantenido sobre "Renovar" → más días.
 * Atrás con el botón o las dos manos. En pantalla solo sale el titular abreviado.
 */
export function MisPrestamos({ tui, onVolver }: MisPrestamosProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const hoy = useAhora();
  const prestamos = prestamosDe(tui, hoy, renovacionesHechas.useValor());
  // Una renovación por libro y visita: repetir el puño sin querer no gasta la segunda.
  const [renovadosAhora, setRenovadosAhora] = useState<string[]>([]);

  useTwoHandSwipe((sentido) => {
    if (sentido === "left") onVolver();
  });

  const renovarPrestamo = (prestamo: Prestamo) => {
    if (renovar(prestamo)) setRenovadosAhora((previos) => [...previos, prestamo.isbn]);
  };

  return (
    <section className="biblio-prestamos">
      <div className="biblio-cabecera">
        <BotonGesto id="biblio-prestamos-volver" className="biblio-boton" onSelect={onVolver}>
          ‹ {textos.volver}
        </BotonGesto>
        <h2>{textos.prestamosDe(abreviarTitular(tui.titular))}</h2>
        <p className="biblio-pista-volver">{textos.pistaVolver}</p>
      </div>

      <ul className="biblio-prestamos-lista">
        {prestamos.map((prestamo) => (
          <FilaPrestamo
            key={prestamo.isbn}
            prestamo={prestamo}
            hoy={hoy}
            recienRenovado={renovadosAhora.includes(prestamo.isbn)}
            onRenovar={() => renovarPrestamo(prestamo)}
          />
        ))}
      </ul>
    </section>
  );
}

interface FilaPrestamoProps {
  prestamo: Prestamo;
  hoy: Date;
  recienRenovado: boolean;
  onRenovar: () => void;
}

/** Un libro prestado: portada, cuándo hay que devolverlo (destacado si vence pronto) y renovar. */
function FilaPrestamo({ prestamo, hoy, recienRenovado, onRenovar }: FilaPrestamoProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const libro = buscarLibro(prestamo.isbn);
  const dias = diasParaDevolver(prestamo, hoy);
  const estado = dias <= DIAS_AVISO_VENCIMIENTO ? "pocoRato" : "libre";

  const renderRenovar = () => {
    if (recienRenovado) {
      return <p className="biblio-prestamo-aviso" role="status">✓ {textos.renovado(DIAS_POR_RENOVACION)}</p>;
    }
    if (!puedeRenovar(prestamo)) return <p className="biblio-prestamo-aviso">{textos.sinRenovaciones}</p>;
    return (
      <ConfirmarManteniendo
        id={`biblio-prestamos-renovar-${prestamo.isbn}`}
        texto={textos.renovar(DIAS_POR_RENOVACION)}
        onConfirmar={onRenovar}
      />
    );
  };

  return (
    <li className={`biblio-prestamo ${estado === "pocoRato" ? "is-vence-pronto" : ""}`}>
      <PortadaLibro libro={libro} />
      <div className="biblio-prestamo-datos">
        <h3>{libro.titulo}</h3>
        <p className={`biblio-estado is-${estado}`}>
          <SimboloEstado estado={estado} />
          {textos.devolverEn(dias)}
        </p>
        <p className="biblio-ficha-datos">{formatearDia(prestamo.devolucion, language)}</p>
      </div>
      <div className="biblio-prestamo-renovar">{renderRenovar()}</div>
    </li>
  );
}
