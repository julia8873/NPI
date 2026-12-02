import { useAccessibility } from "../../context/AccessibilityContext";
import { TEXTOS_COMUNES } from "../../i18n/comun";
import { QrPatternSvg } from "../QrCode";
import "./PanelQr.css";

interface PanelQrProps {
  abierto: boolean;
  /** Contenido del QR (enlace o id); el mismo valor da siempre el mismo dibujo. */
  semilla: string;
  titulo: string;
  /** Qué hacer con el QR (p. ej. "Escanéalo con el móvil para pedir cita en CIGES"). */
  ayuda: string;
}

/**
 * QR que se despliega encima de su contenedor (que debe ser `position: relative`).
 * Se abre y se cierra con la pinza; el estado `abierto` lo lleva el padre.
 */
export function PanelQr({ abierto, semilla, titulo, ayuda }: PanelQrProps) {
  const { language } = useAccessibility();
  if (!abierto) return null;

  return (
    <div className="comun-qr" role="dialog" aria-label={titulo}>
      <QrPatternSvg seed={semilla} className="comun-qr-svg" />
      <p className="comun-qr-titulo">{titulo}</p>
      <p className="comun-qr-ayuda">{ayuda}</p>
      <p className="comun-qr-cerrar">{TEXTOS_COMUNES[language].pellizcaParaCerrar}</p>
    </div>
  );
}
