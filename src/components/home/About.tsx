import { Reveal } from '../ui/Reveal';
import './About.css';

export function About() {
  return (
    <section className="section about" id="about">
      <div className="container about-grid">
        <Reveal className="about-text">
          <span className="about-eyebrow">Our Story</span>
          <h2>Building Trust Through Excellence</h2>
          <div className="about-divider" aria-hidden="true"></div>
          <p>
            At Leela Realty, we believe that a property is more than just a physical space—it's a foundation for dreams, businesses, and futures.
          </p>
          <p>
            With a diverse portfolio spanning premium residential complexes and strategic commercial spaces, we are committed to delivering excellence, transparency, and lasting value to our clients.
          </p>
          <div className="stats-row">
            <div className="stat-item">
              <span className="stat-num">10+</span>
              <span className="stat-label">Projects</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">500+</span>
              <span className="stat-label">Happy Families</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">15+</span>
              <span className="stat-label">Years Experience</span>
            </div>
          </div>
        </Reveal>
        <Reveal className="about-image">
          <img
            src="https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&w=1200&q=80"
            alt="Modern residential interior by Leela Realty"
          />
          <div className="about-image-accent" aria-hidden="true"></div>
        </Reveal>
      </div>
    </section>
  );
}
