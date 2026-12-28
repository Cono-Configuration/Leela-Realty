import Link from 'next/link';
import './Footer.css';
import { siteConfig } from '../../data/siteConfig';

export function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-top-divider" aria-hidden="true"></div>
      <div className="container footer-grid">
        <div className="footer-col">
          <img
            src="/logo-full.png"
            alt="Leela Realty"
            className="footer-logo"
          />
          <p className="footer-desc">
            {siteConfig.business.description}
          </p>
        </div>

        <div className="footer-col">
          <h3>Quick Links</h3>
          <div className="footer-links">
            <Link href="/">Home</Link>
            <Link href="/about">About Us</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/contact">Contact</Link>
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
          <div className="footer-bottom-divider" aria-hidden="true"></div>
          <p>&copy; {new Date().getFullYear()} Leela Realty. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
