import type { Language } from "./translations";

/** Textos de la sección Biblioteca. */
export interface TextosBiblioteca {
  pistaInicio: string;
}

/** Textos de Biblioteca por idioma; se leen con el `language` de `useAccessibility()`. */
export const TEXTOS_BIBLIOTECA: Record<Language, TextosBiblioteca> = {
  es: { pistaInicio: "Cierra el puño para abrir un aula de estudio" },
  en: { pistaInicio: "Close your fist to open a study room" },
};
