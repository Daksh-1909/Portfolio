import { useState, useEffect } from 'react';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Credentials' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar = ({ darkMode, toggleDarkMode }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const scrollPosition = window.scrollY + 140;
      let current = 'home';

      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            current = link.id;
          }
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        current = 'contact';
      }

      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: target.offsetTop - 72,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      setActiveSection(id);
    }
  };

  return (
    <header className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="container nav-container" aria-label="Primary navigation">
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="logo"
          aria-label="Daksh Patel — Home"
        >
          Daksh<span>.</span>
        </a>

        <div className="nav-controls-mobile">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={darkMode}
          >
            <i className={darkMode ? 'fas fa-sun' : 'fas fa-moon'} aria-hidden="true"></i>
          </button>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="primary-nav-links"
          >
            <i className={isMobileMenuOpen ? 'fas fa-times' : 'fas fa-bars'} aria-hidden="true"></i>
          </button>
        </div>

        <ul id="primary-nav-links" className={`nav-links ${isMobileMenuOpen ? 'active' : ''}`}>
          {NAV_LINKS.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={(e) => handleLinkClick(e, link.id)}
                className={`nav-link ${activeSection === link.id ? 'active' : ''}`}
                aria-current={activeSection === link.id ? 'page' : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="nav-cta-li">
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="btn btn-primary btn-sm"
            >
              Let's Talk
            </a>
          </li>
          <li className="desktop-theme-toggle-li">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={darkMode}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              <i className={darkMode ? 'fas fa-sun' : 'fas fa-moon'} aria-hidden="true"></i>
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
};
