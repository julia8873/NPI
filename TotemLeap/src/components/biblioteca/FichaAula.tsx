import { useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { useLeap } from "../../gestures/hooks";
import {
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
  /** True si una de `reservasPropias` ya ha empezado: la sala es tuya ahora. */
  tuyaAhora: boolean;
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
/** Sobre estos botones se apunta con el índice: no cuenta como "1 hora". */
const IDS_SIN_CONTAR_DEDOS: readonly (string | null)[] = [ID_RESERVAR, ID_MENOS, ID_MAS];

function textoReserva({ horaInicio, horas }: ReservaAula, textos: TextosBiblioteca): string {
  return textos.tuya(formatearHora(horaInicio), formatearHora(horaInicio + horas));
}

function hastaCuando(ocupacion: OcupacionAula, textos: TextosBiblioteca): string {
  switch (ocupacion.tipo) {
    case "cerrada":
      return textos.cerradaAhora;
    case "libre":
      return textos.libreHasta(formatearHora(ocupacion.hasta));
    case "ocupada":
      return ocupacion.libreA === null ? textos.ocupadaHastaCierre : textos.seLiberaA(formatearHora(ocupacion.libreA));
  }
}

/**
 * Ficha de una sala: estado, plazas y equipamiento; luego el puño elige la hora de inicio entre las libres de hoy
 * y las horas se eligen enseñando los dedos (gesto propio, con −/+ de alternativa). Puño mantenido → reservar
 * (luego pide la TUI). "Llévame a la sala" abre el mapa. Atrás con el botón o con las dos manos.
 */
export function FichaAula({
  aula,
  ocupacion,
  estado,
  franjas,
  reservasPropias,
  tuyaAhora,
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

  // Sobre las horas sí se cuenta: lo normal es enseñar los dedos ahí mismo, justo después de elegir una.
  const contandoDedos = horaInicio !== null && !pausarDedos && !IDS_SIN_CONTAR_DEDOS.includes(hoveredTargetId);
  useContarDedos(MAX_HORAS_RESERVA, (dedos) => setHorasElegidas(Math.min(dedos, maximo)), contandoDedos);
  const [primeraPropia] = reservasPropias;
  /** Horas de hoy reservadas por quien usa el tótem: se marcan en las franjas en vez de listarlas. */
  const esHoraPropia = (hora: number) =>
    reservasPropias.some((reserva) => hora >= reserva.horaInicio && hora < reserva.horaInicio + reserva.horas);

  return (
    <div className="biblio-ficha">
      <div className="biblio-cabecera">
        <BotonGesto id="biblio-aula-volver" className="biblio-boton" onSelect={onVolver}>
          ‹ {textos.volver}
        </BotonGesto>
        <div>
          <h2>{aula.nombre[language]}</h2>
          <p className="biblio-pista-volver">{textos.pistaVolver}</p>
        </div>
      </div>

      <div className="biblio-ficha-resumen">
        <EstadoSala estado={estado} />
        <p className="biblio-ficha-hasta">
          {tuyaAhora && primeraPropia ? textoReserva(primeraPropia, textos) : hastaCuando(ocupacion, textos)}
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
                id={`biblio-aula-hora-${franja.hora}`}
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
            <PistaGesto texto={textos.pistaHora} destacada />
          ) : (
            <>
              <h3>{textos.cuantasHoras}</h3>
              <div className="biblio-duracion">
                <BotonGesto
                  id={ID_MENOS}
                  className="biblio-boton biblio-paso"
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
                  className="biblio-boton biblio-paso"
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

      {aviso && <p className="biblio-aviso">{aviso}</p>}

      <div className="biblio-ficha-acciones">
        {horaInicio !== null && (
          <ConfirmarManteniendo
            id={ID_RESERVAR}
            texto={textos.reservar(formatearHora(horaInicio), formatearHora(horaInicio + horas))}
            onConfirmar={() => onReservar(horaInicio, horas)}
          />
        )}
        <BotonGesto id="biblio-aula-llevame" className="biblio-boton" onSelect={onLlevame}>
          {textos.llevame}
        </BotonGesto>
      </div>
    </div>
  );
}
