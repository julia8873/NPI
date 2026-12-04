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
  TOTEM_ORIGIN,
  isProfessorInOfficeNow,
  type FloorId,
  type MapMarkerDef,
} from "../data/mapData";
import {
  useFingerZoom,
  useFloorSelect,
  useGestureTarget,
  useHorizontalSwipe,
  useLeap,
  useVerticalSwipe,
} from "../gestures/hooks";
import type { SectionId } from "../i18n/translations";
import { Etsiit3DViewer } from "./Etsiit3DViewer";
import { QrPatternSvg } from "./QrCode";

interface MapSectionProps {
  onNavigateSection: (id: SectionId) => void;
}

interface GestureButtonProps {
  id: string;
  onSelect: () => void;
  className?: string;
  active?: boolean;
  disabled?: boolean;
  priority?: number;
  ariaLabel?: string;
  children: ReactNode;
}

function GestureButton({
  id,
  onSelect,
  className = "",
  active = false,
  disabled = false,
  priority = 2,
  ariaLabel,
  children,
}: GestureButtonProps) {
  const { ref, isHovered } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect,
    disabled,
    priority,
  });

  return (
    <button
      ref={ref}
      type="button"
      data-gesture-id={id}
      aria-label={ariaLabel}
      aria-pressed={active}
      disabled={disabled}
      className={`${className} ${active ? "is-active" : ""} ${isHovered && !disabled ? "is-hovered" : ""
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
      data-gesture-id={`map-pin-${marker.id}`}
      className={`map-pin-btn ${selected ? "is-selected" : ""} ${isHovered ? "is-hovered" : ""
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
 * Vista interactiva del visor 3D del edificio.
 * Cuando el puntero está centrado (`map3dLocked`), permite hacer puño para abrir los planos 2D.
 */
function Building3DStage({
  locked,
  onEnterPlans,
}: {
  locked: boolean;
  onEnterPlans: () => void;
}) {
  const { ref } = useGestureTarget<HTMLDivElement>({
    id: "etsiit-3d-stage-fist",
    onSelect: onEnterPlans,
    disabled: !locked,
    priority: 1,
  });

  return (
    <div
      ref={ref}
      data-gesture-id="etsiit-3d-stage-fist"
      className={`map-plan-card map-3d-stage ${locked ? "is-locked" : ""}`}
      style={{ position: "relative", flex: 1, overflow: "hidden" }}
    >
      <Etsiit3DViewer />
    </div>
  );
}

export function MapSection({ onNavigateSection }: MapSectionProps) {
  const { language, t } = useAccessibility();
  const {
    handsCount,
    telemetry,
    floorSelectorLocked,
    mapLocked,
    map3dLocked,
    setMapGesturesOnly,
  } = useLeap();
  const ui = t.mapUi;

  // Empieza mostrando el edificio en 3D; al hacer puño pasa a "2d"
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  useEffect(() => {
    // Activamos los gestos específicos de mapa solo cuando ya estamos en los planos 2D
    setMapGesturesOnly(viewMode === "2d");
    return () => setMapGesturesOnly(false);
  }, [viewMode, setMapGesturesOnly]);

  const [floorId, setFloorId] = useState<FloorId>("planta0");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [selectedMarker, setSelectedMarker] = useState<MapMarkerDef | null>(
    null,
  );
  const [detailMarker, setDetailMarker] = useState<MapMarkerDef | null>(null);
  const [qrExpanded, setQrExpanded] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  useHorizontalSwipe(
    (direction) => {
      if (direction === "left") {
        setQrExpanded(false);
        setInfoModalOpen(false);
      }
    },
    viewMode === "2d" && (qrExpanded || infoModalOpen),
  );
  const [imgRatio, setImgRatio] = useState<number>(4 / 3);
  const [stageSize, setStageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const panOffsetRef = useRef(panOffset);
  useEffect(() => {
    panOffsetRef.current = panOffset;
  }, [panOffset]);
  const dragAnchorRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);

  useEffect(() => {
    if (viewMode !== "2d") return;
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === 0 || h === 0) return;
      if (w / h > imgRatio) {
        setStageSize({ width: Math.floor(h * imgRatio), height: h });
      } else {
        setStageSize({ width: w, height: Math.floor(w / imgRatio) });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [imgRatio, viewMode]);

  const currentFloorIndex = useMemo(
    () => FLOORS.findIndex((f) => f.id === floorId),
    [floorId],
  );
  const currentFloor = FLOORS[currentFloorIndex] ?? FLOORS[1];

  const floorMarkers = useMemo(
    () => MAP_MARKERS.filter((m) => m.floor === floorId),
    [floorId],
  );

  const commonMarkers = useMemo(
    () => MAP_MARKERS.filter((m) => m.kind === "service"),
    [],
  );

  const handleSelectMarker = useCallback((marker: MapMarkerDef) => {
    setFloorId(marker.floor);
    setSelectedMarker(marker);
    setDetailMarker(marker);
    setQrExpanded(false);
    setInfoModalOpen(false);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomLevel((z) => Math.min(2, Number((z + 0.5).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)));
      if (next <= 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  }, []);

  // Swipe vertical con la palma para cambiar de planta (solo en 2D y dentro del selector de plantas)
  useVerticalSwipe((direction) => {
    if (viewMode !== "2d" || !floorSelectorLocked) return;
    setFloorId((prev) => {
      const idx = FLOORS.findIndex((f) => f.id === prev);
      if (idx === -1) return prev;
      const nextIdx =
        direction === "up"
          ? Math.min(FLOORS.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      return FLOORS[nextIdx].id;
    });
  }, viewMode === "2d" && floorSelectorLocked);

  // Selección directa de planta por combinación de dedos (solo en 2D dentro del selector)
  useFloorSelect((nextFloor) => {
    if (viewMode !== "2d" || !floorSelectorLocked) return;
    setFloorId(nextFloor);
  }, viewMode === "2d" && floorSelectorLocked);

  // Zoom por número de dedos (1 = estándar 1.0× ... 5 = máximo) cuando el mapa está fijado
  useFingerZoom((fingers) => {
    if (viewMode !== "2d" || !mapLocked) return;
    const nextZoom = Number((1 + (fingers - 1) * 0.35).toFixed(2));
    setZoomLevel(nextZoom);
    if (nextZoom === 1) {
      setPanOffset({ x: 0, y: 0 });
    }
  }, viewMode === "2d" && mapLocked);

  // Mover el plano en 2D con el dedo índice
  useEffect(() => {
    if (viewMode !== "2d" || handsCount !== 1 || !telemetry.indexHorizontal) {
      dragAnchorRef.current = null;
      return;
    }

    if (!dragAnchorRef.current) {
      dragAnchorRef.current = {
        x: telemetry.x,
        y: telemetry.z,
        panX: panOffsetRef.current.x,
        panY: panOffsetRef.current.y,
      };
      return;
    }

    const dx = telemetry.x - dragAnchorRef.current.x;
    const dy = telemetry.z - dragAnchorRef.current.y;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;

    const stepX = Math.max(-3.5, Math.min(3.5, -dx * 0.06));
    const stepY = Math.max(-3.5, Math.min(3.5, -dy * 0.06));
    const maxPan = Math.max(22, ((zoomLevel - 1) / zoomLevel) * 48 + 22);

    setPanOffset((prev) => ({
      x: Number(Math.max(-maxPan, Math.min(maxPan, prev.x + stepX)).toFixed(2)),
      y: Number(Math.max(-maxPan, Math.min(maxPan, prev.y + stepY)).toFixed(2)),
    }));
  }, [
    viewMode,
    handsCount,
    telemetry.indexHorizontal,
    telemetry.x,
    telemetry.z,
    zoomLevel,
  ]);

  // MODO 1: Vista 3D exterior del edificio
  if (viewMode === "3d") {
    return (
      <div className="map-section">
        <Building3DStage
          locked={map3dLocked}
          onEnterPlans={() => setViewMode("2d")}
        />

        <div className="map-bottom-slot">
          <div className="map-left-controls">
            <GestureButton
              id="map-open-2d-btn"
              className="map-3d-big-btn"
              onSelect={() => setViewMode("2d")}
              ariaLabel={language === "es" ? "Ver planos 2D" : "Floor plans"}
            >
              {language === "es" ? "🗺️ Ver planos 2D" : "🗺️ Floor plans"}
            </GestureButton>
          </div>

          <div className="map-quick-bar">
            <span className="map-quick-title">{ui.quickDestinations}</span>
            <div className="map-quick-chips">
              {commonMarkers.map((marker) => (
                <GestureButton
                  key={marker.id}
                  id={`map-3d-quick-${marker.id}`}
                  className="map-quick-chip"
                  onSelect={() => {
                    handleSelectMarker(marker);
                    setViewMode("2d");
                  }}
                >
                  <span className="map-quick-chip-icon">{marker.icon}</span>
                  <span>
                    {language === "es" ? marker.titleEs : marker.titleEn}
                  </span>
                </GestureButton>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MODO 2: Planos 2D por plantas
  return (
    <div className="map-section">
      <div className="map-main-row">
      {/* Visor del plano 2D de la planta actual */}
      <div className={`map-plan-card ${mapLocked ? "is-locked" : ""}`}>
        <div className="map-plan-badge">
          {language === "es" ? currentFloor.nameEs : currentFloor.nameEn}
          {floorMarkers.length === 0 ? ` · ${ui.noMarkersFloor}` : ""}
          {telemetry.indexHorizontal ? ` · 👍 ${ui.indexPanActive}` : ""}
        </div>

        <div ref={viewportRef} className="map-plan-viewport">
          <div
            className="map-plan-stage"
            style={{
              width: stageSize ? `${stageSize.width}px` : "100%",
              height: stageSize ? `${stageSize.height}px` : "100%",
              transform: `translate(${panOffset.x}%, ${panOffset.y}%) scale(${zoomLevel})`,
              transformOrigin: "50% 50%",
            }}
          >
            <img
              src={currentFloor.image}
              alt={
                language === "es" ? currentFloor.nameEs : currentFloor.nameEn
              }
              className="map-plan-image"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  setImgRatio(img.naturalWidth / img.naturalHeight);
                }
              }}
            />

            <div
              className="map-totem-origin"
              style={{
                left: `${TOTEM_ORIGIN.xPct}%`,
                top: `${TOTEM_ORIGIN.yPct}%`,
              }}
            >
              <span className="map-totem-pulse" />
              <span className="map-totem-dot" />
              <span className="map-totem-tag">
                {floorId === TOTEM_ORIGIN.floor ? ui.totemHere : ui.stairsHere}
              </span>
            </div>

            {floorMarkers.map((marker) => (
              <FloorMarkerPin
                key={marker.id}
                marker={marker}
                title={language === "es" ? marker.titleEs : marker.titleEn}
                selected={selectedMarker?.id === marker.id}
                showLabel={zoomLevel >= 1.35 || floorMarkers.length <= 4}
                onSelect={handleSelectMarker}
              />
            ))}
          </div>
        </div>
        </div>

        {/* Selector vertical de plantas en el lateral derecho */}
        <div
          className={`map-floors-bar ${floorSelectorLocked ? "is-locked" : ""}`}
          role="tablist"
          aria-label={currentFloor.nameEs}
        >
          {[...FLOORS].reverse().map((floor) => (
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
      </div>

      {/* Zona inferior fija: controles 3D/zoom a la izquierda + puntos de interés / ficha a la derecha */}
      <div className="map-bottom-slot">
        <div className="map-left-controls">
          <GestureButton
            id="map-back-to-3d"
            className="map-3d-big-btn"
            onSelect={() => setViewMode("3d")}
            ariaLabel={language === "es" ? "Edificio 3D" : "3D Building"}
          >
            {language === "es" ? "🏫 Vista 3D" : "🏫 3D View"}
          </GestureButton>
          <div className="map-zoom-row">
            <GestureButton
              id="map-zoom-in"
              className="map-zoom-btn"
              onSelect={handleZoomIn}
              disabled={zoomLevel >= 2}
              ariaLabel={ui.zoomIn}
            >
              +
            </GestureButton>
            <GestureButton
              id="map-zoom-out"
              className="map-zoom-btn"
              onSelect={handleZoomOut}
              disabled={zoomLevel <= 1}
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
              {`${zoomLevel.toFixed(1)}×`}
            </GestureButton>
          </div>
        </div>
        {detailMarker ? (
          <div className="map-detail-card" role="dialog" aria-live="polite">
            <div className="map-detail-title map-detail-top-title">
              <span>{detailMarker.icon}</span>
              <strong>
                {language === "es"
                  ? detailMarker.titleEs
                  : detailMarker.titleEn}
              </strong>
            </div>

            <div className="map-route-with-qr">
              {detailMarker.kind === "classroom" && detailMarker.classes && (
                <GestureButton
                  id="map-open-schedule-btn"
                  className="map-qr-box map-vertical-tile"
                  onSelect={() => setInfoModalOpen(true)}
                >
                  <span className="map-vertical-tile-icon" aria-hidden="true">
                    📅
                  </span>
                  <span className="map-vertical-tile-label">
                    {language === "es" ? "Ver horario" : "View schedule"}
                  </span>
                </GestureButton>
              )}

              {detailMarker.kind === "office" && detailMarker.officeInfo && (
                <GestureButton
                  id="map-open-office-btn"
                  className="map-qr-box map-vertical-tile"
                  onSelect={() => setInfoModalOpen(true)}
                >
                  <span className="map-vertical-tile-icon" aria-hidden="true">
                    👨‍🏫
                  </span>
                  <span className="map-vertical-tile-label">
                    {language === "es" ? "Ver despacho" : "View office"}
                  </span>
                </GestureButton>
              )}

              {detailMarker.kind === "service" && detailMarker.targetSection && (
                <GestureButton
                  id="map-open-section-btn"
                  className="map-qr-box map-vertical-tile"
                  onSelect={() =>
                    onNavigateSection(detailMarker.targetSection!)
                  }
                >
                  <span className="map-vertical-tile-icon" aria-hidden="true">
                    🔗
                  </span>
                  <span className="map-vertical-tile-label">
                    {ui.openSection}
                  </span>
                </GestureButton>
              )}

              <GestureButton
                id="map-qr-btn"
                className="map-qr-box map-vertical-tile"
                onSelect={() => setQrExpanded(true)}
                ariaLabel={ui.qrTitle}
              >
                <div className="map-qr-frame">
                  <QrPatternSvg
                    seed={detailMarker.qrValue}
                    className="map-qr-svg"
                  />
                </div>
                <span className="map-vertical-tile-label">{ui.qrTitle}</span>
              </GestureButton>

              <GestureButton
                id="map-close-detail"
                className="map-qr-box map-vertical-tile map-vertical-close"
                onSelect={() => {
                  setDetailMarker(null);
                  setSelectedMarker(null);
                  setQrExpanded(false);
                  setInfoModalOpen(false);
                }}
              >
                <span className="map-vertical-tile-icon" aria-hidden="true">
                  ✕
                </span>
                <span className="map-vertical-tile-label">{ui.closeDetail}</span>
              </GestureButton>
            </div>
          </div>
        ) : (
          <div className="map-quick-bar">
            <span className="map-quick-title">
              {ui.quickDestinations} ·{" "}
              {language === "es" ? currentFloor.nameEs : currentFloor.nameEn}
            </span>
            {floorMarkers.length > 0 ? (
              <div className="map-quick-chips">
                {floorMarkers.map((marker) => (
                  <GestureButton
                    key={marker.id}
                    id={`map-quick-${marker.id}`}
                    className="map-quick-chip"
                    active={selectedMarker?.id === marker.id}
                    onSelect={() => handleSelectMarker(marker)}
                  >
                    <span className="map-quick-chip-icon">{marker.icon}</span>
                    <span>
                      {language === "es" ? marker.titleEs : marker.titleEn}
                    </span>
                  </GestureButton>
                ))}
              </div>
            ) : (
              <div className="map-quick-empty">{ui.noMarkersFloor}</div>
            )}
          </div>
        )}
      </div>

      {qrExpanded && detailMarker && (
        <div
          className="map-qr-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={ui.qrTitle}
        >
          <div className="map-qr-modal">
            <h3 className="map-qr-modal-title">
              {detailMarker.icon}{" "}
              {language === "es" ? detailMarker.titleEs : detailMarker.titleEn}
            </h3>
            <div className="map-qr-modal-frame">
              <QrPatternSvg
                seed={detailMarker.qrValue}
                className="map-qr-svg"
              />
            </div>
            <p className="map-qr-modal-sub">{ui.qrSubtitle}</p>
            <p className="map-qr-modal-hint">
              {language === "es"
                ? "← Desliza la palma a la izquierda para cerrar"
                : "← Swipe palm left to close"}
            </p>
            <GestureButton
              id="map-qr-close"
              className="map-cancel-btn"
              onSelect={() => setQrExpanded(false)}
            >
              {ui.closeDetail}
            </GestureButton>
          </div>
        </div>
      )}
      {infoModalOpen && detailMarker && (
        <div
          className="map-qr-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={
            language === "es" ? detailMarker.titleEs : detailMarker.titleEn
          }
        >
          <div className="map-qr-modal map-info-modal">
            <h3 className="map-qr-modal-title">
              {detailMarker.icon}{" "}
              {language === "es" ? detailMarker.titleEs : detailMarker.titleEn}
            </h3>

            {detailMarker.kind === "classroom" && detailMarker.classes && (
              <div className="map-info-modal-body">
                <div className="map-detail-subtitle">
                  {ui.classroomScheduleTitle}
                </div>
                <div className="map-schedule-list map-schedule-list-large">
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
              <div className="map-info-modal-body">
                <div className="map-office-grid map-office-grid-large">
                  <div>
                    <span className="map-route-tag">
                      {ui.officeProfessorLabel}:{" "}
                    </span>
                    <strong>{detailMarker.officeInfo.professor}</strong>
                  </div>
                  <div>
                    <span className="map-route-tag">
                      {ui.officeDeptLabel}:{" "}
                    </span>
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
                  className={`map-office-status ${isProfessorInOfficeNow(detailMarker.officeInfo)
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

            <p className="map-qr-modal-hint">
              {language === "es"
                ? "← Desliza la palma a la izquierda para cerrar"
                : "← Swipe palm left to close"}
            </p>
            <GestureButton
              id="map-info-close"
              className="map-cancel-btn"
              onSelect={() => setInfoModalOpen(false)}
            >
              {ui.closeDetail}
            </GestureButton>
          </div>
        </div>
      )}
    </div>
  );
}
