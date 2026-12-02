import { useMemo, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { tramitesOrdenados, type Tramite } from "../../data/secretaria";
import { useGestureTarget, usePinch } from "../../gestures/hooks";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { Carrusel } from "../comunes/Carrusel";
import { PanelQr } from "../comunes/PanelQr";
import { useNavegacionCiclica } from "../comunes/useNavegacionCiclica";
import { FichaTramite } from "./FichaTramite";
import "./CarruselTramites.css";

/** Todo lo que empiece así cuenta como "pinza en la mitad de trámites" (la de la cita usa `secre-cita`). */
const PREFIJO_TRAMITE = "secre-tramite";
/** Última ficha del carrusel: entrada al asistente "¿Qué trámite necesito?". */
const FICHA_ASISTENTE = "asistente";
type FichaCarrusel = Tramite | typeof FICHA_ASISTENTE;
const sinAccion = () => {};

interface CarruselTramitesProps {
  /** False mientras la sección lo oculta: no escucha el swipe. */
  activo: boolean;
  /** Abre el asistente (T10). Sin ella no sale la ficha final "¿No sabes cuál es?" (se abre con el puño). */
  onAbrirAsistente?: () => void;
}

/**
 * Mitad inferior de Secretaría: trámites de uno en uno (plazo abierto primero), con swipe horizontal o flechas.
 * La pinza en cualquier punto de la mitad abre/cierra el QR del trámite que se ve.
 */
export function CarruselTramites({ activo, onAbrirAsistente }: CarruselTramitesProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  // Fecha fija mientras se usa: `ReinicioPorInactividad` la renueva al volver a montar la sección.
  const [hoy] = useState(() => new Date());
  const fichas = useMemo<FichaCarrusel[]>(() => {
    const tramites = tramitesOrdenados(hoy);
    return onAbrirAsistente ? [...tramites, FICHA_ASISTENTE] : tramites;
  }, [hoy, onAbrirAsistente]);
  const navegacion = useNavegacionCiclica(fichas.length);
  const fichaActual = fichas[navegacion.indice];
  const tramiteActual = fichaActual === FICHA_ASISTENTE ? null : fichaActual;
  const [qrAbierto, setQrAbierto] = useState(false);
  // Con el puño en las flechas se puede llegar a la ficha del asistente con el QR abierto: ahí no hay QR que enseñar.
  const qrVisible = qrAbierto && tramiteActual !== null;

  const { ref } = useGestureTarget<HTMLElement>({ id: `${PREFIJO_TRAMITE}-panel`, onSelect: sinAccion, priority: 0 });
  usePinch((idObjetivo) => {
    if (idObjetivo?.startsWith(PREFIJO_TRAMITE) && tramiteActual) setQrAbierto(!qrVisible);
  });

  const pintarFicha = (ficha: FichaCarrusel) =>
    ficha === FICHA_ASISTENTE ? (
      <BotonGesto
        id={`${PREFIJO_TRAMITE}-asistente`}
        className="secre-ficha secre-ficha-asistente"
        onSelect={() => onAbrirAsistente?.()}
      >
        <span className="secre-ficha-nombre">{textos.noSabesCual}</span>
        <span className="secre-ficha-descripcion">{textos.asistenteSubtitulo}</span>
      </BotonGesto>
    ) : (
      <FichaTramite tramite={ficha} hoy={hoy} />
    );

  return (
    <section ref={ref} className="secre-tramites">
      <Carrusel
        idBase={PREFIJO_TRAMITE}
        titulo={textos.tramitesTitulo}
        elementos={fichas}
        navegacion={navegacion}
        clave={(ficha) => (ficha === FICHA_ASISTENTE ? FICHA_ASISTENTE : ficha.id)}
        pintar={pintarFicha}
        pistas={[textos.pistaDeslizar, textos.pistaQrTramite]}
        activo={activo && !qrVisible}
      />

      {tramiteActual && (
        <PanelQr
          abierto={qrVisible}
          semilla={tramiteActual.qr}
          titulo={tramiteActual.nombre[language]}
          ayuda={textos.qrTramiteAyuda}
        />
      )}
    </section>
  );
}
