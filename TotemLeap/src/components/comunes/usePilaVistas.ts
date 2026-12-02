import { useCallback, useState } from "react";
import { useTwoHandSwipe } from "../../gestures/hooks";

/**
 * Pantallas internas de una sección como una pila: `abrir` entra un nivel y
 * "dos manos ←" (o `volver`) sale uno. En la vista inicial no hace nada.
 */
export function usePilaVistas<V>(inicial: V) {
  const [pila, setPila] = useState<V[]>([inicial]);

  const abrir = useCallback((vista: V) => setPila((p) => [...p, vista]), []);
  const volver = useCallback(() => setPila((p) => (p.length > 1 ? p.slice(0, -1) : p)), []);

  useTwoHandSwipe((direccion) => {
    if (direccion === "left") volver();
  });

  return { vista: pila[pila.length - 1], abrir, volver, enInicio: pila.length === 1 };
}
