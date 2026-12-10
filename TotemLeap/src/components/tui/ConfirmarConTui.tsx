import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { buscarTui, TUI_SIMULADA, type Tui } from "../../data/tui";
import { GestureLayer } from "../../gestures/GestureLayer";
import { useHorizontalSwipe, useLeap, useTwoHandSwipe, useWaveGoodbye } from "../../gestures/hooks";
import { TEXTOS_TUI } from "../../i18n/tui";
import { BotonGesto } from "../BotonGesto";
import { PistaGesto } from "../comunes/PistaGesto";
import { useInactividad } from "../comunes/useInactividad";
import { usePausarInactividad } from "../comunes/usePausarInactividad";
import { abreviarTitular } from "./lectorTui";
import { useLectorTui } from "./useLectorTui";
import "./ConfirmarConTui.css";

export type { Tui } from "../../data/tui";

interface ConfirmarConTuiProps {
  abierto: boolean;
  /** Qué se va a confirmar (p. ej. "Tutoría con Ana López · martes 10:00"). */
  resumen: ReactNode;
  onConfirmada: (tui: Tui) => void;
  onCancelar: () => void;
  /** Gesto para cancelar antes de leer la TUI. */
  gestoCancelar?: "dosManos" | "palma";
}

type Fase = "esperando" | "leyendo" | "confirmada" | "error";

/** Cuánto dura cada fase de paso antes de avanzar sola (deja ver la animación). */
const DURACION_MS: Record<Exclude<Fase, "esperando">, number> = {
  leyendo: 900,
  confirmada: 1600,
  error: 2500,
};

/**
 * Modal "Pasa tu TUI por el lector" → leyendo → confirmada / error. Compartido con Ramón.
 *
 * Contrato:
 * `<ConfirmarConTui abierto resumen={ReactNode} onConfirmada={(tui: Tui) => void} onCancelar={() => void} />`
 * `Tui = { numero: string; titular: string }` (se importa de aquí o de `data/tui`).
 * - Mientras está abierto, la pantalla de detrás no recibe ningún gesto (va en una `GestureLayer`):
 *   no hace falta desactivar tus hooks.
 * - El swipe configurado, "Adiós ×3", el botón Cancelar o ~20 s sin mano delante del sensor llaman a
 *   `onCancelar` (solo antes de leer una tarjeta). Se llama a uno solo de los dos callbacks, una vez.
 * - Privacidad de kiosco: en pantalla solo sale el titular abreviado ("Izaro C."), nunca el número.
 * - Sin lector: tecla T, o el botón "Simular TUI" con el simulador activo.
 */
export function ConfirmarConTui({ abierto, gestoCancelar = "dosManos", ...props }: ConfirmarConTuiProps) {
  // Montarlo solo abierto hace que cada apertura empiece en "esperando".
  if (!abierto) return null;
  return (
    <GestureLayer>
      <ModalTui {...props} gestoCancelar={gestoCancelar} />
    </GestureLayer>
  );
}

function ModalTui({
  resumen,
  onConfirmada,
  onCancelar,
  gestoCancelar,
}: Omit<ConfirmarConTuiProps, "abierto">) {
  const { language } = useAccessibility();
  const textos = TEXTOS_TUI[language];
  const { simulatorEnabled } = useLeap();
  const [fase, setFase] = useState<Fase>("esperando");
  const [tuiLeida, setTuiLeida] = useState<Tui | null>(null);
  // El modal lleva su propia inactividad (cancela solo antes de leer); la de la sección no debe cortarlo.
  usePausarInactividad(true);

  const puedeLeer = fase === "esperando" || fase === "error";
  const leer = (uid: string) => {
    setTuiLeida(buscarTui(uid));
    setFase("leyendo");
  };
  // Garantiza una sola llamada a onCancelar u onConfirmada aunque el padre deje el modal abierto.
  const terminadoRef = useRef(false);
  const terminarCon = (callback: () => void) => {
    if (terminadoRef.current) return;
    terminadoRef.current = true;
    callback();
  };
  const cancelar = () => terminarCon(onCancelar);

  useLectorTui(leer, puedeLeer);
  const cancelarConSwipe = (sentido: "left" | "right") => {
    if (sentido === "left") cancelar();
  };
  useTwoHandSwipe(cancelarConSwipe, puedeLeer && gestoCancelar === "dosManos");
  useHorizontalSwipe(cancelarConSwipe, puedeLeer && gestoCancelar === "palma");
  useWaveGoodbye(cancelar, puedeLeer);
  useInactividad(cancelar, puedeLeer);

  // En ref: si el padre se vuelve a pintar (p. ej. por el hover), no debe reiniciar la espera.
  const onConfirmadaRef = useRef(onConfirmada);
  useEffect(() => { onConfirmadaRef.current = onConfirmada; }, [onConfirmada]);

  useEffect(() => {
    if (fase === "esperando") return;
    const avanzar = () => {
      if (fase === "leyendo") setFase(tuiLeida ? "confirmada" : "error");
      else if (fase === "confirmada" && tuiLeida) terminarCon(() => onConfirmadaRef.current(tuiLeida));
      else setFase("esperando");
    };
    const espera = setTimeout(avanzar, DURACION_MS[fase]);
    return () => clearTimeout(espera);
  }, [fase, tuiLeida]);

  const mensaje = {
    esperando: textos.pasaTuTui,
    leyendo: textos.leyendo,
    confirmada: textos.confirmada(abreviarTitular(tuiLeida?.titular ?? "")),
    error: textos.noReconocida,
  }[fase];

  return (
    <div className="tui-fondo">
      <div className={`tui-modal is-${fase}`} role="dialog" aria-modal="true" aria-label={textos.titulo}>
        <h2 className="tui-titulo">{textos.titulo}</h2>
        <div className="tui-resumen">{resumen}</div>

        <div className="tui-escena" aria-hidden="true">
          {/* Dibujos en SVG (sin emojis): tarjeta con chip y lector con ondas */}
          <svg className="tui-tarjeta" viewBox="0 0 64 42">
            <rect x="1.5" y="1.5" width="61" height="39" rx="6" fill="#fff" stroke="currentColor" strokeWidth="3" />
            <rect x="9" y="12" width="13" height="10" rx="2" fill="currentColor" />
            <path d="M30 14h24M30 21h18M9 31h45" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <svg className="tui-lector" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeLinecap="round">
            <rect x="12" y="20" width="24" height="26" rx="4" strokeWidth="3" />
            <path d="M16 12a12 12 0 0 1 16 0M10 6a20 20 0 0 1 28 0" strokeWidth="3" />
          </svg>
        </div>
        <p className="tui-mensaje" role="status">{mensaje}</p>

        <div className="tui-acciones">
          {simulatorEnabled && puedeLeer && (
            <BotonGesto
              id="tui-simular"
              className="tui-boton"
              onSelect={() => leer(TUI_SIMULADA.numero)}
            >
              {textos.simular}
            </BotonGesto>
          )}
          {puedeLeer && (
            <BotonGesto
              id="tui-cancelar"
              className="tui-boton"
              onSelect={cancelar}
            >
              {textos.cancelar}
            </BotonGesto>
          )}
        </div>
        <PistaGesto texto={gestoCancelar === "palma" ? textos.pistaCancelarPalma : textos.pistaCancelar} />
      </div>

      <span className="tui-flecha-lector" aria-hidden="true">↘</span>
    </div>
  );
}
