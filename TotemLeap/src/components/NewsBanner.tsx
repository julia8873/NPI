import { useCallback, useEffect, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import { useGestureTarget } from "../gestures/hooks";
import { useCardTilt3D } from "../gestures/useCardTilt3D";
import { QrPatternSvg } from "./QrCode";

/**
 * Banner superior de noticias destacadas con carrusel automático y código QR.
 * También es interactivo mediante desplazamiento de mano + gesto de cerrar puño.
 */
export function NewsBanner() {
  const { t } = useAccessibility();
  const slides = t.newsSlides;
  const [index, setIndex] = useState(0);

  // Avanza a la siguiente noticia del carrusel
  const nextSlide = useCallback(() => {
    setIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    const id = window.setInterval(nextSlide, 7500);
    return () => window.clearInterval(id);
  }, [nextSlide]);

  const { ref: bannerRef, isHovered: bannerHovered } =
    useGestureTarget<HTMLDivElement>({
      id: "news-banner",
      onSelect: nextSlide,
    });

  const tiltHandlers = useCardTilt3D(bannerRef, { maxTiltX: 3.2, maxTiltY: 4 });

  const activeSlide = slides[index % slides.length];

  return (
    <section
      ref={bannerRef}
      className={`news-banner tilt-3d-surface ${bannerHovered ? "gesture-hovered" : ""}`}
      onClick={nextSlide}
      {...tiltHandlers}
      aria-label={activeSlide.badge}
    >
      <div key={activeSlide.id} className="news-content news-slide-anim">
        <span className="news-badge">{activeSlide.badge}</span>
        <h2 className="news-title">{activeSlide.title}</h2>
        <p className="news-subtitle">{activeSlide.subtitle}</p>

        <div className="news-dots" role="tablist" aria-label="Noticias">
          {slides.map((slide, i) => (
            <span
              key={slide.id}
              className={`news-dot ${i === index ? "active" : ""}`}
            />
          ))}
        </div>
      </div>

      <div className="news-qr-wrapper">
        <div key={activeSlide.id} className="news-qr-box news-slide-anim">
          <QrPatternSvg seed={activeSlide.qrValue} />
        </div>
        <span className="news-qr-label">{activeSlide.qrLabel}</span>
      </div>
    </section>
  );
}
