import { useState, useEffect } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const CREDENTIALS = [
  {
    id: 'vibehack',
    title: 'Vibe Hack 2.0 — BuildwithIndia',
    issuer: 'HackWithIndia',
    description:
      'Certificate of Participation for placing among the top 5,000 teams out of 25,000 participating teams.',
    date: '2025',
    badge: null,
    image: '/assets/certificates/daksh_patel_20260121_025451 (1) conv 1.png',
    icon: 'fas fa-laptop-code',
  },
  {
    id: 'aws-academy',
    title: 'AWS Academy Graduate — Cloud Foundations',
    issuer: 'Amazon Web Services',
    description:
      'Completed AWS Academy Cloud Foundations training covering core cloud computing concepts and services.',
    date: '2025',
    badge: '/assets/certificates/aws-academy-graduate-cloud-foundations-training-bad.png',
    image: '/assets/certificates/aws-academy-graduate-cloud-foundations-training-bad.png',
    icon: 'fab fa-aws',
  },
  {
    id: 'aws-scd',
    title: 'AWS Students Community Day 2025',
    issuer: 'AWS Cloud Club — Parul University',
    description:
      'Certificate of Participation for attending AWS Students Community Day held at Parul University, Vadodara.',
    date: 'Dec 2025',
    badge: '/assets/certificates/aws-student-community-day-participant.png',
    image: '/assets/certificates/PATEL DAKSH PIYUSHBHAI AWS SCD Certificate conv 1.png',
    icon: 'fab fa-aws',
  },
  {
    id: 'aws-value',
    title: 'AWS Cloud Computing Value Added Course',
    issuer: 'Parul University',
    description:
      'Participation in an academic value-added course introducing AWS cloud computing fundamentals.',
    date: '2025',
    badge: null,
    image: null,
    icon: 'fab fa-aws',
  },
  {
    id: 'fcc-html',
    title: 'HTML Full Course — Build a Website',
    issuer: 'IBM SkillsBuild · freeCodeCamp.org',
    description: 'Completion certificate for structured HTML web development fundamentals.',
    date: 'May 2025',
    badge: null,
    image: '/assets/certificates/free_codecamp - JS conv 1.png',
    icon: 'fab fa-html5',
  },
  {
    id: 'edureka-js',
    title: 'What is JavaScript? — Beginners Tutorial',
    issuer: 'IBM SkillsBuild · Edureka',
    description: 'Completion certificate covering introductory JavaScript programming concepts.',
    date: 'May 2025',
    badge: null,
    image: '/assets/certificates/edureka - JS conv 1.png',
    icon: 'fab fa-js',
  },
  {
    id: 'opensource',
    title: 'What is Open Source?',
    issuer: 'IBM SkillsBuild',
    description:
      'Completion certificate introducing open-source software development and collaboration.',
    date: 'May 2025',
    badge: null,
    image: '/assets/certificates/open source conv 1.png',
    icon: 'fas fa-code-branch',
  },
  {
    id: 'simplilearn-html',
    title: 'HTML In 10 Minutes — Beginners Tutorial',
    issuer: 'IBM SkillsBuild · Simplilearn',
    description: 'Completion certificate for introductory HTML markup concepts.',
    date: 'May 2025',
    badge: null,
    image: '/assets/certificates/simplilearn - HTML conv 1.png',
    icon: 'fab fa-html5',
  },
];

const NPTEL_CERT = {
  title: 'Computer Networks and Internet Protocol',
  issuer: 'NPTEL — IIT Kharagpur',
  date: 'Jan–Apr 2025',
  image: '/assets/certificates/NPTEL CN certificate conv 1.png',
};

export const Certifications = () => {
  const revealRef = useScrollReveal();
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    if (!selectedCert) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCert(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  return (
    <section id="education" className="section" ref={revealRef}>
      <div className="container">
        <div className="section-title-wrapper">
          <h2 className="section-title">Education, Achievements &amp; Learning</h2>
          <p className="section-subtitle">
            Academic foundation, recognized coursework, and hands-on technical growth
          </p>
        </div>

        {/* Education & Experience/Learning Row */}
        <div className="credentials-overview-grid">
          <div className="surface-card overview-card">
            <div className="overview-card-header">
              <span className="overview-icon" aria-hidden="true">
                <i className="fas fa-graduation-cap"></i>
              </span>
              <div>
                <span className="overview-eyebrow">Education</span>
                <h3>B.Tech — Computer Science and Engineering</h3>
              </div>
            </div>
            <p className="overview-meta">Parul University &bull; Final-Year Student (Class of 2027)</p>
            <p className="overview-body">
              Focused on full-stack web engineering, database systems, computer networks, and
              modern software development practices.
            </p>
          </div>

          <div className="surface-card overview-card">
            <div className="overview-card-header">
              <span className="overview-icon" aria-hidden="true">
                <i className="fas fa-code"></i>
              </span>
              <div>
                <span className="overview-eyebrow">Experience &amp; Learning</span>
                <h3>Full-Stack Development &amp; Cloud Practice</h3>
              </div>
            </div>
            <p className="overview-meta">Academic Projects, Hackathons &amp; Self-Directed Study</p>
            <p className="overview-body">
              Building end-to-end MERN stack applications, designing REST APIs and relational/NoSQL
              schemas, collaborating in hackathons (Vibe Hack 2.0), and learning AWS fundamentals,
              Google Cloud Platform, Linux, and Docker.
            </p>
          </div>
        </div>

        {/* Featured Achievement: NPTEL Top 2% */}
        <div className="surface-card achievement-banner">
          <div className="achievement-content">
            <div className="achievement-badge-row">
              <span className="achievement-pill">
                <i className="fas fa-medal" aria-hidden="true"></i> Top 2% Performer
              </span>
              <span className="achievement-issuer">IIT Kharagpur &bull; Jan&ndash;Apr 2025</span>
            </div>
            <h3>NPTEL &mdash; Computer Networks and Internet Protocol</h3>
            <p>
              Achieved a position in the <strong>top 2%</strong> among 6,290 certified candidates,
              earning an Elite certification with a 75% consolidated score.
            </p>
          </div>
          <div className="achievement-action">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setSelectedCert(NPTEL_CERT)}
            >
              <i className="fas fa-eye" aria-hidden="true"></i> View Certificate
            </button>
          </div>
        </div>

        {/* Certifications & Courses Grid */}
        <div className="certs-subsection-header">
          <h3>Certifications &amp; Hackathons</h3>
        </div>

        <div className="certs-grid">
          {CREDENTIALS.map((cert) => (
            <article key={cert.id} className="cert-card surface-card">
              <div className="cert-image-wrapper">
                {cert.badge ? (
                  <img
                    src={cert.badge}
                    alt={`${cert.title} badge`}
                    className="cert-thumb cert-thumb-contain"
                    loading="lazy"
                  />
                ) : (
                  <div className="cert-placeholder">
                    <i className={cert.icon} aria-hidden="true"></i>
                    <span>{cert.issuer.split(' · ')[0]}</span>
                  </div>
                )}
              </div>

              <div className="cert-content">
                <h4>{cert.title}</h4>
                <div className="cert-issuer">{cert.issuer}</div>
                <p className="cert-desc">{cert.description}</p>

                <div className="cert-footer">
                  <span className="cert-date">
                    <i className="far fa-calendar" aria-hidden="true"></i> {cert.date}
                  </span>
                  {cert.image && (
                    <button
                      type="button"
                      className="cert-view-btn"
                      onClick={() => setSelectedCert(cert)}
                      aria-label={`View certificate for ${cert.title}`}
                    >
                      <i className="fas fa-eye" aria-hidden="true"></i> View
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Accessible Certificate Lightbox */}
      {selectedCert && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={() => setSelectedCert(null)}
        >
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedCert(null)}
              aria-label="Close certificate preview"
            >
              &times;
            </button>
            <img
              src={selectedCert.image}
              alt={`${selectedCert.title} — ${selectedCert.issuer}`}
              className="modal-image"
            />
            <div id="cert-modal-title" className="modal-caption">
              {selectedCert.title} &mdash; {selectedCert.issuer}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
