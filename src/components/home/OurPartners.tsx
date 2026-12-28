'use client';

import { useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';
import { partners, type Partner } from '../../data/partners';
import { Reveal } from '../ui/Reveal';
import './OurPartners.css';

function PartnerLogo({ partner, compact = false }: { partner: Partner; compact?: boolean }) {
  const [missing, setMissing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      const frame = window.requestAnimationFrame(() => setMissing(true));
      return () => window.cancelAnimationFrame(frame);
    }
  }, []);

  if (missing) {
    return (
      <div
        className={`partner-logo-placeholder ${compact ? 'is-compact' : ''}`}
        aria-label={`${partner.name} placeholder`}
      >
        <Building2 size={compact ? 18 : 22} aria-hidden="true" />
        <span>Partner logo</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={partner.logo}
      alt={partner.name}
      className={`partner-logo-img ${compact ? 'is-compact' : ''}`}
      loading="lazy"
      onError={() => setMissing(true)}
    />
  );
}

export function OurPartners() {
  return (
    <section className="section partners-section" id="partners">
      <div className="partners-top-glow" aria-hidden="true"></div>
      <div className="container">
        <Reveal>
          <div className="partners-header">
            <span className="partners-eyebrow">Trusted Associations</span>
            <h2>Our Partners</h2>
            <div className="partners-divider" aria-hidden="true"></div>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <div className="partners-marquee" aria-label="Partner logos slider">
          <div className="partners-marquee-track">
            <div className="partners-marquee-group">
              {partners.map((partner) => (
                <div key={partner.id} className="partners-marquee-item">
                  <PartnerLogo partner={partner} compact />
                  <span className="partners-marquee-name">{partner.name}</span>
                </div>
              ))}
            </div>
            <div className="partners-marquee-group partners-marquee-duplicate" aria-hidden="true">
              {partners.map((partner) => (
                <div key={`${partner.id}-dup`} className="partners-marquee-item">
                  <PartnerLogo partner={partner} compact />
                  <span className="partners-marquee-name">{partner.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      <div className="container">
        <Reveal>
          <div className="partners-grid">
            {partners.map((partner) => (
              <article key={partner.id} className="partner-card">
                <div className="partner-card-logo">
                  <PartnerLogo partner={partner} />
                </div>
                <div className="partner-card-body">
                  <h3 className="partner-card-name">{partner.name}</h3>
                  <p className="partner-card-type">{partner.type}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
