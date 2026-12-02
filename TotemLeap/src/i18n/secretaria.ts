import type { Language } from "./translations";

/** Textos de la sección Secretaria. */
export interface TextosSecretaria {
  pistaInicio: string;
}

/** Textos de Secretaria por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_SECRETARIA: Record<Language, TextosSecretaria> = {
  es: { pistaInicio: "Cierra el puño para pedir cita" },
  en: { pistaInicio: "Close your fist to book an appointment" },
};
