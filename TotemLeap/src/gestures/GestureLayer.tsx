import { useContext, useEffect, type ReactNode } from "react";
import { GestureLayerContext } from "./GestureLayerContext";
import { useLeap } from "./hooks";

/**
 * Envuelve un modal: mientras está montado, solo los hooks de gestos de dentro
 * (puño, pinza, swipes, adiós y objetivos) reciben gestos; la pantalla de detrás no.
 */
export function GestureLayer({ children }: { children: ReactNode }) {
  const layer = useContext(GestureLayerContext) + 1;
  const { openGestureLayer } = useLeap();
  useEffect(() => openGestureLayer(layer), [openGestureLayer, layer]);

  return <GestureLayerContext.Provider value={layer}>{children}</GestureLayerContext.Provider>;
}
