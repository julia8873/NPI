import { useEffect } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { disponibilidadLibro, reservasLibros, type Libro, type ReservaLibro } from "../../data/biblioteca";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { formatearDia } from "../../i18n/comun";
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
  /** Por qué no se pudo reservar (p. ej. ya lo tiene en préstamo), o null. */
  aviso: string | null;
  onReserveAvailabilityChange: (canReserve: boolean) => void;
  onReservar: () => void;
  onLlevame: () => void;
}

/**
 * Ficha de un libro: portada, disponibilidad y ubicación. Mantener la mano sobre "Reservar" → reservarlo.
 * Atrás deslizando la palma abierta a la izquierda.
 */
export function FichaLibro({
  idBase,
  libro,
  reservaPropia,
  aviso,
  onReserveAvailabilityChange,
  onReservar,
  onLlevame,
}: FichaLibroProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const disponibilidad = disponibilidadLibro(libro, useAhora(), reservasLibros.useValor());

  const textoDisponibilidad = () => {
    if (disponibilidad.tipo === "disponible") return textos.ejemplares(disponibilidad.ejemplares, libro.ejemplaresTotales);
    const dia = formatearDia(disponibilidad.devolucion, language);
    return disponibilidad.reservado ? textos.prestadoYReservado(dia) : textos.prestadoHasta(dia);
  };

  const pintarEstado = () => {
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

  useEffect(() => {
    onReserveAvailabilityChange(puedeReservar);
  }, [onReserveAvailabilityChange, puedeReservar]);

  return (
    <div className="biblio-ficha">
      <div className="biblio-ficha-libro">
        <PortadaLibro libro={libro} />
        <div className="biblio-ficha-libro-datos">
          <h2>{libro.titulo}</h2>
          <p className="biblio-ficha-datos">
            {libro.autores} · {libro.editorial}, {libro.anio}
          </p>
          {pintarEstado()}
          {/* Reservado se recoge en el mostrador, no en la estantería */}
          {!reservaPropia && (
            <>
              <p className="biblio-ficha-hasta">
                {textos.planta(libro.planta)} · {textos.estanteria(libro.estanteria)}
              </p>
              <p className="biblio-ficha-datos">{textos.signatura(libro.signatura)}</p>
            </>
          )}
          {aviso && <p className="comun-aviso">{aviso}</p>}
          <div className="biblio-ficha-acciones">
            {puedeReservar && (
              <ConfirmarManteniendo
                id={`${idBase}-reservar`}
                className="biblio-ficha-accion"
                texto={textos.reservarLibro}
                ayuda=""
                confirmarPorHover
                onConfirmar={onReservar}
              />
            )}
            <BotonGesto
              id={`${idBase}-llevame`}
              className="comun-boton biblio-ficha-accion"
              onSelect={onLlevame}
            >
              {textos.llevameLibro}
            </BotonGesto>
          </div>
        </div>
      </div>
    </div>
  );
}
