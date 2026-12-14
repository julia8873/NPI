/** Coordenada 2D en píxeles de pantalla. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/**
- Convierte las coordenadas 3D en milímetros de Leap Motion a píxeles 2D de pantalla
- y aplica un filtro paso bajo exponencial para eliminar el micro-temblor de la mano.
 */
/**
 * Zona del aire (en mm sobre el Leap) que se reparte por toda la pantalla.
 * Cuanto más pequeña, menos hay que mover (y alejar) la mano para llegar a los bordes,
 * y mejor detecta el Leap puño, pinza y dedos, porque la mano está más cerca.
 * Si el cursor va demasiado sensible, se agranda; si cuesta llegar a los bordes, se achica.
 */
export const ZONA_MANO_MM = {
  /** Medio ancho: de -130 mm (borde izquierdo) a +130 mm (borde derecho). */
  medioAncho: 130,
  /**
   * Altura de la mano para el borde de abajo y para el de arriba de la pantalla.
   * El de abajo está a 13 cm (antes 8): el profesor vio que para apuntar abajo
   * acabábamos con la mano casi pegada al Leap. Por debajo de 13 cm el cursor se queda abajo.
   */
  alturaAbajo: 130,
  /** Altura de la palma para llegar al borde superior; más alta para ampliar el recorrido vertical. */
  alturaArriba: 290,
};

/**
 * "Señalar": pulgar e índice estirados; corazón, anular y meñique recogidos.
 * Activa el modo de selección, donde el cursor se mueve despacio y mantenerlo sobre un botón lo pulsa.
 * Abrir la mano sale de este modo.
 */
export function isPointingPose(
  pointables: ReadonlyArray<
    Pick<
      LeapPointable,
      "type" | "extended" | "tipPosition" | "stabilizedTipPosition"
    >
  >,
  palmPosition?: [number, number, number],
  estabaSenalando = false,
): boolean {
  const isExtended = (t: number) =>
    pointables.some((p) => p.type === t && p.extended);

  // 1. Detección rápida por banderas: índice estirado con anular y meñique cerrados.
  // No exigimos pulgar (suele quedar oculto) ni corazón (Leap lo marca a menudo como estirado aunque esté recogido).
  if (isExtended(1) && !isExtended(3) && !isExtended(4)) return true;

  // 2. Respaldo geométrico por distancia a la palma (usa tipPosition o stabilizedTipPosition)
  if (!palmPosition) return false;

  const distancia = (t: number): number | null => {
    const p = pointables.find((item) => item.type === t);
    const tip = p?.tipPosition ?? p?.stabilizedTipPosition;
    if (!tip) return null;
    return Math.hypot(
      tip[0] - palmPosition[0],
      tip[1] - palmPosition[1],
      tip[2] - palmPosition[2],
    );
  };

  const indice = distancia(1);
  if (indice === null) return false;

  const d2 = distancia(2);
  const d3 = distancia(3);
  const d4 = distancia(4);

  // Si ya estaba señalando y abre claramente corazón y anular junto al índice, salió de la postura.
  if (
    estabaSenalando &&
    isExtended(2) &&
    isExtended(3) &&
    d2 !== null &&
    d2 >= indice * 0.92
  ) {
    return false;
  }

  const otrasDistancias = [d2, d3, d4].filter((d): d is number => d !== null);
  if (otrasDistancias.length === 0) {
    return isExtended(1) || indice >= (estabaSenalando ? 48 : 54);
  }

  const maxOtros = Math.max(...otrasDistancias);

  // Si Leap ve el índice estirado y corazón+anular cerrados (solo quedó el meñique algo suelto),
  // basta con que el índice sobresalga respecto a corazón y anular.
  if (isExtended(1) && !isExtended(2) && !isExtended(3)) {
    const medios = [d2, d3].filter((d): d is number => d !== null);
    if (medios.length === 0) return indice >= 52;
    const maxMedios = Math.max(...medios);
    if (indice >= 52 && indice >= maxMedios * 1.1 && indice - maxMedios >= 6) {
      return true;
    }
  }

  // Histéresis y tolerancia cuando Leap no actualiza `extended` sin abrir antes la mano:
  // - Ya señalando: umbrales suaves para no soltar la postura por inclinación o parpadeo.
  // - Entrando con `extended` en índice: margen moderado frente a falsos positivos en otros dedos.
  // - Entrando sin `extended` en índice: comparación geométrica frente a puño / mano abierta.
  const indexExtended = isExtended(1);
  const minIndice = estabaSenalando ? 48 : indexExtended ? 52 : 55;
  const minRatio = estabaSenalando ? 1.07 : indexExtended ? 1.12 : 1.16;
  const minDiffMm = estabaSenalando ? 4 : indexExtended ? 6 : 8;

  return (
    indice >= minIndice &&
    indice >= maxOtros * minRatio &&
    indice - maxOtros >= minDiffMm
  );
}

/**
 * Zoom del mapa en modo observación según la altura de la palma: 1 (abajo, plano entero) … 5 (arriba,
 * máximo acercamiento). Usa la misma franja de alturas que el cursor, así que es cómoda.
 */
export function nivelZoomPorAltura(alturaMm: number): number {
  const { alturaAbajo, alturaArriba } = ZONA_MANO_MM;
  const fraccion = (alturaMm - alturaAbajo) / (alturaArriba - alturaAbajo);
  return Math.min(5, Math.max(1, 1 + Math.floor(fraccion * 5)));
}

/** Mientras se señala, el cursor se mueve a este ritmo (más preciso, para no salirse del botón). */
export const GANANCIA_SENALANDO = 0.45;
/** Suavizado adicional del cursor mientras se señala, para reducir los temblores al apuntar. */
export const ALPHA_SENALANDO = 0.08;

/** Un parpadeo del Leap (unos fotogramas sin ver la postura) no debe reiniciar el anillo. */
export const TOLERANCIA_PARPADEO_MS = 300;

/** Cuánto hay que mantener el dedo señalando un botón para pulsarlo. */
export const TIEMPO_SENALAR_MS = 1000;
/** Tiempo de confirmación al señalar una tarjeta del menú principal (1 s extra para evitar entradas accidentales). */
export const TIEMPO_SENALAR_MENU_MS = 2000;
/** Cuánto hay que señalar una fila (plantas, días, filtros) para entrar en ella (igual que un botón). */
export const TIEMPO_SENALAR_FILA_MS = 800;

/**
 * Suavizado adaptativo: con la mano casi quieta (o al estirar el dedo para señalar) el cursor
 * apenas se mueve; con movimientos amplios responde rápido. Así no tiembla sobre los botones.
 */
function suavizadoSegunDistancia(distanciaPx: number): number {
  // Antes 0.07 como mínimo: con la mano casi quieta el cursor iba "pillado" detrás de la mano
  return Math.min(0.5, Math.max(0.14, 0.14 + distanciaPx / 500));
}

export function mapLeapToScreen(
  palmPosition: [number, number, number],
  previous: ScreenPoint,
  viewportWidth: number,
  viewportHeight: number,
  alpha?: number,
): ScreenPoint {
  const [rawX, rawY] = palmPosition;
  // Antes era X en [-180, 180] y Y en [100, 390] mm: en la pantalla grande había que subir y
  // abrir tanto la mano que el Leap la detectaba peor (ajuste de Miguel tras probarlo en clase).
  const { medioAncho, alturaAbajo, alturaArriba } = ZONA_MANO_MM;
  const normX = Math.min(
    1,
    Math.max(0, (rawX + medioAncho) / (2 * medioAncho)),
  );
  const normY = Math.min(
    1,
    Math.max(0, (rawY - alturaAbajo) / (alturaArriba - alturaAbajo)),
  );

  const targetX = normX * viewportWidth;
  // En Leap, el eje Y crece hacia arriba; en pantalla crece hacia abajo (se invierte)
  const targetY = (1 - normY) * viewportHeight;

  const a =
    alpha ??
    suavizadoSegunDistancia(
      Math.hypot(targetX - previous.x, targetY - previous.y),
    );
  return {
    x: a * targetX + (1 - a) * previous.x,
    y: a * targetY + (1 - a) * previous.y,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE PUÑO  ("Cerrar puño" = seleccionar)
// ─────────────────────────────────────────────────────────────────────────────

/**
- Detector con estado para el gesto de selección "Cerrar puño".
- Exige que la mano se abra por debajo de `releaseThreshold` antes de volver
- a cerrarse por encima de `triggerThreshold`, evitando múltiples activaciones
- mientras se mantiene el puño cerrado.
 */
export class FistDetector {
  private armed = true;
  private cooldownUntil = 0;
  private readonly triggerThreshold: number;
  private readonly releaseThreshold: number;
  private readonly cooldownMs: number;

  constructor(
    triggerThreshold = 0.9,
    releaseThreshold = 0.45,
    cooldownMs = 700,
  ) {
    this.triggerThreshold = triggerThreshold;
    this.releaseThreshold = releaseThreshold;
    this.cooldownMs = cooldownMs;
  }

  /**
- Evalúa un nuevo valor de `grabStrength` en el instante `now` (ms).
- Devuelve si se acaba de disparar el gesto, el progreso normalizado (0..1)
- y si el puño está cerrado actualmente.
   */
  update(
    grabStrength: number,
    now: number,
  ): { triggered: boolean; progress: number; isClosed: boolean } {
    const progress = Math.min(
      1,
      Math.max(
        0,
        (grabStrength - this.releaseThreshold) /
          (this.triggerThreshold - this.releaseThreshold),
      ),
    );

    if (grabStrength < this.releaseThreshold) {
      this.armed = true;
    }

    let triggered = false;
    if (
      this.armed &&
      grabStrength >= this.triggerThreshold &&
      now >= this.cooldownUntil
    ) {
      this.armed = false;
      this.cooldownUntil = now + this.cooldownMs;
      triggered = true;
    }

    return {
      triggered,
      progress,
      isClosed: grabStrength >= this.triggerThreshold,
    };
  }

  /** Rearma el detector (por ejemplo, cuando deja de detectarse la mano). */
  reset(): void {
    this.armed = true;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE PELLIZCO  ("Pellizcar" = índice + pulgar juntos, resto abiertos)
// ─────────────────────────────────────────────────────────────────────────────

/**
- Detector con estado para el gesto "Pellizco" (pinchStrength) anti-falsos positivos con puño.
 *
- Para evitar confundirlo con cerrar el puño exige:
- 1. `grabStrength` bajo (el resto de los dedos permanecen extendidos).
- 2. Diferencia clara entre `pinchStrength` y `grabStrength` (pinza limpia, no cierre global).
- 3. Mantener la pinza estable durante `minHoldMs` (filtra el paso rápido al cerrar el puño).
- 4. Bloqueo temporal tras detectar un cierre de puño (evita disparos al volver a abrir la mano).
- 5. Opcionalmente, si se pasa `extendedFingers` ([pulgar, índice, corazón, anular, meñique]),
-    verifica explícitamente que corazón, anular y meñique estén extendidos.
 */
export class PinchDetector {
  private armed = true;
  private cooldownUntil = 0;
  private pinchStartTime: number | null = null;

  private readonly triggerThreshold: number;
  private readonly releaseThreshold: number;
  private readonly cooldownMs: number;
  private readonly maxGrabStrength: number;
  private readonly minPinchOverGrab: number;
  private readonly minHoldMs: number;
  private readonly fistBlockCooldownMs: number;

  constructor(
    triggerThreshold = 0.78,
    releaseThreshold = 0.42,
    cooldownMs = 600,
    maxGrabStrength = 0.5,
    minPinchOverGrab = 0.25,
    minHoldMs = 120,
    fistBlockCooldownMs = 450,
  ) {
    this.triggerThreshold = triggerThreshold;
    this.releaseThreshold = releaseThreshold;
    this.cooldownMs = cooldownMs;
    this.maxGrabStrength = maxGrabStrength;
    this.minPinchOverGrab = minPinchOverGrab;
    this.minHoldMs = minHoldMs;
    this.fistBlockCooldownMs = fistBlockCooldownMs;
  }

  /**
- Evalúa un nuevo valor de `pinchStrength` en el instante `now` (ms).
- Devuelve si se acaba de disparar el gesto, el progreso normalizado (0..1)
- y si el pellizco está activo actualmente.
   */
  update(
    pinchStrength: number,
    now: number,
    grabStrength = 0,
    extendedFingers?: boolean[],
  ): { triggered: boolean; progress: number; isPinching: boolean } {
    // 1. Si el usuario está cerrando el puño, desarmamos y bloqueamos brevemente
    //    para que al abrir el puño después no salte un pellizco por accidente.
    if (grabStrength >= 0.65) {
      this.armed = false;
      this.pinchStartTime = null;
      this.cooldownUntil = Math.max(
        this.cooldownUntil,
        now + this.fistBlockCooldownMs,
      );
      return { triggered: false, progress: 0, isPinching: false };
    }

    // 2. Si se proporciona el estado de los dedos [0..4], exigir corazón (2),
    //    anular (3) y meñique (4) extendidos.
    if (extendedFingers && extendedFingers.length >= 5) {
      const otherFingersExtended =
        extendedFingers[2] && extendedFingers[3] && extendedFingers[4];
      if (!otherFingersExtended) {
        this.pinchStartTime = null;
        return { triggered: false, progress: 0, isPinching: false };
      }
    }

    // 3. Si los otros dedos están medio cerrados (`grabStrength` > 0.50), cancelar pinza
    if (grabStrength > this.maxGrabStrength) {
      this.pinchStartTime = null;
      return { triggered: false, progress: 0, isPinching: false };
    }

    const progress = Math.min(
      1,
      Math.max(
        0,
        (pinchStrength - this.releaseThreshold) /
          (this.triggerThreshold - this.releaseThreshold),
      ),
    );

    // Solo rearmar cuando el pellizco se ha soltado y la mano está abierta
    if (pinchStrength < this.releaseThreshold) {
      this.armed = true;
      this.pinchStartTime = null;
    }

    // Pinza limpia: pinch alto y claramente superior al cierre general de la mano
    const isCleanPinch =
      pinchStrength >= this.triggerThreshold &&
      pinchStrength - grabStrength >= this.minPinchOverGrab;

    if (!isCleanPinch) {
      this.pinchStartTime = null;
      return { triggered: false, progress, isPinching: false };
    }

    let triggered = false;
    if (this.armed && now >= this.cooldownUntil) {
      if (this.pinchStartTime === null) {
        this.pinchStartTime = now;
      }

      // Exigir mantener la pinza limpia durante `minHoldMs` antes de disparar
      if (now - this.pinchStartTime >= this.minHoldMs) {
        this.armed = false;
        this.pinchStartTime = null;
        this.cooldownUntil = now + this.cooldownMs;
        triggered = true;
      }
    }

    return { triggered, progress, isPinching: isCleanPinch };
  }

  /** Rearma el detector (por ejemplo, cuando deja de detectarse la mano). */
  reset(): void {
    this.armed = true;
    this.pinchStartTime = null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE BARRIDO CON DOS MANOS  ("Deslizar" = retroceder / avanzar página)
// ─────────────────────────────────────────────────────────────────────────────

import type {
  FloorSelectId,
  LeapHand,
  LeapPointable,
  SwipeDirection,
  VerticalSwipeDirection,
  ZoomDirection,
} from "./types";

/**
- Detector con estado para el gesto de navegación "Barrido con dos manos".
- Exige que ambas manos estén presentes y se desplacen en la misma dirección
- horizontal con suficiente velocidad y con las manos abiertas.
 *
- - Ambas manos hacia la izquierda  → `direction = "left"`  (retroceder página)
- - Ambas manos hacia la derecha   → `direction = "right"` (avanzar página)
 */
export class TwoHandSwipeDetector {
  private cooldownUntil = 0;
  private gestureStartTime: number | null = null;
  private gestureDirection: SwipeDirection | null = null;

  private readonly minVelocityX = 220; // Velocidad horizontal mínima de cada mano (mm/s)
  private readonly maxGrabStrength = 0.5; // Ambas manos deben estar abiertas
  private readonly minDurationMs = 60; // Duración mínima del barrido (ms)
  private readonly maxDurationMs = 600; // Duración máxima antes de cancelar
  private readonly cooldownMs = 1200; // Tiempo de espera tras disparar el gesto

  /**
- Evalúa las dos manos del frame actual.
- Solo se llama cuando el frame contiene exactamente 2 manos.
   */
  update(
    hand1: LeapHand,
    hand2: LeapHand,
    now: number,
  ): { triggered: boolean; direction: SwipeDirection | null } {
    if (now < this.cooldownUntil) {
      return { triggered: false, direction: null };
    }

    const vx1 = hand1.palmVelocity[0];
    const vx2 = hand2.palmVelocity[0];
    const grab1 = hand1.grabStrength;
    const grab2 = hand2.grabStrength;

    // Ambas manos deben estar abiertas y moverse con velocidad suficiente
    const hand1Valid =
      Math.abs(vx1) >= this.minVelocityX && grab1 <= this.maxGrabStrength;
    const hand2Valid =
      Math.abs(vx2) >= this.minVelocityX && grab2 <= this.maxGrabStrength;

    if (!hand1Valid || !hand2Valid) {
      this.gestureStartTime = null;
      this.gestureDirection = null;
      return { triggered: false, direction: null };
    }

    // Ambas manos deben ir en el mismo sentido horizontal
    const dir1: SwipeDirection = vx1 > 0 ? "right" : "left";
    const dir2: SwipeDirection = vx2 > 0 ? "right" : "left";

    if (dir1 !== dir2) {
      this.gestureStartTime = null;
      this.gestureDirection = null;
      return { triggered: false, direction: null };
    }

    const currentDir = dir1;

    if (
      this.gestureStartTime === null ||
      this.gestureDirection !== currentDir
    ) {
      // Inicio de un nuevo barrido en esta dirección
      this.gestureStartTime = now;
      this.gestureDirection = currentDir;
      return { triggered: false, direction: currentDir };
    }

    const elapsed = now - this.gestureStartTime;

    if (elapsed > this.maxDurationMs) {
      // Barrido demasiado lento: cancelar y esperar el siguiente
      this.gestureStartTime = null;
      this.gestureDirection = null;
      return { triggered: false, direction: null };
    }

    if (elapsed >= this.minDurationMs) {
      // ¡Barrido válido detectado!
      this.gestureStartTime = null;
      this.gestureDirection = null;
      this.cooldownUntil = now + this.cooldownMs;
      return { triggered: true, direction: currentDir };
    }

    return { triggered: false, direction: currentDir };
  }

  /** Reinicia el estado del detector (cuando el número de manos cambia). */
  reset(): void {
    this.gestureStartTime = null;
    this.gestureDirection = null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE ADIÓS ×4  ("Wave goodbye" = volver al menú principal)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Detector con estado para el gesto "Adiós" de vuelta al menú principal.
 * Exige sacudidas laterales rápidas y repetidas (2 idas y vueltas completas)
 * en un intervalo corto, evitando disparos al desplazar el cursor por la pantalla.
 */
export class WaveGoodbyeDetector {
  private lastDirection: -1 | 0 | 1 = 0;
  private anchorX: number | null = null;
  private sequenceStartTime = 0;
  private lastSwingTime = 0;
  private reversals = 0;
  private cooldownUntil = 0;

  private readonly requiredWaves = 4; // 4 cambios de sentido (2 idas y vueltas completas)
  private readonly minVelocityX = 420; // Velocidad horizontal mínima alta (mm/s) para ignorar desplazamientos normales
  private readonly minTravelMm = 35; // Recorrido mínimo entre cambios de sentido (mm)
  private readonly maxPauseMs = 380; // Tiempo máximo entre sacudidas consecutivas (ms)
  private readonly maxTotalDurationMs = 1200; // Duración máxima total de toda la secuencia (ms)
  private readonly maxGrabStrength = 0.55; // La mano debe permanecer abierta
  private readonly cooldownMs = 1500; // Tiempo de espera tras disparar el gesto

  /**
   * Procesa la posición y velocidad actual de la palma para detectar el saludo rápido.
   */
  update(
    palmPosition: [number, number, number],
    palmVelocity: [number, number, number],
    grabStrength: number,
    now: number,
    handsCount = 1,
  ): { triggered: boolean; progress: number } {
    // No activar si hay 0 o más de 1 mano en escena
    if (handsCount !== 1) {
      this.resetSequence();
      return { triggered: false, progress: 0 };
    }

    if (now < this.cooldownUntil) {
      return { triggered: false, progress: 0 };
    }

    // Caduca la secuencia si pasa demasiado tiempo desde el último giro o desde el inicio
    if (
      this.lastSwingTime > 0 &&
      (now - this.lastSwingTime > this.maxPauseMs ||
        now - this.sequenceStartTime > this.maxTotalDurationMs)
    ) {
      this.resetSequence();
    }

    // Ignorar si el usuario cierra el puño
    if (grabStrength > this.maxGrabStrength) {
      this.resetSequence();
      return { triggered: false, progress: 0 };
    }

    const [x] = palmPosition;
    const [vx, vy] = palmVelocity;

    // Exigir movimiento rápido y claramente horizontal (durante el giro en el extremo vx pasa por 0 sin resetear)
    if (
      Math.abs(vx) < this.minVelocityX ||
      Math.abs(vx) <= Math.abs(vy) * 1.4
    ) {
      return { triggered: false, progress: this.reversals };
    }

    const dir: -1 | 1 = vx > 0 ? 1 : -1;

    if (this.lastDirection === 0) {
      this.lastDirection = dir;
      this.anchorX = x;
      this.sequenceStartTime = now;
      this.lastSwingTime = now;
      return { triggered: false, progress: 0 };
    }

    // Mientras sigue en el mismo sentido, actualizamos el extremo alcanzado
    if (dir === this.lastDirection) {
      if (
        this.anchorX === null ||
        (dir === 1 && x > this.anchorX) ||
        (dir === -1 && x < this.anchorX)
      ) {
        this.anchorX = x;
      }
      return { triggered: false, progress: this.reversals };
    }

    // Cambio de sentido: comprobamos que el desplazamiento lateral haya sido suficiente
    const travel = this.anchorX !== null ? Math.abs(x - this.anchorX) : 0;
    if (travel >= this.minTravelMm) {
      this.reversals += 1;
      this.lastDirection = dir;
      this.anchorX = x;
      this.lastSwingTime = now;

      if (this.reversals >= this.requiredWaves) {
        this.resetSequence();
        this.cooldownUntil = now + this.cooldownMs;
        return { triggered: true, progress: this.requiredWaves };
      }
    }

    return { triggered: false, progress: this.reversals };
  }

  /** Reinicia el conteo de oscilaciones del saludo. */
  resetSequence(): void {
    this.lastDirection = 0;
    this.anchorX = null;
    this.sequenceStartTime = 0;
    this.lastSwingTime = 0;
    this.reversals = 0;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE ZOOM CON DOS MANOS  ("Separar / juntar 2 manos" = zoom)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Detector con estado para zoom con dos manos abiertas moviéndose en sentidos opuestos:
 * - Solo detecta separar las manos (`"in"`), con las palmas sin mirarse entre sí,
 *   para aumentar/rotar el tamaño de letra (`normal -> grande -> muy grande -> normal`).
 */
export class TwoHandZoomDetector {
  private cooldownUntil = 0;
  private startTime: number | null = null;
  private direction: ZoomDirection | null = null;

  private readonly minVelocityX = 120;
  private readonly maxGrabStrength = 0.5;
  private readonly minDurationMs = 70;
  private readonly maxDurationMs = 650;
  private readonly cooldownMs = 700;

  update(
    hand1: LeapHand,
    hand2: LeapHand,
    now: number,
  ): { triggered: boolean; direction: ZoomDirection | null } {
    if (now < this.cooldownUntil) {
      return { triggered: false, direction: null };
    }

    const vx1 = hand1.palmVelocity[0];
    const vx2 = hand2.palmVelocity[0];
    const opposite = vx1 * vx2 < 0;
    const fastEnough =
      Math.abs(vx1) >= this.minVelocityX && Math.abs(vx2) >= this.minVelocityX;
    const openHands =
      hand1.grabStrength <= this.maxGrabStrength &&
      hand2.grabStrength <= this.maxGrabStrength;

    if (!opposite || !fastEnough || !openHands) {
      this.reset();
      return { triggered: false, direction: null };
    }

    // Ordenamos izquierda / derecha por palmPosition[0] para evaluar la normal de cada palma
    const [leftHand, rightHand] =
      hand1.palmPosition[0] <= hand2.palmPosition[0]
        ? [hand1, hand2]
        : [hand2, hand1];

    const leftNx = leftHand.palmNormal?.[0] ?? 0;
    const rightNx = rightHand.palmNormal?.[0] ?? 0;
    const palmsFacingEachOther = leftNx > 0.2 && rightNx < -0.2;

    // Si (x1 - x2) y (vx1 - vx2) tienen el mismo signo, la distancia horizontal crece (separar)
    const separating =
      (hand1.palmPosition[0] - hand2.palmPosition[0]) * (vx1 - vx2) > 0;

    const currentDir: ZoomDirection | null =
      separating && !palmsFacingEachOther ? "in" : null;

    if (currentDir === null) {
      this.reset();
      return { triggered: false, direction: null };
    }

    if (this.startTime === null || this.direction !== currentDir) {
      this.startTime = now;
      this.direction = currentDir;
      return { triggered: false, direction: null };
    }

    const elapsed = now - this.startTime;
    if (elapsed > this.maxDurationMs) {
      this.reset();
      return { triggered: false, direction: null };
    }

    if (elapsed >= this.minDurationMs) {
      this.cooldownUntil = now + this.cooldownMs;
      this.reset();
      return { triggered: true, direction: currentDir };
    }

    return { triggered: false, direction: null };
  }

  reset(): void {
    this.startTime = null;
    this.direction = null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE SWIPE VERTICAL  ("Palma arriba / abajo" = cambiar de planta)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Determina si la palma está mirando hacia arriba usando `palmNormal` y la posición
 * lateral del pulgar respecto a la palma:
 * - Mano derecha: palma abajo -> pulgar a la izquierda (dx < 0); palma arriba -> pulgar a la derecha (dx > 0).
 * - Mano izquierda: palma abajo -> pulgar a la derecha (dx > 0); palma arriba -> pulgar a la izquierda (dx < 0).
 * Por defecto devuelve `false` (mano horizontal / palma hacia abajo).
 */
export function isPalmFacingUp(
  hand: {
    type: "left" | "right";
    palmPosition: [number, number, number];
    palmNormal?: [number, number, number];
  },
  pointables: ReadonlyArray<{
    type?: number;
    tipPosition?: [number, number, number];
    stabilizedTipPosition?: [number, number, number];
  }>,
): boolean {
  const thumb = pointables.find(
    (p) => p.type === 0 && (p.tipPosition || p.stabilizedTipPosition),
  );
  const thumbPos = thumb?.tipPosition ?? thumb?.stabilizedTipPosition;
  if (thumbPos) {
    const dx = thumbPos[0] - hand.palmPosition[0];
    if (Math.abs(dx) >= 8) {
      return hand.type === "right" ? dx > 0 : dx < 0;
    }
  }

  if (hand.palmNormal) {
    return hand.palmNormal[1] > 0.15;
  }

  return false;
}

/**
 * Comprueba si los dedos no pulgares extendidos están juntos (pegados entre sí).
 * Se usa para distinguir el movimiento de subir/bajar 1 planta (dedos juntos)
 * de la mano abierta extendida (que selecciona la planta 5).
 */
export function areFingersTogether(
  pointables: ReadonlyArray<
    Pick<
      LeapPointable,
      "type" | "extended" | "tipPosition" | "stabilizedTipPosition"
    >
  >,
): boolean {
  const nonThumb = pointables
    .filter(
      (p) =>
        p.extended &&
        (p.type === 1 || p.type === 2 || p.type === 3 || p.type === 4) &&
        Boolean(p.tipPosition || p.stabilizedTipPosition),
    )
    .sort((a, b) => (a.type ?? 0) - (b.type ?? 0));

  if (nonThumb.length < 2) return false;

  let totalDist = 0;
  let pairs = 0;
  for (let i = 0; i < nonThumb.length - 1; i++) {
    const a = nonThumb[i].tipPosition ?? nonThumb[i].stabilizedTipPosition;
    const b =
      nonThumb[i + 1].tipPosition ?? nonThumb[i + 1].stabilizedTipPosition;
    if (!a || !b) continue;
    totalDist += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    pairs++;
  }

  return pairs > 0 && totalDist / pairs < 24;
}

/**
 * Traduce la combinación de dedos extendidos a la planta correspondiente:
 * - Pulgar solo -> Sótano (`sotano`)
 * - Pulgar + índice -> Planta Baja (`planta0`)
 * - Índice solo -> Planta 1 (`planta1`)
 * - Índice + corazón -> Planta 2 (`planta2`)
 * - Índice + corazón + anular -> Planta 3 (`planta3`)
 * - 4 dedos (sin pulgar) -> Planta 4 (`planta4`)
 * - Mano entera abierta (5 dedos sin juntar) -> Planta 5 (`planta5`)
 */
export function detectFloorByFingers(
  pointables: ReadonlyArray<
    Pick<
      LeapPointable,
      "type" | "extended" | "tipPosition" | "stabilizedTipPosition"
    >
  >,
): FloorSelectId | null {
  const has = (t: number) => pointables.some((p) => p.type === t && p.extended);
  const thumb = has(0);
  const index = has(1);
  const middle = has(2);
  const ring = has(3);
  const pinky = has(4);

  if (thumb && !index && !middle && !ring && !pinky) return "sotano";
  if (thumb && index && !middle && !ring && !pinky) return "planta0";
  if (!thumb && index && !middle && !ring && !pinky) return "planta1";
  if (!thumb && index && middle && !ring && !pinky) return "planta2";
  if (!thumb && index && middle && ring && !pinky) return "planta3";
  if (!thumb && index && middle && ring && pinky) return "planta4";
  if (
    thumb &&
    index &&
    middle &&
    ring &&
    pinky &&
    !areFingersTogether(pointables)
  ) {
    return "planta5";
  }

  return null;
}

/**
 * Detector genérico que exige mantener un valor estable durante `holdMs`
 * antes de dispararlo una sola vez por cambio.
 */
export class SteadyValueDetector<T> {
  private candidate: T | null = null;
  private since = 0;
  private fired = false;

  update(value: T | null, now: number, holdMs = 450): T | null {
    if (value !== this.candidate) {
      this.candidate = value;
      this.since = now;
      this.fired = false;
      return null;
    }

    if (!this.fired && this.candidate !== null && now - this.since >= holdMs) {
      this.fired = true;
      return this.candidate;
    }

    return null;
  }

  reset(): void {
    this.candidate = null;
    this.since = 0;
    this.fired = false;
  }
}

/**
 * Detector con estado para swipe vertical con la palma abierta (eje Y).
 * - Subir ("up"): mano horizontal (palma hacia abajo) + movimiento hacia arriba.
 * - Bajar ("down"): palma mirando hacia arriba + movimiento hacia abajo.
 */
export class VerticalSwipeDetector {
  private cooldownUntil = 0;
  private startTime: number | null = null;
  private direction: VerticalSwipeDirection | null = null;

  private readonly minVelocityY = 140;
  private readonly maxGrabStrength = 0.55;
  private readonly minDurationMs = 40;
  private readonly maxDurationMs = 550;
  private readonly cooldownMs = 950;
  private readonly multiHandBlockCooldownMs = 400;

  update(
    palmVelocity: [number, number, number],
    grabStrength: number,
    palmUp: boolean,
    now: number,
    handsCount = 1,
  ): { triggered: boolean; direction: VerticalSwipeDirection | null } {
    // Impedir activación si Leap no detecta exactamente 1 mano
    if (handsCount !== 1) {
      this.reset();
      if (handsCount >= 2) {
        this.cooldownUntil = Math.max(
          this.cooldownUntil,
          now + this.multiHandBlockCooldownMs,
        );
      }
      return { triggered: false, direction: null };
    }

    if (now < this.cooldownUntil) {
      return { triggered: false, direction: null };
    }

    const [vx, vy] = palmVelocity;
    const verticalDominant =
      Math.abs(vy) >= this.minVelocityY && Math.abs(vy) > Math.abs(vx) * 1.15;
    const openHand = grabStrength <= this.maxGrabStrength;

    if (!verticalDominant || !openHand) {
      this.reset();
      return { triggered: false, direction: null };
    }

    // Palma hacia abajo (!palmUp): solo subir; palma hacia arriba (palmUp): solo bajar.
    const currentDir: VerticalSwipeDirection | null =
      vy > 0 && !palmUp ? "up" : vy < 0 && palmUp ? "down" : null;

    if (currentDir === null) {
      this.reset();
      return { triggered: false, direction: null };
    }

    if (this.startTime === null || this.direction !== currentDir) {
      this.startTime = now;
      this.direction = currentDir;
      return { triggered: false, direction: null };
    }

    const elapsed = now - this.startTime;
    if (elapsed > this.maxDurationMs) {
      this.reset();
      return { triggered: false, direction: null };
    }

    if (elapsed >= this.minDurationMs) {
      this.cooldownUntil = now + this.cooldownMs;
      this.reset();
      return { triggered: true, direction: currentDir };
    }

    return { triggered: false, direction: null };
  }

  reset(): void {
    this.startTime = null;
    this.direction = null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR DE SWIPE HORIZONTAL (1 MANO) ("Palma izq/dcha" = pasar ficha)
// ─────────────────────────────────────────────────────────────────────────────

/**
- Detector con estado para swipe horizontal con una palma abierta (eje X).
- Exige exactamente una mano detectada, mano abierta y velocidad horizontal
- claramente dominante frente a la vertical. Si Leap detecta 2 o más manos,
- se cancela y bloquea brevemente para no competir con `TwoHandSwipeDetector`.
 */
export class HorizontalSwipeDetector {
  private cooldownUntil = 0;
  private startTime: number | null = null;
  private direction: SwipeDirection | null = null;

  private readonly minVelocityX = 260;
  private readonly maxGrabStrength = 0.55;
  private readonly minDurationMs = 60;
  private readonly maxDurationMs = 550;
  private readonly cooldownMs = 850;
  private readonly multiHandBlockCooldownMs = 400;

  update(
    palmVelocity: [number, number, number],
    grabStrength: number,
    now: number,
    handsCount = 1,
  ): { triggered: boolean; direction: SwipeDirection | null } {
    // Impedir activación si Leap no detecta exactamente 1 mano
    if (handsCount !== 1) {
      this.reset();
      if (handsCount >= 2) {
        this.cooldownUntil = Math.max(
          this.cooldownUntil,
          now + this.multiHandBlockCooldownMs,
        );
      }
      return { triggered: false, direction: null };
    }

    if (now < this.cooldownUntil) {
      return { triggered: false, direction: null };
    }

    const [vx, vy] = palmVelocity;
    const horizontalDominant =
      Math.abs(vx) >= this.minVelocityX && Math.abs(vx) > Math.abs(vy) * 1.25;
    const openHand = grabStrength <= this.maxGrabStrength;

    if (!horizontalDominant || !openHand) {
      this.reset();
      return { triggered: false, direction: null };
    }

    const currentDir: SwipeDirection = vx > 0 ? "right" : "left";

    if (this.startTime === null || this.direction !== currentDir) {
      this.startTime = now;
      this.direction = currentDir;
      return { triggered: false, direction: null };
    }

    const elapsed = now - this.startTime;
    if (elapsed > this.maxDurationMs) {
      this.reset();
      return { triggered: false, direction: null };
    }

    if (elapsed >= this.minDurationMs) {
      this.cooldownUntil = now + this.cooldownMs;
      this.reset();
      return { triggered: true, direction: currentDir };
    }

    return { triggered: false, direction: null };
  }

  reset(): void {
    this.startTime = null;
    this.direction = null;
  }
}
