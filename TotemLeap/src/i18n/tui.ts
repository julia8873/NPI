import type { Language } from "./translations";

/** Textos del módulo TUI (`components/tui/`). */
export interface TextosTui {
  titulo: string;
  pasaTuTui: string;
  leyendo: string;
  confirmada: (titular: string) => string;
  noReconocida: string;
  cancelar: string;
  simular: string;
  pistaCancelar: string;
  pistaCancelarPalma: string;
}

/** Textos del módulo TUI por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_TUI: Record<Language, TextosTui> = {
  es: {
    titulo: "Confirma con tu TUI",
    pasaTuTui: "Acerca tu TUI al lector",
    leyendo: "Leyendo tarjeta…",
    confirmada: (titular) => `¡Listo, ${titular}!`,
    noReconocida: "TUI no reconocida. Prueba otra vez",
    cancelar: "Cancelar",
    simular: "Simular TUI",
    pistaCancelar: "Desliza las dos manos a la izquierda para cancelar",
    pistaCancelarPalma: "Desliza la palma abierta a la izquierda para cancelar",
  },
  en: {
    titulo: "Confirm with your student card",
    pasaTuTui: "Hold your student card (TUI) to the reader",
    leyendo: "Reading card…",
    confirmada: (titular) => `Done, ${titular}!`,
    noReconocida: "Card not recognised. Try again",
    cancelar: "Cancel",
    simular: "Simulate card",
    pistaCancelar: "Swipe both hands left to cancel",
    pistaCancelarPalma: "Swipe your open palm left to cancel",
  },
};
