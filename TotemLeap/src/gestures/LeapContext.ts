import { createContext, type RefObject } from "react";
import type {
  CursorPositionListener,
  FingerZoomListener,
  FistListener,
  FloorSelectListener,
  GestureTargetEntry,
  HorizontalSwipeListener,
  LanguageFingerListener,
  LeapTelemetry,
  PinchListener,
  SwipeDirection,
  TwoHandSwipeListener,
  TwoHandZoomListener,
  VerticalSwipeListener,
  WaveListener,
  ZoomDirection,
} from "./types";

/** Estado y operaciones compartidas por el proveedor de gestos Leap Motion. */
export interface LeapContextValue {
  connected: boolean;
  handsCount: number;
  handActive: boolean;
  hoveredTargetId: string | null;

  // Progreso en tiempo real de cada gesto (0..1 ó 0..N)
  fistProgress: number;
  /** Progreso (0..1) del temporizador del botón o la fila señalada; lo pinta el cursor. */
  pointProgress: number;
  /** Si está activo el modo de selección con pulgar e índice extendidos. */
  pointing: boolean;
  /** Dedos que el Leap ve estirados (pulgar..meñique) y si cuenta como señalar (diagnóstico). */
  diagnostico: { dedos: boolean[]; senala: boolean };
  pinchProgress: number;
  waveProgress: number;

  /** Último gesto discreto reconocido (para efectos de retroalimentación visual). */
  lastGestureFeedback:
    | "fist"
    | "pinch"
    | "wave"
    | "swipe"
    | "swipe-up"
    | "swipe-down"
    | "zoom"
    | null;

  telemetry: LeapTelemetry;
  cursorRef: RefObject<HTMLDivElement | null>;

  simulatorEnabled: boolean;
  setSimulatorEnabled: (enabled: boolean) => void;
  setMapGesturesOnly: (enabled: boolean) => void;
  floorSelectorLocked: boolean;
  mapLocked: boolean;

  // Registro de objetivos gestuales
  registerTarget: (entry: GestureTargetEntry) => () => void;
  /** Abre una capa de gestos (la usa `GestureLayer`); devuelve la función que la cierra. */
  openGestureLayer: (layer: number) => () => void;
  /** Si los gestos de esa capa deben atenderse ahora (no hay un modal más arriba). */
  isGestureLayerActive: (layer: number) => boolean;

  // Suscripciones a gestos globales
  subscribeWave: (listener: WaveListener) => () => void;
  subscribeFist: (listener: FistListener) => () => void;
  subscribePinch: (listener: PinchListener) => () => void;
  subscribeSwipe: (listener: TwoHandSwipeListener) => () => void;
  subscribeZoom: (listener: TwoHandZoomListener) => () => void;
  subscribeVerticalSwipe: (listener: VerticalSwipeListener) => () => void;
  subscribeHorizontalSwipe: (listener: HorizontalSwipeListener) => () => void;
  subscribeFloorSelect: (listener: FloorSelectListener) => () => void;
  subscribeFingerZoom: (listener: FingerZoomListener) => () => void;
  subscribeLanguageFinger: (listener: LanguageFingerListener) => () => void;
  subscribeCursor: (listener: CursorPositionListener) => () => void;

  // Disparadores del simulador de gestos
  triggerSimulatedFist: () => void;
  setSimulatedFistHold: (holding: boolean) => void;
  triggerSimulatedWave: () => void;
  triggerSimulatedPinch: () => void;
  triggerSimulatedSwipe: (direction: SwipeDirection) => void;
  triggerSimulatedHorizontalSwipe: (direction: SwipeDirection) => void;
  triggerSimulatedZoom: (direction: ZoomDirection) => void;
}

/** Contexto React que distribuye el estado del sensor y el registro de objetivos gestuales. */
export const LeapContext = createContext<LeapContextValue | null>(null);
