import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  FLOORS,
  MAP_MARKERS,
  ORIGIN_PRESETS,
  TOTEM_ORIGIN,
  isProfessorInOfficeNow,
  type FloorId,
  type MapMarkerDef,
} from "../data/mapData";
import {
  useFistListener,
  useGestureTarget,
  useLeap,
  usePinch,
  useTwoHandZoom,
  useVerticalSwipe,
} from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { QrPatternSvg } from "./QrCode";

interface MapSectionProps {
  onNavigateSection: (id: SectionId) => void;
}

interface GestureButtonProps {
  id: string;
  onSelect: () => void;
  className?: string;
  active?: boolean;
  priority?: number;
  ariaLabel?: string;
  children: ReactNode;
}

/**
 * Botón reutilizable registrado en el sistema de gestos (hover + puño para activar).
 */
function GestureButton({
  id,
  onSelect,
  className = "",
  active = false,
  priority = 2,
  ariaLabel,
  children,
}: GestureButtonProps) {
  const { ref, isHovered } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect,
    priority,
  });

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={active}
      className={`${className} ${active ? "is-active" : ""} ${
        isHovered ? "is-hovered" : ""
      }`.trim()}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}

interface FloorMarkerPinProps {
  marker: MapMarkerDef;
  title: string;
  selected: boolean;
  showLabel: boolean;
  onSelect: (marker: MapMarkerDef) => void;
}

/**
 * Marcador interactivo sobre el plano 2D.
 * Al señalarlo con la mano se destaca con otro color y muestra su etiqueta.
 */
function FloorMarkerPin({
  marker,
  title,
  selected,
  showLabel,
  onSelect,
}: FloorMarkerPinProps) {
  const { ref, isHovered } = useGestureTarget<HTMLButtonElement>({
    id: `map-pin-${marker.id}`,
    onSelect: () => onSelect(marker),
    priority: 3,
  });

  return (
    <button
      ref={ref}
      type="button"
      className={`map-pin-btn ${selected ? "is-selected" : ""} ${
        isHovered ? "is-hovered" : ""
      }`}
      style={{
        left: `${marker.xPct}%`,
        top: `${marker.yPct}%`,
      }}
      onClick={() => onSelect(marker)}
      title={title}
    >
      <span className="map-pin-dot" />
      {(showLabel || isHovered || selected) && (
        <span className="map-pin-label">
          {marker.icon} {title}
        </span>
      )}
    </button>
  );
}

/**
 * Sección de Mapa 2D interactivo por plantas para TotemLeap:
 * - Swipe vertical con la palma: cambiar de planta (arriba/abajo).
 * - Zoom bimanual (separar/juntar dos manos abiertas): acercar/alejar plano.
 * - Señalar con la mano: destaca el punto de interés con otro color.
 * - Cerrar puño: inicia la guía (ruta en el plano + código QR para el móvil).
 * - Pinza (pulgar + índice): abre ficha de aula/despacho o redirige a Comedor/Secretaría/Biblioteca.
 */
export function MapSection({ onNavigateSection }: MapSectionProps) {
  const { language, t } = useAccessibility();
  const { handsCount, telemetry, hoveredTargetId } = useLeap();
  const ui = t.mapUi;

  const [floorId, setFloorId] = useState<FloorId>("planta0");
  const [originId, setOriginId] = useState<string>("totem-hall");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedMarker, setSelectedMarker] = useState<MapMarkerDef | null>(
    null,
  );
  const [detailMarker, setDetailMarker] = useState<MapMarkerDef | null>(null);
  const [photoStep, setPhotoStep] = useState<number>(1);
  const lastHoveredRef = useRef<{ marker: MapMarkerDef; at: number } | null>(
    null,
  );

  // Recuerda el último marcador señalado durante unos milisegundos para evitar
  // perder la selección si la mano tiembla ligeramente al cerrar el puño.
  useEffect(() => {
    if (!hoveredTargetId) return;
    const cleanId = hoveredTargetId
      .replace(/^map-pin-/, "")
      .replace(/^map-quick-/, "");
    const marker = MAP_MARKERS.find((m) => m.id === cleanId);
    if (marker) {
      lastHoveredRef.current = { marker, at: Date.now() };
    }
  }, [hoveredTargetId]);

  const currentOrigin = useMemo(
    () => ORIGIN_PRESETS.find((o) => o.id === originId) ?? ORIGIN_PRESETS[0],
    [originId],
  );

  const currentFloorIndex = useMemo(
    () => FLOORS.findIndex((f) => f.id === floorId),
    [floorId],
  );
  const currentFloor = FLOORS[currentFloorIndex] ?? FLOORS[1];

  const floorMarkers = useMemo(
    () => MAP_MARKERS.filter((m) => m.floor === floorId),
    [floorId],
  );

  // Inicia la guía (ruta + QR) al cerrar el puño sobre un punto de interés
  const handleStartGuide = useCallback((marker: MapMarkerDef) => {
    setFloorId(marker.floor);
    setSelectedMarker(marker);
    setDetailMarker(null);
    setPhotoStep(1);
  }, []);

  // Ejecuta la acción secundaria (pinza): ficha de aula/despacho o redirección a sección
  const handlePinchAction = useCallback(
    (marker: MapMarkerDef) => {
      if (marker.kind === "service" && marker.targetSection) {
        onNavigateSection(marker.targetSection);
        return;
      }
      setDetailMarker(marker);
    },
    [onNavigateSection],
  );

  // Resuelve qué marcador está señalado bajo el cursor o seleccionado actualmente
  const resolveTargetMarker = useCallback(
    (targetId: string | null): MapMarkerDef | null => {
      if (targetId) {
        const cleanId = targetId
          .replace(/^map-pin-/, "")
          .replace(/^map-quick-/, "");
        const hovered = MAP_MARKERS.find((m) => m.id === cleanId);
        if (hovered) return hovered;
      }
      return selectedMarker;
    },
    [selectedMarker],
  );

  const handleZoomIn = useCallback(() => {
    setZoomLevel((z) => Math.min(2, Number((z + 0.5).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(2))));
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(1);
  }, []);

  // Swipe vertical con la palma para cambiar de planta
  useVerticalSwipe((direction) => {
    setFloorId((prev) => {
      const idx = FLOORS.findIndex((f) => f.id === prev);
      if (idx === -1) return prev;
      const nextIdx =
        direction === "up"
          ? Math.min(FLOORS.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      return FLOORS[nextIdx].id;
    });
  }, true);

  // Zoom bimanual (separar = acercar, juntar = alejar)
  useTwoHandZoom((direction) => {
    if (direction === "in") {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  }, true);

  // Respaldo al cerrar el puño:
  // 1) Si el cursor salió justo del botón al cerrar la mano (< 900 ms), usa ese marcador.
  // 2) Si no había ningún botón bajo el cursor, inicia o cicla la ruta entre los puntos de la planta actual.
  useFistListener((targetId) => {
    if (targetId) return;
    const recent = lastHoveredRef.current;
    if (recent && Date.now() - recent.at < 900) {
      handleStartGuide(recent.marker);
      return;
    }
    const candidates = floorMarkers.length > 0 ? floorMarkers : MAP_MARKERS;
    const currentIdx = selectedMarker
      ? candidates.findIndex((m) => m.id === selectedMarker.id)
      : -1;
    const nextMarker = candidates[(currentIdx + 1) % candidates.length];
    if (nextMarker) {
      handleStartGuide(nextMarker);
    }
  }, true);

  // Gesto propio de "Pinza" (pulgar + índice): abre ficha de aula/despacho o redirige a sección
  usePinch(
    (targetId) => {
      const marker = resolveTargetMarker(targetId ?? hoveredTargetId);
      if (marker) {
        handlePinchAction(marker);
      }
    },
    true,
  );

  // Pan suave con la posición de la mano cuando el plano está ampliado
  const panOffset = useMemo(() => {
    if (zoomLevel <= 1 || handsCount === 0) {
      return { x: 0, y: 0 };
    }
    const maxPan = ((zoomLevel - 1) / zoomLevel) * 28;
    const normX = Math.max(-1, Math.min(1, telemetry.x / 140));
    const normY = Math.max(-1, Math.min(1, telemetry.z / 95));
    return {
      x: Number((-normX * maxPan).toFixed(2)),
      y: Number((-normY * maxPan).toFixed(2)),
    };
  }, [zoomLevel, handsCount, telemetry.x, telemetry.z]);

  const transformOrigin = useMemo(() => {
    if (selectedMarker && selectedMarker.floor === floorId) {
      return `${selectedMarker.xPct}% ${selectedMarker.yPct}%`;
    }
    if (floorId === TOTEM_ORIGIN.floor) {
      return `${TOTEM_ORIGIN.xPct}% ${TOTEM_ORIGIN.yPct}%`;
    }
    return "50% 50%";
  }, [selectedMarker, floorId]);

  const activeRoutePointsStr = useMemo(() => {
    if (!selectedMarker || selectedMarker.floor !== floorId) return null;
    if (currentOrigin.floor === floorId) {
      return `${currentOrigin.xPct},${currentOrigin.yPct} ${selectedMarker.xPct},${selectedMarker.yPct}`;
    }
    return selectedMarker.routePoints.map(([x, y]) => `${x},${y}`).join(" ");
  }, [selectedMarker, floorId, currentOrigin]);

  const getSecondaryActionLabel = (marker: MapMarkerDef) => {
    if (marker.kind === "service") return ui.pinchGoSection;
    if (marker.kind === "office") return ui.pinchOpenOffice;
    return ui.pinchOpenSchedule;
  };

  return (
    <div className="map-section">
      {/* Selector opcional de ubicación actual ("Estoy en:") */}
      <div className="map-origin-bar">
        <span className="map-origin-label">{ui.originSelectorLabel}</span>
        <div className="map-origin-chips">
          {ORIGIN_PRESETS.map((origin) => (
            <GestureButton
              key={origin.id}
              id={`map-origin-${origin.id}`}
              className="map-origin-chip"
              active={originId === origin.id}
              onSelect={() => {
                setOriginId(origin.id);
                if (!selectedMarker) setFloorId(origin.floor);
              }}
            >
              {language === "es" ? origin.shortEs : origin.shortEn}
            </GestureButton>
          ))}
        </div>
      </div>

      {/* Selector de las 7 plantas */}
      <div className="map-floors-bar" role="tablist" aria-label={currentFloor.nameEs}>
        {FLOORS.map((floor) => (
          <GestureButton
            key={floor.id}
            id={`map-floor-${floor.id}`}
            className="map-floor-chip"
            active={floorId === floor.id}
            onSelect={() => setFloorId(floor.id)}
          >
            {language === "es" ? floor.shortEs : floor.shortEn}
          </GestureButton>
        ))}
      </div>

      {/* Visor del plano 2D de la planta actual */}
      <div className="map-plan-card">
        <div className="map-plan-badge">
          {language === "es" ? currentFloor.nameEs : currentFloor.nameEn}
          {floorMarkers.length === 0 ? ` · ${ui.noMarkersFloor}` : ""}
        </div>

        <div className="map-zoom-controls">
          <GestureButton
            id="map-zoom-in"
            className="map-zoom-btn"
            onSelect={handleZoomIn}
            ariaLabel={ui.zoomIn}
          >
            +
          </GestureButton>
          <GestureButton
            id="map-zoom-out"
            className="map-zoom-btn"
            onSelect={handleZoomOut}
            ariaLabel={ui.zoomOut}
          >
            −
          </GestureButton>
          <GestureButton
            id="map-zoom-reset"
            className="map-zoom-btn map-zoom-reset"
            onSelect={handleZoomReset}
            ariaLabel={ui.zoomReset}
          >
            {zoomLevel > 1 ? `${zoomLevel.toFixed(1)}×` : "1:1"}
          </GestureButton>
        </div>

        <div className="map-plan-viewport">
          <div
            className="map-plan-stage"
            style={{
              transform: `translate(${panOffset.x}%, ${panOffset.y}%) scale(${zoomLevel})`,
              transformOrigin,
            }}
          >
            <img
              src={currentFloor.image}
              alt={
                language === "es" ? currentFloor.nameEs : currentFloor.nameEn
              }
              className="map-plan-image"
              draggable={false}
            />

            {/* Trazado SVG de la ruta sobre el plano de la planta destino */}
            {activeRoutePointsStr && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="map-route-overlay"
                aria-hidden="true"
              >
                <polyline
                  points={activeRoutePointsStr}
                  className="map-route-line-bg"
                />
                <polyline
                  points={activeRoutePointsStr}
                  className="map-route-line-fg"
                />
              </svg>
            )}

            {/* Punto de origen: ubicación actual elegida o Escaleras/Ascensor si estás en otra planta */}
            {currentOrigin.floor === floorId ? (
              <div
                className="map-totem-origin"
                style={{
                  left: `${currentOrigin.xPct}%`,
                  top: `${currentOrigin.yPct}%`,
                }}
              >
                <span className="map-totem-pulse" />
                <span className="map-totem-dot" />
                <span className="map-totem-tag">{ui.youAreHere}</span>
              </div>
            ) : (
              <div
                className="map-totem-origin"
                style={{
                  left: `${TOTEM_ORIGIN.xPct}%`,
                  top: `${TOTEM_ORIGIN.yPct}%`,
                }}
              >
                <span className="map-totem-dot" />
                <span className="map-totem-tag">{ui.stairsHere}</span>
              </div>
            )}

            {/* Puntos de interés de la planta actual */}
            {floorMarkers.map((marker) => (
              <FloorMarkerPin
                key={marker.id}
                marker={marker}
                title={language === "es" ? marker.titleEs : marker.titleEn}
                selected={selectedMarker?.id === marker.id}
                showLabel={zoomLevel >= 1.35 || floorMarkers.length <= 4}
                onSelect={handleStartGuide}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Ficha de detalle (Pinza) para Aulas o Despachos */}
      {detailMarker && (
        <div className="map-detail-card" role="dialog" aria-live="polite">
          <div className="map-route-header">
            <div className="map-detail-title">
              <span>{detailMarker.icon}</span>
              <strong>
                {language === "es" ? detailMarker.titleEs : detailMarker.titleEn}
              </strong>
            </div>
            <GestureButton
              id="map-close-detail"
              className="map-cancel-btn"
              onSelect={() => setDetailMarker(null)}
            >
              {ui.closeDetail}
            </GestureButton>
          </div>

          {detailMarker.kind === "classroom" && detailMarker.classes && (
            <div className="map-detail-body">
              <div className="map-detail-subtitle">
                {ui.classroomScheduleTitle}
              </div>
              <div className="map-schedule-list">
                {detailMarker.classes.map((item, idx) => (
                  <div key={idx} className="map-schedule-row">
                    <span className="map-schedule-time">{item.time}</span>
                    <span className="map-schedule-subject">
                      {language === "es" ? item.subjectEs : item.subjectEn}
                    </span>
                    <span className="map-schedule-group">{item.group}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {detailMarker.kind === "office" && detailMarker.officeInfo && (
            <div className="map-detail-body">
              <div className="map-office-grid">
                <div>
                  <span className="map-route-tag">
                    {ui.officeProfessorLabel}:{" "}
                  </span>
                  <strong>{detailMarker.officeInfo.professor}</strong>
                </div>
                <div>
                  <span className="map-route-tag">{ui.officeDeptLabel}: </span>
                  <span>
                    {language === "es"
                      ? detailMarker.officeInfo.departmentEs
                      : detailMarker.officeInfo.departmentEn}
                  </span>
                </div>
                <div>
                  <span className="map-route-tag">
                    {ui.officeTutoringLabel}:{" "}
                  </span>
                  <span>
                    {language === "es"
                      ? detailMarker.officeInfo.scheduleEs
                      : detailMarker.officeInfo.scheduleEn}
                  </span>
                </div>
              </div>
              <div
                className={`map-office-status ${
                  isProfessorInOfficeNow(detailMarker.officeInfo)
                    ? "is-present"
                    : "is-absent"
                }`}
              >
                {isProfessorInOfficeNow(detailMarker.officeInfo)
                  ? `🟢 ${ui.officeInNow}`
                  : `🔴 ${ui.officeOutNow}`}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Guía activa (Puño): ruta en pantalla + código QR para el móvil */}
      {selectedMarker && !detailMarker && (
        <div className="map-route-card">
          <div className="map-route-with-qr">
            <div className="map-route-info-col">
              <div className="map-route-header">
                <div className="map-route-summary">
                  <div className="map-route-line">
                    <span className="map-route-tag">📍 {ui.originLabel}:</span>{" "}
                    <span>
                      {originId !== "totem-hall"
                        ? language === "es"
                          ? currentOrigin.labelEs
                          : currentOrigin.labelEn
                        : selectedMarker.photoRoute
                          ? language === "es"
                            ? selectedMarker.photoRoute.originEs
                            : selectedMarker.photoRoute.originEn
                          : language === "es"
                            ? currentOrigin.labelEs
                            : currentOrigin.labelEn}
                    </span>
                  </div>
                  <div className="map-route-line">
                    <span className="map-route-tag">
                      🎯 {ui.destinationLabel}:
                    </span>{" "}
                    <strong>
                      {selectedMarker.icon}{" "}
                      {language === "es"
                        ? selectedMarker.titleEs
                        : selectedMarker.titleEn}
                    </strong>
                  </div>
                </div>
              </div>

              {selectedMarker.photoRoute ? (
                <div className="map-photo-visor">
                  <img
                    src={`${selectedMarker.photoRoute.basePath}${photoStep}${selectedMarker.photoRoute.ext}`}
                    alt={`${ui.photoStepLabel} ${photoStep}`}
                    className="map-photo-img"
                  />
                  <div className="map-photo-meta">
                    <div className="map-photo-step-badge">
                      {ui.photoStepLabel} {photoStep}/
                      {selectedMarker.photoRoute.count}
                    </div>
                    <div className="map-photo-instruction">
                      {photoStep >= selectedMarker.photoRoute.count
                        ? ui.photoArrived
                        : (selectedMarker.photoRoute.turnsPerPhoto[
                              photoStep - 1
                            ] ?? 0) > 0
                          ? `${ui.photoTurn} ${selectedMarker.photoRoute.turnsPerPhoto[photoStep - 1]}°`
                          : `${ui.photoWalkSteps} ${selectedMarker.photoRoute.stepsPerPhoto[photoStep - 1] ?? 4} m`}
                    </div>
                    <div className="map-photo-nav">
                      <GestureButton
                        id="map-photo-prev"
                        className="map-photo-btn"
                        onSelect={() =>
                          setPhotoStep((p) => Math.max(1, p - 1))
                        }
                      >
                        {ui.photoPrev}
                      </GestureButton>
                      <GestureButton
                        id="map-photo-next"
                        className="map-photo-btn"
                        onSelect={() =>
                          setPhotoStep((p) =>
                            Math.min(
                              selectedMarker.photoRoute!.count,
                              p + 1,
                            ),
                          )
                        }
                      >
                        {ui.photoNext}
                      </GestureButton>
                    </div>
                  </div>
                </div>
              ) : (
                <ol className="map-route-steps">
                  {(language === "es"
                    ? selectedMarker.stepsEs
                    : selectedMarker.stepsEn
                  ).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              )}

              <div className="map-route-actions">
                <GestureButton
                  id="map-pinch-action-btn"
                  className="map-action-pill"
                  onSelect={() => handlePinchAction(selectedMarker)}
                >
                  {getSecondaryActionLabel(selectedMarker)}
                </GestureButton>
                <GestureButton
                  id="map-cancel-route"
                  className="map-cancel-btn"
                  onSelect={() => setSelectedMarker(null)}
                >
                  {ui.cancelRoute}
                </GestureButton>
              </div>
            </div>

            <div className="map-qr-box" aria-label={ui.qrTitle}>
              <div className="map-qr-frame">
                <QrPatternSvg seed={selectedMarker.qrValue} className="map-qr-svg" />
              </div>
              <span className="map-qr-title">{ui.qrTitle}</span>
              <span className="map-qr-sub">{ui.qrSubtitle}</span>
            </div>
          </div>
        </div>
      )}

      {/* Puntos de interés rápidos (seleccionables con puño o pinza) */}
      <div className="map-quick-bar">
        <span className="map-quick-title">{ui.quickDestinations}:</span>
        <div className="map-quick-chips">
          {MAP_MARKERS.map((marker) => (
            <GestureButton
              key={marker.id}
              id={`map-quick-${marker.id}`}
              className="map-quick-chip"
              active={selectedMarker?.id === marker.id}
              onSelect={() => handleStartGuide(marker)}
            >
              <span>{marker.icon}</span>
              <span>{language === "es" ? marker.titleEs : marker.titleEn}</span>
            </GestureButton>
          ))}
        </div>
      </div>
    </div>
  );
}
