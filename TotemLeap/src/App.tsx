import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import "./App.css";
import { GestureCursor } from "./components/GestureCursor";
import { BarraInferior } from "./components/BarraInferior";
import { DiagnosticoLeap } from "./components/DiagnosticoLeap";
import { GestureGuideBar } from "./components/GestureGuideBar";
import { NewsBanner } from "./components/NewsBanner";
import { Screensaver } from "./components/Screensaver";
import { SectionIcon } from "./components/SectionIcons";
import { SectionsBoard } from "./components/SectionsBoard";
import { SectionView, type SectionTransitionMode } from "./components/SectionView";
import { TotemHeader } from "./components/TotemHeader";
import { AccessibilityProvider } from "./context/AccessibilityProvider";
import { SECTION_THEME_MAP } from "./data/sections";
import { useLeap } from "./gestures/hooks";
import { LeapProvider } from "./gestures/LeapProvider";
import type { SectionId } from "./i18n/translations";

/** Tiempo sin detectar personas en Leap Motion (ni actividad manual) antes de activar el salvapantallas. */
const SCREENSAVER_IDLE_MS = 25_000;
const SCREENSAVER_FADE_MS = 420;
const CARD_MORPH_MS = 380;

type ScreensaverPhase = "closed" | "open" | "closing";
type MenuEnterMode = "initial" | "from-section" | "from-screensaver";

interface CardMorphGhost {
  id: SectionId;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Carcasa principal del tótem que alterna entre el menú de 8 secciones,
 * la vista interna de la sección seleccionada y el salvapantallas automático.
 */
function TotemShell() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [profesorInicialId, setProfesorInicialId] = useState<string | null>(null);
  const [filterSelectionMode, setFilterSelectionMode] = useState(false);
  const [bookDetailGuide, setBookDetailGuide] = useState({ open: false, canReserve: false });
  const [roomDetailOpen, setRoomDetailOpen] = useState(false);
  // Ayuda de gestos: oculta por defecto, sale con "?" solo en la pantalla donde se pidió
  // (al cambiar de sección se cierra sola) y se oculta a los 15 s
  const [ayudaEn, setAyudaEn] = useState<SectionId | "menu" | null>(null);
  const pantallaActual = activeSection ?? "menu";
  const ayudaPedida = ayudaEn === pantallaActual;
  useEffect(() => {
    if (!ayudaPedida) return;
    const id = window.setTimeout(() => setAyudaEn(null), 15_000);
    return () => window.clearTimeout(id);
  }, [ayudaPedida, ayudaEn]);
  const [screensaverPhase, setScreensaverPhase] = useState<ScreensaverPhase>("closed");
  const [menuEnterMode, setMenuEnterMode] = useState<MenuEnterMode>("initial");
  const [returningSection, setReturningSection] = useState<SectionId | null>(null);
  const [sectionTransition, setSectionTransition] = useState<{
    mode: SectionTransitionMode;
    dx: number;
    dy: number;
  }>({ mode: "from-card", dx: 0, dy: 0 });
  const [morphGhost, setMorphGhost] = useState<CardMorphGhost | null>(null);

  const { handsCount, simulatorEnabled } = useLeap();

  const reportBookDetailGuide = useCallback((open: boolean, canReserve: boolean) => {
    setBookDetailGuide((current) =>
      current.open === open && current.canReserve === canReserve ? current : { open, canReserve },
    );
  }, []);

  const enterSectionFromMenu = useCallback((id: SectionId) => {
    setProfesorInicialId(null);
    setFilterSelectionMode(false);
    setBookDetailGuide({ open: false, canReserve: false });
    setRoomDetailOpen(false);
    const frameEl = frameRef.current;
    const cardEl = frameEl?.querySelector<HTMLElement>(`[data-section-id="section-${id}"]`);

    let dx = 0;
    let dy = 0;
    if (frameEl && cardEl) {
      const fRect = frameEl.getBoundingClientRect();
      const cRect = cardEl.getBoundingClientRect();
      const cardCx = cRect.left + cRect.width / 2;
      const cardCy = cRect.top + cRect.height / 2;
      const targetCx = fRect.left + fRect.width / 2;
      const targetCy = fRect.top + fRect.height * 0.34;
      dx = Math.round(cardCx - targetCx);
      dy = Math.round(cardCy - targetCy);

      setMorphGhost({
        id,
        left: cRect.left - fRect.left,
        top: cRect.top - fRect.top,
        width: cRect.width,
        height: cRect.height,
      });
    } else {
      setMorphGhost(null);
    }

    setReturningSection(null);
    setSectionTransition({ mode: "from-card", dx, dy });
    setActiveSection(id);
  }, []);

  const navigateBetweenSections = useCallback((nextId: SectionId) => {
    if (nextId !== "profesorado") setProfesorInicialId(null);
    setFilterSelectionMode(false);
    setBookDetailGuide({ open: false, canReserve: false });
    setRoomDetailOpen(false);
    setMorphGhost(null);
    setReturningSection(null);
    setSectionTransition({ mode: "between-sections", dx: 0, dy: 0 });
    setActiveSection(nextId);
  }, []);

  const navigateToProfesor = useCallback(
    (profesorId: string) => {
      setProfesorInicialId(profesorId);
      navigateBetweenSections("profesorado");
    },
    [navigateBetweenSections],
  );

  const backToMenu = useCallback(() => {
    setProfesorInicialId(null);
    setFilterSelectionMode(false);
    setBookDetailGuide({ open: false, canReserve: false });
    setRoomDetailOpen(false);
    setMorphGhost(null);
    setReturningSection(activeSection);
    setMenuEnterMode("from-section");
    setActiveSection(null);
  }, [activeSection]);

  const wakeToMainMenu = useCallback(() => {
    setFilterSelectionMode(false);
    setBookDetailGuide({ open: false, canReserve: false });
    setRoomDetailOpen(false);
    setMorphGhost(null);
    setReturningSection(null);
    setActiveSection(null);
    setMenuEnterMode("from-screensaver");
    setScreensaverPhase((prev) => (prev === "open" ? "closing" : prev));
  }, []);

  const openScreensaver = useCallback(() => {
    setProfesorInicialId(null);
    setFilterSelectionMode(false);
    setBookDetailGuide({ open: false, canReserve: false });
    setRoomDetailOpen(false);
    setAyudaEn(null);
    setMorphGhost(null);
    setReturningSection(null);
    setActiveSection(null);
    setScreensaverPhase("open");
  }, []);

  // En cuanto el Leap Motion detecta alguna persona nueva, salimos del salvapantallas hacia el menú principal
  const prevHandsCountRef = useRef(handsCount);
  useEffect(() => {
    const prevHandsCount = prevHandsCountRef.current;
    prevHandsCountRef.current = handsCount;
    if (screensaverPhase === "open" && prevHandsCount === 0 && handsCount > 0) {
      wakeToMainMenu();
    }
  }, [handsCount, screensaverPhase, wakeToMainMenu]);

  // Finaliza el fundido de salida del salvapantallas
  useEffect(() => {
    if (screensaverPhase !== "closing") return;
    const id = window.setTimeout(() => setScreensaverPhase("closed"), SCREENSAVER_FADE_MS);
    return () => window.clearTimeout(id);
  }, [screensaverPhase]);

  // Limpia la capa visual de expansión de tarjeta al terminar su animación
  useEffect(() => {
    if (!morphGhost) return;
    const id = window.setTimeout(() => setMorphGhost(null), CARD_MORPH_MS);
    return () => window.clearTimeout(id);
  }, [morphGhost]);

  // Limpia la marca visual de la tarjeta recién cerrada tras asentarse en el tablero
  useEffect(() => {
    if (!returningSection) return;
    const id = window.setTimeout(() => setReturningSection(null), 550);
    return () => window.clearTimeout(id);
  }, [returningSection]);

  // Atajo de teclado (tecla S): activa el salvapantallas manualmente cuando está cerrado
  useEffect(() => {
    if (screensaverPhase !== "closed") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === "s") {
        openScreensaver();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [screensaverPhase, openScreensaver]);

  // Si no hay manos en Leap Motion (ni simulador activo) durante un tiempo, activa el salvapantallas
  useEffect(() => {
    if (screensaverPhase !== "closed" || handsCount > 0 || simulatorEnabled) return;

    let timer: number | undefined;
    const armTimer = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(openScreensaver, SCREENSAVER_IDLE_MS);
    };

    armTimer();
    const events = ["pointerdown", "mousemove", "keydown", "wheel", "touchstart"] as const;
    for (const ev of events) {
      window.addEventListener(ev, armTimer, { passive: true });
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      for (const ev of events) {
        window.removeEventListener(ev, armTimer);
      }
    };
  }, [screensaverPhase, handsCount, simulatorEnabled, openScreensaver]);

  const showScreensaver = screensaverPhase !== "closed";
  const showShellContent = screensaverPhase !== "open";

  const ghostTheme = morphGhost ? SECTION_THEME_MAP[morphGhost.id] : null;
  const ghostStyle =
    morphGhost && ghostTheme
      ? ({
          left: `${morphGhost.left}px`,
          top: `${morphGhost.top}px`,
          width: `${morphGhost.width}px`,
          height: `${morphGhost.height}px`,
          "--card-bg": ghostTheme.cardBg,
          "--icon-bg": ghostTheme.iconBg,
          "--border-color": ghostTheme.borderColor,
          "--glow-color": ghostTheme.glowColor,
        } as CSSProperties)
      : undefined;

  return (
    <div className="totem-viewport">
      <div ref={frameRef} className="totem-frame">
        {showShellContent && (
          <>
            <TotemHeader
              sectionId={activeSection}
              gestureActionsEnabled={!filterSelectionMode}
            />

            {activeSection === null ? (
              <div
                key={`menu-${menuEnterMode}`}
                className={`main-menu-content enter-${menuEnterMode}`}
              >
                <NewsBanner />
                <SectionsBoard
                  returningSectionId={returningSection}
                  onEnterSection={enterSectionFromMenu}
                />
              </div>
            ) : (
              <SectionView
                key={`${activeSection}-${profesorInicialId ?? ""}`}
                sectionId={activeSection}
                profesorInicialId={profesorInicialId}
                transitionMode={sectionTransition.mode}
                enterOffset={{
                  dx: sectionTransition.dx,
                  dy: sectionTransition.dy,
                }}
                onBack={backToMenu}
                onNavigateSection={navigateBetweenSections}
                onNavigateProfesor={navigateToProfesor}
                onFilterSelectionModeChange={setFilterSelectionMode}
                onBookDetailGuideChange={reportBookDetailGuide}
                onRoomDetailChange={setRoomDetailOpen}
              />
            )}

            <BarraInferior
              // Dentro de una fila (filtros, días, plantas) la ayuda sale sola: explica cómo salir
              ayudaAbierta={ayudaPedida || filterSelectionMode}
              onToggleAyuda={() => setAyudaEn(ayudaPedida ? null : pantallaActual)}
              enabled={!filterSelectionMode}
              ayuda={
                <GestureGuideBar
                  inSection={activeSection !== null}
                  sectionId={activeSection}
                  filterSelectionMode={filterSelectionMode}
                  bookDetailOpen={activeSection === "biblioteca" && bookDetailGuide.open}
                  bookCanReserve={bookDetailGuide.canReserve}
                  roomDetailOpen={activeSection === "biblioteca" && roomDetailOpen}
                />
              }
            />
          </>
        )}

        {morphGhost && ghostStyle && (
          <div
            key={`ghost-${morphGhost.id}`}
            className="card-morph-ghost"
            style={ghostStyle}
            aria-hidden="true"
          >
            <div className="section-icon-badge large">
              <SectionIcon id={morphGhost.id} />
            </div>
          </div>
        )}

        {showScreensaver && (
          <Screensaver
            closing={screensaverPhase === "closing"}
            onWake={wakeToMainMenu}
          />
        )}
      </div>

      {screensaverPhase === "closed" && (
        <GestureCursor hidden={filterSelectionMode} />
      )}
      <DiagnosticoLeap />
    </div>
  );
}

/**
 * Componente raíz de la aplicación: envuelve la interfaz con los proveedores
 * globales de accesibilidad (idioma y fuente) y de gestos (Leap Motion).
 */
export default function App() {
  return (
    <AccessibilityProvider>
      <LeapProvider>
        <TotemShell />
      </LeapProvider>
    </AccessibilityProvider>
  );
}
