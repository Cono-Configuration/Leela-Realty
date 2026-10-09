import './Hero.css';
import { Button } from '../ui/Button';

export function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-bg">
        <img 
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80" 
          alt="Luxury Real Estate" 
        />
        <div className="overlay"></div>
      </div>
      <div className="container hero-content">
        <div className="hero-text-wrapper">
          <span className="eyebrow">Welcome to Leela Realty</span>
          <h1 className="hero-title">Spaces That Build<br/>Your Future</h1>
          <p className="hero-desc">
            Discover premium residential and commercial real estate opportunities designed for modern living and thriving businesses.
          </p>
          <div className="hero-actions">
            <Button as="a" href="#projects">View Portfolio</Button>
            <Button as="a" href="#contact" variant="outline">Enquire Now</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
