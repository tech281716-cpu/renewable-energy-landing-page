import { useEffect, useRef, useState } from 'react';

export default function useHideOnScroll() {
  const [isHidden, setIsHidden] = useState(false);
  const previousY = useRef(0);
  const frame = useRef(null);

  useEffect(() => {
    previousY.current = window.scrollY || 0;

    const handleScroll = () => {
      if (frame.current !== null) return;

      frame.current = window.requestAnimationFrame(() => {
        frame.current = null;
        const currentY = window.scrollY || 0;
        const delta = currentY - previousY.current;

        if (currentY <= 10) {
          setIsHidden(false);
          previousY.current = currentY;
        } else if (Math.abs(delta) >= 5) {
          setIsHidden(delta > 0);
          previousY.current = currentY;
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame.current !== null) {
        window.cancelAnimationFrame(frame.current);
      }
    };
  }, []);

  return isHidden;
}
