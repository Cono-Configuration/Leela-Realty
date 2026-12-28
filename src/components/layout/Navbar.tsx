'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useEnquiry } from '../providers/EnquiryProvider';
import './Navbar.css';

interface NavbarProps {
  onEnquire?: () => void;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar({ onEnquire }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const pathname = usePathname();
  const { openEnquiry } = useEnquiry();
  const isHome = pathname === '/';
  const menuOpen = openForPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setOpenForPath((prev) => (prev === pathname ? null : pathname));
  const closeMenu = () => setOpenForPath(null);

  const isLinkActive = (to: string) => {
    if (to === '/projects') {
      return pathname === '/projects' || pathname.startsWith('/projects/');
    }
    return pathname === to;
  };

  const handleLinkClick = (to: string) => {
    closeMenu();
    if (to === '/' && isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogoClick = () => {
    closeMenu();
    if (isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGetInTouch = () => {
    closeMenu();
    if (onEnquire) {
      onEnquire();
      return;
    }
    openEnquiry();
  };

  const navbarClasses = [
    'navbar',
    !isHome ? 'navbar-solid' : '',
    scrolled ? 'scrolled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={navbarClasses}>
      <div className="nav-container">
        <Link href="/" className="logo" onClick={handleLogoClick}>
          <span className="logo-circle">
            <img
              src="/logo-mark.png"
              alt="Leela Realty logo"
              className="logo-mark-img"
            />
          </span>
          <span className="logo-text">
            <span>Leela</span>
            <span>Realty</span>
          </span>
        </Link>

        <div className="nav-right">
          <nav className="nav-links" aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.to}
                className={isLinkActive(item.to) ? 'active' : ''}
                onClick={() => handleLinkClick(item.to)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            className="nav-cta-btn nav-cta-desktop"
            onClick={handleGetInTouch}
          >
            <span>Get in Touch</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`hamburger ${menuOpen ? 'active' : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      <nav
        className={`mobile-nav-drawer ${menuOpen ? 'active' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        {NAV_LINKS.map((item) => (
          <Link
            key={item.label}
            href={item.to}
            className={isLinkActive(item.to) ? 'active' : ''}
            onClick={() => handleLinkClick(item.to)}
          >
            {item.label}
          </Link>
        ))}
        <button
          type="button"
          className="nav-cta-btn nav-cta-mobile"
          onClick={handleGetInTouch}
        >
          <span>Get in Touch</span>
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
