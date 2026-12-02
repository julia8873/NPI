/** Tarjeta Universitaria leída por el lector del tótem. */
export interface Tui {
  /** UID de la tarjeta tal como lo escribe el lector (hex en mayúsculas). */
  numero: string;
  titular: string;
}

/**
 * TUIs que el tótem reconoce (no hay backend). Para probar con una tarjeta real,
 * añadir aquí su UID: cualquier otro número da "TUI no reconocida".
 */
export const TUIS_REGISTRADAS: readonly Tui[] = [
  { numero: "04A1B2C3D4E5F6", titular: "Lucía Fernández Ortega" },
  { numero: "0412345678ABCD", titular: "Daniel Romero Gil" },
];

/** TUI que inyecta la simulación (tecla T o botón "Simular TUI"). */
export const TUI_SIMULADA = TUIS_REGISTRADAS[0];

/** Busca la TUI con ese UID entre las registradas. */
export function buscarTui(numero: string): Tui | null {
  return TUIS_REGISTRADAS.find((tui) => tui.numero === numero) ?? null;
}
