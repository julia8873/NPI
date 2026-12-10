import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { useLeap } from "../../gestures/hooks";
import {
  HORARIO_AULAS,
  horasLibresDesde,
  MAX_HORAS_RESERVA,
  type AulaEstudio,
  type EstadoEnPlano,
  type FranjaAula,
  type OcupacionAula,
  type ReservaAula,
} from "../../data/biblioteca";
import { formatearHora, TEXTOS_BIBLIOTECA, type TextosBiblioteca } from "../../i18n/biblioteca";
import { BotonGesto } from "../BotonGesto";
import { CabeceraVolver } from "../comunes/CabeceraVolver";
import { ConfirmarManteniendo } from "../comunes/ConfirmarManteniendo";
import { PistaGesto } from "../comunes/PistaGesto";
import { useContarDedos } from "../comunes/useContarDedos";
import { EstadoSala } from "./EstadoSala";

interface FichaAulaProps {
  aula: AulaEstudio;
  ocupacion: OcupacionAula;
  estado: EstadoEnPlano;
  /** Franjas de hoy desde la hora en curso ([] si está cerrada). */
  franjas: FranjaAula[];
  /** Reservas propias de hoy en esta sala que no han acabado (la primera puede estar en curso). */
  reservasPropias: ReservaAula[];
  /** Por qué falló la última reserva de esta sala, o null. */
  aviso: string | null;
  /** La TUI se está pidiendo encima de la ficha: no se cuentan dedos. */
  pausarDedos: boolean;
  onElegirHora: () => void;
  onReservar: (horaInicio: number, horas: number) => void;
  onLlevame: () => void;
  onVolver: () => void;
}

const ID_RESERVAR = "biblio-aula-reservar";
const ID_MENOS = "biblio-aula-menos";
const ID_MAS = "biblio-aula-mas";
const idHora = (hora: number) => `biblio-aula-hora-${hora}`;

function textoReserva({ horaInicio, horas }: ReservaAula, textos: TextosBiblioteca): string {
  return textos.tuya(formatearHora(horaInicio), formatearHora(horaInicio + horas));
}

function hastaCuando(ocupacion: OcupacionAula, textos: TextosBiblioteca): string {
  switch (ocupacion.tipo) {
    case "cerrada":
      // Dice también cuándo abre, no solo que está cerrada.
      return textos.salasCerradas(formatearHora(HORARIO_AULAS.apertura), formatearHora(HORARIO_AULAS.cierre));
    case "libre":
      return textos.libreHasta(formatearHora(ocupacion.hasta));
    case "ocupada":
      return ocupacion.libreA === null ? textos.ocupadaHastaCierre : textos.seLiberaA(formatearHora(ocupacion.libreA));
  }
}

/**
 * Ficha de una sala: estado, plazas y equipamiento; luego el puño elige la hora de inicio entre las libres de hoy
 * y las horas se eligen enseñando los dedos (gesto propio, con −/+ de alternativa). Mantener la mano sobre reservar
 * (luego pide la TUI). "Llévame a la sala" abre el mapa. Atrás con el botón o con las dos manos.
 */
export function FichaAula({
  aula,
  ocupacion,
  estado,
  franjas,
  reservasPropias,
  aviso,
  pausarDedos,
  onElegirHora,
  onReservar,
  onLlevame,
  onVolver,
}: FichaAulaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const { hoveredTargetId } = useLeap();
  const [eleccion, setEleccion] = useState<number | null>(null);
  const [horasElegidas, setHorasElegidas] = useState(1);

  // Si la hora elegida deja de estar libre (pasa la hora o la reservan), se deja de ofrecer.
  const horasLibres = eleccion === null ? 0 : horasLibresDesde(franjas, eleccion);
  const horaInicio = horasLibres > 0 ? eleccion : null;
  const maximo = Math.min(horasLibres, MAX_HORAS_RESERVA);
  const horas = Math.min(horasElegidas, Math.max(maximo, 1));

  // Solo se cuenta sin botón debajo o sobre la hora recién elegida (lo normal es enseñar los dedos ahí mismo):
  // sobre cualquier otro botón se está apuntando, a menudo con el índice, y no debe contar como "1 hora".
  const contandoDedos =
    horaInicio !== null && !pausarDedos && (hoveredTargetId === null || hoveredTargetId === idHora(horaInicio));
  useContarDedos(MAX_HORAS_RESERVA, (dedos) => setHorasElegidas(Math.min(dedos, maximo)), contandoDedos);
  const [primeraPropia] = reservasPropias;
  /** Horas de hoy reservadas por quien usa el tótem: se marcan en las franjas en vez de listarlas. */
  const esHoraPropia = (hora: number) =>
    reservasPropias.some((reserva) => hora >= reserva.horaInicio && hora < reserva.horaInicio + reserva.horas);

  return (
    <div className="biblio-ficha">
      <CabeceraVolver
        id="biblio-aula-volver"
        textoVolver={textos.volver}
        pista={textos.pistaVolver}
        onVolver={onVolver}
        titulo={aula.nombre[language]}
        accion={
          <BotonGesto id="biblio-aula-llevame" className="comun-boton biblio-llevame" onSelect={onLlevame}>
            {textos.llevame}
          </BotonGesto>
        }
      />

      <div className="biblio-ficha-resumen">
        <EstadoSala estado={estado} />
        <p className="biblio-ficha-hasta">
          {primeraPropia ? textoReserva(primeraPropia, textos) : hastaCuando(ocupacion, textos)}
        </p>
        <p className="biblio-ficha-datos">
          {textos.planta(aula.planta)} · {textos.plazas(aula.plazas)} ·{" "}
          {aula.equipamiento.map((elemento) => elemento[language]).join(", ")}
        </p>
      </div>

      {franjas.length > 0 && (
        <div className="biblio-reserva">
          <h3>{textos.elegirHora}</h3>
          <div className="biblio-horas">
            {franjas.map((franja, indice) => (
              <BotonGesto
                key={franja.hora}
                id={idHora(franja.hora)}
                className={`biblio-hora${esHoraPropia(franja.hora) ? " is-tuya" : ""}`}
                ariaLabel={esHoraPropia(franja.hora) ? `${formatearHora(franja.hora)}: ${textos.estados.tuya}` : undefined}
                disabled={!franja.libre}
                active={franja.hora === horaInicio}
                onSelect={() => {
                  setEleccion(franja.hora);
                  onElegirHora();
                }}
              >
                {esHoraPropia(franja.hora) && (
                  <span className="biblio-hora-tuya" aria-hidden="true">
                    ★
                  </span>
                )}
                {indice === 0 ? textos.ahora : formatearHora(franja.hora)}
              </BotonGesto>
            ))}
          </div>

          {horaInicio === null ? (
            franjas.some((franja) => franja.libre) ? (
              // Sin destacar si ya hay una reserva propia: lo importante entonces es verla, no pedir otra.
              <PistaGesto texto={textos.pistaHora} destacada={reservasPropias.length === 0} />
            ) : (
              <PistaGesto texto={textos.sinHorasLibres} />
            )
          ) : (
            <>
              <h3>{textos.cuantasHoras}</h3>
              <div className="biblio-duracion">
                <BotonGesto
                  id={ID_MENOS}
                  className="comun-boton biblio-paso"
                  ariaLabel={textos.unaHoraMenos}
                  disabled={horas <= 1}
                  onSelect={() => setHorasElegidas(horas - 1)}
                >
                  −
                </BotonGesto>
                <ol className="biblio-dedos" aria-label={textos.horas(horas)}>
                  {Array.from({ length: MAX_HORAS_RESERVA }, (_, i) => (
                    <li key={i} className={i < horas ? "is-elegida" : i < maximo ? "" : "is-bloqueada"}>
                      {i + 1}
                    </li>
                  ))}
                </ol>
                <BotonGesto
                  id={ID_MAS}
                  className="comun-boton biblio-paso"
                  ariaLabel={textos.unaHoraMas}
                  disabled={horas >= maximo}
                  onSelect={() => setHorasElegidas(horas + 1)}
                >
                  +
                </BotonGesto>
              </div>
              <PistaGesto texto={textos.pistaDedos(maximo)} destacada={maximo > 1} />
            </>
          )}
        </div>
      )}

      {aviso && <p className="comun-aviso">{aviso}</p>}

      {horaInicio !== null && (
        <div className="biblio-ficha-acciones">
          <ConfirmarManteniendo
            id={ID_RESERVAR}
            texto={textos.reservar(formatearHora(horaInicio), formatearHora(horaInicio + horas))}
            confirmarPorHover
            onConfirmar={() => onReservar(horaInicio, horas)}
          />
        </div>
      )}
    </div>
  );
}
