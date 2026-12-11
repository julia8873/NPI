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
  dwellMs?: number;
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
  dwellMs,
  children,
}: GestureButtonProps) {
  const { ref, isHovered } = useGestureTarget<HTMLButtonElement>({
    id,
    onSelect,
    disabled,
    priority,
  });
  const [mouseHovered, setMouseHovered] = useState(false);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const effectiveHovered = (isHovered || mouseHovered) && !disabled;

  useEffect(() => {
    if (!dwellMs || !effectiveHovered || active) return;
    const timer = window.setTimeout(() => {
      onSelectRef.current();
    }, dwellMs);
    return () => window.clearTimeout(timer);
  }, [dwellMs, effectiveHovered, active]);

  return (
    <button
      ref={ref}
      type="button"
      data-gesture-id={id}
      aria-label={ariaLabel}
      aria-pressed={active}
      disabled={disabled}
      className={`${className} ${active ? "is-active" : ""} ${
        effectiveHovered ? "is-hovered" : ""
      } ${dwellMs && effectiveHovered && !active ? "is-dwelling" : ""}`.trim()}
      onMouseEnter={() => setMouseHovered(true)}
      onMouseLeave={() => setMouseHovered(false)}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}

function FloorHandPose({
  floorId,
  label,
}: {
  floorId: FloorId;
  label: string;
}) {
  return (
    <img
      src={`/hands/${floorId}.jpg`}
      alt={label}
      className="map-floor-img-card"
      draggable={false}
    />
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
    selectionMode: "openPalmHold",
  });
  const [mouseHovered, setMouseHovered] = useState(false);
  const onSelectRef = useRef(onSelect);
  const markerRef = useRef(marker);
  useEffect(() => {
    onSelectRef.current = onSelect;
    markerRef.current = marker;
  }, [onSelect, marker]);

  const effectiveHovered = isHovered || mouseHovered;

  useEffect(() => {
    if (!effectiveHovered || selected) return;
    const timer = window.setTimeout(() => {
      onSelectRef.current(markerRef.current);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [effectiveHovered, selected]);

  return (
    <button
      ref={ref}
      type="button"
      data-gesture-id={`map-pin-${marker.id}`}
      className={`map-pin-btn ${selected ? "is-selected" : ""} ${
        effectiveHovered ? "is-hovered" : ""
      } ${effectiveHovered && !selected ? "is-dwelling" : ""}`.trim()}
      style={{
        left: `${marker.xPct}%`,
        top: `${marker.yPct}%`,
      }}
      onMouseEnter={() => setMouseHovered(true)}
      onMouseLeave={() => setMouseHovered(false)}
      onClick={() => onSelect(marker)}
      title={title}
    >
      <span className="map-pin-dot" />
      {(showLabel || effectiveHovered || selected) && (
        <span className="map-pin-label">
          {marker.icon} {title}
        </span>
      )}
    </button>
  );
}

export function MapSection({ onNavigateSection }: MapSectionProps) {
  const { language, t } = useAccessibility();
  const {
    handsCount,
    telemetry,
    floorSelectorLocked,
    mapLocked,
    setMapGesturesOnly,
  } = useLeap();
  const ui = t.mapUi;

  useEffect(() => {
    setMapGesturesOnly(true);
    return () => setMapGesturesOnly(false);
  }, [setMapGesturesOnly]);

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
    qrExpanded || infoModalOpen,
  );
  const [imgRatio, setImgRatio] = useState<number>(4 / 3);
  const [stageSize, setStageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragAnchorRef = useRef<{
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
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
  }, [imgRatio]);

  const currentFloorIndex = useMemo(
    () => FLOORS.findIndex((f) => f.id === floorId),
    [floorId],
  );
  const currentFloor = FLOORS[currentFloorIndex] ?? FLOORS[1];

  const floorMarkers = useMemo(
    () => MAP_MARKERS.filter((m) => m.floor === floorId),
    [floorId],
  );

  const handleSelectMarker = useCallback((marker: MapMarkerDef) => {
    setFloorId(marker.floor);
    setSelectedMarker(marker);
    setDetailMarker(marker);
    setQrExpanded(false);
    setInfoModalOpen(false);
  }, []);

  // Swipe vertical con la palma para cambiar de planta (dentro del selector de plantas)
  useVerticalSwipe((direction) => {
    if (!floorSelectorLocked) return;
    setFloorId((prev) => {
      const idx = FLOORS.findIndex((f) => f.id === prev);
      if (idx === -1) return prev;
      const nextIdx =
        direction === "up"
          ? Math.min(FLOORS.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      return FLOORS[nextIdx].id;
    });
  }, floorSelectorLocked);

  // Selección directa de planta por combinación de dedos (dentro del selector)
  useFloorSelect((nextFloor) => {
    if (!floorSelectorLocked) return;
    setFloorId(nextFloor);
  }, floorSelectorLocked);

  // Zoom por número de dedos (1 = estándar 1.0× ... 5 = máximo) cuando el mapa está fijado
  useFingerZoom((fingers) => {
    if (!mapLocked) return;
    const nextZoom = Number((1 + (fingers - 1) * 0.35).toFixed(2));
    setZoomLevel(nextZoom);
    if (nextZoom === 1) {
      setPanOffset({ x: 0, y: 0 });
    }
  }, mapLocked);

  // Mover el plano en 2D con el pulgar
  useEffect(() => {
    if (handsCount !== 1 || !telemetry.indexHorizontal) {
      dragAnchorRef.current = null;
      return;
    }

    if (!dragAnchorRef.current) {
      dragAnchorRef.current = {
        x: telemetry.x,
        y: telemetry.z,
      };
      return;
    }

    const dx = telemetry.x - dragAnchorRef.current.x;
    const dy = telemetry.z - dragAnchorRef.current.y;
    if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
    dragAnchorRef.current = { x: telemetry.x, y: telemetry.z };

    const viewport = viewportRef.current;
    if (!viewport || !stageSize || stageSize.width === 0 || stageSize.height === 0) return;
    const maxPanX = Math.max(
      0,
      ((stageSize.width * zoomLevel - viewport.clientWidth) / (2 * stageSize.width)) * 100,
    );
    const maxPanY = Math.max(
      0,
      ((stageSize.height * zoomLevel - viewport.clientHeight) / (2 * stageSize.height)) * 100,
    );
    const maxStep = 8;
    const stepX = Math.max(-maxStep, Math.min(maxStep, -(dx * maxPanX) / 100));
    const stepY = Math.max(-maxStep, Math.min(maxStep, -(dy * maxPanY) / 100));

    setPanOffset((prev) => ({
      x: Number(Math.max(-maxPanX, Math.min(maxPanX, prev.x + stepX)).toFixed(2)),
      y: Number(Math.max(-maxPanY, Math.min(maxPanY, prev.y + stepY)).toFixed(2)),
    }));
  }, [
    handsCount,
    stageSize,
    telemetry.indexHorizontal,
    telemetry.x,
    telemetry.z,
    zoomLevel,
  ]);

  // Planos 2D por plantas
  return (
    <div className="map-section">
      {/* Selector horizontal de plantas encima del mapa con guía visual de dedos */}
      <div
        className={`map-floors-bar ${floorSelectorLocked ? "is-locked" : ""}`}
        role="tablist"
        aria-label={currentFloor.nameEs}
      >
        {FLOORS.map((floor) => {
          const label = language === "es" ? floor.shortEs : floor.shortEn;
          return (
            <GestureButton
              key={floor.id}
              id={`map-floor-${floor.id}`}
              className="map-floor-chip"
              active={floorId === floor.id}
              onSelect={() => setFloorId(floor.id)}
              ariaLabel={language === "es" ? floor.nameEs : floor.nameEn}
            >
              <FloorHandPose floorId={floor.id} label={label} />
            </GestureButton>
          );
        })}
      </div>

      <div className="map-main-row">
      {/* Visor del plano 2D de la planta actual */}
      <div className={`map-plan-card ${mapLocked ? "is-locked" : ""}`}>
        <div className="map-plan-badge">
          {language === "es" ? currentFloor.nameEs : currentFloor.nameEn}
          {floorMarkers.length === 0 ? ` · ${ui.noMarkersFloor}` : ""}
          {telemetry.indexHorizontal ? ` · ✋ ${ui.indexPanActive}` : ""}
        </div>
        {mapLocked && (
          <div className="map-plan-mode-indicator" role="status">
            <span aria-hidden="true">●</span>
            {ui.mapModeActive}
          </div>
        )}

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
      </div>

      {/* Zona inferior fija */}
      <div className="map-bottom-slot">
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
                    dwellMs={2000}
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
