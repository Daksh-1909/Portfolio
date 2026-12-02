import { useScrollReveal } from '../hooks/useScrollReveal';

const MERN_CORE = [
  { name: 'MongoDB', role: 'NoSQL Database', icon: 'fas fa-database' },
  { name: 'Express.js', role: 'Backend Framework', icon: 'fas fa-server' },
  { name: 'React.js', role: 'Frontend UI Library', icon: 'fab fa-react' },
  { name: 'Node.js', role: 'JavaScript Runtime', icon: 'fab fa-node-js' },
];

const SKILL_GROUPS = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    icon: 'fas fa-code',
    skills: [
      { name: 'HTML5', icon: 'fab fa-html5' },
      { name: 'CSS3', icon: 'fab fa-css3-alt' },
      { name: 'JavaScript', icon: 'fab fa-js' },
      { name: 'React.js', icon: 'fab fa-react', isMern: true },
      { name: 'Responsive web design', icon: 'fas fa-mobile-screen' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    icon: 'fas fa-server',
    skills: [
      { name: 'Node.js', icon: 'fab fa-node-js', isMern: true },
      { name: 'Express.js', icon: 'fas fa-route', isMern: true },
      { name: 'REST APIs', icon: 'fas fa-exchange-alt' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    icon: 'fas fa-database',
    skills: [
      { name: 'MongoDB', icon: 'fas fa-leaf', isMern: true },
      { name: 'SQL', icon: 'fas fa-table' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud & Platforms',
    icon: 'fas fa-cloud',
    skills: [
      { name: 'AWS fundamentals', note: 'Currently learning', icon: 'fab fa-aws' },
      { name: 'Google Cloud Platform', icon: 'fab fa-google' },
      { name: 'Cloud deployment concepts', icon: 'fas fa-cloud-upload-alt' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & DevOps',
    icon: 'fas fa-terminal',
    skills: [
      { name: 'Git', icon: 'fab fa-git-alt' },
      { name: 'GitHub', icon: 'fab fa-github' },
      { name: 'Linux', icon: 'fab fa-linux' },
      { name: 'Jenkins', icon: 'fab fa-jenkins' },
      { name: 'Docker', icon: 'fab fa-docker' },
      { name: 'Visual Studio Code', icon: 'fas fa-laptop-code' },
    ],
  },
];

export const Skills = () => {
  const revealRef = useScrollReveal();

  return (
    <section id="skills" className="section" ref={revealRef}>
      <div className="container">
        <div className="section-title-wrapper">
          <h2 className="section-title">Technical Skills</h2>
          <p className="section-subtitle">
            Core MERN stack technologies, databases, cloud fundamentals, and development tooling
          </p>
        </div>

        {/* Prominent MERN Stack Core Strip */}
        <div className="mern-banner surface-card" aria-label="Primary MERN stack">
          <div className="mern-banner-header">
            <span className="mern-badge">Core Stack</span>
            <h3>MERN Stack Development</h3>
          </div>
          <div className="mern-grid">
            {MERN_CORE.map((item) => (
              <div key={item.name} className="mern-item">
                <span className="mern-letter" aria-hidden="true">
                  {item.name.charAt(0)}
                </span>
                <div>
                  <div className="mern-name">{item.name}</div>
                  <div className="mern-role">{item.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categorized Skill Cards */}
        <div className="skill-categories-grid">
          {SKILL_GROUPS.map((group) => (
            <div key={group.id} className="surface-card skill-category-card">
              <div className="skill-category-header">
                <span className="skill-category-icon" aria-hidden="true">
                  <i className={group.icon}></i>
                </span>
                <h3>{group.title}</h3>
              </div>

              <ul className="skill-chips-list">
                {group.skills.map((skill) => (
                  <li
                    key={skill.name}
                    className={`skill-chip ${skill.isMern ? 'skill-chip-core' : ''}`}
                  >
                    <i className={skill.icon} aria-hidden="true"></i>
                    <span>{skill.name}</span>
                    {skill.note && <span className="skill-chip-note">{skill.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
