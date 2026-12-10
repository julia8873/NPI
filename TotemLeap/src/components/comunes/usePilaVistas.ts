import { useCallback, useState } from "react";
import { useHorizontalSwipe, useTwoHandSwipe } from "../../gestures/hooks";

/**
 * Pantallas internas de una sección como una pila: `abrir` entra un nivel y
 * `volver` sale uno. En la vista inicial no hace nada.
 * Con `activo` a false (p. ej. mientras está oculta) no escucha el gesto.
 */
export function usePilaVistas<V>(
  inicial: V,
  activo = true,
  gestoVolver: "dosManos" | "palma" = "dosManos",
) {
  const [pila, setPila] = useState<V[]>([inicial]);

  const abrir = useCallback((vista: V) => setPila((p) => [...p, vista]), []);
  const volver = useCallback(() => setPila((p) => (p.length > 1 ? p.slice(0, -1) : p)), []);
  /** Vuelve a la vista inicial de golpe (p. ej. tras confirmar, para no "volver" a un paso ya hecho). */
  const reiniciar = useCallback(() => setPila((p) => p.slice(0, 1)), []);

  useTwoHandSwipe((direccion) => {
    if (direccion === "left") volver();
  }, activo && gestoVolver === "dosManos");
  useHorizontalSwipe((direccion) => {
    if (direccion === "left") volver();
  }, activo && gestoVolver === "palma");

  return { vista: pila[pila.length - 1], abrir, volver, reiniciar, enInicio: pila.length === 1 };
}
