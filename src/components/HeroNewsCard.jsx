import { useEffect, useRef, useState } from 'react';
import { NEWS_ITEMS } from '../data/news';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NEWS_SCROLL_SPEED = 28;

function formatToday() {
  const now = new Date();
  return `${WEEKDAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
}

function NewsList({ duplicate = false, listRef }) {
  return (
    <ul
      className={`hero-news__list${duplicate ? ' hero-news__list--duplicate' : ''}`}
      aria-live={duplicate ? undefined : 'off'}
      aria-hidden={duplicate ? 'true' : undefined}
      tabIndex={duplicate ? -1 : undefined}
      ref={listRef}
    >
      {NEWS_ITEMS.map((item) => (
        <li key={`${duplicate ? 'duplicate-' : ''}${item.id}`} className="hero-news__item">
          <h3 className="hero-news__headline">
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-news__link"
                tabIndex={duplicate ? -1 : undefined}
              >
                {item.title}
              </a>
            ) : (
              <span className="hero-news__plain">{item.title}</span>
            )}
          </h3>
          <p className="hero-news__meta">
            {item.source}, {item.publishedAt}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function HeroNewsCard() {
  const todayLabel = formatToday();
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const listRef = useRef(null);
  const [tickerDuration, setTickerDuration] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const list = listRef.current;

    if (!viewport || !track || !list) return undefined;
    if (!window.CSS || typeof window.CSS.supports !== 'function'
      || !window.CSS.supports('animation-name', 'heroNewsTicker')) {
      return undefined;
    }

    let frame = 0;
    const measureTicker = () => {
      track.style.setProperty('--hero-news-list-min-height', `${viewport.clientHeight}px`);
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const listHeight = list.getBoundingClientRect().height;
        if (listHeight > 0) setTickerDuration(listHeight / NEWS_SCROLL_SPEED);
      });
    };

    measureTicker();
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(measureTicker);

    if (resizeObserver) {
      resizeObserver.observe(viewport);
      resizeObserver.observe(list);
    } else {
      window.addEventListener('resize', measureTicker);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measureTicker);
    };
  }, []);

  const handleBlurCapture = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
  };
  const tickerReady = tickerDuration !== null;

  return (
    <section
      className="hero-news-card glossy-card glass"
      aria-label="Today's top news"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={handleBlurCapture}
    >
      <header className="hero-news__header">
        <h2 className="hero-news__title">Today&apos;s Top News</h2>
        <p className="hero-news__date">{todayLabel}</p>
      </header>

      <div
        className={`hero-news__viewport${tickerReady ? ' hero-news__viewport--animated' : ''}`}
        ref={viewportRef}
      >
        <div
          className={[
            'hero-news__track',
            tickerReady ? 'hero-news__track--animated' : '',
            isHovered || hasFocus ? 'hero-news__track--paused' : '',
          ].filter(Boolean).join(' ')}
          ref={trackRef}
          style={tickerReady ? { '--hero-news-duration': `${tickerDuration}s` } : undefined}
        >
          <NewsList listRef={listRef} />
          <NewsList duplicate />
        </div>
      </div>
    </section>
  );
}
