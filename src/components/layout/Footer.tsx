import './Footer.css';
import { siteConfig } from '../../data/siteConfig';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <div className="logo">
            <div className="logo-mark">L</div>
            <span>Leela Realty</span>
          </div>
          <p className="footer-desc">
            {siteConfig.business.description}
          </p>
        </div>
        
        <div className="footer-col">
          <h3>Quick Links</h3>
          <div className="footer-links">
            <a href="#projects">Projects</a>
            <a href="#about">About Us</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
        
        <div className="footer-col">
          <h3>Contact Us</h3>
          <div className="footer-links">
            <a href={`tel:${siteConfig.contact.phone}`}>+91 {siteConfig.contact.phone}</a>
            <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Leela Realty. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
