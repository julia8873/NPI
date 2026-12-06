import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { GestureCursor } from "./components/GestureCursor";
import { GestureGuideBar } from "./components/GestureGuideBar";
import { GestureToast } from "./components/GestureToast";
import { NewsBanner } from "./components/NewsBanner";
import { Screensaver } from "./components/Screensaver";
import { SectionsBoard } from "./components/SectionsBoard";
import { SectionView } from "./components/SectionView";
import { TotemHeader } from "./components/TotemHeader";
import { AccessibilityProvider } from "./context/AccessibilityProvider";
import { useLeap } from "./gestures/hooks";
import { LeapProvider } from "./gestures/LeapProvider";
import type { SectionId } from "./i18n/translations";

/** Tiempo sin detectar personas en Leap Motion (ni actividad manual) antes de activar el salvapantallas. */
const SCREENSAVER_IDLE_MS = 25_000;

/**
 * Carcasa principal del tótem que alterna entre el menú de 8 secciones,
 * la vista interna de la sección seleccionada y el salvapantallas automático.
 */
function TotemShell() {
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [screensaverActive, setScreensaverActive] = useState(false);
  const { handsCount, simulatorEnabled } = useLeap();

  const wakeToMainMenu = useCallback(() => {
    setScreensaverActive(false);
    setActiveSection(null);
  }, []);

  const openScreensaver = useCallback(() => {
    setActiveSection(null);
    setScreensaverActive(true);
  }, []);

  // En cuanto el Leap Motion detecta alguna persona, salimos del salvapantallas hacia el menú principal
  if (screensaverActive && handsCount > 0) {
    setScreensaverActive(false);
    setActiveSection(null);
  }

  // Si no hay manos en Leap Motion (ni simulador activo) durante un tiempo, activa el salvapantallas
  useEffect(() => {
    if (screensaverActive || handsCount > 0 || simulatorEnabled) return;

    let timer: number | undefined;
    const armTimer = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setActiveSection(null);
        setScreensaverActive(true);
      }, SCREENSAVER_IDLE_MS);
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
  }, [screensaverActive, handsCount, simulatorEnabled]);

  return (
    <div className="totem-viewport">
      <div className="totem-frame">
        {screensaverActive ? (
          <Screensaver onWake={wakeToMainMenu} />
        ) : (
          <>
            <TotemHeader
              sectionId={activeSection}
              onOpenScreensaver={openScreensaver}
            />

            {activeSection === null ? (
              <div className="main-menu-content">
                <NewsBanner />
                <SectionsBoard onEnterSection={setActiveSection} />
              </div>
            ) : (
              <SectionView
                sectionId={activeSection}
                onBack={() => setActiveSection(null)}
                onNavigateSection={setActiveSection}
              />
            )}

            <GestureGuideBar
              inSection={activeSection !== null}
              sectionId={activeSection}
            />
          </>
        )}
      </div>

      {!screensaverActive && <GestureCursor />}
      <GestureToast />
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
