import { useEffect, useMemo, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import {
  citasReservadas,
  estadoVentanilla,
  franjasDeLaSemana,
  primerHuecoLibre,
  reservarCita,
  URL_CIGES,
  type CitaReservada,
} from "../../data/secretaria";
import { useGestureTarget, useHorizontalSwipe, usePinch } from "../../gestures/hooks";
import { formatearDia } from "../../i18n/comun";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { CabeceraVolver } from "../comunes/CabeceraVolver";
import { PanelQr } from "../comunes/PanelQr";
import { useAhora } from "../comunes/useAhora";
import { usePilaVistas } from "../comunes/usePilaVistas";
import { ConfirmarConTui, type Tui } from "../tui/ConfirmarConTui";
import { JustificanteCita } from "./JustificanteCita";
import { SelectorDia } from "./SelectorDia";
import { SelectorHora } from "./SelectorHora";
import { TarjetaCita } from "./TarjetaCita";
import { sinAccion } from "../comunes/sinAccion";
import "./CitaPrevia.css";

type VistaCita = { tipo: "inicio" } | { tipo: "dia" } | { tipo: "hora"; fecha: string };
type Hueco = Omit<CitaReservada, "tui">;

const VISTA_INICIAL: VistaCita = { tipo: "inicio" };
/** Todo lo que empiece así cuenta como "pinza en la mitad de la cita". */
const PREFIJO_CITA = "secre-cita";
/** Prefijo de la mitad de trámites: su pinza abre el otro QR y este se cierra. */
const PREFIJO_TRAMITE = "secre-tramite";

interface CitaPreviaProps {
  /** Avisa de cuándo se está eligiendo día u hora (la sección oculta trámites y apaga su swipe). */
  onEligiendo: (eligiendo: boolean) => void;
}

/**
 * Mitad superior de Secretaría: tarjeta → día → hora → TUI → justificante.
 * En los selectores de día y hora, el swipe hacia atrás (izquierda, como "anterior" en el carrusel) vuelve un paso.
 * "Dos manos ←" o "Volver" retroceden un paso; la pinza en cualquier punto de la mitad (o el puño sobre
 * "¿Sin TUI?") abre/cierra el QR de CIGES.
 */
export function CitaPrevia({ onEligiendo }: CitaPreviaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const [qrAbierto, setQrAbierto] = useState(false);
  // Con el QR encima, los gestos de volver no mueven la pantalla que tapa.
  const { vista, abrir, volver, reiniciar } = usePilaVistas(VISTA_INICIAL, !qrAbierto);
  const ahora = useAhora();
  const reservadas = citasReservadas.useValor();
  const dias = useMemo(() => franjasDeLaSemana(ahora, reservadas), [ahora, reservadas]);
  const [huecoPendiente, setHuecoPendiente] = useState<Hueco | null>(null);
  const [citaConfirmada, setCitaConfirmada] = useState<CitaReservada | null>(null);
  // Vista en la que se rechazó el último hueco pedido: el aviso solo se ve en ella.
  const [rechazadaEn, setRechazadaEn] = useState<VistaCita | null>(null);

  // El panel entero es objetivo de prioridad baja para que la pinza sepa que el cursor está en esta mitad.
  const { ref } = useGestureTarget<HTMLElement>({ id: `${PREFIJO_CITA}-panel`, onSelect: sinAccion, priority: 0 });
  usePinch((idObjetivo) => {
    if (idObjetivo?.startsWith(PREFIJO_CITA)) setQrAbierto((abierto) => !abierto);
    else if (idObjetivo?.startsWith(PREFIJO_TRAMITE)) setQrAbierto(false); // nunca dos QR a la vez
  });

  const confirmarCita = (tui: Tui) => {
    if (!huecoPendiente) return;
    const cita = { ...huecoPendiente, tui: tui.numero };
    setHuecoPendiente(null);
    // Si el hueco ya no está libre (pasó la hora mientras se pasaba la TUI), se avisa y se vuelve a elegir.
    if (!reservarCita(cita, new Date())) {
      setRechazadaEn(vista);
      return;
    }
    reiniciar();
    setCitaConfirmada(cita);
  };

  const pedirHueco = (hueco: Hueco | null) => {
    // Sin hueco (el último acaba de pasar) se avisa en vez de no hacer nada.
    setRechazadaEn(hueco ? null : vista);
    setHuecoPendiente(hueco);
  };

  const eligiendo = !citaConfirmada && vista.tipo !== "inicio";
  useHorizontalSwipe((direccion) => direccion === "left" && volver(), eligiendo && !qrAbierto);
  useEffect(() => onEligiendo(eligiendo), [eligiendo, onEligiendo]);

  const diaAbierto = vista.tipo === "hora" ? dias.find((d) => d.fecha === vista.fecha) : undefined;
  // Al cambiar la fecha (pasada la medianoche) el día abierto sale de la semana: se vuelve a elegir día.
  const diaDesaparecido = vista.tipo === "hora" && !diaAbierto;
  useEffect(() => {
    if (diaDesaparecido) volver();
  }, [diaDesaparecido, volver]);

  return (
    <section ref={ref} className="secre-cita">
      {citaConfirmada ? (
        <JustificanteCita cita={citaConfirmada} onHecho={() => setCitaConfirmada(null)} />
      ) : vista.tipo === "inicio" ? (
        <TarjetaCita
          ventanilla={estadoVentanilla(ahora)}
          hayHuecos={primerHuecoLibre(dias) !== null}
          onElegirDia={() => {
            setRechazadaEn(null);
            abrir({ tipo: "dia" });
          }}
          onSinTui={() => setQrAbierto(true)}
          // Con la hora de este momento (`ahora` puede ir hasta un minuto atrasado).
          onPrimerHueco={() => pedirHueco(primerHuecoLibre(franjasDeLaSemana(new Date(), reservadas)))}
        />
      ) : (
        <>
          <CabeceraVolver
            id={`${PREFIJO_CITA}-volver`}
            textoVolver={textos.volver}
            pista={textos.pistaVolver}
            onVolver={volver}
            mostrarBoton={false}
            titulo={vista.tipo === "dia" ? textos.eligeDia : textos.eligeHora(formatearDia(vista.fecha, language))}
          />
          {vista.tipo === "dia" ? (
            <SelectorDia dias={dias} onElegir={(fecha) => abrir({ tipo: "hora", fecha })} />
          ) : (
            diaAbierto && (
              <SelectorHora
                dia={diaAbierto}
                onConfirmar={(hora) => pedirHueco({ fecha: diaAbierto.fecha, hora })}
              />
            )
          )}
        </>
      )}

      {rechazadaEn === vista && !citaConfirmada && <p className="comun-aviso">{textos.huecoYaNoLibre}</p>}

      <PanelQr
        id={`${PREFIJO_CITA}-qr`}
        abierto={qrAbierto}
        semilla={URL_CIGES}
        titulo={textos.qrCigesTitulo}
        ayuda={textos.qrCigesAyuda}
        onCerrar={() => setQrAbierto(false)}
      />

      <ConfirmarConTui
        abierto={huecoPendiente !== null}
        resumen={huecoPendiente && textos.resumenCita(formatearDia(huecoPendiente.fecha, language), huecoPendiente.hora)}
        onConfirmada={confirmarCita}
        onCancelar={() => setHuecoPendiente(null)}
        gestoCancelar="palma"
      />
    </section>
  );
}
