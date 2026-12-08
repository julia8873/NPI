import { useCallback, useMemo, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  FILTROS_ACTIVIDAD,
  actividadesDe,
  fechaDe,
  qrDeActividad,
  type Actividad,
} from "../data/actividades";
import {
  useHorizontalSwipe,
  usePinch,
  useVerticalSwipe,
} from "../gestures/hooks";
import { useCardTilt3D } from "../gestures/useCardTilt3D";
import type {
  Language,
  SectionId,
  TranslationDictionary,
} from "../i18n/translations";
import { BotonGesto } from "./BotonGesto";
import { QrPatternSvg } from "./QrCode";
import { ReinicioPorInactividad } from "./comunes/ReinicioPorInactividad";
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
 * - Swipe vertical con la palma: cambiar de filtro (Todas → Charlas → Talleres → Cursos → Deportes).
 * - Pinza: despliega el QR del cartel para abrir la actividad en la app del móvil.
 * - Puño sobre las flechas o los filtros: lo mismo, para quien no haga los barridos.
 */
interface ActivitiesSectionProps {
  onNavigateSection: (id: SectionId) => void;
}

export function ActivitiesSection({ onNavigateSection }: ActivitiesSectionProps) {
  // Si nadie lo usa, vuelve a "Todas" y al primer cartel (como Biblioteca y Comedor)
  return (
    <ReinicioPorInactividad>
      <Tablon onNavigateSection={onNavigateSection} />
    </ReinicioPorInactividad>
  );
}

function Tablon({ onNavigateSection }: ActivitiesSectionProps) {
  const { t, language } = useAccessibility();
  const ui = t.activitiesUi;

  const [filtroIdx, setFiltroIdx] = useState(0);
  const [indice, setIndice] = useState(0);
  const [entrada, setEntrada] = useState<Entrada>("desde-abajo");
  const [qrAbierto, setQrAbierto] = useState(false);
  // Cambia en cada movimiento para reiniciar la animación aunque se repita el mismo cartel
  const [paso, setPaso] = useState(0);
  const cartelRef = useRef<HTMLElement | null>(null);
  const tiltHandlers = useCardTilt3D(cartelRef, {
    enabled: !qrAbierto,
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

  // Palma hacia abajo = siguiente filtro; hacia arriba = vuelve hacia "Todas"
  useVerticalSwipe((direction) => {
    irAFiltro(direction === "down" ? filtroIdx + 1 : filtroIdx - 1);
  });

  // Palma a un lado (gesto de Ramón): mismo sentido que Asignaturas y Profesorado
  useHorizontalSwipe((direction) => {
    pasar(direction === "right" ? "siguiente" : "anterior");
  });

  // Pinza: abre o cierra el QR del cartel que se está viendo
  usePinch(() => {
    if (actual) setQrAbierto((abierto) => !abierto);
  });

  return (
    <div className="tablon">
      {/* Filtros: el actual resaltado; se cambian con la palma arriba/abajo o con el puño */}
      <div className="tablon-filtros-barra">
        <span className="tablon-viendo">
          {ui.viewing} <strong>{ui.filters[filtro]}</strong>
        </span>
        <div className="tablon-filtros" role="tablist">
          {FILTROS_ACTIVIDAD.map((f, i) => (
            <BotonGesto
              key={f}
              id={`tablon-filtro-${f}`}
              className="tablon-filtro"
              active={i === filtroIdx}
              onSelect={() => irAFiltro(i)}
            >
              {ui.filters[f]}
            </BotonGesto>
          ))}
        </div>
      </div>

      <div className="tablon-escenario">
        <BotonGesto
          id="tablon-anterior"
          className="tablon-flecha"
          ariaLabel={ui.previous}
          disabled={lista.length < 2}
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
          disabled={lista.length < 2}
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
  onLlevame: (destino: string) => void;
}

/** Contenido de un cartel: tipo, título, cuándo, dónde, plazas y aviso de la pinza. */
function CartelActividad({
  actividad: a,
  language,
  ui,
  qrAbierto,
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
          disabled={qrAbierto}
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
