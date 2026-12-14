import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  FILTROS_ACTIVIDAD,
  actividadesDe,
  fechaDe,
  qrDeActividad,
  type Actividad,
} from "../data/actividades";
import { useHorizontalSwipe, useLeap, usePinch } from "../gestures/hooks";
import { useCardTilt3D } from "../gestures/useCardTilt3D";
import type {
  Language,
  SectionId,
  TranslationDictionary,
} from "../i18n/translations";
import { BotonGesto } from "./BotonGesto";
import { QrPatternSvg } from "./QrCode";
import { ReinicioPorInactividad } from "./comunes/ReinicioPorInactividad";
import { useContarDedos } from "./comunes/useContarDedos";
import { irAlMapa } from "./comunes/irAlMapa";
import "./ActivitiesSection.css";

/** Hacia dónde entra el cartel nuevo (para la animación). */
type Entrada =
  | "desde-derecha"
  | "desde-izquierda"
  | "desde-abajo"
  | "desde-arriba";

/**
 * Tablón de actividades (Miguel).
 * - Swipe horizontal con la palma: cartel siguiente / anterior.
 * - Mostrar de 1 a 5 dedos: seleccionar filtro (Todas → Charlas → Talleres → Cursos → Deportes).
 * - Pinza: despliega el QR del cartel para abrir la actividad en la app del móvil.
 * - Mostrar el cursor sobre los filtros activa el modo exclusivo de selección numérica.
 */
interface ActivitiesSectionProps {
  onNavigateSection: (id: SectionId) => void;
  onFilterModeChange: (active: boolean) => void;
}

export function ActivitiesSection({
  onNavigateSection,
  onFilterModeChange,
}: ActivitiesSectionProps) {
  // Si nadie lo usa, vuelve a "Todas" y al primer cartel (como Biblioteca y Comedor)
  return (
    <ReinicioPorInactividad>
      <Tablon
        onNavigateSection={onNavigateSection}
        onFilterModeChange={onFilterModeChange}
      />
    </ReinicioPorInactividad>
  );
}

function Tablon({ onNavigateSection, onFilterModeChange }: ActivitiesSectionProps) {
  const { t, language } = useAccessibility();
  const { floorSelectorLocked } = useLeap();
  const ui = t.activitiesUi;

  const [filtroIdx, setFiltroIdx] = useState(0);
  const [indice, setIndice] = useState(0);
  const [entrada, setEntrada] = useState<Entrada>("desde-abajo");
  const [qrAbierto, setQrAbierto] = useState(false);
  const cursorEnFiltros = floorSelectorLocked;
  // Cambia en cada movimiento para reiniciar la animación aunque se repita el mismo cartel
  const [paso, setPaso] = useState(0);
  useEffect(() => {
    onFilterModeChange(cursorEnFiltros);
  }, [cursorEnFiltros, onFilterModeChange]);
  const cartelRef = useRef<HTMLElement | null>(null);
  const tiltHandlers = useCardTilt3D(cartelRef, {
    enabled: !qrAbierto && !cursorEnFiltros,
    maxTiltX: 3.5,
    maxTiltY: 4.5,
  });

  const filtro = FILTROS_ACTIVIDAD[filtroIdx];
  const lista = useMemo(() => actividadesDe(filtro), [filtro]);
  const actual: Actividad | null = lista[indice] ?? null;

  // Pasar de cartel: swipe horizontal con una palma o puño sobre las flechas ‹ ›
  const pasar = useCallback(
    (sentido: "siguiente" | "anterior") => {
      if (lista.length < 2) return;
      setQrAbierto(false);
      setEntrada(sentido === "siguiente" ? "desde-derecha" : "desde-izquierda");
      setIndice((i) =>
        sentido === "siguiente"
          ? (i + 1) % lista.length
          : (i - 1 + lista.length) % lista.length,
      );
      setPaso((p) => p + 1);
    },
    [lista.length],
  );

  const irAFiltro = useCallback(
    (nuevo: number) => {
      if (
        nuevo < 0 ||
        nuevo >= FILTROS_ACTIVIDAD.length ||
        nuevo === filtroIdx
      ) {
        return;
      }
      setQrAbierto(false);
      setEntrada(nuevo > filtroIdx ? "desde-abajo" : "desde-arriba");
      setFiltroIdx(nuevo);
      setIndice(0);
      setPaso((p) => p + 1);
    },
    [filtroIdx],
  );

  // Mientras el selector está fijado, 1–5 dedos cambian la categoría.
  useContarDedos(
    FILTROS_ACTIVIDAD.length,
    (dedos) => irAFiltro(dedos - 1),
    cursorEnFiltros,
  );

  // Fuera del selector fijado, la palma a un lado pasa los carteles.
  useHorizontalSwipe((direction) => {
    pasar(direction === "right" ? "siguiente" : "anterior");
  }, !cursorEnFiltros);

  // Fuera del selector fijado, la pinza abre o cierra el QR.
  usePinch(() => {
    if (actual) setQrAbierto((abierto) => !abierto);
  }, !cursorEnFiltros);

  return (
    <div className="tablon">
      {/* El proveedor fija el cursor en esta barra hasta recibir un swipe a la izquierda. */}
      <div className="tablon-filtros-barra">
        <div
          className={`tablon-filtros ${cursorEnFiltros ? "is-locked" : ""}`}
          role="tablist"
        >
          {FILTROS_ACTIVIDAD.map((f, i) => (
            <BotonGesto
              key={f}
              id={`tablon-filtro-${f}`}
              className="tablon-filtro"
              active={i === filtroIdx}
              disabled={cursorEnFiltros}
              ariaLabel={`${i + 1}: ${ui.filters[f]}`}
              onSelect={() => irAFiltro(i)}
            >
              <img
                src={`/hands/planta${i + 1}.jpg`}
                alt=""
                aria-hidden="true"
                className="tablon-filtro-mano"
                draggable={false}
              />
              <span className="tablon-filtro-nombre">{ui.filters[f]}</span>
            </BotonGesto>
          ))}
        </div>
      </div>

      <div className="tablon-escenario">
        <BotonGesto
          id="tablon-anterior"
          className="tablon-flecha"
          ariaLabel={ui.previous}
          disabled={cursorEnFiltros || lista.length < 2}
          onSelect={() => pasar("anterior")}
        >
          ‹
        </BotonGesto>

        {actual ? (
          <article
            ref={cartelRef}
            key={`${filtro}-${actual.id}-${paso}`}
            className={`tablon-cartel tilt-3d-surface tipo-${actual.tipo} ${entrada}`}
            {...tiltHandlers}
          >
            <CartelActividad
              actividad={actual}
              language={language}
              ui={ui}
              qrAbierto={qrAbierto}
              gesturesEnabled={!cursorEnFiltros}
              onLlevame={(destino) => irAlMapa(onNavigateSection, destino)}
            />

            {qrAbierto && (
              <div className="tablon-qr" role="dialog" aria-label={ui.qrTitle}>
                <QrPatternSvg
                  seed={qrDeActividad(actual)}
                  className="tablon-qr-svg"
                />
                <p className="tablon-qr-titulo">{ui.qrTitle}</p>
                <p className="tablon-qr-como">{ui.qrHow}</p>
                <p className="tablon-qr-cerrar">{ui.qrClose}</p>
              </div>
            )}
          </article>
        ) : (
          <div className="tablon-vacio">{ui.empty}</div>
        )}

        <BotonGesto
          id="tablon-siguiente"
          className="tablon-flecha"
          ariaLabel={ui.next}
          disabled={cursorEnFiltros || lista.length < 2}
          onSelect={() => pasar("siguiente")}
        >
          ›
        </BotonGesto>
      </div>

      {/* Posición dentro del filtro */}
      {lista.length > 0 && (
        <div
          className="tablon-puntos"
          aria-label={`${indice + 1} / ${lista.length}`}
        >
          {lista.map((a, i) => (
            <span key={a.id} className={i === indice ? "activo" : ""} />
          ))}
          <span className="tablon-contador">
            {indice + 1} / {lista.length}
          </span>
        </div>
      )}
    </div>
  );
}

interface CartelProps {
  actividad: Actividad;
  language: Language;
  ui: TranslationDictionary["activitiesUi"];
  /** Con el QR abierto el botón queda tapado: no debe poder pulsarse. */
  qrAbierto: boolean;
  /** Se bloquean los objetivos del cartel mientras se elige categoría con los dedos. */
  gesturesEnabled: boolean;
  onLlevame: (destino: string) => void;
}

/** Contenido de un cartel: tipo, título, cuándo, dónde, plazas y aviso de la pinza. */
function CartelActividad({
  actividad: a,
  language,
  ui,
  qrAbierto,
  gesturesEnabled,
  onLlevame,
}: CartelProps) {
  const fecha = fechaDe(a);
  const cuando =
    a.enDias === 0
      ? ui.today
      : a.enDias === 1
        ? ui.tomorrow
        : new Intl.DateTimeFormat(language === "es" ? "es-ES" : "en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }).format(fecha);

  const libres = a.plazas === null ? null : Math.max(0, a.plazas - a.apuntados);
  const completo = libres === 0;
  const ocupacion = a.plazas ? Math.min(1, a.apuntados / a.plazas) : 0;

  return (
    <>
      <div className="cartel-cabecera">
        <span className="cartel-tipo">{ui.filters[a.tipo]}</span>
        {a.enDias <= 1 && <span className="cartel-pronto">{cuando}</span>}
      </div>

      <h2 className="cartel-titulo">{a.titulo[language]}</h2>
      <p className="cartel-descripcion">{a.descripcion[language]}</p>

      <dl className="cartel-datos">
        <div>
          <dt>📅</dt>
          <dd>
            <span className="cartel-cuando">{cuando}</span> · {a.horaInicio} –{" "}
            {a.horaFin}
          </dd>
        </div>
        <div>
          <dt>📍</dt>
          <dd>{a.lugar[language]}</dd>
        </div>
        {a.creditos !== undefined && (
          <div>
            <dt>🎓</dt>
            <dd>
              {a.creditos.toLocaleString(language === "es" ? "es-ES" : "en-GB")}{" "}
              {ui.credits}
            </dd>
          </div>
        )}
      </dl>

      <div className={`cartel-plazas ${completo ? "completo" : ""}`}>
        {libres === null ? (
          <span>{ui.noLimit}</span>
        ) : (
          <>
            <span>
              {completo
                ? ui.full
                : ui.placesLeft.replace("{n}", String(libres))}
            </span>
            <span className="cartel-barra">
              <span style={{ width: `${ocupacion * 100}%` }} />
            </span>
          </>
        )}
      </div>

      {a.idMapa && (
        <BotonGesto
          id={`tablon-llevame-${a.id}`}
          className="cartel-llevame"
          disabled={qrAbierto || !gesturesEnabled}
          priority={3}
          onSelect={() => a.idMapa && onLlevame(a.idMapa)}
        >
          🧭 {ui.takeMe.replace("{lugar}", a.lugar[language])}
        </BotonGesto>
      )}

      <p className="cartel-pinza">🤏 {ui.pinchQr}</p>
    </>
  );
}
