import { useCallback, useEffect, useState } from "react";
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
  useFloorSelect,
  useHorizontalSwipe,
  useLeap,
  useVerticalSwipe,
} from "../../gestures/hooks";
import type { FloorSelectId } from "../../gestures/types";
import { TEXTOS_COMEDOR, type TextosComedor } from "../../i18n/comedor";
import type { SectionId } from "../../i18n/translations";
import { BotonGesto } from "../BotonGesto";
import { ReinicioPorInactividad } from "../comunes/ReinicioPorInactividad";
import { irAlMapa } from "../comunes/irAlMapa";
import { useAhora } from "../comunes/useAhora";
import "./ComedorSection.css";

interface ComedorSectionProps {
  onNavigateSection: (id: SectionId) => void;
}

const DEDOS_A_DIA: Partial<Record<FloorSelectId, number>> = {
  planta1: 0, // Índice solo -> Lunes (1)
  planta2: 1, // Índice + corazón -> Martes (2)
  planta3: 2, // Índice + corazón + anular -> Miércoles (3)
  planta4: 3, // 4 dedos (sin pulgar) -> Jueves (4)
  planta5: 4, // 5 dedos abiertos -> Viernes (5)
};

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
  const { simulatorEnabled, floorSelectorLocked } = useLeap();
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
    if (floorSelectorLocked) return;
    irADia(direction === "right" ? dia + 1 : dia - 1);
  });
  useVerticalSwipe(() => {
    if (floorSelectorLocked) return;
    cambiarTipo();
  });

  // Reutilizamos el bloqueo y la detección de dedos del selector de plantas del mapa:
  // al situar el puntero sobre la fila de días se fija en el centro, se elige día con 1–5 dedos
  // y se sale deslizando la palma hacia la izquierda.
  useFloorSelect((floorId) => {
    const indiceDia = DEDOS_A_DIA[floorId];
    if (indiceDia !== undefined) {
      irADia(indiceDia);
    }
  }, floorSelectorLocked);

  // En modo simulador, las teclas 1–5 siguen permitiendo cambiar de día directamente
  useEffect(() => {
    if (!simulatorEnabled) return;
    const alPulsar = (evento: KeyboardEvent) => {
      const numero = Number(evento.key);
      if (!evento.repeat && Number.isInteger(numero) && numero >= 1 && numero <= MENU_SEMANAL.length) {
        irADia(numero - 1);
      }
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [irADia, simulatorEnabled]);

  const platos = [
    {
      etiqueta: ui.primero,
      nombre: menu.primero[language],
      icono: tipo === "normal" ? "🍲" : "🥗",
    },
    {
      etiqueta: ui.segundo,
      nombre: menu.segundo[language],
      icono: tipo === "normal" ? "🍗" : "🍳",
    },
    { etiqueta: ui.postre, nombre: menu.postre[language], icono: "🍰" },
  ];

  return (
    <div className="comedor">
      <EstadoAhora ui={ui} ahora={ahora} />

      {/* Días de la semana; el de hoy lleva la etiqueta "Hoy" */}
      <div
        className={`comedor-dias ${floorSelectorLocked ? "is-fijada" : ""}`}
      >
        {MENU_SEMANAL.map((d, i) => (
          <BotonGesto
            key={d.diaSemana}
            id={`comedor-dia-${d.diaSemana}`}
            className={`comedor-dia ${d.diaSemana === hoy ? "es-hoy" : ""}`}
            active={i === dia}
            onSelect={() => irADia(i)}
          >
            <img
              src={`/hands/planta${i + 1}.jpg`}
              alt=""
              aria-hidden="true"
              className="comedor-dia-mano"
              draggable={false}
            />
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
          {platos.map(({ etiqueta, nombre, icono }) => (
            <li key={etiqueta}>
              <span className="comedor-plato-icono" aria-hidden="true">{icono}</span>
              <span className="comedor-plato-contenido">
                <span className="comedor-plato-etiqueta">{etiqueta}</span>
                <span className="comedor-plato">{nombre}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="comedor-info">
          <span>🕐 {ui.horario}</span>
          <span>💳 {ui.pago}</span>
        </div>
      </article>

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
