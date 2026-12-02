import { useEffect, useRef, useState } from 'react';

const FIRST_NAME = 'Daksh';
const LAST_NAME = 'Patel';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

export const SplashScreen = ({ onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const exitingRef = useRef(false);
  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const enterSite = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    clearAllTimers();
    setIsExiting(true);

    const readyTimer = setTimeout(() => {
      document.body.classList.add('site-ready');
    }, 250);

    const doneTimer = setTimeout(() => {
      document.body.style.overflow = '';
      onComplete?.();
    }, 980);

    timersRef.current.push(readyTimer, doneTimer);
  };

  useEffect(() => {
    if (prefersReducedMotion()) {
      document.body.classList.add('site-ready');
      onComplete?.();
      return undefined;
    }

    document.body.classList.remove('site-ready');
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
      setIsPlaying(true);
    });

    const autoEnterTimer = setTimeout(() => {
      enterSite();
    }, 2300);

    timersRef.current.push(autoEnterTimer);

    const onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        enterSite();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      clearAllTimers();
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderWord = (text, startIndex, withDot = false) => (
    <span className="intro-word">
      {[...text].map((ch, idx) => (
        <span
          key={`${text}-${idx}`}
          className="intro-char"
          style={{ '--i': startIndex + idx }}
        >
          {ch}
        </span>
      ))}
      {withDot && (
        <span
          className="intro-char intro-dot"
          style={{ '--i': startIndex + text.length + 1 }}
        >
          .
        </span>
      )}
    </span>
  );

  return (
    <div
      className={`intro-wrapper ${isPlaying ? 'is-playing' : ''} ${isExiting ? 'is-exiting' : ''}`}
      onClick={enterSite}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro animation. Click or press Enter to continue."
    >
      <div className="intro-trail" aria-hidden="true" />
      <div className="intro-curtain">
        <div className="intro-top">
          <span>DAKSH.</span>
          <span>PORTFOLIO</span>
        </div>

        <div className="intro-center">
          <p className="intro-hello">Hello, I&apos;m</p>
          <div className="intro-name" aria-label="Daksh Patel.">
            {renderWord(FIRST_NAME, 0)}
            <span className="intro-space" aria-hidden="true" />
            {renderWord(LAST_NAME, 6, true)}
          </div>
          <div className="intro-signature-line" aria-hidden="true" />
          <p className="intro-roles">
            MERN Stack &nbsp;&bull;&nbsp; Full-Stack Web &nbsp;&bull;&nbsp; Cloud Enthusiast
          </p>
        </div>

        <div className="intro-bottom">
          <div className="intro-progress-track" aria-hidden="true">
            <div className="intro-progress-fill" />
          </div>
          <span className="intro-skip-hint">Click anywhere to enter &rarr;</span>
        </div>
      </div>
    </div>
  );
};
