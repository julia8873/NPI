import type { Texto } from "./actividades";

/**
 * Comedor universitario de la ETSIIT (Campus Aynadamar), por Miguel.
 * Abre de lunes a viernes de 13:00 a 15:30 (horario del Servicio de Comedores de la UGR).
 */

export type TipoMenu = "normal" | "vegetariano";
export const TIPOS_MENU: TipoMenu[] = ["normal", "vegetariano"];

export interface Menu {
  primero: Texto;
  segundo: Texto;
  postre: Texto;
}

export interface DiaComedor {
  /** 1 = lunes … 5 = viernes (como Date.getDay()). */
  diaSemana: number;
  normal: Menu;
  vegetariano: Menu;
}

/** Apertura y cierre en minutos desde medianoche. */
export const APERTURA_MIN = 13 * 60;
export const CIERRE_MIN = 15 * 60 + 30;
export const PRECIO_MENU = "3,50 €";
/** Id del marcador del comedor en el mapa de Julia (mapData.ts). */
export const ID_MAPA_COMEDOR = "comedor";

export const MENU_SEMANAL: DiaComedor[] = [
  {
    diaSemana: 1,
    normal: {
      primero: { es: "Lentejas estofadas", en: "Lentil stew" },
      segundo: {
        es: "Pollo asado con patatas",
        en: "Roast chicken with potatoes",
      },
      postre: { es: "Naranja", en: "Orange" },
    },
    vegetariano: {
      primero: { es: "Lentejas con verduras", en: "Lentils with vegetables" },
      segundo: {
        es: "Tortilla de patatas con ensalada",
        en: "Spanish omelette with salad",
      },
      postre: { es: "Naranja", en: "Orange" },
    },
  },
  {
    diaSemana: 2,
    normal: {
      primero: { es: "Ensalada mixta", en: "Mixed salad" },
      segundo: {
        es: "Albóndigas en salsa con arroz",
        en: "Meatballs in sauce with rice",
      },
      postre: { es: "Natillas", en: "Custard" },
    },
    vegetariano: {
      primero: { es: "Ensalada mixta", en: "Mixed salad" },
      segundo: {
        es: "Albóndigas de garbanzos con arroz",
        en: "Chickpea balls with rice",
      },
      postre: { es: "Natillas", en: "Custard" },
    },
  },
  {
    diaSemana: 3,
    normal: {
      primero: { es: "Sopa de picadillo", en: "Spanish chicken soup" },
      segundo: {
        es: "Merluza a la plancha con verduras",
        en: "Grilled hake with vegetables",
      },
      postre: { es: "Yogur", en: "Yoghurt" },
    },
    vegetariano: {
      primero: { es: "Crema de calabaza", en: "Pumpkin soup" },
      segundo: {
        es: "Berenjenas rellenas gratinadas",
        en: "Baked stuffed aubergines",
      },
      postre: { es: "Yogur", en: "Yoghurt" },
    },
  },
  {
    diaSemana: 4,
    normal: {
      primero: { es: "Macarrones con tomate", en: "Macaroni with tomato" },
      segundo: {
        es: "Filete de cerdo con pimientos",
        en: "Pork steak with peppers",
      },
      postre: { es: "Manzana", en: "Apple" },
    },
    vegetariano: {
      primero: { es: "Macarrones con tomate", en: "Macaroni with tomato" },
      segundo: {
        es: "Revuelto de setas y espárragos",
        en: "Scrambled eggs with mushrooms and asparagus",
      },
      postre: { es: "Manzana", en: "Apple" },
    },
  },
  {
    diaSemana: 5,
    normal: {
      primero: { es: "Paella de marisco", en: "Seafood paella" },
      segundo: {
        es: "Pescado rebozado con ensalada",
        en: "Battered fish with salad",
      },
      postre: { es: "Flan", en: "Crème caramel" },
    },
    vegetariano: {
      primero: { es: "Paella de verduras", en: "Vegetable paella" },
      segundo: {
        es: "Hamburguesa vegetal con ensalada",
        en: "Veggie burger with salad",
      },
      postre: { es: "Flan", en: "Crème caramel" },
    },
  },
];

/** Índice del día que se enseña al entrar: hoy, o el lunes si es fin de semana. */
export function indiceDiaInicial(hoy = new Date()): number {
  const i = MENU_SEMANAL.findIndex((m) => m.diaSemana === hoy.getDay());
  return i >= 0 ? i : 0;
}

export type EstadoComedor =
  | { tipo: "abierto"; cierraEn: number }
  | { tipo: "antes"; abreEn: number }
  | { tipo: "cerradoHoy" }
  /** Sábado, domingo o viernes tras el cierre. */
  | { tipo: "finde" };

/** Si el comedor está abierto ahora; los minutos que faltan sirven para avisar "cierra en 20 min". */
export function estadoComedor(ahora: Date): EstadoComedor {
  const dia = ahora.getDay();
  if (dia === 0 || dia === 6) return { tipo: "finde" };
  const min = ahora.getHours() * 60 + ahora.getMinutes();
  if (min < APERTURA_MIN) return { tipo: "antes", abreEn: APERTURA_MIN - min };
  if (min < CIERRE_MIN) return { tipo: "abierto", cierraEn: CIERRE_MIN - min };
  // El viernes por la tarde ya no abre hasta el lunes
  return dia === 5 ? { tipo: "finde" } : { tipo: "cerradoHoy" };
}
