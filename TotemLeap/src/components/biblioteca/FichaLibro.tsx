import { useAccessibility } from "../../context/AccessibilityContext";
import { disponibilidadLibro, reservasLibros, type Libro, type ReservaLibro } from "../../data/biblioteca";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { formatearDia } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { useAhora } from "../comunes/useAhora";
import { SimboloEstado } from "./EstadoSala";
import { PortadaLibro } from "./PortadaLibro";

interface FichaLibroProps {
  idBase: string;
  libro: Libro;
  /** Reserva de quien está usando el tótem, si la ha hecho en esta visita. */
  reservaPropia?: ReservaLibro;
  onReservar: () => void;
  onLlevame: () => void;
  onVolver: () => void;
}

/**
 * Ficha de un libro: portada, si está disponible (o cuándo lo devuelven) y dónde está. Puño mantenido → reservarlo.
 * Atrás con el botón o las dos manos.
 */
export function FichaLibro({ idBase, libro, reservaPropia, onReservar, onLlevame, onVolver }: FichaLibroProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const disponibilidad = disponibilidadLibro(libro, useAhora(), reservasLibros.useValor());

  const textoDisponibilidad = () => {
    if (disponibilidad.tipo === "disponible") return textos.ejemplares(disponibilidad.ejemplares, libro.ejemplaresTotales);
    if (disponibilidad.reservado) return textos.prestadoYReservado;
    return textos.prestadoHasta(formatearDia(disponibilidad.devolucion, language));
  };

  const renderEstado = () => {
    if (reservaPropia) {
      const dia = formatearDia(reservaPropia.fecha, language);
      return (
        <p className="biblio-estado is-tuya" role="status">
          <SimboloEstado estado="tuya" />
          {reservaPropia.tipo === "estante" ? textos.libroGuardado(dia) : textos.libroEnEspera(dia)}
        </p>
      );
    }
    const estado = disponibilidad.tipo === "disponible" ? "libre" : "ocupada";
    return (
      <p className={`biblio-estado is-${estado}`}>
        <SimboloEstado estado={estado} />
        {textoDisponibilidad()}
      </p>
    );
  };

  const puedeReservar = !reservaPropia && (disponibilidad.tipo === "disponible" || !disponibilidad.reservado);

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
          {renderEstado()}
          {/* Reservado se recoge en el mostrador, no en la estantería */}
          {!reservaPropia && (
            <>
              <p className="biblio-ficha-hasta">
                {textos.planta(libro.planta)} · {textos.estanteria(libro.estanteria)}
              </p>
              <p className="biblio-ficha-datos">{textos.signatura(libro.signatura)}</p>
            </>
          )}
          {puedeReservar && (
            <ConfirmarManteniendo id={`${idBase}-reservar`} texto={textos.reservarLibro} onConfirmar={onReservar} />
          )}
          <BotonGesto id={`${idBase}-llevame`} className="biblio-boton" onSelect={onLlevame}>
            {textos.llevameLibro}
          </BotonGesto>
        </div>
      </div>
    </div>
  );
}
