import { useEffect, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import {
  AULAS_ESTUDIO,
  buscarAula,
  estadoEnPlano,
  franjasAula,
  HORARIO_AULAS,
  horasLibresDesde,
  ocupacionAula,
  reservaEnCurso,
  reservarAula,
  reservasAulas,
  type AulaEstudio,
  type ReservaAula,
} from "../../data/biblioteca";
import { fechaIso } from "../../data/simulacion";
import { formatearHora, TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { PistaGesto } from "../comunes/PistaGesto";
import { useAhora } from "../comunes/useAhora";
import { usePilaVistas } from "../comunes/usePilaVistas";
import { ConfirmarConTui, type Tui } from "../tui/ConfirmarConTui";
import { FichaAula } from "./FichaAula";
import { PlanoAulas } from "./PlanoAulas";
import "./AulasEstudio.css";

type VistaAulas = { tipo: "plano" } | { tipo: "ficha"; aulaId: string };
type ReservaPendiente = Omit<ReservaAula, "tui">;
/** Reserva fallida de una sala y por qué. */
interface Aviso {
  aulaId: string;
  motivo: "yaNoLibre" | "horaPasada";
}

const VISTA_INICIAL: VistaAulas = { tipo: "plano" };

/** Una reserva que no se pudo hacer: o ya pasó su hora de inicio, o alguien la cogió antes. */
function motivoFallo(horaInicio: number, momento: Date): Aviso["motivo"] {
  return horaInicio < momento.getHours() ? "horaPasada" : "yaNoLibre";
}

interface AulasEstudioProps {
  /** "Llévame a la sala": recibe el destino del mapa del aula. */
  onLlevame: (destino: string) => void;
  /** Avisa de cuándo hay una ficha de sala abierta (la sección oculta los libros y apaga sus gestos). */
  onFichaAbierta: (abierta: boolean) => void;
  /** False mientras la sección la oculta ("Mis préstamos"): no escucha el gesto de volver. */
  activo: boolean;
}

/**
 * Mitad superior de Biblioteca: plano de salas → ficha (hora de inicio + horas con los dedos) → reserva
 * (puño mantenido + TUI).
 * La sala reservada sale como "tuya" solo para quien la reservó: al reiniciarse la sección
 * por inactividad, el siguiente usuario la ve ocupada.
 */
export function AulasEstudio({ onLlevame, onFichaAbierta, activo }: AulasEstudioProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const ahora = useAhora();
  const reservas = reservasAulas.useValor();
  const [reservasPropias, setReservasPropias] = useState<ReservaAula[]>([]);
  const [pendiente, setPendiente] = useState<ReservaPendiente | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const { vista, abrir } = usePilaVistas(VISTA_INICIAL, activo && pendiente === null, "palma");

  const fichaAbierta = vista.tipo === "ficha";
  useEffect(() => onFichaAbierta(fichaAbierta), [fichaAbierta, onFichaAbierta]);

  /** Reservas propias de la sala que no han acabado, por hora. */
  const propiasDe = (aula: AulaEstudio) =>
    reservasPropias
      .filter((reserva) => reserva.aulaId === aula.id && reservaEnCurso(reserva, ahora))
      .sort((a, b) => a.horaInicio - b.horaInicio);
  /** "Tuya" solo si una reserva propia ya ha empezado; las de más tarde no ocultan quién la tiene ahora. */
  const esTuya = (aula: AulaEstudio) => propiasDe(aula).some((reserva) => reserva.horaInicio <= ahora.getHours());
  const estadoDe = (aula: AulaEstudio) => estadoEnPlano(ocupacionAula(aula, ahora, reservas), esTuya(aula));
  const estados = Object.fromEntries(AULAS_ESTUDIO.map((aula) => [aula.id, estadoDe(aula)]));
  const todasCerradas = AULAS_ESTUDIO.every((aula) => estados[aula.id] === "cerrada");

  const abrirFicha = (aulaId: string) => {
    setAviso(null);
    abrir({ tipo: "ficha", aulaId });
  };

  const confirmarReserva = (tui: Tui) => {
    if (!pendiente) return;
    const reserva = { ...pendiente, tui: tui.numero };
    setPendiente(null);
    // Puede fallar si pasó la hora o se reservó desde otra pantalla mientras se pasaba la TUI.
    const momento = new Date();
    if (reservarAula(reserva, momento)) setReservasPropias((previas) => [...previas, reserva]);
    else setAviso({ aulaId: reserva.aulaId, motivo: motivoFallo(reserva.horaInicio, momento) });
  };

  const pintarFicha = (aula: AulaEstudio) => {
    const pedirReserva = (horaInicio: number, horas: number) => {
      // Se comprueba con datos de este instante (`ahora` puede ir hasta un minuto atrasado).
      const momento = new Date();
      const libre = horasLibresDesde(franjasAula(aula, momento, reservasAulas.leer()), horaInicio) >= horas;
      setAviso(libre ? null : { aulaId: aula.id, motivo: motivoFallo(horaInicio, momento) });
      if (libre) setPendiente({ aulaId: aula.id, fecha: fechaIso(momento), horaInicio, horas });
    };
    return (
      <FichaAula
        key={aula.id}
        aula={aula}
        ocupacion={ocupacionAula(aula, ahora, reservas)}
        estado={estados[aula.id]}
        franjas={franjasAula(aula, ahora, reservas)}
        reservasPropias={propiasDe(aula)}
        aviso={aviso?.aulaId === aula.id ? textos[aviso.motivo] : null}
        pausarDedos={pendiente !== null}
        onElegirHora={() => setAviso(null)}
        onReservar={pedirReserva}
        onLlevame={() => onLlevame(aula.destinoMapa)}
      />
    );
  };

  return (
    <section className="biblio-aulas">
      {vista.tipo === "ficha" ? (
        pintarFicha(buscarAula(vista.aulaId))
      ) : (
        <>
          <div className="biblio-aulas-titulo">
            <h2>{textos.aulasTitulo}</h2>
            <p>
              {todasCerradas
                ? textos.salasCerradas(formatearHora(HORARIO_AULAS.apertura), formatearHora(HORARIO_AULAS.cierre))
                : textos.aulasSubtitulo}
            </p>
          </div>
          <PlanoAulas estados={estados} onAbrir={abrirFicha} />
          <PistaGesto texto={textos.pistaPlano} />
        </>
      )}

      <ConfirmarConTui
        abierto={pendiente !== null}
        resumen={
          pendiente &&
          textos.resumenReserva(
            buscarAula(pendiente.aulaId).nombre[language],
            formatearHora(pendiente.horaInicio),
            formatearHora(pendiente.horaInicio + pendiente.horas),
          )
        }
        onConfirmada={confirmarReserva}
        onCancelar={() => setPendiente(null)}
        gestoCancelar="palma"
      />
    </section>
  );
}
