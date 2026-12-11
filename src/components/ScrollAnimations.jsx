import { useEffect, useLayoutEffect, useRef, useState } from 'react';

function getPrefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getVisibleRatio(element) {
  const rect = element.getBoundingClientRect();
  const area = rect.width * rect.height;

  if (area <= 0) return 1;

  const visibleWidth = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0));
  const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
  return (visibleWidth * visibleHeight) / area;
}

function isReplayPaused() {
  const activeElement = document.activeElement;
  const isEditing = activeElement?.matches('input, textarea, select, [contenteditable="true"]');
  const isContactForm = activeElement?.closest('.contact-inline-form, .contact-modal__form');

  return Boolean(
    document.querySelector('[aria-modal="true"]') ||
    (isEditing && isContactForm)
  );
}

/**
 * Observe at 15% visibility and reset after leaving the viewport buffer.
 */
export function useInView({ threshold = 0.15, replay = true } = {}) {
  const ref = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => getPrefersReducedMotion());
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;

    if (!el || reducedMotion) {
      setInView(true);
      return;
    }

    setInView(getVisibleRatio(el) >= threshold);

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    let observerFired = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        observerFired = true;
        if (replay && isReplayPaused()) return;

        if (entry.isIntersecting) {
          if (entry.intersectionRatio >= threshold) setInView(true);
        } else if (replay) {
          setInView(false);
        }
      },
      { rootMargin: '48px 0px 48px 0px', threshold }
    );

    observer.observe(el);
    const fallbackTimer = window.setTimeout(() => {
      if (!observerFired && !isReplayPaused()) setInView(true);
    }, 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [reducedMotion, replay, threshold]);

  return { ref, inView, reducedMotion };
}

function useReveal(delay, style, replay) {
  const { ref, inView, reducedMotion } = useInView({ replay });
  const transitionDelay = Math.min(Math.max(delay, 0), 0.6);
  const mergedStyle = {
    ...style,
    ...(transitionDelay && !reducedMotion ? { transitionDelay: `${transitionDelay}s` } : {}),
  };

  return { ref, inView, mergedStyle };
}

/**
 * Fade-up wrapper (30px -> 0, opacity 0 -> 1, 0.7s ease-out).
 */
export function FadeIn({ children, delay = 0, className = '', as: Component = 'div', style, replay = true, ...props }) {
  const { ref, inView, mergedStyle } = useReveal(delay, style, replay);

  return (
    <Component
      {...props}
      ref={ref}
      className={`anim-fade-in ${inView ? 'anim-visible' : ''} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </Component>
  );
}

/**
 * Horizontal slide-in from left (-40px -> 0, opacity 0 -> 1).
 */
export function SlideInLeft({ children, delay = 0, className = '', as: Component = 'div', style, replay = true, ...props }) {
  const { ref, inView, mergedStyle } = useReveal(delay, style, replay);

  return (
    <Component
      {...props}
      ref={ref}
      className={`anim-slide-left ${inView ? 'anim-visible' : ''} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </Component>
  );
}

/**
 * Horizontal slide-in from right (+40px -> 0, opacity 0 -> 1).
 */
export function SlideInRight({ children, delay = 0, className = '', as: Component = 'div', style, replay = true, ...props }) {
  const { ref, inView, mergedStyle } = useReveal(delay, style, replay);

  return (
    <Component
      {...props}
      ref={ref}
      className={`anim-slide-right ${inView ? 'anim-visible' : ''} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </Component>
  );
}
