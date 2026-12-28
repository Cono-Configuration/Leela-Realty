'use client';

import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { useEnquiry } from '../providers/EnquiryProvider';
import './PropertyFinder.css';

interface PropertyFinderProps {
  onEnquire?: () => void;
  variant?: 'navy' | 'ivory';
}

export function PropertyFinder({ onEnquire, variant = 'ivory' }: PropertyFinderProps) {
  const { openEnquiry } = useEnquiry();
  const handleEnquire = onEnquire ?? (() => openEnquiry());

  return (
    <section className={`section finder-section finder-section-${variant}`}>
      <div className="container">
        <Reveal>
          <div className="property-finder">
            <div className="finder-content">
              <span className="finder-eyebrow">Personalized Guidance</span>
              <h2>Find Your Perfect Space</h2>
              <div className="finder-divider" aria-hidden="true"></div>
              <p>
                Tell us what you&apos;re looking for, and our experts will match you with the ideal property from our exclusive portfolio.
              </p>
              <Button onClick={handleEnquire} variant="primary">
                <span>Start Property Match</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
