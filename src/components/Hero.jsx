export const Hero = () => {
  const handleScrollTo = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: target.offsetTop - 72,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-badge hero-anim d1">Final-Year B.Tech CSE &bull; MERN Stack</div>

          <p className="hero-greeting hero-anim d2">Hello, I&apos;m</p>
          <h1 className="hero-title hero-anim d3">
            <span className="accent-text">Daksh Patel</span>
          </h1>

          <p className="hero-subtitle hero-anim d4">
            MERN Stack Developer | Full-Stack Web Developer | Cloud Technology Enthusiast
          </p>

          <p className="hero-description hero-anim d5">
            I build modern, responsive, and scalable web applications using the MERN stack. I am
            passionate about backend engineering, database design, clean UI/UX, and cloud
            technologies. I enjoy creating practical solutions through clean code, thoughtful
            architecture, and continuous learning.
          </p>

          <div className="hero-actions hero-anim d6">
            <a
              href="#projects"
              onClick={(e) => handleScrollTo(e, 'projects')}
              className="btn btn-primary"
            >
              View Projects <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </a>
            <a
              href="#contact"
              onClick={(e) => handleScrollTo(e, 'contact')}
              className="btn btn-outline"
            >
              Contact Me
            </a>
          </div>

          <div className="hero-socials hero-anim d6" aria-label="Social profiles">
            <a
              href="https://github.com/Daksh-1909"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-social-link"
              aria-label="Daksh Patel on GitHub"
            >
              <i className="fab fa-github" aria-hidden="true"></i>
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/daksh-patel-7a57b222a/"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-social-link"
              aria-label="Daksh Patel on LinkedIn"
            >
              <i className="fab fa-linkedin-in" aria-hidden="true"></i>
              <span>LinkedIn</span>
            </a>
            <a
              href="mailto:dakshp860@gmail.com"
              className="hero-social-link"
              aria-label="Email Daksh Patel"
            >
              <i className="fas fa-envelope" aria-hidden="true"></i>
              <span>dakshp860@gmail.com</span>
            </a>
          </div>
        </div>

        <div className="hero-image-showcase">
          <div className="profile-img-container hero-photo-anim">
            <img
              src="/assets/profile.jpg"
              alt="Daksh Patel — MERN Stack Developer"
              className="profile-img"
              width="320"
              height="320"
              loading="eager"
              decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'https://placehold.co/320x320/202124/F5F5F2?text=DP';
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
