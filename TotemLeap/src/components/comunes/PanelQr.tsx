import { useAccessibility } from "../../context/AccessibilityContext";
import { useGestureTarget } from "../../gestures/hooks";
import { TEXTOS_COMUNES } from "../../i18n/comun";
import { BotonGesto } from "../BotonGesto";
import { QrPatternSvg } from "../QrCode";
import { sinAccion } from "./sinAccion";
import "./PanelQr.css";

/** Por encima de cualquier botón de debajo. */
const PRIORIDAD_ESCUDO = 10;

interface PanelQrProps {
  /** Id gestual del panel: con él tapa también los gestos de los botones de debajo (el puño no los pulsa). */
  id?: string;
  abierto: boolean;
  /** Contenido del QR (enlace o id); el mismo valor da siempre el mismo dibujo. */
  semilla: string;
  titulo: string;
  /** Qué hacer con el QR (p. ej. "Escanéalo con el móvil para pedir cita en CIGES"). */
  ayuda: string;
  /** Si llega (y hay `id`), sale un botón "Cerrar" que se pulsa con el puño, alternativa a la pinza. */
  onCerrar?: () => void;
}

/**
 * QR que se despliega encima de su contenedor (que debe ser `position: relative`).
 * Se abre y se cierra con la pinza (o con el puño sobre "Cerrar"); el estado `abierto` lo lleva el padre.
 */
export function PanelQr({ id, abierto, semilla, titulo, ayuda, onCerrar }: PanelQrProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_COMUNES[language];
  const { ref } = useGestureTarget<HTMLDivElement>({
    id: id ?? "",
    onSelect: sinAccion,
    disabled: !abierto || id === undefined,
    priority: PRIORIDAD_ESCUDO,
  });
  if (!abierto) return null;

  return (
    <div ref={ref} className="comun-qr" role="dialog" aria-label={titulo}>
      <QrPatternSvg seed={semilla} className="comun-qr-svg" />
      <p className="comun-qr-titulo">{titulo}</p>
      <p className="comun-qr-ayuda">{ayuda}</p>
      <p className="comun-qr-cerrar">{textos.pellizcaParaCerrar}</p>
      {onCerrar && id !== undefined && (
        <BotonGesto id={`${id}-cerrar`} className="comun-qr-boton" priority={PRIORIDAD_ESCUDO + 1} onSelect={onCerrar}>
          {textos.cerrar}
        </BotonGesto>
      )}
    </div>
  );
}
