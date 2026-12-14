import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ALPHA_SENALANDO,
  FistDetector,
  isPointingPose,
  TIEMPO_SENALAR_FILA_MS,
  TIEMPO_SENALAR_MS,
  TOLERANCIA_PARPADEO_MS,
  GANANCIA_SENALANDO,
  nivelZoomPorAltura,
  HorizontalSwipeDetector,
  PinchDetector,
  SteadyValueDetector,
  TwoHandSwipeDetector,
  TwoHandZoomDetector,
  VerticalSwipeDetector,
  WaveGoodbyeDetector,
  areFingersTogether,
  detectFloorByFingers,
  isPalmFacingUp,
  mapLeapToScreen,
  type ScreenPoint,
} from "./detectors";
import { atraerCursorAZonas } from "./imanCursor";
import { LeapContext, type LeapContextValue } from "./LeapContext";
import type {
  CursorPositionListener,
  FingerZoomListener,
  FistListener,
  FloorSelectId,
  FloorSelectListener,
  GestureTargetEntry,
  HorizontalSwipeListener,
  LeapFrame,
  LeapTelemetry,
  LanguageFingerListener,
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
const AREA_MAXIMA_BOTON_PEQUENO_PX = 56 * 56;

const INITIAL_TELEMETRY: LeapTelemetry = {
  x: 0,
  y: 0,
  z: 0,
  pinch: 0,
  grab: 0,
  vx: 0,
  vy: 0,
  palmUp: false,
  indexHorizontal: false,
};

/**
 * Proveedor global de interacción gestual con Leap Motion.
 * Gestiona la conexión WebSocket, el cursor suavizado a 60+ FPS,
 * la detección de hover sobre objetivos registrados y los cuatro gestos:
 *   1. Pulgar e índice extendidos, resto recogido → modo selección; mantener sobre un botón → pulsarlo
 *   2. Pellizco        → disponible para el equipo (sin acción predeterminada)
 *   3. Adiós ×3        → volver al menú principal
 *   4. Barrido 2 manos → retroceder / avanzar página
 */
export function LeapProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [handsCount, setHandsCount] = useState(0);
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [fistProgress, setFistProgress] = useState(0);
  const [pointProgress, setPointProgress] = useState(0);
  const [pointing, setPointing] = useState(false);
  /** Qué dedos ve estirados el Leap y si cuenta como señalar (panel de diagnóstico, tecla I). */
  const [diagnostico, setDiagnostico] = useState<{ dedos: boolean[]; senala: boolean }>({
    dedos: [false, false, false, false, false],
    senala: false,
  });
  const [pinchProgress, setPinchProgress] = useState(0);
  const [waveProgress, setWaveProgress] = useState(0);
  const [lastGestureFeedback, setLastGestureFeedback] = useState<
    "fist" | "pinch" | "wave" | "swipe" | "swipe-up" | "swipe-down" | "zoom" | null
  >(null);
  const [telemetry, setTelemetry] = useState<LeapTelemetry>(INITIAL_TELEMETRY);
  const [simulatorEnabled, setSimulatorEnabled] = useState(false);
  const [floorSelectorLocked, setFloorSelectorLocked] = useState(false);
  const [mapLocked, setMapLocked] = useState(false);

  const mapGesturesOnlyRef = useRef(false);
  const floorLockRef = useRef(false);
  const floorLockCooldownUntilRef = useRef(0);
  const mapLockRef = useRef(false);
  const mapLockCooldownUntilRef = useRef(0);
  const twoHandCooldownUntilRef = useRef(0);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetsRef = useRef<Map<string, GestureTargetEntry>>(new Map());
  const waveListenersRef = useRef<Set<WaveListener>>(new Set());
  const fistListenersRef = useRef<Set<FistListener>>(new Set());
  const pinchListenersRef = useRef<Set<PinchListener>>(new Set());
  const swipeListenersRef = useRef<Set<TwoHandSwipeListener>>(new Set());
  const zoomListenersRef = useRef<Set<TwoHandZoomListener>>(new Set());
  const verticalSwipeListenersRef = useRef<Set<VerticalSwipeListener>>(new Set());
  const horizontalSwipeListenersRef = useRef<Set<HorizontalSwipeListener>>(new Set());
  const floorSelectListenersRef = useRef<Set<FloorSelectListener>>(new Set());
  const fingerZoomListenersRef = useRef<Set<FingerZoomListener>>(new Set());
  const languageFingerListenersRef = useRef<Set<LanguageFingerListener>>(new Set());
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
  const indexLockHoldStartRef = useRef<number | null>(null);
  const floorHoverStartRef = useRef<number | null>(null);
  /** Botón que se está señalando, desde cuándo y si ya se pulsó (una vez por señalado). */
  const pointHoldRef = useRef<{ id: string | null; since: number; fired: boolean }>({
    id: null,
    since: 0,
    fired: false,
  });
  const lastPointBucketRef = useRef(0);
  /** Bloquea la selección tras fijar los selectores de plantas/días hasta soltar o alejar el cursor. */
  const esperarSoltarRef = useRef(false);
  /** Dónde estaba el cursor al fijar un selector para permitir salir del bloqueo al alejar la mano. */
  const posPulsacionRef = useRef<ScreenPoint | null>(null);
  /** Última vez que el Leap vio la postura de señalar (para tolerar parpadeos). */
  const ultimaPosturaRef = useRef(0);
  const ultimoDiagnosticoRef = useRef(0);
  /** Cursor que sigue a la mano sin el anclaje de "señalar" (el pintado puede ir anclado/amortiguado). */
  const cursorRealRef = useRef<ScreenPoint>({ x: 0, y: 0 });
  const ultimoFotogramaCursorRef = useRef(0);
  const desfaseCursorRef = useRef<ScreenPoint>({ x: 0, y: 0 });
  const anclaSenalarRef = useRef<{ ancla: ScreenPoint; realInicio: ScreenPoint } | null>(null);
  const historialCursorRef = useRef<Array<{ t: number; x: number; y: number }>>([]);
  /** Desde cuándo se señala el plano del mapa (para entrar en modo observación). */
  const planoSenaladoDesdeRef = useRef<number | null>(null);
  const pointingRef = useRef(false);
  /** Al entrar en una fila señalando, ese "1 dedo" no debe elegir la primera opción. */
  const ignorarDedosEntradaRef = useRef<FloorSelectId | null>(null);
  const feedbackTimerRef = useRef<number | undefined>(undefined);

  // Instancias de los detectores (viven durante todo el ciclo de vida del proveedor)
  const fistDetectorRef = useRef(new FistDetector());
  const pinchDetectorRef = useRef(new PinchDetector());
  const waveDetectorRef = useRef(new WaveGoodbyeDetector());
  const swipeDetectorRef = useRef(new TwoHandSwipeDetector());
  const zoomDetectorRef = useRef(new TwoHandZoomDetector());
  const verticalSwipeDetectorRef = useRef(new VerticalSwipeDetector());
  const horizontalSwipeDetectorRef = useRef(new HorizontalSwipeDetector());
  const floorFingerDetectorRef = useRef(new SteadyValueDetector<FloorSelectId>());
  const fingerZoomDetectorRef = useRef(new SteadyValueDetector<number>());
  const languageFingerDetectorRef = useRef(new SteadyValueDetector<1 | 2>());
  const mapMarkerHoldDetectorRef = useRef(new SteadyValueDetector<string>());

  // Muestra un destello visual breve cuando se reconoce un gesto discreto
  const flashGesture = useCallback(
    (
      kind:
        | "fist"
        | "pinch"
        | "wave"
        | "swipe"
        | "swipe-up"
        | "swipe-down"
        | "zoom",
    ) => {
      console.log("[Leap Gesture]", kind);
      setLastGestureFeedback(kind);
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setLastGestureFeedback(null);
      }, 1400);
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

  // Progreso de "señalar y mantener" (anillo del cursor) y si se está señalando; solo re-renderiza al cambiar
  const updatePointState = useCallback((progress: number, isPointing: boolean) => {
    const bucket = Math.round(progress * 20) / 20;
    if (bucket !== lastPointBucketRef.current) {
      lastPointBucketRef.current = bucket;
      setPointProgress(bucket);
    }
    if (isPointing !== pointingRef.current) {
      pointingRef.current = isPointing;
      setPointing(isPointing);
    }
  }, []);

  // "Cerrar puño": avisa a quien lo escuche (p. ej. la ruleta). Ya NO pulsa botones con la mano real
  // (se pulsa señalando); solo la tecla F del simulador pulsa, como atajo de "señalar y mantener".
  const fireFistSelection = useCallback((pulsarBoton = false) => {
    const currentId = hoveredIdRef.current;
    const target = currentId ? targetsRef.current.get(currentId) : undefined;
    if (target?.selectionMode !== "openPalmHold") flashGesture("fist");
    if (currentId && pulsarBoton) {
      if (
        target &&
        target.selectionMode !== "openPalmHold" &&
        !target.disabled &&
        isGestureLayerActive(target.layer ?? 0)
      ) {
        target.onSelect();
      }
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
      flashGesture(direction === "up" ? "swipe-up" : "swipe-down");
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

  // Notifica selección directa de planta por combinación de dedos
  const fireFloorSelect = useCallback(
    (floorId: FloorSelectId) => {
      flashGesture("swipe");
      for (const listener of floorSelectListenersRef.current) listener(floorId);
    },
    [flashGesture],
  );

  // Notifica ajuste de zoom por cantidad de dedos (1–5)
  const fireFingerZoom = useCallback(
    (fingers: number) => {
      flashGesture("zoom");
      for (const listener of fingerZoomListenersRef.current) listener(fingers);
    },
    [flashGesture],
  );

  const fireLanguageFinger = useCallback(
    (fingers: 1 | 2) => {
      flashGesture("swipe");
      for (const listener of languageFingerListenersRef.current) listener(fingers);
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
          zoomDetectorRef.current.reset();
          horizontalSwipeDetectorRef.current.reset();
          languageFingerDetectorRef.current.reset();
          mapMarkerHoldDetectorRef.current.reset();
          if (!simulatorEnabled) updateHoveredTarget(null);
          if (lastFistBucketRef.current !== 0) { lastFistBucketRef.current = 0; setFistProgress(0); }
          if (lastPinchBucketRef.current !== 0) { lastPinchBucketRef.current = 0; setPinchProgress(0); }
          if (lastWaveProgressRef.current !== 0) { lastWaveProgressRef.current = 0; setWaveProgress(0); }
          floorHoverStartRef.current = null;
          indexLockHoldStartRef.current = null;
          pointHoldRef.current = { id: null, since: 0, fired: false };
          ultimaPosturaRef.current = 0;
          esperarSoltarRef.current = false;
          updatePointState(0, false);
          return;
        }

        const hand = hands[0];
        const now = performance.now();
        const handPointables = (frame.pointables ?? []).filter(
          (p) => p.handId === hand.id,
        );
        const palmUp = isPalmFacingUp(hand, handPointables);

        // (Quitado: 1 dedo = español / 2 dedos = inglés. Chocaba con "señalar" para pulsar;
        // el idioma se cambia con el botón de la cabecera.)
        languageFingerDetectorRef.current.reset();

        // Si estamos bloqueados dentro del selector de plantas o días del comedor:
        // - El puntero queda centrado en el selector.
        // - Dedos juntos + subir/bajar -> cambia 1 planta; dedos quietos (pulgar/índice..5 abiertos) -> planta/día directo.
        // - Deslizar a la izquierda -> salir del selector.
        if (floorLockRef.current) {
          mapMarkerHoldDetectorRef.current.reset();
          const lockContainerEl =
            document.querySelector<HTMLElement>(".map-floors-bar") ??
            document.querySelector<HTMLElement>(".comedor-dias") ??
            document.querySelector<HTMLElement>(".tablon-filtros") ??
            document.querySelector<HTMLElement>(".faq-filtros");
          if (!lockContainerEl) {
            floorLockRef.current = false;
            setFloorSelectorLocked(false);
          } else {
            // El cursor sigue en la palma (antes se clavaba en el centro de la fila y no coincidía con la mano)
            const pos = mapLeapToScreen(
              hand.palmPosition,
              smoothedPosRef.current,
              window.innerWidth,
              window.innerHeight,
            );
            smoothedPosRef.current = pos;
            if (cursorRef.current) {
              cursorRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
            }
          }
          updateHoveredTarget(null);
          updatePointState(0, false);

          if (count === 1) {
            const fingersTogether = areFingersTogether(handPointables);

            if (fingersTogether) {
              const vSwipe = verticalSwipeDetectorRef.current.update(
                hand.palmVelocity,
                hand.grabStrength,
                palmUp,
                now,
              );
              if (vSwipe.triggered && vSwipe.direction) {
                fireVerticalSwipe(vSwipe.direction);
              }
            } else {
              verticalSwipeDetectorRef.current.reset();
            }

            const speed = Math.hypot(...hand.palmVelocity);
            if (speed <= 180) {
              const candidateFloor = detectFloorByFingers(handPointables);
              const pickedFloor = floorFingerDetectorRef.current.update(
                candidateFloor,
                now,
                450,
              );
              if (pickedFloor && pickedFloor === ignorarDedosEntradaRef.current) {
                // Es el dedo con el que se señaló para entrar: no cuenta (hay que enseñar otro número)
                ignorarDedosEntradaRef.current = null;
              } else if (pickedFloor) {
                ignorarDedosEntradaRef.current = null;
                fireFloorSelect(pickedFloor);
              }
            } else {
              floorFingerDetectorRef.current.reset();
            }

            const hSwipe = horizontalSwipeDetectorRef.current.update(
              hand.palmVelocity,
              hand.grabStrength,
              now,
              count,
            );
            if (hSwipe.triggered) {
              flashGesture("swipe");
              if (hSwipe.direction === "left") {
                floorLockRef.current = false;
                setFloorSelectorLocked(false);
                floorLockCooldownUntilRef.current = now + 1100;
                esperarSoltarRef.current = false;
                fistDetectorRef.current.reset();
                floorFingerDetectorRef.current.reset();
                // Al salir el cursor sigue donde está la mano (ya no salta a otra tarjeta)
              }
            }
          } else {
            verticalSwipeDetectorRef.current.reset();
            floorFingerDetectorRef.current.reset();
            horizontalSwipeDetectorRef.current.reset();
          }
          if (now - lastTelemetryUpdateRef.current > 70) {
            lastTelemetryUpdateRef.current = now;
            setTelemetry({
              x: Math.round(hand.palmPosition[0]),
              y: Math.round(hand.palmPosition[1]),
              z: Math.round(hand.palmPosition[2]),
              pinch: Number(hand.pinchStrength.toFixed(2)),
              grab: Number(hand.grabStrength.toFixed(2)),
              vx: Math.round(hand.palmVelocity[0]),
              vy: Math.round(hand.palmVelocity[1]),
              palmUp,
              indexHorizontal: false,
            });
          }
          return;
        }

        // Comprueba si en el mapa el usuario tiene el pulgar extendido con el puño cerrado (sin otros dedos)
        const extendedNonThumb = handPointables.filter(
          (p) =>
            (p.type === 1 || p.type === 2 || p.type === 3 || p.type === 4) &&
            p.extended,
        );
        const thumbExtended = handPointables.some(
          (p) => p.type === 0 && p.extended,
        );
        const onlyThumbExtended =
          count === 1 &&
          thumbExtended &&
          extendedNonThumb.length === 0 &&
          hand.grabStrength >= 0.6;

        // Si estamos bloqueados dentro del centro del mapa 2D:
        // - El puntero queda centrado en `.map-plan-card`.
        // - Gestos activos: pulgar (mover mapa), 1–5 dedos quietos (zoom) y palma izq (salir).
        if (mapLockRef.current) {
          mapMarkerHoldDetectorRef.current.reset();
          updatePointState(0, false);
          const planEl = document.querySelector<HTMLElement>(".map-plan-card");
          if (planEl) {
            const r = planEl.getBoundingClientRect();
            const center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            smoothedPosRef.current = center;
            if (cursorRef.current) {
              cursorRef.current.style.transform = `translate3d(${center.x}px, ${center.y}px, 0)`;
            }
          }

          const indexHorizontal = count === 1 && onlyThumbExtended;
          updateHoveredTarget(null);
          fistDetectorRef.current.reset();
          pinchDetectorRef.current.reset();
          waveDetectorRef.current.resetSequence();
          verticalSwipeDetectorRef.current.reset();
          swipeDetectorRef.current.reset();
          zoomDetectorRef.current.reset();
          if (lastFistBucketRef.current !== 0) {
            lastFistBucketRef.current = 0;
            setFistProgress(0);
          }

          if (count >= 2) {
            twoHandCooldownUntilRef.current = now + 700;
            horizontalSwipeDetectorRef.current.reset();
            fingerZoomDetectorRef.current.reset();
          } else {
            // Modo observación: zoom con la ALTURA de la palma abierta (subir = acercar), en 5 niveles.
            // (Antes era 1–5 dedos, pero la mano abierta son 5 dedos y chocaba con mover el plano.)
            const palmaAbiertaPlano = hand.grabStrength <= 0.45 && extendedNonThumb.length >= 3;
            if (palmaAbiertaPlano) {
              const nivelZoom = nivelZoomPorAltura(hand.palmPosition[1]);
              const pickedZoom = fingerZoomDetectorRef.current.update(nivelZoom, now, 220);
              if (pickedZoom !== null) {
                fireFingerZoom(pickedZoom);
              }
            } else {
              fingerZoomDetectorRef.current.reset();
            }

            // Solo 1 mano, fuera de cooldown tras 2 manos, palma abierta y barrido claro hacia la izquierda
            if (
              now < twoHandCooldownUntilRef.current ||
              indexHorizontal ||
              extendedNonThumb.length < 3 ||
              hand.palmVelocity[0] > -340
            ) {
              horizontalSwipeDetectorRef.current.reset();
            } else {
              const hSwipe = horizontalSwipeDetectorRef.current.update(
                hand.palmVelocity,
                hand.grabStrength,
                now,
              );
              if (hSwipe.triggered && hSwipe.direction === "left") {
                flashGesture("swipe");
                mapLockRef.current = false;
                setMapLocked(false);
                mapLockCooldownUntilRef.current = now + 1100;
                esperarSoltarRef.current = false;
                lastIndexHorizontalRef.current = false;
                indexLockHoldStartRef.current = null;
                const bottomEl =
                  document.querySelector<HTMLElement>(".map-bottom-slot");
                if (bottomEl) {
                  const br = bottomEl.getBoundingClientRect();
                  const exitPos = {
                    x: br.left + br.width / 2,
                    y: br.top + br.height / 2,
                  };
                  smoothedPosRef.current = exitPos;
                  if (cursorRef.current) {
                    cursorRef.current.style.transform = `translate3d(${exitPos.x}px, ${exitPos.y}px, 0)`;
                  }
                }
              }
            }
          }

          // El plano se mueve con el pulgar (como antes) o con la palma abierta (modo observación)
          const moverPlano =
            count === 1 &&
            (indexHorizontal ||
              (hand.grabStrength <= 0.45 && extendedNonThumb.length >= 3));
          if (
            moverPlano !== lastIndexHorizontalRef.current ||
            now - lastTelemetryUpdateRef.current > 70
          ) {
            lastIndexHorizontalRef.current = moverPlano;
            lastTelemetryUpdateRef.current = now;
            setTelemetry({
              x: Math.round(hand.palmPosition[0]),
              y: Math.round(hand.palmPosition[1]),
              z: Math.round(hand.palmPosition[2]),
              pinch: Number(hand.pinchStrength.toFixed(2)),
              grab: Number(hand.grabStrength.toFixed(2)),
              vx: Math.round(hand.palmVelocity[0]),
              vy: Math.round(hand.palmVelocity[1]),
              palmUp,
              indexHorizontal: moverPlano,
            });
          }
          return;
        }

        const cursorOverMap = Boolean(
          document
            .elementFromPoint(smoothedPosRef.current.x, smoothedPosRef.current.y)
            ?.closest(".map-plan-card"),
        );

        const indexHorizontal = Boolean(
          mapGesturesOnlyRef.current &&
            onlyThumbExtended &&
            (lastIndexHorizontalRef.current || cursorOverMap),
        );

        // ¿Está la mano señalando? (solo con una mano y sin el pulgar+puño del mapa)
        const estabaSenalando =
          count === 1 &&
          !indexHorizontal &&
          now - ultimaPosturaRef.current < TOLERANCIA_PARPADEO_MS;
        const posturaCruda =
          count === 1 &&
          !indexHorizontal &&
          isPointingPose(handPointables, hand.palmPosition, estabaSenalando);
        if (posturaCruda) ultimaPosturaRef.current = now;
        // Se sigue contando como "señalando" unos ms después de perder la postura (el Leap parpadea)
        const posturaSenalar =
          count === 1 &&
          !indexHorizontal &&
          now - ultimaPosturaRef.current < TOLERANCIA_PARPADEO_MS;
        if (now - ultimoDiagnosticoRef.current > 120) {
          ultimoDiagnosticoRef.current = now;
          const has = (t: number) =>
            handPointables.some((p) => p.type === t && p.extended);
          setDiagnostico({
            dedos: [0, 1, 2, 3, 4].map(has),
            senala: posturaSenalar,
          });
        }
        if (!posturaSenalar) {
          esperarSoltarRef.current = false;
        }
        const senalando = posturaSenalar && !esperarSoltarRef.current;

        // 1. Mueve el cursor virtual (en modo dedo índice se centra siempre en medio)
        // Si venimos de otro modo (filas, plano, sin mano), el cursor "real" parte de donde está el pintado
        if (now - ultimoFotogramaCursorRef.current > 120) {
          cursorRealRef.current = { ...smoothedPosRef.current };
          desfaseCursorRef.current = { x: 0, y: 0 };
        }
        ultimoFotogramaCursorRef.current = now;
        cursorRealRef.current = mapLeapToScreen(
          hand.palmPosition,
          cursorRealRef.current,
          window.innerWidth,
          window.innerHeight,
          posturaSenalar ? ALPHA_SENALANDO : undefined,
        );
        const real = cursorRealRef.current;
        let nextPos: ScreenPoint;
        if (indexHorizontal) {
          nextPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        } else if (posturaSenalar) {
          // Al empezar a señalar la palma se mueve unos mm al recoger los dedos y el cursor saltaba de botón.
          // Se ancla donde estaba el cursor un instante antes y, mientras se señala, se mueve más despacio.
          if (!anclaSenalarRef.current) {
            const hace = historialCursorRef.current.find((h) => now - h.t <= 200);
            anclaSenalarRef.current = {
              ancla: hace ? { x: hace.x, y: hace.y } : { ...smoothedPosRef.current },
              realInicio: { ...real },
            };
          }
          const { ancla, realInicio } = anclaSenalarRef.current;
          nextPos = {
            x: ancla.x + (real.x - realInicio.x) * GANANCIA_SENALANDO,
            y: ancla.y + (real.y - realInicio.y) * GANANCIA_SENALANDO,
          };
        } else {
          if (anclaSenalarRef.current) {
            // Al dejar de señalar, el cursor vuelve a la mano poco a poco (sin salto)
            desfaseCursorRef.current = {
              x: smoothedPosRef.current.x - real.x,
              y: smoothedPosRef.current.y - real.y,
            };
            anclaSenalarRef.current = null;
          }
          const d = desfaseCursorRef.current;
          nextPos = { x: real.x + d.x, y: real.y + d.y };
          desfaseCursorRef.current = { x: d.x * 0.82, y: d.y * 0.82 };
        }
        // Al fijar selectores, alejar el cursor vuelve a habilitar sus gestos sin soltar la mano.
        const pulsadoEn = posPulsacionRef.current;
        if (
          esperarSoltarRef.current &&
          pulsadoEn &&
          Math.hypot(nextPos.x - pulsadoEn.x, nextPos.y - pulsadoEn.y) > 90
        ) {
          esperarSoltarRef.current = false;
          pointHoldRef.current = { id: null, since: 0, fired: false };
        }
        const historial = historialCursorRef.current;
        historial.push({ t: now, x: nextPos.x, y: nextPos.y });
        while (historial.length > 0 && now - historial[0].t > 400) historial.shift();

        const qrModalOpen = Boolean(document.querySelector(".map-qr-modal"));

        let progresoFila = 0;

        // Entra en el selector de plantas (mapa 2D), la fila de días (comedor) o los filtros (tablón, FAQ)
        // solo si se SEÑALA la fila y se mantiene (antes bastaba pasar por encima 0,1 s y se entraba sin querer)
        if (
          !qrModalOpen &&
          !indexHorizontal &&
          now >= floorLockCooldownUntilRef.current
        ) {
          const hitEl = document.elementFromPoint(nextPos.x, nextPos.y);
          const floorChipEl = mapGesturesOnlyRef.current
            ? hitEl?.closest<HTMLElement>(".map-floor-chip")
            : null;
          const floorsEl = floorChipEl?.closest<HTMLElement>(".map-floors-bar");
          const comedorDiaEl = !mapGesturesOnlyRef.current
            ? hitEl?.closest<HTMLElement>(".comedor-dia")
            : null;
          const comedorDiasEl = comedorDiaEl?.closest<HTMLElement>(".comedor-dias");
          const activityFilterEl = !mapGesturesOnlyRef.current
            ? hitEl?.closest<HTMLElement>(".tablon-filtros")
            : null;
          const faqFilterEl = !mapGesturesOnlyRef.current
            ? hitEl?.closest<HTMLElement>(".faq-filtros")
            : null;
          const targetBarEl =
            floorsEl ?? comedorDiasEl ?? activityFilterEl ?? faqFilterEl;
          if (targetBarEl && senalando) {
            if (floorHoverStartRef.current === null) {
              floorHoverStartRef.current = now;
            }
            progresoFila = Math.min(1, (now - floorHoverStartRef.current) / TIEMPO_SENALAR_FILA_MS);
            if (progresoFila >= 1) {
              floorLockRef.current = true;
              setFloorSelectorLocked(true);
              floorHoverStartRef.current = null;
              fistDetectorRef.current.reset();
              verticalSwipeDetectorRef.current.reset();
              horizontalSwipeDetectorRef.current.reset();
              floorFingerDetectorRef.current.reset();
              // Se ha entrado señalando (1 dedo): esa postura no elige la primera opción
              ignorarDedosEntradaRef.current = detectFloorByFingers(handPointables);
              smoothedPosRef.current = nextPos;
              if (cursorRef.current) {
                cursorRef.current.style.transform = `translate3d(${nextPos.x}px, ${nextPos.y}px, 0)`;
              }
              updateHoveredTarget(null);
              pointHoldRef.current = { id: null, since: 0, fired: false };
              updatePointState(0, true);
              esperarSoltarRef.current = true;
              posPulsacionRef.current = { ...smoothedPosRef.current };
              flashGesture("fist");
              return;
            }
          } else {
            floorHoverStartRef.current = null;
          }
        } else {
          floorHoverStartRef.current = null;
        }

        // Modo observación del mapa: también se entra SEÑALANDO el plano (lo negro) y manteniendo,
        // como en el resto del tótem (el pulgar + puño de antes sigue valiendo). Sobre un marcador no:
        // ahí señalar abre el marcador.
        if (
          mapGesturesOnlyRef.current &&
          !qrModalOpen &&
          !indexHorizontal &&
          senalando &&
          now >= mapLockCooldownUntilRef.current
        ) {
          const planoEl = document
            .elementFromPoint(nextPos.x, nextPos.y)
            ?.closest<HTMLElement>(".map-plan-card");
          const sobreMarcador = hitTestTargets(nextPos.x, nextPos.y) !== null;
          if (planoEl && !sobreMarcador) {
            if (planoSenaladoDesdeRef.current === null) planoSenaladoDesdeRef.current = now;
            progresoFila = Math.min(
              1,
              (now - planoSenaladoDesdeRef.current) / TIEMPO_SENALAR_FILA_MS,
            );
            if (progresoFila >= 1) {
              planoSenaladoDesdeRef.current = null;
              mapLockRef.current = true;
              setMapLocked(true);
              fistDetectorRef.current.reset();
              horizontalSwipeDetectorRef.current.reset();
              fingerZoomDetectorRef.current.reset();
              esperarSoltarRef.current = true;
              posPulsacionRef.current = { ...smoothedPosRef.current };
              updateHoveredTarget(null);
              updatePointState(0, false);
              flashGesture("fist");
              return;
            }
          } else {
            planoSenaladoDesdeRef.current = null;
          }
        } else {
          planoSenaladoDesdeRef.current = null;
        }

        // Solo bloqueamos/centramos el mapa si se mantiene ÚNICAMENTE el pulgar >= 250 ms sobre el mapa
        if (
          mapGesturesOnlyRef.current &&
          !qrModalOpen &&
          indexHorizontal &&
          now >= mapLockCooldownUntilRef.current
        ) {
          if (indexLockHoldStartRef.current === null) {
            indexLockHoldStartRef.current = now;
          } else if (now - indexLockHoldStartRef.current >= 250) {
            const planEl = document.querySelector<HTMLElement>(".map-plan-card");
            if (planEl) {
              const r = planEl.getBoundingClientRect();
              const center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
              mapLockRef.current = true;
              setMapLocked(true);
              indexLockHoldStartRef.current = null;
              fistDetectorRef.current.reset();
              horizontalSwipeDetectorRef.current.reset();
              fingerZoomDetectorRef.current.reset();
              smoothedPosRef.current = center;
              if (cursorRef.current) {
                cursorRef.current.style.transform = `translate3d(${center.x}px, ${center.y}px, 0)`;
              }
              updateHoveredTarget(null);
              lastIndexHorizontalRef.current = true;
              lastTelemetryUpdateRef.current = now;
              setTelemetry({
                x: Math.round(hand.palmPosition[0]),
                y: Math.round(hand.palmPosition[1]),
                z: Math.round(hand.palmPosition[2]),
                pinch: Number(hand.pinchStrength.toFixed(2)),
                grab: Number(hand.grabStrength.toFixed(2)),
                vx: Math.round(hand.palmVelocity[0]),
                vy: Math.round(hand.palmVelocity[1]),
                palmUp,
                indexHorizontal: true,
              });
              return;
            }
          }
        } else {
          indexLockHoldStartRef.current = null;
        }

        smoothedPosRef.current = nextPos;
        // Zonas imán (p. ej. trámites): el suavizado sigue a la mano real; solo se pinta y se apunta dentro de la zona
        const posCursor = indexHorizontal ? nextPos : atraerCursorAZonas(nextPos);
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${posCursor.x}px, ${posCursor.y}px, 0)`;
        }
        for (const listener of cursorListenersRef.current) listener(posCursor);

        // 2. Comprueba colisión (hover) con los elementos interactivos registrados
        let hitId = indexHorizontal ? null : hitTestTargets(posCursor.x, posCursor.y);

        // Mientras se señala un botón, se "pega" a él aunque el cursor se salga un poco (al estirar
        // el dedo la palma se mueve unos milímetros y no debe reiniciar el anillo)
        const senalado = pointHoldRef.current.id;
        if (senalando && senalado && hitId !== senalado) {
          const entrada = targetsRef.current.get(senalado);
          const r = entrada?.element.getBoundingClientRect();
          const margen = 60;
          if (
            r &&
            !entrada?.disabled &&
            posCursor.x >= r.left - margen &&
            posCursor.x <= r.right + margen &&
            posCursor.y >= r.top - margen &&
            posCursor.y <= r.bottom + margen
          ) {
            hitId = senalado;
          }
        }
        updateHoveredTarget(hitId);

        // 2b. "Señalar y mantener" sobre un botón → se pulsa (una vez; para repetir hay que dejar de señalar)
        const objetivo = hitId ? targetsRef.current.get(hitId) : undefined;
        if (
          senalando &&
          objetivo &&
          !objetivo.disabled &&
          // También los marcadores del mapa (que además se abren con la palma quieta 2 s)
          objetivo.selectionMode !== "manteniendo" &&
          isGestureLayerActive(objetivo.layer ?? 0)
        ) {
          if (pointHoldRef.current.id !== objetivo.id) {
            pointHoldRef.current = { id: objetivo.id, since: now, fired: false };
          }
          const rect = objetivo.element.getBoundingClientRect();
          const tiempoSenalar =
            objetivo.holdMs ??
            (rect.width * rect.height <= AREA_MAXIMA_BOTON_PEQUENO_PX
              ? 0
              : TIEMPO_SENALAR_MS);
          const progreso = pointHoldRef.current.fired
            ? 0
            : tiempoSenalar === 0
              ? 1
              : Math.min(1, (now - pointHoldRef.current.since) / tiempoSenalar);
          updatePointState(progreso, true);
          if (progreso >= 1 && !pointHoldRef.current.fired) {
            pointHoldRef.current.fired = true;
            flashGesture("fist");
            objetivo.onSelect();
          }
        } else {
          if (!senalando || !objetivo) pointHoldRef.current = { id: null, since: 0, fired: false };
          // El anillo también enseña cuánto falta para entrar en una fila señalada
          updatePointState(progresoFila, senalando);
        }

        // Los marcadores del mapa requieren mantener una palma abierta y quieta.
        const hoveredEntry = hitId ? targetsRef.current.get(hitId) : undefined;
        const openPalm =
          hand.grabStrength <= 0.35 &&
          handPointables.filter(
            (pointable) =>
              pointable.type !== 0 &&
              pointable.type !== undefined &&
              pointable.extended,
          ).length >= 3 &&
          Math.hypot(...hand.palmVelocity) <= 140;
        if (
          count === 1 &&
          hoveredEntry?.selectionMode === "openPalmHold" &&
          openPalm &&
          !hoveredEntry.disabled &&
          isGestureLayerActive(hoveredEntry.layer ?? 0)
        ) {
          const heldTargetId = mapMarkerHoldDetectorRef.current.update(
            hoveredEntry.id,
            now,
            2000,
          );
          if (heldTargetId) {
            const target = targetsRef.current.get(heldTargetId);
            if (
              target?.selectionMode === "openPalmHold" &&
              !target.disabled &&
              isGestureLayerActive(target.layer ?? 0)
            ) {
              target.onSelect();
            }
          }
        } else {
          mapMarkerHoldDetectorRef.current.reset();
        }

        // Si hay 2 o más manos, solo evaluamos gestos bimanuales para evitar falsos positivos
        if (count >= 2) {
          mapMarkerHoldDetectorRef.current.reset();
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
              zoomDetectorRef.current.reset();
            } else {
              const zoom = zoomDetectorRef.current.update(hands[0], hands[1], now);
              if (zoom.triggered && zoom.direction) {
                fireTwoHandZoom(zoom.direction);
              }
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

          // 3. Detección del gesto "Cerrar puño" (no disparar mientras se hace pulgar+puño para fijar/mover mapa)
          if (indexHorizontal) {
            fistDetectorRef.current.reset();
            if (lastFistBucketRef.current !== 0) {
              lastFistBucketRef.current = 0;
              setFistProgress(0);
            }
          } else {
            const fist = fistDetectorRef.current.update(hand.grabStrength, now);
            const fistBucket = Math.round(fist.progress * 20) / 20;
            if (fistBucket !== lastFistBucketRef.current) {
              lastFistBucketRef.current = fistBucket;
              setFistProgress(fistBucket);
            }
            if (fist.triggered) fireFistSelection(false);
          }

          // 4. Detección del gesto "Pellizco / Pinza" (deshabilitado en el mapa). Tampoco mientras se
          // señala: al señalar el pulgar se apoya en el corazón y el Leap lo medía como pinza (abría el QR)
          if (mapGesturesOnlyRef.current || posturaSenalar) {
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

          // 5b. Swipe vertical con la palma (en el mapa solo funciona dentro del selector de plantas)
          if (!mapGesturesOnlyRef.current) {
            const vSwipe = verticalSwipeDetectorRef.current.update(
              hand.palmVelocity,
              hand.grabStrength,
              palmUp,
              now,
            );
            if (vSwipe.triggered && vSwipe.direction) {
              fireVerticalSwipe(vSwipe.direction);
            }
          } else {
            verticalSwipeDetectorRef.current.reset();
          }

          // 5c. Swipe horizontal con una palma (activo fuera del mapa o para cerrar el modal del QR)
          if (!mapGesturesOnlyRef.current || qrModalOpen) {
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
            vy: Math.round(hand.palmVelocity[1]),
            palmUp,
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
    fireFingerZoom,
    fireFistSelection,
    fireFloorSelect,
    fireHorizontalSwipe,
    firePinch,
    fireTwoHandSwipe,
    fireTwoHandZoom,
    fireVerticalSwipe,
    fireWaveGoodbye,
    flashGesture,
    hitTestTargets,
    isGestureLayerActive,
    simulatorEnabled,
    updateHoveredTarget,
    updatePointState,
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
        case "f":
          fireFistSelection(true);
          setFistProgress(1);
          setTelemetry((prev) => ({ ...prev, grab: 1 }));
          break;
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
        case "1": fireLanguageFinger(1); break;
        case "2": fireLanguageFinger(2); break;
        case "+":
        case "=":
          if (!mapGesturesOnlyRef.current) fireTwoHandZoom("in");
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "f") {
        setFistProgress(0);
        setTelemetry((prev) => ({ ...prev, grab: 0 }));
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [
    fireFistSelection,
    fireHorizontalSwipe,
    fireLanguageFinger,
    firePinch,
    fireTwoHandSwipe,
    fireTwoHandZoom,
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
    floorLockRef.current = false;
    setFloorSelectorLocked(false);
    mapLockRef.current = false;
    setMapLocked(false);
    lastIndexHorizontalRef.current = false;
    indexLockHoldStartRef.current = null;
    floorHoverStartRef.current = null;
    fistDetectorRef.current.reset();
    swipeDetectorRef.current.reset();
    floorFingerDetectorRef.current.reset();
    fingerZoomDetectorRef.current.reset();
    languageFingerDetectorRef.current.reset();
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

  const subscribeFloorSelect = useCallback((listener: FloorSelectListener) => {
    floorSelectListenersRef.current.add(listener);
    return () => { floorSelectListenersRef.current.delete(listener); };
  }, []);

  const subscribeFingerZoom = useCallback((listener: FingerZoomListener) => {
    fingerZoomListenersRef.current.add(listener);
    return () => { fingerZoomListenersRef.current.delete(listener); };
  }, []);

  const subscribeLanguageFinger = useCallback((listener: LanguageFingerListener) => {
    languageFingerListenersRef.current.add(listener);
    return () => { languageFingerListenersRef.current.delete(listener); };
  }, []);

  const subscribeCursor = useCallback((listener: CursorPositionListener) => {
    cursorListenersRef.current.add(listener);
    return () => { cursorListenersRef.current.delete(listener); };
  }, []);

  // Disparadores del simulador de gestos
  const triggerSimulatedFist = useCallback(() => fireFistSelection(true), [fireFistSelection]);
  const setSimulatedFistHold = useCallback((holding: boolean) => {
    setFistProgress(holding ? 1 : 0);
    setTelemetry((prev) => ({ ...prev, grab: holding ? 1 : 0 }));
  }, []);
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
  const triggerSimulatedZoom = useCallback(
    (direction: ZoomDirection) => fireTwoHandZoom(direction),
    [fireTwoHandZoom],
  );

  const value = useMemo<LeapContextValue>(
    () => ({
      connected,
      handsCount,
      handActive: handsCount > 0 || simulatorEnabled,
      hoveredTargetId,
      fistProgress,
      pointProgress,
      pointing,
      diagnostico,
      pinchProgress,
      waveProgress,
      lastGestureFeedback,
      telemetry,
      cursorRef,
      simulatorEnabled,
      setSimulatorEnabled,
      setMapGesturesOnly,
      floorSelectorLocked,
      mapLocked,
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
      subscribeFloorSelect,
      subscribeFingerZoom,
      subscribeLanguageFinger,
      subscribeCursor,
      triggerSimulatedFist,
      setSimulatedFistHold,
      triggerSimulatedWave,
      triggerSimulatedPinch,
      triggerSimulatedSwipe,
      triggerSimulatedHorizontalSwipe,
      triggerSimulatedZoom,
    }),
    [
      connected,
      handsCount,
      simulatorEnabled,
      setMapGesturesOnly,
      floorSelectorLocked,
      mapLocked,
      hoveredTargetId,
      fistProgress,
      pointProgress,
      pointing,
      diagnostico,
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
      subscribeFloorSelect,
      subscribeFingerZoom,
      subscribeLanguageFinger,
      subscribeCursor,
      triggerSimulatedFist,
      setSimulatedFistHold,
      triggerSimulatedWave,
      triggerSimulatedPinch,
      triggerSimulatedSwipe,
      triggerSimulatedHorizontalSwipe,
      triggerSimulatedZoom,
    ],
  );

  return <LeapContext.Provider value={value}>{children}</LeapContext.Provider>;
}
