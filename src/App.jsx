import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import TrendingProducts from './components/TrendingProducts';
import FAQ from './components/FAQ';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import { getScrollBehavior, useScrollProgress } from './hooks/useScrollProgress';
import './App.css';
import './styles/CinematicScene.css';
import './styles/Solutions.css';

function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let frame = null;
    const handleScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        setIsVisible((window.scrollY || 0) > 400);
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div
      className={`back-to-top ${isVisible ? 'back-to-top--visible' : ''}`}
      aria-hidden={!isVisible}
    >
      <button
        type="button"
        className="back-to-top__button"
        aria-label="Back to top"
        disabled={!isVisible}
        onClick={() => window.scrollTo({ top: 0, behavior: getScrollBehavior() })}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 19V5m-7 7 7-7 7 7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <span className="back-to-top__label">Top</span>
    </div>
  );
}

export default function App() {
  const trackRef = useRef(null);
  const [navTheme, setNavTheme] = useState('hero');
  const [contactOpen, setContactOpen] = useState(false);

  const { subscribe } = useScrollProgress({
    trackRef,
    onThemeChange: setNavTheme,
  });

  return (
    <div className="leeward-app">
      <Navbar theme={navTheme} onContactClick={() => setContactOpen(true)} />

      {/* Hero */}
      <section className="cinematic-track" ref={trackRef} aria-label="Hero">
        <div className="cinematic-sticky">
          <Hero subscribe={subscribe} />
        </div>
      </section>

      {/* Main content sections */}
      <div className="bg-group-b">
        <TrendingProducts />
        <Projects />
        <FAQ />
        <ContactSection onOpenContact={() => setContactOpen(true)} />
      </div>

      {/* Footer outside the main content wrapper */}
      <Footer
        contactOpen={contactOpen}
        onOpenContact={() => setContactOpen(true)}
        onCloseContact={() => setContactOpen(false)}
      />
      <BackToTop />
    </div>
  );
}
