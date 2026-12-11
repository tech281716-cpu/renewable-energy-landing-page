import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { getScrollBehavior } from '../hooks/useScrollProgress';
import '../styles/Navbar.css';

function ThemeIcon({ isDark }) {
  return isDark ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: 'Home', href: '#top' },
  { label: 'Our Products', href: '#products' },
  { label: 'Our Projects', href: '#projects' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

const SEARCH_ENTRIES = [
  { label: 'Our Projects Portfolio', tag: 'Projects', href: '#projects' },
  { label: 'Contact Our Team', tag: 'Contact', href: '#contact' },
];

export default function Navbar({ theme = 'hero', onContactClick }) {
  const { isDark, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [shadowed, setShadowed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    let frame = null;
    const onScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        const scrollY = window.scrollY || 0;
        const nextScrolled = scrollY > 36;
        const nextShadowed = scrollY > 10;
        setScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
        setShadowed((prev) => (prev !== nextShadowed ? nextShadowed : prev));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
        setSearchOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const navigateTo = (e, item) => {
    e.preventDefault();
    setMenuOpen(false);
    setOpenDropdown(null);
    setSearchOpen(false);

    if (item.isContact && onContactClick) {
      onContactClick();
      return;
    }

    if (item.href === '#top') {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    const target = document.querySelector(item.href);
    if (target) {
      target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    }
  };

  const handleGetStarted = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    setOpenDropdown(null);
    setSearchOpen(false);
    if (onContactClick) {
      onContactClick();
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: getScrollBehavior() });
    }
  };

  const filteredSearch = SEARCH_ENTRIES.filter((entry) =>
    `${entry.label} ${entry.tag}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <header
      ref={navRef}
      className={`navbar navbar--${theme} ${scrolled ? 'navbar--scrolled' : ''} ${shadowed ? 'navbar--shadowed' : ''}`}
    >
      <nav className="navbar__pill glass glass--pill" aria-label="Primary navigation">
        {/* Left: LEEWARD Logo + Leaf Emblem */}
        <a
          href="#top"
          className="navbar__brand"
          onClick={(e) => navigateTo(e, { href: '#top' })}
        >
          <span className="navbar__logo-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="navbar__brand-text">
            <span className="navbar__brand-name">LEEWARD</span>
            <span className="navbar__brand-sub">Renewable Energy</span>
          </span>
        </a>

        {/* Center: Horizontal Navigation Links with Dropdowns */}
        <ul className="navbar__links">
          {NAV_ITEMS.map((item) => {
            const hasDropdown = Boolean(item.dropdown);
            const isOpen = openDropdown === item.label;

            return (
              <li
                key={item.label}
                className={`navbar__item ${isOpen ? 'navbar__item--open' : ''}`}
                onMouseEnter={() => hasDropdown && setOpenDropdown(item.label)}
                onMouseLeave={() => hasDropdown && setOpenDropdown(null)}
              >
                <a
                  href={item.href}
                  className="navbar__link"
                  aria-expanded={hasDropdown ? isOpen : undefined}
                  onClick={(e) => {
                    if (hasDropdown) {
                      e.preventDefault();
                      setOpenDropdown(isOpen ? null : item.label);
                    } else {
                      navigateTo(e, item);
                    }
                  }}
                >
                  <span>{item.label}</span>
                  {hasDropdown && (
                    <svg
                      className="navbar__chevron"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="m6 9 6 6 6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </a>

                {hasDropdown && (
                  <div className="navbar__dropdown glass" role="menu">
                    {item.dropdown.map((sub) => (
                      <a
                        key={sub.title}
                        href={sub.href}
                        role="menuitem"
                        className="navbar__dropdown-link"
                        onClick={(e) => navigateTo(e, sub)}
                      >
                        <span className="navbar__dropdown-title">{sub.title}</span>
                        <span className="navbar__dropdown-desc">{sub.desc}</span>
                      </a>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Right: Search Icon + Glowing Get Started Button + Mobile Menu */}
        <div className="navbar__actions">
          <button
            type="button"
            className={`navbar__search-btn ${searchOpen ? 'navbar__search-btn--active' : ''}`}
            aria-label="Search site sections"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            className="navbar__theme-btn"
            aria-label="Toggle dark mode"
            aria-pressed={isDark}
            onClick={toggleTheme}
          >
            <ThemeIcon isDark={isDark} />
          </button>

          <a href="#contact" className="navbar__cta" onClick={handleGetStarted}>
            <span>Get Started</span>
            <span className="navbar__cta-arrow" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14m-6-6 6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>

          <button
            type="button"
            className="navbar__menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path
                  d="M18 6 6 18M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Quick Search Glass Popover */}
      {searchOpen && (
        <div className="navbar__search-panel glass" role="search">
          <div className="navbar__search-input-wrap glass glass--inner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="var(--theme-nav-highlight)" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" stroke="var(--theme-nav-highlight)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search solar, wind, monitoring, impact..."
              className="navbar__search-input"
            />
          </div>
          <div className="navbar__search-results">
            {filteredSearch.map((entry) => (
              <button
                key={entry.label}
                type="button"
                className="navbar__search-result"
                onClick={(e) => navigateTo(e, entry)}
              >
                <span>{entry.label}</span>
                <span className="navbar__search-tag">{entry.tag}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Glassmorphism Drawer */}
      <div className={`navbar__mobile-drawer glass ${menuOpen ? 'navbar__mobile-drawer--open' : ''}`}>
        {NAV_ITEMS.map((item) => {
          const hasDropdown = Boolean(item.dropdown);
          const expanded = mobileAccordion === item.label;

          return (
            <div key={item.label}>
              <a
                href={item.href}
                className={`navbar__mobile-link ${expanded ? 'navbar__mobile-link--active' : ''}`}
                onClick={(e) => {
                  if (hasDropdown) {
                    e.preventDefault();
                    setMobileAccordion(expanded ? null : item.label);
                  } else {
                    navigateTo(e, item);
                  }
                }}
              >
                <span>{item.label}</span>
                {hasDropdown && (
                  <svg
                    className="navbar__chevron"
                    style={{ transform: expanded ? 'rotate(180deg)' : 'none' }}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </a>

              {hasDropdown && expanded && (
                <div className="navbar__mobile-sublist">
                  {item.dropdown.map((sub) => (
                    <a
                      key={sub.title}
                      href={sub.href}
                      className="navbar__mobile-sublink"
                      onClick={(e) => navigateTo(e, sub)}
                    >
                      {sub.title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          className="navbar__mobile-theme-btn"
          aria-label="Toggle dark mode"
          aria-pressed={isDark}
          onClick={toggleTheme}
        >
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          <ThemeIcon isDark={isDark} />
        </button>

        <a href="#contact" className="navbar__mobile-cta" onClick={handleGetStarted}>
          <span>Get Started</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14m-6-6 6 6-6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </header>
  );
}
