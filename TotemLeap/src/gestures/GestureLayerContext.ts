import { createContext } from "react";

/**
 * Capa de gestos en la que está un componente: 0 es la pantalla normal y cada
 * `<GestureLayer>` (un modal) suma 1. Solo la capa más alta abierta recibe gestos.
 */
export const GestureLayerContext = createContext(0);
