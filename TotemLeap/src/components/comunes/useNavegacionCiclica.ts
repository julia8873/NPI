import { useCallback, useState } from "react";

/** Sentido del último paso, para animar la entrada de la ficha nueva. */
export type Sentido = "siguiente" | "anterior";

/**
 * Índice circular sobre una lista de `total` elementos (el último enlaza con el primero).
 * `paso` cambia en cada movimiento para reiniciar la animación aunque se repita la ficha.
 */
export function useNavegacionCiclica(total: number) {
  const [estado, setEstado] = useState<{ indice: number; sentido: Sentido; paso: number }>({
    indice: 0,
    sentido: "siguiente",
    paso: 0,
  });

  const mover = useCallback(
    (sentido: Sentido) => {
      if (total < 2) return;
      const salto = sentido === "siguiente" ? 1 : -1;
      setEstado((e) => {
        const desde = Math.min(e.indice, total - 1);
        return { indice: (desde + salto + total) % total, sentido, paso: e.paso + 1 };
      });
    },
    [total],
  );

  /** Salta directo a una ficha (p. ej. la que recomienda un asistente); entra como "siguiente". */
  const irA = useCallback(
    (destino: number) => {
      if (destino < 0 || destino >= total) return;
      setEstado((e) => ({ indice: destino, sentido: "siguiente", paso: e.paso + 1 }));
    },
    [total],
  );

  // Si la lista encoge (p. ej. al cambiar de filtro) el índice no puede quedarse fuera
  const indice = Math.min(estado.indice, Math.max(total - 1, 0));
  return { indice, sentido: estado.sentido, paso: estado.paso, mover, irA };
}

/** Lo que devuelve `useNavegacionCiclica`, para pasarlo a `Carrusel`. */
export type NavegacionCiclica = ReturnType<typeof useNavegacionCiclica>;
