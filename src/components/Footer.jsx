export const Footer = () => {
  const currentYear = new Date().getFullYear();

  const handleScrollToTop = (e) => {
    e.preventDefault();
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="footer-brand">
          <a href="#home" onClick={handleScrollToTop} className="footer-logo">
            Daksh Patel
          </a>
          <p className="footer-tagline">
            MERN Stack Developer | Full-Stack Web Developer | Cloud Technology Enthusiast
          </p>
        </div>

        <div className="footer-links" aria-label="Footer links">
          <a href="mailto:dakshp860@gmail.com" aria-label="Email Daksh Patel">
            <i className="fas fa-envelope" aria-hidden="true"></i> Email
          </a>
          <a
            href="https://github.com/Daksh-1909"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Daksh Patel on GitHub"
          >
            <i className="fab fa-github" aria-hidden="true"></i> GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/daksh-patel-7a57b222a/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Daksh Patel on LinkedIn"
          >
            <i className="fab fa-linkedin-in" aria-hidden="true"></i> LinkedIn
          </a>
        </div>

        <p className="footer-copy">&copy; {currentYear} Daksh Patel. Built with React &amp; Vite.</p>
      </div>
    </footer>
  );
};
