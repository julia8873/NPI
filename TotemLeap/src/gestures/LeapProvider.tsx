import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  FistDetector,
  HorizontalSwipeDetector,
  PinchDetector,
  TwoHandSwipeDetector,
  TwoHandZoomDetector,
  VerticalSwipeDetector,
  WaveGoodbyeDetector,
  mapLeapToScreen,
  type ScreenPoint,
} from "./detectors";
import { LeapContext, type LeapContextValue } from "./LeapContext";
import type {
  CursorPositionListener,
  FistListener,
  GestureTargetEntry,
  HorizontalSwipeListener,
  LeapFrame,
  LeapTelemetry,
  PinchListener,
  SwipeDirection,
  TwoHandSwipeListener,
  TwoHandZoomListener,
  VerticalSwipeDirection,
  VerticalSwipeListener,
  WaveListener,
  ZoomDirection,
} from "./types";

const LEAP_WS_URL = "ws://127.0.0.1:6437/v6.json";

const INITIAL_TELEMETRY: LeapTelemetry = {
  x: 0,
  y: 0,
  z: 0,
  pinch: 0,
  grab: 0,
  vx: 0,
  indexHorizontal: false,
};

/**
 * Proveedor global de interacción gestual con Leap Motion.
 * Gestiona la conexión WebSocket, el cursor suavizado a 60+ FPS,
 * la detección de hover sobre objetivos registrados y los cuatro gestos:
 *   1. Cerrar puño     → seleccionar elemento
 *   2. Pellizco        → disponible para el equipo (sin acción predeterminada)
 *   3. Adiós ×3        → volver al menú principal
 *   4. Barrido 2 manos → retroceder / avanzar página
 */
export function LeapProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [handsCount, setHandsCount] = useState(0);
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [fistProgress, setFistProgress] = useState(0);
  const [pinchProgress, setPinchProgress] = useState(0);
  const [waveProgress, setWaveProgress] = useState(0);
  const [lastGestureFeedback, setLastGestureFeedback] = useState<
    "fist" | "pinch" | "wave" | "swipe" | "zoom" | null
  >(null);
  const [telemetry, setTelemetry] = useState<LeapTelemetry>(INITIAL_TELEMETRY);
  const [simulatorEnabled, setSimulatorEnabled] = useState(false);

  const mapGesturesOnlyRef = useRef(false);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetsRef = useRef<Map<string, GestureTargetEntry>>(new Map());
  const waveListenersRef = useRef<Set<WaveListener>>(new Set());
  const fistListenersRef = useRef<Set<FistListener>>(new Set());
  const pinchListenersRef = useRef<Set<PinchListener>>(new Set());
  const swipeListenersRef = useRef<Set<TwoHandSwipeListener>>(new Set());
  const zoomListenersRef = useRef<Set<TwoHandZoomListener>>(new Set());
  const verticalSwipeListenersRef = useRef<Set<VerticalSwipeListener>>(new Set());
  const horizontalSwipeListenersRef = useRef<Set<HorizontalSwipeListener>>(new Set());
  const cursorListenersRef = useRef<Set<CursorPositionListener>>(new Set());
  // Capas de gestos abiertas (modales); solo la más alta recibe gestos
  const openLayersRef = useRef<number[]>([]);
  const isGestureLayerActive = useCallback(
    (layer: number) => layer >= Math.max(0, ...openLayersRef.current),
    [],
  );

  const smoothedPosRef = useRef<ScreenPoint>({
    x: typeof window !== "undefined" ? window.innerWidth / 2 : 500,
    y: typeof window !== "undefined" ? window.innerHeight / 2 : 500,
  });
  const hoveredIdRef = useRef<string | null>(null);
  const lastFistBucketRef = useRef(0);
  const lastPinchBucketRef = useRef(0);
  const lastWaveProgressRef = useRef(0);
  const lastTelemetryUpdateRef = useRef(0);
  const lastIndexHorizontalRef = useRef(false);
  const feedbackTimerRef = useRef<number | undefined>(undefined);

  // Instancias de los detectores (viven durante todo el ciclo de vida del proveedor)
  const fistDetectorRef = useRef(new FistDetector());
  const pinchDetectorRef = useRef(new PinchDetector());
  const waveDetectorRef = useRef(new WaveGoodbyeDetector());
  const swipeDetectorRef = useRef(new TwoHandSwipeDetector());
  const zoomDetectorRef = useRef(new TwoHandZoomDetector());
  const verticalSwipeDetectorRef = useRef(new VerticalSwipeDetector());
  const horizontalSwipeDetectorRef = useRef(new HorizontalSwipeDetector());

  // Muestra un destello visual breve cuando se reconoce un gesto discreto
  const flashGesture = useCallback(
    (kind: "fist" | "pinch" | "wave" | "swipe" | "zoom") => {
      setLastGestureFeedback(kind);
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setLastGestureFeedback(null);
      }, 650);
    },
    [],
  );

  // Comprueba qué elemento registrado está bajo las coordenadas (cx, cy) del cursor
  const hitTestTargets = useCallback(
    (cx: number, cy: number): string | null => {
      let matched: GestureTargetEntry | null = null;
      for (const entry of targetsRef.current.values()) {
        if (entry.disabled || !isGestureLayerActive(entry.layer ?? 0)) continue;
        const rect = entry.element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const inside =
          cx >= rect.left &&
          cx <= rect.right &&
          cy >= rect.top &&
          cy <= rect.bottom;
        if (inside && (!matched || entry.priority >= matched.priority)) {
          matched = entry;
        }
      }
      return matched ? matched.id : null;
    },
    [isGestureLayerActive],
  );

  // Solo actualiza el estado de React cuando cambia el elemento bajo el cursor
  const updateHoveredTarget = useCallback((nextId: string | null) => {
    if (hoveredIdRef.current !== nextId) {
      hoveredIdRef.current = nextId;
      setHoveredTargetId(nextId);
    }
  }, []);

  // Ejecuta la acción del elemento señalado al detectar "Cerrar puño"
  const fireFistSelection = useCallback(() => {
    const currentId = hoveredIdRef.current;
    flashGesture("fist");
    if (currentId) {
      const target = targetsRef.current.get(currentId);
      if (target && !target.disabled && isGestureLayerActive(target.layer ?? 0)) target.onSelect();
    }
    for (const listener of fistListenersRef.current) listener(currentId);
  }, [flashGesture, isGestureLayerActive]);

  // Notifica a los listeners suscritos que se ha detectado un pellizco
  const firePinch = useCallback(() => {
    const currentId = hoveredIdRef.current;
    flashGesture("pinch");
    for (const listener of pinchListenersRef.current) listener(currentId);
  }, [flashGesture]);

  // Notifica a las vistas suscritas que se ha completado el gesto "Adiós ×3"
  const fireWaveGoodbye = useCallback(() => {
    flashGesture("wave");
    lastWaveProgressRef.current = 0;
    setWaveProgress(0);
    for (const listener of waveListenersRef.current) listener();
  }, [flashGesture]);

  // Notifica a los listeners suscritos que se ha detectado un barrido con dos manos
  const fireTwoHandSwipe = useCallback(
    (direction: SwipeDirection) => {
      flashGesture("swipe");
      for (const listener of swipeListenersRef.current) listener(direction);
    },
    [flashGesture],
  );

  // Notifica a los listeners suscritos que se ha detectado zoom con dos manos
  const fireTwoHandZoom = useCallback(
    (direction: ZoomDirection) => {
      flashGesture("zoom");
      for (const listener of zoomListenersRef.current) listener(direction);
    },
    [flashGesture],
  );

  // Notifica a los listeners suscritos que se ha detectado swipe vertical con la palma
  const fireVerticalSwipe = useCallback(
    (direction: VerticalSwipeDirection) => {
      flashGesture("swipe");
      for (const listener of verticalSwipeListenersRef.current) listener(direction);
    },
    [flashGesture],
  );

  // Notifica a los listeners suscritos que se ha detectado swipe horizontal con una palma
  const fireHorizontalSwipe = useCallback(
    (direction: SwipeDirection) => {
      flashGesture("swipe");
      for (const listener of horizontalSwipeListenersRef.current) listener(direction);
    },
    [flashGesture],
  );

  // ─── Conexión WebSocket con reconexión automática ─────────────────────────
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | undefined;
    let unmounted = false;

    const connect = () => {
      if (unmounted) return;
      try {
        ws = new WebSocket(LEAP_WS_URL);
      } catch {
        reconnectTimer = window.setTimeout(connect, 2500);
        return;
      }

      ws.onopen = () => {
        if (unmounted) return;
        setConnected(true);
        // Permite recibir datos aunque la ventana no tenga el foco activo
        ws?.send(JSON.stringify({ background: true }));
      };

      ws.onclose = () => {
        if (unmounted) return;
        setConnected(false);
        setHandsCount(0);
        if (!simulatorEnabled) updateHoveredTarget(null);
        reconnectTimer = window.setTimeout(connect, 2500);
      };

      ws.onerror = () => ws?.close();

      ws.onmessage = (event) => {
        const frame: LeapFrame = JSON.parse(event.data);
        const hands = frame.hands ?? [];
        const count = hands.length;
        setHandsCount(count);

        // Sin manos: reiniciar todos los detectores
        if (count === 0) {
          fistDetectorRef.current.reset();
          pinchDetectorRef.current.reset();
          waveDetectorRef.current.resetSequence();
          swipeDetectorRef.current.reset();
          horizontalSwipeDetectorRef.current.reset();
          if (!simulatorEnabled) updateHoveredTarget(null);
          if (lastFistBucketRef.current !== 0) { lastFistBucketRef.current = 0; setFistProgress(0); }
          if (lastPinchBucketRef.current !== 0) { lastPinchBucketRef.current = 0; setPinchProgress(0); }
          if (lastWaveProgressRef.current !== 0) { lastWaveProgressRef.current = 0; setWaveProgress(0); }
          return;
        }

        const hand = hands[0];
        const now = performance.now();

        // Comprueba si en el mapa el usuario tiene SOLO el dedo índice extendido (sin importar ángulo)
        const handPointables = (frame.pointables ?? []).filter(
          (p) => p.handId === hand.id,
        );
        const extendedNonThumb = handPointables.filter(
          (p) =>
            (p.type === 1 || p.type === 2 || p.type === 3 || p.type === 4) &&
            p.extended,
        );
        const onlyIndexExtended =
          count === 1 &&
          extendedNonThumb.length === 1 &&
          extendedNonThumb[0].type === 1;

        const cursorOverMap = Boolean(
          document
            .elementFromPoint(smoothedPosRef.current.x, smoothedPosRef.current.y)
            ?.closest(".map-plan-card"),
        );

        const indexHorizontal = Boolean(
          mapGesturesOnlyRef.current &&
            onlyIndexExtended &&
            (lastIndexHorizontalRef.current || cursorOverMap),
        );

        // 1. Mueve el cursor virtual (en modo dedo índice se centra siempre en medio)
        const nextPos = indexHorizontal
          ? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
          : mapLeapToScreen(
              hand.palmPosition,
              smoothedPosRef.current,
              window.innerWidth,
              window.innerHeight,
            );
        smoothedPosRef.current = nextPos;
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${nextPos.x}px, ${nextPos.y}px, 0)`;
        }
        for (const listener of cursorListenersRef.current) listener(nextPos);

        // 2. Comprueba colisión (hover) con los elementos interactivos registrados
        const hitId = indexHorizontal ? null : hitTestTargets(nextPos.x, nextPos.y);
        updateHoveredTarget(hitId);

        // Si hay 2 o más manos, solo evaluamos gestos bimanuales para evitar falsos positivos
        if (count >= 2) {
          fistDetectorRef.current.reset();
          pinchDetectorRef.current.reset();
          waveDetectorRef.current.resetSequence();
          verticalSwipeDetectorRef.current.reset();
          horizontalSwipeDetectorRef.current.reset();
          if (lastFistBucketRef.current !== 0) {
            lastFistBucketRef.current = 0;
            setFistProgress(0);
          }
          if (lastPinchBucketRef.current !== 0) {
            lastPinchBucketRef.current = 0;
            setPinchProgress(0);
          }
          if (lastWaveProgressRef.current !== 0) {
            lastWaveProgressRef.current = 0;
            setWaveProgress(0);
          }

          if (count === 2) {
            if (mapGesturesOnlyRef.current) {
              swipeDetectorRef.current.reset();
              const zoom = zoomDetectorRef.current.update(hands[0], hands[1], now);
              if (zoom.triggered && zoom.direction) {
                fireTwoHandZoom(zoom.direction);
              }
            } else {
              zoomDetectorRef.current.reset();
              const swipe = swipeDetectorRef.current.update(hands[0], hands[1], now);
              if (swipe.triggered && swipe.direction) {
                fireTwoHandSwipe(swipe.direction);
              }
            }
          } else {
            swipeDetectorRef.current.reset();
            zoomDetectorRef.current.reset();
          }
        } else {
          swipeDetectorRef.current.reset();
          zoomDetectorRef.current.reset();

          // 3. Detección del gesto "Cerrar puño" (para seleccionar elementos en toda la app)
          const fist = fistDetectorRef.current.update(hand.grabStrength, now);
          const fistBucket = Math.round(fist.progress * 20) / 20;
          if (fistBucket !== lastFistBucketRef.current) {
            lastFistBucketRef.current = fistBucket;
            setFistProgress(fistBucket);
          }
          if (fist.triggered) fireFistSelection();

          // 4. Detección del gesto "Pellizco / Pinza" (deshabilitado en el mapa)
          if (mapGesturesOnlyRef.current) {
            pinchDetectorRef.current.reset();
            if (lastPinchBucketRef.current !== 0) {
              lastPinchBucketRef.current = 0;
              setPinchProgress(0);
            }
          } else {
            const pinch = pinchDetectorRef.current.update(
              hand.pinchStrength,
              now,
              hand.grabStrength,
            );
            const pinchBucket = Math.round(pinch.progress * 20) / 20;
            if (pinchBucket !== lastPinchBucketRef.current) {
              lastPinchBucketRef.current = pinchBucket;
              setPinchProgress(pinchBucket);
            }
            if (pinch.triggered) firePinch();
          }

          // 5. Detección del gesto "Adiós ×3" (mano principal)
          const wave = waveDetectorRef.current.update(
            hand.palmPosition,
            hand.palmVelocity,
            hand.grabStrength,
            now,
          );
          if (wave.triggered) {
            fireWaveGoodbye();
          } else if (wave.progress !== lastWaveProgressRef.current) {
            lastWaveProgressRef.current = wave.progress;
            setWaveProgress(wave.progress);
          }

          // 5b. Swipe vertical con la palma (subir / bajar planta o filtro)
          const vSwipe = verticalSwipeDetectorRef.current.update(
            hand.palmVelocity,
            hand.grabStrength,
            now,
          );
          if (vSwipe.triggered && vSwipe.direction) {
            fireVerticalSwipe(vSwipe.direction);
          }

          // 5c. Swipe horizontal con una palma (deshabilitado en el mapa)
          if (!mapGesturesOnlyRef.current) {
            const hSwipe = horizontalSwipeDetectorRef.current.update(
              hand.palmVelocity,
              hand.grabStrength,
              now,
            );
            if (hSwipe.triggered && hSwipe.direction) {
              fireHorizontalSwipe(hSwipe.direction);
            }
          } else {
            horizontalSwipeDetectorRef.current.reset();
          }
        }

        // 7. Actualización de telemetría (inmediata si cambia indexHorizontal, si no cada 70 ms)
        if (
          indexHorizontal !== lastIndexHorizontalRef.current ||
          now - lastTelemetryUpdateRef.current > 70
        ) {
          lastIndexHorizontalRef.current = indexHorizontal;
          lastTelemetryUpdateRef.current = now;
          setTelemetry({
            x: Math.round(hand.palmPosition[0]),
            y: Math.round(hand.palmPosition[1]),
            z: Math.round(hand.palmPosition[2]),
            pinch: Number(hand.pinchStrength.toFixed(2)),
            grab: Number(hand.grabStrength.toFixed(2)),
            vx: Math.round(hand.palmVelocity[0]),
            indexHorizontal,
          });
        }
      };
    };

    connect();
    return () => {
      unmounted = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [
    fireFistSelection,
    fireHorizontalSwipe,
    firePinch,
    fireTwoHandSwipe,
    fireTwoHandZoom,
    fireVerticalSwipe,
    fireWaveGoodbye,
    hitTestTargets,
    simulatorEnabled,
    updateHoveredTarget,
  ]);

  // ─── Modo simulación: ratón para mover cursor, teclado F/W/P/←/→/↑/↓ ────
  useEffect(() => {
    if (!simulatorEnabled) {
      if (handsCount === 0) updateHoveredTarget(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const nextPos = { x: e.clientX, y: e.clientY };
      smoothedPosRef.current = nextPos;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      for (const listener of cursorListenersRef.current) listener(nextPos);
      updateHoveredTarget(hitTestTargets(e.clientX, e.clientY));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      switch (e.key.toLowerCase()) {
        case "f": fireFistSelection(); break;
        case "w": fireWaveGoodbye(); break;
        case "p":
          if (!mapGesturesOnlyRef.current) firePinch();
          break;
        case "a":
          if (!mapGesturesOnlyRef.current) fireHorizontalSwipe("left");
          break;
        case "d":
          if (!mapGesturesOnlyRef.current) fireHorizontalSwipe("right");
          break;
        case "arrowleft":
          if (!mapGesturesOnlyRef.current) fireTwoHandSwipe("left");
          break;
        case "arrowright":
          if (!mapGesturesOnlyRef.current) fireTwoHandSwipe("right");
          break;
        case "arrowup": fireVerticalSwipe("up"); break;
        case "arrowdown": fireVerticalSwipe("down"); break;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    fireFistSelection,
    fireHorizontalSwipe,
    firePinch,
    fireTwoHandSwipe,
    fireVerticalSwipe,
    fireWaveGoodbye,
    handsCount,
    hitTestTargets,
    simulatorEnabled,
    updateHoveredTarget,
  ]);

  // ─── API pública del proveedor ────────────────────────────────────────────

  const registerTarget = useCallback((entry: GestureTargetEntry) => {
    targetsRef.current.set(entry.id, entry);
    return () => {
      targetsRef.current.delete(entry.id);
      if (hoveredIdRef.current === entry.id) {
        hoveredIdRef.current = null;
        setHoveredTargetId(null);
      }
    };
  }, []);

  const openGestureLayer = useCallback((layer: number) => {
    openLayersRef.current.push(layer);
    // El objetivo que estaba bajo el cursor queda detrás del modal
    updateHoveredTarget(null);
    return () => {
      const index = openLayersRef.current.indexOf(layer);
      if (index >= 0) openLayersRef.current.splice(index, 1);
    };
  }, [updateHoveredTarget]);

  const subscribeWave = useCallback((listener: WaveListener) => {
    waveListenersRef.current.add(listener);
    return () => { waveListenersRef.current.delete(listener); };
  }, []);

  const subscribeFist = useCallback((listener: FistListener) => {
    fistListenersRef.current.add(listener);
    return () => { fistListenersRef.current.delete(listener); };
  }, []);

  const subscribePinch = useCallback((listener: PinchListener) => {
    pinchListenersRef.current.add(listener);
    return () => { pinchListenersRef.current.delete(listener); };
  }, []);

  const subscribeSwipe = useCallback((listener: TwoHandSwipeListener) => {
    swipeListenersRef.current.add(listener);
    return () => { swipeListenersRef.current.delete(listener); };
  }, []);

  const subscribeZoom = useCallback((listener: TwoHandZoomListener) => {
    zoomListenersRef.current.add(listener);
    return () => { zoomListenersRef.current.delete(listener); };
  }, []);

  const setMapGesturesOnly = useCallback((enabled: boolean) => {
    mapGesturesOnlyRef.current = enabled;
    fistDetectorRef.current.reset();
    swipeDetectorRef.current.reset();
    if (enabled) {
      lastFistBucketRef.current = 0;
      setFistProgress(0);
    }
  }, []);

  const subscribeVerticalSwipe = useCallback((listener: VerticalSwipeListener) => {
    verticalSwipeListenersRef.current.add(listener);
    return () => { verticalSwipeListenersRef.current.delete(listener); };
  }, []);

  const subscribeHorizontalSwipe = useCallback((listener: HorizontalSwipeListener) => {
    horizontalSwipeListenersRef.current.add(listener);
    return () => { horizontalSwipeListenersRef.current.delete(listener); };
  }, []);

  const subscribeCursor = useCallback((listener: CursorPositionListener) => {
    cursorListenersRef.current.add(listener);
    return () => { cursorListenersRef.current.delete(listener); };
  }, []);

  // Disparadores del simulador de gestos
  const triggerSimulatedFist = useCallback(() => fireFistSelection(), [fireFistSelection]);
  const triggerSimulatedWave = useCallback(() => {
    // Anima progresión visual 1/3 → 2/3 → 3/3 antes de disparar
    setWaveProgress(1);
    window.setTimeout(() => setWaveProgress(2), 140);
    window.setTimeout(() => { fireWaveGoodbye(); }, 280);
  }, [fireWaveGoodbye]);
  const triggerSimulatedPinch = useCallback(() => firePinch(), [firePinch]);
  const triggerSimulatedSwipe = useCallback(
    (direction: SwipeDirection) => fireTwoHandSwipe(direction),
    [fireTwoHandSwipe],
  );
  const triggerSimulatedHorizontalSwipe = useCallback(
    (direction: SwipeDirection) => fireHorizontalSwipe(direction),
    [fireHorizontalSwipe],
  );

  const value = useMemo<LeapContextValue>(
    () => ({
      connected,
      handsCount,
      handActive: handsCount > 0 || simulatorEnabled,
      hoveredTargetId,
      fistProgress,
      pinchProgress,
      waveProgress,
      lastGestureFeedback,
      telemetry,
      cursorRef,
      simulatorEnabled,
      setSimulatorEnabled,
      setMapGesturesOnly,
      registerTarget,
      openGestureLayer,
      isGestureLayerActive,
      subscribeWave,
      subscribeFist,
      subscribePinch,
      subscribeSwipe,
      subscribeZoom,
      subscribeVerticalSwipe,
      subscribeHorizontalSwipe,
      subscribeCursor,
      triggerSimulatedFist,
      triggerSimulatedWave,
      triggerSimulatedPinch,
      triggerSimulatedSwipe,
      triggerSimulatedHorizontalSwipe,
    }),
    [
      connected,
      handsCount,
      simulatorEnabled,
      setMapGesturesOnly,
      hoveredTargetId,
      fistProgress,
      pinchProgress,
      waveProgress,
      lastGestureFeedback,
      telemetry,
      registerTarget,
      openGestureLayer,
      isGestureLayerActive,
      subscribeWave,
      subscribeFist,
      subscribePinch,
      subscribeSwipe,
      subscribeZoom,
      subscribeVerticalSwipe,
      subscribeHorizontalSwipe,
      subscribeCursor,
      triggerSimulatedFist,
      triggerSimulatedWave,
      triggerSimulatedPinch,
      triggerSimulatedSwipe,
      triggerSimulatedHorizontalSwipe,
    ],
  );

  return <LeapContext.Provider value={value}>{children}</LeapContext.Provider>;
}
