import { useEffect, useRef, useState } from 'react';
import HERO_SLIDES from '../data/heroSlides';

export default function HeroProductSlider({ onViewProduct }) {
  const containerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const isPaused = isHovered || isFocused || reducedMotion;

  useEffect(() => {
    if (prevIndex === null) return;
    const timer = window.setTimeout(() => {
      setPrevIndex(null);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [prevIndex]);

  useEffect(() => {
    if (isPaused) return;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => {
        setPrevIndex(current);
        return (current + 1) % HERO_SLIDES.length;
      });
    }, 3500);
    return () => window.clearInterval(interval);
  }, [isPaused]);

  const handleBlurCapture = (e) => {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget)) {
      setIsFocused(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="hero-product-card glossy-card glass"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured renewable energy products"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={handleBlurCapture}
    >
      <div
        className="hero-slider__viewport hero-slider__media"
        aria-live={isPaused ? 'polite' : 'off'}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isExiting = idx === prevIndex && prevIndex !== activeIndex;
          const slideState = isActive
            ? prevIndex !== null
              ? 'hero-slide--enter'
              : 'hero-slide--active'
            : isExiting
            ? 'hero-slide--exit'
            : 'hero-slide--idle';

          return (
            <div
              key={slide.image}
              className={`hero-slide ${slideState}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${HERO_SLIDES.length}: ${slide.alt}`}
              aria-hidden={!isActive}
            >
              <button
                type="button"
                className="hero-slide__trigger"
                aria-label={`View ${slide.alt}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onViewProduct?.('projects')}
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="hero-slide__img"
                  width={slide.width}
                  height={slide.height}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
