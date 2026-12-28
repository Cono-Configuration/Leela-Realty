'use client';

import Link from 'next/link';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { useEnquiry } from '../providers/EnquiryProvider';
import './GetInTouchSection.css';

interface GetInTouchSectionProps {
  onEnquire?: () => void;
  variant?: 'ivory' | 'navy';
}

export function GetInTouchSection({ onEnquire, variant = 'ivory' }: GetInTouchSectionProps) {
  const { openEnquiry } = useEnquiry();
  const handleEnquire = onEnquire ?? (() => openEnquiry());

  return (
    <section className={`section get-in-touch-section get-in-touch-${variant}`}>
      <div className="container">
        <Reveal>
          <div className="get-in-touch-card">
            <div className="get-in-touch-copy">
              <span className="get-in-touch-eyebrow">Get in Touch</span>
              <h2>Connect With {siteConfig.business.name}</h2>
              <div className="get-in-touch-divider" aria-hidden="true"></div>
              <p>
                Speak with our team for verified project details, current availability, and site visits across our Palghar projects.
              </p>
              <div className="get-in-touch-direct">
                <a href={`tel:${siteConfig.contact.phone}`} className="get-in-touch-chip">
                  <Phone size={16} aria-hidden="true" />
                  <span>+91 {siteConfig.contact.phone}</span>
                </a>
                <a href={`mailto:${siteConfig.contact.email}`} className="get-in-touch-chip">
                  <Mail size={16} aria-hidden="true" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              </div>
            </div>

            <div className="get-in-touch-actions">
              <Button onClick={handleEnquire} variant="primary">
                <span>Get in Touch</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <Link href="/contact" className="get-in-touch-page-link">
                Visit Contact Page
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
