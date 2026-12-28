import type { Metadata } from 'next';
import { About } from '@/components/home/About';
import { GetInTouchSection } from '@/components/layout/GetInTouchSection';
import { siteConfig } from '@/data/siteConfig';
import '@/components/home/AboutPageBanner.css';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Leela Realty — delivering residential complexes and commercial spaces in Palghar, Maharashtra with transparency and lasting value.',
  alternates: {
    canonical: '/about',
  },
};

export default function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-page-banner">
        <div className="container">
          <span className="about-page-eyebrow">Leela Realty</span>
          <h1>About Us</h1>
          <div className="about-page-divider" aria-hidden="true"></div>
          <p className="about-page-subtitle">{siteConfig.business.description}</p>
        </div>
      </section>

      <About />

      <GetInTouchSection variant="navy" />
    </div>
  );
}
