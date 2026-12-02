import { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const EMAIL_ADDRESS = 'dakshp860@gmail.com';
const GITHUB_URL = 'https://github.com/Daksh-1909';
const LINKEDIN_URL = 'https://www.linkedin.com/in/daksh-patel-7a57b222a/';

export const Contact = ({ addToast }) => {
  const revealRef = useScrollReveal();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      addToast('Email address copied to clipboard.', 'success');
    } catch {
      addToast(`Email: ${EMAIL_ADDRESS}`, 'success');
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = 'Name is required.';
    if (!formData.email.trim()) {
      tempErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      tempErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim()) tempErrors.message = 'Message is required.';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      addToast('Please fill out all required fields.', 'error');
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`
    );
    window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`;

    addToast('Opening your email client to send the message.', 'success');
    setFormData({ name: '', email: '', message: '' });
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section id="contact" className="section section-alt" ref={revealRef}>
      <div className="container">
        <div className="section-title-wrapper">
          <h2 className="section-title">Get In Touch</h2>
          <p className="section-subtitle">
            Open to MERN stack internships, entry-level roles, and web development collaborations
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-card surface-card">
            <div className="contact-headline">
              <h3>Let&apos;s Connect</h3>
              <p>
                Looking to collaborate on a full-stack web project or discuss junior developer
                opportunities? Reach out directly via email or connect on GitHub and LinkedIn.
              </p>
            </div>

            <div className="contact-info-list">
              <div className="contact-info-item">
                <div className="contact-info-icon" aria-hidden="true">
                  <i className="fas fa-envelope"></i>
                </div>
                <div className="contact-info-content">
                  <span>Email</span>
                  <a href={`mailto:${EMAIL_ADDRESS}`}>{EMAIL_ADDRESS}</a>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon" aria-hidden="true">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div className="contact-info-content">
                  <span>Location</span>
                  <p>Gujarat, India</p>
                </div>
              </div>
            </div>

            <div className="contact-actions-row">
              <button type="button" onClick={handleCopyEmail} className="btn btn-outline">
                <i className="far fa-copy" aria-hidden="true"></i> Copy Email
              </button>
            </div>

            <div className="contact-socials" aria-label="Social profiles">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-link"
                aria-label="LinkedIn profile"
              >
                <i className="fab fa-linkedin-in" aria-hidden="true"></i>
              </a>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-link"
                aria-label="GitHub profile"
              >
                <i className="fab fa-github" aria-hidden="true"></i>
              </a>
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="contact-social-link"
                aria-label="Send email"
              >
                <i className="fas fa-envelope" aria-hidden="true"></i>
              </a>
            </div>
          </div>

          <form className="contact-form surface-card" onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                />
                {errors.name && (
                  <span id="contact-name-error" className="form-error-msg" role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                />
                {errors.email && (
                  <span id="contact-email-error" className="form-error-msg" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Your Message</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="5"
                placeholder="Tell me about the project or opportunity..."
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
              ></textarea>
              {errors.message && (
                <span id="contact-message-error" className="form-error-msg" role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              Compose Email <i className="fas fa-paper-plane" aria-hidden="true"></i>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
