import { useCallback, useMemo, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { CATEGORIAS_FAQ, preguntasDe, type PreguntaFaq } from "../data/faq";
import {
  useHorizontalSwipe,
  usePinch,
  useVerticalSwipe,
} from "../gestures/hooks";
import { useCardTilt3D } from "../gestures/useCardTilt3D";
import type { SectionId } from "../i18n/translations";
import { BotonGesto } from "./BotonGesto";
import { PanelQr } from "./comunes/PanelQr";
import { ReinicioPorInactividad } from "./comunes/ReinicioPorInactividad";
import "./FaqSection.css";

type Entrada =
  | "desde-derecha"
  | "desde-izquierda"
  | "desde-abajo"
  | "desde-arriba";

interface FaqSectionProps {
  onNavigateSection: (id: SectionId) => void;
}

/**
 * Sección de Preguntas Frecuentes (FAQ).
 * - Swipe horizontal / flechas ‹ ›: cambiar de pregunta.
 * - Swipe vertical / botones de tema: filtrar por categoría.
 * - Pinza: mostrar u ocultar el QR del enlace oficial cuando la pregunta tiene recurso web.
 * - Puño sobre el botón de sección relacionada: saltar directo a Mapa, Secretaría, Biblioteca o Actividades.
 */
export function FaqSection({ onNavigateSection }: FaqSectionProps) {
  return (
    <ReinicioPorInactividad>
      <FaqContenido onNavigateSection={onNavigateSection} />
    </ReinicioPorInactividad>
  );
}

function FaqContenido({ onNavigateSection }: FaqSectionProps) {
  const { t, language } = useAccessibility();
  const ui = t.faqUi;

  const [categoriaIdx, setCategoriaIdx] = useState(0);
  const [indice, setIndice] = useState(0);
  const [entrada, setEntrada] = useState<Entrada>("desde-abajo");
  const [qrAbierto, setQrAbierto] = useState(false);
  const [paso, setPaso] = useState(0);
  const tarjetaRef = useRef<HTMLElement | null>(null);
  const tiltHandlers = useCardTilt3D(tarjetaRef, {
    enabled: !qrAbierto,
    maxTiltX: 3.5,
    maxTiltY: 4.5,
  });

  const categoria = CATEGORIAS_FAQ[categoriaIdx];
  const lista = useMemo(() => preguntasDe(categoria), [categoria]);
  const actual: PreguntaFaq | null = lista[indice] ?? null;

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

  const irACategoria = useCallback(
    (nuevo: number) => {
      if (
        nuevo < 0 ||
        nuevo >= CATEGORIAS_FAQ.length ||
        nuevo === categoriaIdx
      ) {
        return;
      }
      setQrAbierto(false);
      setEntrada(nuevo > categoriaIdx ? "desde-abajo" : "desde-arriba");
      setCategoriaIdx(nuevo);
      setIndice(0);
      setPaso((p) => p + 1);
    },
    [categoriaIdx],
  );

  useVerticalSwipe((direction) => {
    irACategoria(direction === "down" ? categoriaIdx + 1 : categoriaIdx - 1);
  });

  useHorizontalSwipe((direction) => {
    pasar(direction === "right" ? "siguiente" : "anterior");
  });

  usePinch(() => {
    if (actual?.qrUrl) {
      setQrAbierto((abierto) => !abierto);
    }
  });

  const relatedSection = actual?.seccionRelacionada;

  return (
    <div className="faq-section">
      <div className="faq-filtros-barra">
        <span className="faq-viendo">
          {ui.viewing} <strong>{ui.categories[categoria]}</strong>
        </span>
        <div className="faq-filtros" role="tablist" aria-label={ui.viewing}>
          {CATEGORIAS_FAQ.map((cat, i) => (
            <BotonGesto
              key={cat}
              id={`faq-cat-${cat}`}
              className="faq-filtro"
              active={i === categoriaIdx}
              onSelect={() => irACategoria(i)}
            >
              {ui.categories[cat]}
            </BotonGesto>
          ))}
        </div>
      </div>

      <div className="faq-escenario">
        <BotonGesto
          id="faq-anterior"
          className="faq-flecha"
          ariaLabel={ui.previous}
          disabled={lista.length < 2}
          onSelect={() => pasar("anterior")}
        >
          ‹
        </BotonGesto>

        {actual ? (
          <article
            ref={tarjetaRef}
            key={`${categoria}-${actual.id}-${paso}`}
            className={`faq-tarjeta tilt-3d-surface cat-${actual.categoria} ${entrada}`}
            {...tiltHandlers}
          >
            <div className="faq-tarjeta-cabecera">
              <span className="faq-categoria-chip">
                {ui.categories[actual.categoria]}
              </span>
              <span className="faq-contador-chip">
                {ui.questionCounter
                  .replace("{n}", String(indice + 1))
                  .replace("{total}", String(lista.length))}
              </span>
            </div>

            <h2 className="faq-pregunta">{actual.pregunta[language]}</h2>
            <p className="faq-respuesta">{actual.respuesta[language]}</p>

            <ul className="faq-puntos">
              {actual.puntos[language].map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>

            <div className="faq-tarjeta-pie">
              {relatedSection && (
                <BotonGesto
                  id="faq-ir-seccion"
                  className="faq-ir-btn"
                  onSelect={() => onNavigateSection(relatedSection)}
                >
                  {ui.openRelated.replace(
                    "{section}",
                    t.sections[relatedSection].title,
                  )}
                </BotonGesto>
              )}

              {actual.qrUrl && <p className="faq-pinza">🤏 {ui.pinchQr}</p>}
            </div>

            {actual.qrUrl && (
              <div onClick={() => setQrAbierto(false)}>
                <PanelQr
                  abierto={qrAbierto}
                  semilla={actual.qrUrl}
                  titulo={ui.qrTitle}
                  ayuda={ui.qrHelp}
                />
              </div>
            )}
          </article>
        ) : (
          <div className="faq-vacio">{ui.empty}</div>
        )}

        <BotonGesto
          id="faq-siguiente"
          className="faq-flecha"
          ariaLabel={ui.next}
          disabled={lista.length < 2}
          onSelect={() => pasar("siguiente")}
        >
          ›
        </BotonGesto>
      </div>

      {lista.length > 0 && (
        <div
          className="faq-puntos-nav"
          aria-label={`${indice + 1} / ${lista.length}`}
        >
          {lista.map((p, i) => (
            <span key={p.id} className={i === indice ? "activo" : ""} />
          ))}
          <span className="faq-contador">
            {indice + 1} / {lista.length}
          </span>
        </div>
      )}
    </div>
  );
}
