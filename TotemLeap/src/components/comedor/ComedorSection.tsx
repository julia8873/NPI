import { useCallback, useEffect, useRef, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import {
  ID_MAPA_COMEDOR,
  MENU_SEMANAL,
  PRECIO_MENU,
  TIPOS_MENU,
  estadoComedor,
  indiceDiaInicial,
  type TipoMenu,
} from "../../data/comedor";
import {
  useCursorPosition,
  useHorizontalSwipe,
  useLeap,
  useVerticalSwipe,
} from "../../gestures/hooks";
import { TEXTOS_COMEDOR, type TextosComedor } from "../../i18n/comedor";
import type { SectionId } from "../../i18n/translations";
import { BotonGesto } from "../BotonGesto";
import { PistaGesto } from "../comunes/PistaGesto";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { irAlMapa } from "../comunes/irAlMapa";
import { useAhora } from "../comunes/useAhora";
import { useContarDedos } from "../comunes/useContarDedos";
import "./ComedorSection.css";

interface ComedorSectionProps {
  onNavigateSection: (id: SectionId) => void;
}

/** Hacia dónde entra la tarjeta del menú (para la animación). */
type Entrada = "desde-derecha" | "desde-izquierda" | "girar";

/**
 * Comedor (Miguel).
 * - Se abre en el día de hoy (o el lunes en fin de semana) y avisa si está abierto ahora.
 * - Palma a un lado: día siguiente / anterior (mismo sentido que Actividades y Asignaturas).
 * - Palma arriba o abajo: menú del día ↔ vegetariano.
 * - Con la mano sobre la fila de días, enseñar de 1 a 5 dedos (gesto de Izaro) salta de lunes a viernes.
 *   Solo ahí, como el selector de plantas de Julia: la mano abierta (5 dedos) es la postura normal
 *   para mover el cursor y, si contara en toda la pantalla, saltaría al viernes sin querer.
 * - Puño sobre "Llévame al comedor": abre el mapa por el único sitio de "Llévame" (irAlMapa).
 * Se reinicia sola si nadie la usa, como Biblioteca.
 */
export function ComedorSection({ onNavigateSection }: ComedorSectionProps) {
  return (
    <ReinicioPorInactividad>
      <Comedor onNavigateSection={onNavigateSection} />
    </ReinicioPorInactividad>
  );
}

function Comedor({ onNavigateSection }: ComedorSectionProps) {
  const { language } = useAccessibility();
  const { simulatorEnabled } = useLeap();
  const ui = TEXTOS_COMEDOR[language];
  const ahora = useAhora();

  const [dia, setDia] = useState(() => indiceDiaInicial());
  const [tipo, setTipo] = useState<TipoMenu>("normal");
  const [entrada, setEntrada] = useState<Entrada>("girar");
  const [paso, setPaso] = useState(0);

  const hoy = ahora.getDay();
  const datos = MENU_SEMANAL[dia];
  const menu = datos[tipo];

  const irADia = useCallback(
    (nuevo: number) => {
      if (nuevo < 0 || nuevo >= MENU_SEMANAL.length || nuevo === dia) return;
      setEntrada(nuevo > dia ? "desde-derecha" : "desde-izquierda");
      setDia(nuevo);
      setPaso((p) => p + 1);
    },
    [dia],
  );

  const cambiarTipo = useCallback(
    (nuevo?: TipoMenu) => {
      const siguiente = nuevo ?? (tipo === "normal" ? "vegetariano" : "normal");
      if (siguiente === tipo) return;
      setEntrada("girar");
      setTipo(siguiente);
      setPaso((p) => p + 1);
    },
    [tipo],
  );

  useHorizontalSwipe((direction) => {
    irADia(direction === "right" ? dia + 1 : dia - 1);
  });
  useVerticalSwipe(() => cambiarTipo());

  // ¿Está el cursor sobre la fila de días? (con un margen para no salirse por poco)
  const filaDiasRef = useRef<HTMLDivElement>(null);
  const [sobreDias, setSobreDias] = useState(false);
  useCursorPosition(({ x, y }) => {
    const caja = filaDiasRef.current?.getBoundingClientRect();
    const dentro =
      !!caja &&
      x >= caja.left - 20 &&
      x <= caja.right + 20 &&
      y >= caja.top - 30 &&
      y <= caja.bottom + 30;
    setSobreDias((antes) => (antes === dentro ? antes : dentro));
  });

  // Se llega a la fila con la mano abierta: ese primer "5" no cuenta (si no, siempre saltaría al viernes)
  const recienLlegado = useRef(true);
  useEffect(() => {
    if (!sobreDias) recienLlegado.current = true;
  }, [sobreDias]);
  useContarDedos(
    MENU_SEMANAL.length,
    (dedos) => {
      const llegada = recienLlegado.current;
      recienLlegado.current = false;
      if (llegada && dedos === MENU_SEMANAL.length && !simulatorEnabled) return;
      irADia(dedos - 1);
    },
    sobreDias || simulatorEnabled,
  );

  const platos: Array<[string, string]> = [
    [ui.primero, menu.primero[language]],
    [ui.segundo, menu.segundo[language]],
    [ui.postre, menu.postre[language]],
  ];

  return (
    <div className="comedor">
      <EstadoAhora ui={ui} ahora={ahora} />

      {/* Días de la semana; el de hoy lleva la etiqueta "Hoy" */}
      <div
        ref={filaDiasRef}
        className={`comedor-dias ${sobreDias ? "is-fijada" : ""}`}
      >
        {MENU_SEMANAL.map((d, i) => (
          <BotonGesto
            key={d.diaSemana}
            id={`comedor-dia-${d.diaSemana}`}
            className={`comedor-dia ${d.diaSemana === hoy ? "es-hoy" : ""}`}
            active={i === dia}
            onSelect={() => irADia(i)}
          >
            <span className="comedor-dia-numero" aria-hidden="true">
              {i + 1}
            </span>
            <span className="comedor-dia-nombre">{ui.dias[i]}</span>
            {d.diaSemana === hoy && <span className="comedor-hoy">{ui.hoy}</span>}
          </BotonGesto>
        ))}
      </div>

      {/* Menú del día ↔ vegetariano */}
      <div className="comedor-tipos">
        {TIPOS_MENU.map((tp) => (
          <BotonGesto
            key={tp}
            id={`comedor-tipo-${tp}`}
            className={`comedor-tipo tipo-${tp}`}
            active={tipo === tp}
            onSelect={() => cambiarTipo(tp)}
          >
            {tp === "normal" ? `🍽️ ${ui.menuNormal}` : `🥦 ${ui.menuVeg}`}
          </BotonGesto>
        ))}
      </div>

      <article
        key={`${dia}-${tipo}-${paso}`}
        className={`comedor-menu menu-${tipo} entra-${entrada}`}
      >
        <h2 className="comedor-menu-titulo">
          {ui.dias[dia]}
          {datos.diaSemana === hoy && <span className="comedor-hoy">{ui.hoy}</span>}
          <span className="comedor-precio">{PRECIO_MENU}</span>
        </h2>
        <ul className="comedor-platos">
          {platos.map(([etiqueta, plato]) => (
            <li key={etiqueta}>
              <span className="comedor-plato-etiqueta">{etiqueta}</span>
              <span className="comedor-plato">{plato}</span>
            </li>
          ))}
        </ul>
        <div className="comedor-info">
          <span>🕐 {ui.horario}</span>
          <span>💳 {ui.pago}</span>
        </div>
      </article>

      <PistaGesto icono="🖐️" texto={ui.pistaDedos} destacada={sobreDias} />

      <BotonGesto
        id="comedor-llevame"
        className="comedor-llevame"
        priority={3}
        onSelect={() => irAlMapa(onNavigateSection, ID_MAPA_COMEDOR)}
      >
        🧭 {ui.llevame}
      </BotonGesto>
    </div>
  );
}

/** Franja de arriba: abierto ahora / abre a las 13:00 / cerrado hasta el lunes. */
function EstadoAhora({ ui, ahora }: { ui: TextosComedor; ahora: Date }) {
  const estado = estadoComedor(ahora);
  const texto =
    estado.tipo === "abierto"
      ? ui.abierto(estado.cierraEn)
      : estado.tipo === "antes"
        ? ui.antes(estado.abreEn)
        : estado.tipo === "cerradoHoy"
          ? ui.cerradoHoy
          : ui.finde;
  return (
    <p className={`comedor-estado estado-${estado.tipo}`} role="status">
      <span className="comedor-estado-punto" aria-hidden="true" />
      {texto}
    </p>
  );
}
