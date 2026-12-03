import type { SectionId } from "../../i18n/translations";

/**
 * Único sitio de "Llévame a…": hoy solo abre el mapa. Cuando exista el componente de Julia con la ruta
 * cargada (T9), aquí se le pasará `destino` (id de marcador del mapa) y no habrá que tocar las pantallas.
 */
export function irAlMapa(navegar: (seccion: SectionId) => void, destino: string) {
  void destino;
  navegar("mapa");
}
