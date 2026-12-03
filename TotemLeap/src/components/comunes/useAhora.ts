import { useEffect, useState } from "react";

/**
 * Hora actual que se refresca sola cada `cadaMs` (por defecto, cada minuto): para que horas pasadas,
 * horarios y ocupación no se queden congelados mientras alguien usa el tótem sin salir de la sección.
 */
export function useAhora(cadaMs = 60_000): Date {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(new Date()), cadaMs);
    return () => window.clearInterval(intervalo);
  }, [cadaMs]);
  return ahora;
}
