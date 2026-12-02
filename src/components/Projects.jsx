import { useScrollReveal } from '../hooks/useScrollReveal';

const PRIMARY_PROJECTS = [
  {
    title: 'Slotify',
    category: 'Primary Application',
    description:
      'A centralized, web-based appointment scheduling platform designed to simplify appointment booking and management.',
    tags: ['Web Application', 'Appointment Scheduling', 'Booking Management'],
    icon: 'fas fa-calendar-check',
    github: null,
    demo: null,
  },
  {
    title: 'UNLOST',
    category: 'Primary Application',
    description:
      'A lost-and-found management platform that helps students and staff report, discover, and recover lost belongings.',
    tags: ['Web Platform', 'Campus Utility', 'Recovery Workflows'],
    icon: 'fas fa-search-location',
    github: null,
    demo: null,
  },
  {
    title: 'Inventory Management System',
    category: 'Primary Application',
    description:
      'An inventory management solution built for the MS University student store to help organize and track store inventory.',
    tags: ['Inventory Management', 'Student Store', 'Web Application'],
    icon: 'fas fa-boxes',
    github: null,
    demo: null,
  },
];

const EXPLORATION_PROJECTS = [
  {
    title: 'Aeris',
    category: 'Frontend Showcase',
    description:
      'A cinematic sky and nature photography website featuring an immersive visual journey from sunrise and daytime through sunset and night.',
    tags: ['Frontend Design', 'Visual Storytelling', 'Responsive Layout'],
    icon: 'fas fa-cloud-sun',
    github: null,
    demo: null,
  },
  {
    title: 'MechTech',
    category: 'System Prototype',
    description:
      'An equipment monitoring and fault-diagnosis prototype focused initially on electric motors, built as an exploratory system using simulated data.',
    tags: ['Prototype', 'Simulated Data', 'System Exploration'],
    icon: 'fas fa-cogs',
    github: null,
    demo: null,
  },
];

const ProjectCard = ({ project }) => {
  const hasLinks = Boolean(project.github || project.demo);

  return (
    <article className="project-card surface-card">
      <div className="project-card-body">
        <div className="project-card-top">
          <div className="project-icon" aria-hidden="true">
            <i className={project.icon}></i>
          </div>
          <span className="project-category">{project.category}</span>
        </div>

        <h3>{project.title}</h3>
        <p className="project-description">{project.description}</p>

        <div className="project-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="project-tag">
              {tag}
            </span>
          ))}
        </div>

        {hasLinks && (
          <div className="project-links">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link"
                aria-label={`View ${project.title} source code on GitHub`}
              >
                <i className="fab fa-github" aria-hidden="true"></i>
                <span>Code</span>
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link"
                aria-label={`View ${project.title} live demo`}
              >
                <i className="fas fa-external-link-alt" aria-hidden="true"></i>
                <span>Live Demo</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export const Projects = () => {
  const revealRef = useScrollReveal();

  return (
    <section id="projects" className="section section-alt" ref={revealRef}>
      <div className="container">
        <div className="section-title-wrapper">
          <h2 className="section-title">Featured Projects</h2>
          <p className="section-subtitle">
            Web applications, frontend storytelling, and technical system prototypes
          </p>
        </div>

        <div className="projects-group">
          <h3 className="projects-group-title">Core Applications</h3>
          <div className="projects-grid">
            {PRIMARY_PROJECTS.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>

        <div className="projects-group">
          <h3 className="projects-group-title">Frontend &amp; Systems Exploration</h3>
          <div className="projects-grid projects-grid-two">
            {EXPLORATION_PROJECTS.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>

        <div className="projects-footer-cta">
          <a
            href="https://github.com/Daksh-1909"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            <i className="fab fa-github" aria-hidden="true"></i>
            Explore Repositories on GitHub
          </a>
        </div>
      </div>
    </section>
  );
};
