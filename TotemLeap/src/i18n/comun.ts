import type { Language } from "./translations";

/** Textos de los componentes de `components/comunes/`. */
export interface TextosComunes {
  anterior: string;
  siguiente: string;
  pellizcaParaCerrar: string;
  mantenPuno: string;
}

/** Textos comunes por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_COMUNES: Record<Language, TextosComunes> = {
  es: {
    anterior: "Anterior",
    siguiente: "Siguiente",
    pellizcaParaCerrar: "🤏 Pellizca otra vez para cerrar",
    mantenPuno: "Mantén el puño cerrado",
  },
  en: {
    anterior: "Previous",
    siguiente: "Next",
    pellizcaParaCerrar: "🤏 Pinch again to close",
    mantenPuno: "Keep your fist closed",
  },
};
