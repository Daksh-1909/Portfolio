import { useScrollReveal } from '../hooks/useScrollReveal';

const HIGHLIGHTS = [
  {
    title: 'B.Tech CSE',
    detail: 'Final-year student at Parul University (Class of 2027)',
    icon: 'fas fa-graduation-cap',
  },
  {
    title: 'MERN Stack',
    detail: 'MongoDB, Express.js, React.js & Node.js applications',
    icon: 'fas fa-layer-group',
  },
  {
    title: 'Top 2% — NPTEL',
    detail: 'Computer Networks & Internet Protocol (IIT Kharagpur)',
    icon: 'fas fa-award',
  },
  {
    title: 'Cloud & DevOps',
    detail: 'Learning AWS fundamentals, GCP, Linux & Docker',
    icon: 'fas fa-cloud',
  },
];

export const About = () => {
  const revealRef = useScrollReveal();

  return (
    <section id="about" className="section section-alt" ref={revealRef}>
      <div className="container">
        <div className="section-title-wrapper">
          <h2 className="section-title">About Me</h2>
          <p className="section-subtitle">
            Academic background, full-stack focus, and engineering approach
          </p>
        </div>

        <div className="about-grid">
          <div className="about-info">
            <h3>Building practical, maintainable web applications</h3>
            <div className="about-text">
              <p>
                I&apos;m <strong>Daksh Patel</strong>, a final-year B.Tech Computer Science and
                Engineering student at <strong>Parul University</strong> (Class of 2027) focused on
                full-stack web development.
              </p>
              <p>
                I enjoy building practical web applications, developing backend APIs, working with
                databases, and creating clean, responsive user experiences. Alongside web
                development, I&apos;m expanding my knowledge of cloud platforms and infrastructure.
              </p>
              <p>
                I value maintainable code, continuous learning, and turning ideas into useful
                products.
              </p>
            </div>
          </div>

          <div className="about-highlights">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="surface-card highlight-card">
                <div className="highlight-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </div>
                <div>
                  <h4 className="highlight-title">{item.title}</h4>
                  <p className="highlight-detail">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
