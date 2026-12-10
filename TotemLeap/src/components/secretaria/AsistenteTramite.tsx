import { useState, type AnimationEvent } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { ASISTENTE_TRAMITES, type IdTramite } from "../../data/secretaria";
import { useHorizontalSwipe, useTwoHandSwipe } from "../../gestures/hooks";
import { TEXTOS_SECRETARIA } from "../../i18n/secretaria";
import { BotonGesto } from "../BotonGesto";
import { PistaGesto } from "../comunes/PistaGesto";
import { usePilaVistas } from "../comunes/usePilaVistas";
import "./AsistenteTramite.css";

type Respuesta = "si" | "no";

interface AsistenteTramiteProps {
  /** False mientras la sección lo oculta: no escucha gestos. */
  activo: boolean;
  /** Se llega a una hoja del árbol: el trámite que necesita. */
  onResultado: (tramite: IdTramite) => void;
  /** Vuelve al carrusel sin resultado. */
  onSalir: () => void;
}

/**
 * Asistente "¿Qué trámite necesito?": una pregunta de sí/no por pantalla. Swipe a la derecha = sí, a la izquierda
 * = no (o el puño sobre los botones); la tarjeta sale volando hacia ese lado. "Dos manos ←" deshace la última
 * respuesta y, en la primera pregunta, sale del asistente.
 */
export function AsistenteTramite({ activo, onResultado, onSalir }: AsistenteTramiteProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  // Respuesta cuya animación de salida está en curso; hasta que acaba no se aceptan más
  const [saliendo, setSaliendo] = useState<Respuesta | null>(null);
  // Deshacer a media animación aplicaría la respuesta a la pregunta anterior al acabar la salida
  const aceptaGestos = activo && saliendo === null;
  const { vista: pregunta, abrir, volver, enInicio } = usePilaVistas(ASISTENTE_TRAMITES, aceptaGestos);

  const responder = (respuesta: Respuesta) => {
    if (!saliendo) setSaliendo(respuesta);
  };

  const alTerminarAnimacion = (evento: AnimationEvent<HTMLDivElement>) => {
    if (!saliendo || evento.target !== evento.currentTarget) return;
    const siguiente = pregunta[saliendo];
    setSaliendo(null);
    if (typeof siguiente === "string") onResultado(siguiente);
    else abrir(siguiente);
  };

  useHorizontalSwipe((direccion) => responder(direccion === "right" ? "si" : "no"), activo);
  // En la primera pregunta la pila no tiene nada que deshacer: el mismo gesto sale del asistente
  useTwoHandSwipe((direccion) => direccion === "left" && onSalir(), aceptaGestos && enInicio);

  return (
    <div className="secre-asistente">
      <div className="secre-asistente-cabecera">
        <h3>{textos.noSabesCual}</h3>
        {!enInicio && (
          <BotonGesto
            id="secre-tramite-asistente-deshacer"
            className="comun-boton"
            disabled={saliendo !== null}
            onSelect={volver}
          >
            {textos.deshacer}
          </BotonGesto>
        )}
        <BotonGesto id="secre-tramite-asistente-salir" className="comun-boton" onSelect={onSalir}>
          {textos.salirAsistente}
        </BotonGesto>
      </div>

      <div className="secre-asistente-zona">
        <BotonGesto
          id="secre-tramite-asistente-no"
          className="secre-asistente-respuesta is-no"
          onSelect={() => responder("no")}
        >
          ‹ {textos.respuestaNo}
        </BotonGesto>
        <div
          key={pregunta.texto.es}
          className={`secre-asistente-pregunta ${saliendo ? `sale-${saliendo}` : ""}`}
          onAnimationEnd={alTerminarAnimacion}
        >
          {pregunta.texto[language]}
        </div>
        <BotonGesto
          id="secre-tramite-asistente-si"
          className="secre-asistente-respuesta is-si"
          onSelect={() => responder("si")}
        >
          {textos.respuestaSi} ›
        </BotonGesto>
      </div>

      <div className="secre-asistente-pistas">
        <PistaGesto texto={textos.pistaNo} />
        {!enInicio && <PistaGesto texto={textos.pistaDeshacer} />}
        <PistaGesto texto={textos.pistaSi} />
      </div>
    </div>
  );
}
