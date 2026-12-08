import { useMemo, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { tramitesOrdenados, type IdTramite, type Tramite } from "../../data/secretaria";
import { useGestureTarget, usePinch } from "../../gestures/hooks";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { Carrusel } from "../comunes/Carrusel";
import { PanelQr } from "../comunes/PanelQr";
import { useAhora } from "../comunes/useAhora";
import { useNavegacionCiclica } from "../comunes/useNavegacionCiclica";
import { AsistenteTramite } from "./AsistenteTramite";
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
}

/**
 * Mitad inferior de Secretaría: trámites de uno en uno (plazo abierto primero), con swipe horizontal o flechas.
 * La pinza en cualquier punto de la mitad abre/cierra el QR del trámite que se ve. El botón de la cabecera (y la
 * última ficha) abre el asistente "¿Qué trámite necesito?", que al terminar salta a la ficha del trámite recomendado.
 */
export function CarruselTramites({ activo }: CarruselTramitesProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const hoy = useAhora();
  const fichas = useMemo<FichaCarrusel[]>(() => [...tramitesOrdenados(hoy), FICHA_ASISTENTE], [hoy]);
  const navegacion = useNavegacionCiclica(fichas.length);
  const fichaActual = fichas[navegacion.indice];
  const tramiteActual = fichaActual === FICHA_ASISTENTE ? null : fichaActual;
  // Trámite cuyo QR está abierto. Si cambia la ficha de debajo (p. ej. se reordenan por plazo), se cierra.
  const [qrDe, setQrDe] = useState<IdTramite | null>(null);
  if (qrDe !== null && qrDe !== tramiteActual?.id) setQrDe(null);
  const [asistenteAbierto, setAsistenteAbierto] = useState(false);
  const qrVisible = qrDe !== null && !asistenteAbierto;

  const abrirAsistente = () => {
    setQrDe(null);
    setAsistenteAbierto(true);
  };

  const mostrarRecomendado = (id: IdTramite) => {
    navegacion.irA(fichas.findIndex((ficha) => ficha !== FICHA_ASISTENTE && ficha.id === id));
    setAsistenteAbierto(false);
  };

  const { ref } = useGestureTarget<HTMLElement>({ id: `${PREFIJO_TRAMITE}-panel`, onSelect: sinAccion, priority: 0 });
  usePinch((idObjetivo) => {
    if (idObjetivo?.startsWith(PREFIJO_TRAMITE) && tramiteActual && !asistenteAbierto) {
      setQrDe(qrVisible ? null : tramiteActual.id);
    }
  });

  const pintarFicha = (ficha: FichaCarrusel) =>
    ficha === FICHA_ASISTENTE ? (
      <BotonGesto
        id={`${PREFIJO_TRAMITE}-asistente`}
        className="secre-ficha secre-ficha-asistente"
        onSelect={abrirAsistente}
      >
        <span className="secre-ficha-nombre">{textos.noSabesCual}</span>
        <span className="secre-ficha-descripcion">{textos.asistenteSubtitulo}</span>
      </BotonGesto>
    ) : (
      <FichaTramite tramite={ficha} hoy={hoy} />
    );

  return (
    <section ref={ref} className="secre-tramites">
      {asistenteAbierto ? (
        <AsistenteTramite activo={activo} onResultado={mostrarRecomendado} onSalir={() => setAsistenteAbierto(false)} />
      ) : (
        <Carrusel
          idBase={PREFIJO_TRAMITE}
          titulo={textos.tramitesTitulo}
          accion={
            <BotonGesto
              id={`${PREFIJO_TRAMITE}-abrir-asistente`}
              className="secre-boton secre-boton-asistente"
              onSelect={abrirAsistente}
            >
              {textos.noSabesCual}
            </BotonGesto>
          }
          elementos={fichas}
          navegacion={navegacion}
          clave={(ficha) => (ficha === FICHA_ASISTENTE ? FICHA_ASISTENTE : ficha.id)}
          pintar={pintarFicha}
          pistas={[textos.pistaDeslizar, textos.pistaQrTramite]}
          activo={activo && !qrVisible}
        />
      )}

      {tramiteActual && (
        <PanelQr
          id={`${PREFIJO_TRAMITE}-qr`}
          abierto={qrVisible}
          semilla={tramiteActual.qr}
          titulo={tramiteActual.nombre[language]}
          ayuda={textos.qrTramiteAyuda}
        />
      )}
    </section>
  );
}
