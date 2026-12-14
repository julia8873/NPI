import { useContext, useEffect, useRef } from "react";
import { GestureLayerContext } from "./GestureLayerContext";
import { LeapContext } from "./LeapContext";
import type {
  CursorPositionListener,
  FingerZoomListener,
  FistListener,
  FloorSelectId,
  FloorSelectListener,
  HorizontalSwipeListener,
  LanguageFingerListener,
  PinchListener,
  SwipeDirection,
  TwoHandSwipeListener,
  TwoHandZoomListener,
  VerticalSwipeDirection,
  VerticalSwipeListener,
  ZoomDirection,
} from "./types";

/**
 * Hook de acceso directo al contexto de Leap Motion y al estado del simulador.
 */
export function useLeap() {
  const ctx = useContext(LeapContext);
  if (!ctx) {
    throw new Error("useLeap debe usarse dentro de un <LeapProvider>");
  }
  return ctx;
}

interface UseGestureTargetOptions {
  id: string;
  onSelect: () => void;
  disabled?: boolean;
  priority?: number;
  selectionMode?: "openPalmHold" | "manteniendo";
  holdMs?: number;
}

/**
 * Hook reutilizable para que cualquier elemento DOM (tarjeta, botón, elemento de lista)
 * responda al hover y se active con puño o con el modo de selección configurado.
 */
export function useGestureTarget<T extends HTMLElement>({
  id,
  onSelect,
  disabled = false,
  priority = 1,
  selectionMode,
  holdMs,
}: UseGestureTargetOptions) {
  const ref = useRef<T | null>(null);
  const { registerTarget, hoveredTargetId, fistProgress } = useLeap();
  const layer = useContext(GestureLayerContext);

  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return registerTarget({
      id,
      element,
      onSelect: () => onSelectRef.current(),
      disabled,
      priority,
      selectionMode,
      holdMs,
      layer,
    });
  }, [id, disabled, priority, selectionMode, holdMs, layer, registerTarget]);

  const isHovered = hoveredTargetId === id && !disabled;
  return { ref, isHovered, fistProgress: isHovered ? fistProgress : 0 };
}

/**
 * Hook reutilizable para reaccionar al gesto "Adiós (3 veces)" desde cualquier pantalla
 * (por ejemplo, para volver al menú principal desde dentro de una sección).
 */
export function useWaveGoodbye(onWave: () => void, enabled = true) {
  const { subscribeWave, waveProgress, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onWaveRef = useRef(onWave);
  useEffect(() => { onWaveRef.current = onWave; }, [onWave]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeWave(() => {
      if (isGestureLayerActive(layer)) onWaveRef.current();
    });
  }, [enabled, subscribeWave, isGestureLayerActive, layer]);

  return { waveProgress };
}

/**
 * Hook reutilizable para escuchar cierres de puño globales en cualquier componente,
 * incluso cuando no hay un objetivo concreto bajo el cursor.
 */
export function useFistListener(onFist: FistListener, enabled = true) {
  const { subscribeFist, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onFistRef = useRef(onFist);
  useEffect(() => { onFistRef.current = onFist; }, [onFist]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeFist((targetId) => {
      if (isGestureLayerActive(layer)) onFistRef.current(targetId);
    });
  }, [enabled, subscribeFist, isGestureLayerActive, layer]);
}

/**
 * Hook reutilizable para escuchar el gesto "Pellizco" (índice + pulgar) desde
 * cualquier pantalla o sección. No tiene acción predeterminada en el menú principal;
 * el equipo puede usarlo para acciones dentro de las vistas de sección.
 *
 * @example
 * usePinch((targetId) => {
 *   console.log("Pellizco detectado sobre:", targetId);
 * });
 */
export function usePinch(onPinch: PinchListener, enabled = true) {
  const { subscribePinch, pinchProgress, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onPinchRef = useRef(onPinch);
  useEffect(() => { onPinchRef.current = onPinch; }, [onPinch]);

  useEffect(() => {
    if (!enabled) return;
    return subscribePinch((targetId) => {
      if (isGestureLayerActive(layer)) onPinchRef.current(targetId);
    });
  }, [enabled, subscribePinch, isGestureLayerActive, layer]);

  return { pinchProgress };
}

/**
 * Hook reutilizable para el gesto "Barrido con dos manos" de navegación de páginas.
 * - `direction = "left"`  → retroceder página / sección anterior.
 * - `direction = "right"` → avanzar página / sección siguiente.
 *
 * @example
 * useTwoHandSwipe((direction) => {
 *   if (direction === "left") irPaginaAnterior();
 *   if (direction === "right") irPaginaSiguiente();
 * });
 */
export function useTwoHandSwipe(
  onSwipe: TwoHandSwipeListener,
  enabled = true,
) {
  const { subscribeSwipe, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onSwipeRef = useRef(onSwipe);
  useEffect(() => { onSwipeRef.current = onSwipe; }, [onSwipe]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeSwipe((direction: SwipeDirection) => {
      if (isGestureLayerActive(layer)) onSwipeRef.current(direction);
    });
  }, [enabled, subscribeSwipe, isGestureLayerActive, layer]);
}

/**
 * Hook reutilizable para el gesto "Zoom con dos manos" (separar = acercar, juntar = alejar).
 */
export function useTwoHandZoom(
  onZoom: TwoHandZoomListener,
  enabled = true,
) {
  const { subscribeZoom, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onZoomRef = useRef(onZoom);
  useEffect(() => { onZoomRef.current = onZoom; }, [onZoom]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeZoom((direction: ZoomDirection) => {
      if (isGestureLayerActive(layer)) onZoomRef.current(direction);
    });
  }, [enabled, subscribeZoom, isGestureLayerActive, layer]);
}

/**
 * Hook reutilizable para el gesto "Swipe vertical con la palma" (subir/bajar planta).
 */
export function useVerticalSwipe(
  onVerticalSwipe: VerticalSwipeListener,
  enabled = true,
) {
  const { subscribeVerticalSwipe, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onSwipeRef = useRef(onVerticalSwipe);
  useEffect(() => { onSwipeRef.current = onVerticalSwipe; }, [onVerticalSwipe]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeVerticalSwipe((direction: VerticalSwipeDirection) => {
      if (isGestureLayerActive(layer)) onSwipeRef.current(direction);
    });
  }, [enabled, subscribeVerticalSwipe, isGestureLayerActive, layer]);
}

/**
 * Hook reutilizable para el gesto "Swipe horizontal con una palma"
 * (pasar al profesor/asignatura anterior o siguiente).
 */
export function useHorizontalSwipe(
  onHorizontalSwipe: HorizontalSwipeListener,
  enabled = true,
) {
  const { subscribeHorizontalSwipe, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onSwipeRef = useRef(onHorizontalSwipe);
  useEffect(() => { onSwipeRef.current = onHorizontalSwipe; }, [onHorizontalSwipe]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeHorizontalSwipe((direction: SwipeDirection) => {
      if (isGestureLayerActive(layer)) onSwipeRef.current(direction);
    });
  }, [enabled, subscribeHorizontalSwipe, isGestureLayerActive, layer]);
}

/**
 * Hook para seleccionar planta manteniendo una combinación de dedos en el selector de plantas.
 */
export function useFloorSelect(
  onFloorSelect: FloorSelectListener,
  enabled = true,
) {
  const { subscribeFloorSelect, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onSelectRef = useRef(onFloorSelect);
  useEffect(() => { onSelectRef.current = onFloorSelect; }, [onFloorSelect]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeFloorSelect((floorId: FloorSelectId) => {
      if (isGestureLayerActive(layer)) onSelectRef.current(floorId);
    });
  }, [enabled, subscribeFloorSelect, isGestureLayerActive, layer]);
}

/**
 * Hook para ajustar el zoom del mapa manteniendo de 1 a 5 dedos extendidos.
 */
export function useFingerZoom(
  onFingerZoom: FingerZoomListener,
  enabled = true,
) {
  const { subscribeFingerZoom, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onZoomRef = useRef(onFingerZoom);
  useEffect(() => { onZoomRef.current = onFingerZoom; }, [onFingerZoom]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeFingerZoom((fingers: number) => {
      if (isGestureLayerActive(layer)) onZoomRef.current(fingers);
    });
  }, [enabled, subscribeFingerZoom, isGestureLayerActive, layer]);
}

/** Cambia el idioma manteniendo quietos 1 o 2 dedos. */
export function useLanguageFinger(
  onLanguageFinger: LanguageFingerListener,
  enabled = true,
) {
  const { subscribeLanguageFinger, isGestureLayerActive } = useLeap();
  const layer = useContext(GestureLayerContext);
  const onLanguageRef = useRef(onLanguageFinger);
  useEffect(() => { onLanguageRef.current = onLanguageFinger; }, [onLanguageFinger]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeLanguageFinger((fingers) => {
      if (isGestureLayerActive(layer)) onLanguageRef.current(fingers);
    });
  }, [enabled, subscribeLanguageFinger, isGestureLayerActive, layer]);
}

/**
 * Hook reutilizable para suscribirse a la posición suavizada (px) del cursor
 * a 60+ FPS sin provocar re-renders en el proveedor (ideal para la ruleta de cursos).
 */
export function useCursorPosition(
  onMove: CursorPositionListener,
  enabled = true,
) {
  const { subscribeCursor } = useLeap();
  const onMoveRef = useRef(onMove);
  useEffect(() => { onMoveRef.current = onMove; }, [onMove]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeCursor((pos) => onMoveRef.current(pos));
  }, [enabled, subscribeCursor]);
}
