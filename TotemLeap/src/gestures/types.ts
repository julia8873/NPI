/** Mano detectada por el servicio WebSocket de Leap Motion (formato v6.json). */
export interface LeapHand {
  id: number;
  type: "left" | "right";
  /** Posición de la palma [X, Y, Z] en milímetros respecto al sensor. */
  palmPosition: [number, number, number];
  /** Velocidad de la palma [vX, vY, vZ] en mm/s. */
  palmVelocity: [number, number, number];
  /** Vector normal de la palma [nX, nY, nZ] (nY > 0 indica palma hacia arriba). */
  palmNormal?: [number, number, number];
  /** Intensidad del gesto de pinza (0 = abierta, 1 = cerrada). */
  pinchStrength: number;
  /** Intensidad del gesto de puño (0 = mano abierta, 1 = puño cerrado). */
  grabStrength: number;
}

/** Dedo o herramienta detectada por Leap Motion (v6.json). */
export interface LeapPointable {
  id: number;
  handId: number;
  /** 0 = pulgar, 1 = índice, 2 = medio, 3 = anular, 4 = meñique. */
  type?: number;
  extended: boolean;
  /** Posición de la punta del dedo [X, Y, Z] en milímetros. */
  tipPosition?: [number, number, number];
  /** Posición estabilizada de la punta del dedo [X, Y, Z] en milímetros. */
  stabilizedTipPosition?: [number, number, number];
  /** Vector dirección unitario [dx, dy, dz]. */
  direction?: [number, number, number];
}

/** Frame enviado por Leap Motion en cada muestreo. */
export interface LeapFrame {
  hands?: LeapHand[];
  pointables?: LeapPointable[];
}

/** Resumen de telemetría de la mano principal para depuración o diagnóstico. */
export interface LeapTelemetry {
  x: number;
  y: number;
  z: number;
  pinch: number;
  grab: number;
  vx: number;
  vy: number;
  palmUp: boolean;
  indexHorizontal: boolean;
}

/** Elemento interactivo registrado para responder a hover de mano y selección por puño. */
export interface GestureTargetEntry {
  id: string;
  element: HTMLElement;
  onSelect: () => void;
  disabled: boolean;
  priority: number;
  /**
   * Selección alternativa: "openPalmHold" = mantener la palma abierta (marcadores del mapa);
   * "manteniendo" = el propio botón mide cuánto se señala (ConfirmarManteniendo), el núcleo no lo pulsa.
   */
  selectionMode?: "openPalmHold" | "manteniendo";
  /** Tiempo personalizado (ms) manteniendo el dedo señalando para confirmar (si se omite, usa el general). */
  holdMs?: number;
  /** Capa de gestos del objetivo (ver `GestureLayer`); 0 si no está en un modal. */
  layer?: number;
}

/** Callback disparado al completar el gesto "Adiós (3 veces)". */
export type WaveListener = () => void;

/** Callback disparado al cerrar el puño (recibe el id del objetivo bajo el cursor, si existe). */
export type FistListener = (hoveredTargetId: string | null) => void;

/**
 * Callback disparado al detectar un pellizco (índice + pulgar).
 * Recibe el id del objetivo bajo el cursor, si existe.
 * No está conectado a ninguna acción por defecto; disponible para que el equipo lo use.
 */
export type PinchListener = (hoveredTargetId: string | null) => void;

/**
 * Dirección del barrido detectado con dos manos.
 * - `"left"`:  ambas manos se desplazan hacia la izquierda  → retroceder página.
 * - `"right"`: ambas manos se desplazan hacia la derecha     → avanzar página.
 */
export type SwipeDirection = "left" | "right";

/**
 * Callback disparado al detectar un barrido simultáneo con dos manos.
 * Recibe la dirección del barrido.
 */
export type TwoHandSwipeListener = (direction: SwipeDirection) => void;

/**
 * Dirección del zoom detectado separando o juntando las dos manos abiertas.
 * - `"in"`:  separar ambas manos → acercar zoom.
 * - `"out"`: juntar ambas manos  → alejar zoom.
 */
export type ZoomDirection = "in" | "out";

/** Callback disparado al detectar zoom con dos manos. */
export type TwoHandZoomListener = (direction: ZoomDirection) => void;

/** Dirección del swipe vertical con la palma ("up" = subir planta, "down" = bajar planta). */
export type VerticalSwipeDirection = "up" | "down";

/** Callback disparado al detectar un swipe vertical con la palma. */
export type VerticalSwipeListener = (direction: VerticalSwipeDirection) => void;

/** Callback disparado al detectar un swipe horizontal con una sola palma ("left" | "right"). */
export type HorizontalSwipeListener = (direction: SwipeDirection) => void;

/** Identificador de planta seleccionable por gestos. */
export type FloorSelectId =
  | "sotano"
  | "planta0"
  | "planta1"
  | "planta2"
  | "planta3"
  | "planta4"
  | "planta5";

/** Callback disparado al seleccionar planta por combinación de dedos. */
export type FloorSelectListener = (floorId: FloorSelectId) => void;

/** Callback disparado al fijar el nivel de zoom con 1–5 dedos en el mapa. */
export type FingerZoomListener = (fingers: number) => void;

/** Callback disparado al mantener 1 o 2 dedos quietos para cambiar el idioma. */
export type LanguageFingerListener = (fingers: 1 | 2) => void;

/** Callback que recibe la posición suavizada (px) del cursor en tiempo real (60+ FPS). */
export type CursorPositionListener = (pos: { x: number; y: number }) => void;
