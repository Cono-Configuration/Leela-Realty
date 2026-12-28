'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { Button } from './Button';
import { siteConfig } from '@/data/siteConfig';
import './EnquiryPanel.css';

interface EnquiryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  projectName?: string;
}

export function EnquiryPanel({ isOpen, onClose, projectName }: EnquiryPanelProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const openedAtRef = useRef<number>(0);

  useEffect(() => {
    if (isOpen) {
      openedAtRef.current = Date.now();
      const frame = window.requestAnimationFrame(() => {
        setError(null);
        setSubmitted(false);
      });
      document.body.classList.add('no-scroll');
      return () => {
        window.cancelAnimationFrame(frame);
        document.body.classList.remove('no-scroll');
      };
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => {
      document.body.classList.remove('no-scroll');
    };
  }, [isOpen, projectName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          projectName: projectName || undefined,
          website,
          startedAt: openedAtRef.current,
        }),
      });

      const data = (await response.json()) as { error?: string; ok?: boolean };
      if (!response.ok || !data.ok) {
        setError(data.error || 'Could not submit enquiry. Please check your details.');
        return;
      }

      setName('');
      setPhone('');
      setWebsite('');
      setSubmitted(true);
    } catch {
      setError('Network error while submitting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getWaLink = () => {
    const text = `Hi Leela Realty team, I am interested in ${projectName || 'your projects'} and would like more details.`;
    return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      <div
        className={`panel-overlay ${isOpen ? 'active' : ''}`}
        onClick={onClose}
      />
      <div className={`side-panel ${isOpen ? 'active' : ''}`} role="dialog" aria-modal="true" aria-label="Enquiry form">
        <div className="panel-header">
          <h3>{projectName ? `Enquire: ${projectName}` : 'Enquire Now'}</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close panel">
            <X size={24} />
          </button>
        </div>
        <div className="panel-content">
          {submitted ? (
            <div className="enquiry-success-box" role="status">
              <CheckCircle2 size={28} aria-hidden="true" />
              <h4>Enquiry Received</h4>
              <p>
                Thank you. Your enquiry{projectName ? ` for ${projectName}` : ''} has been saved and our team will contact you shortly.
              </p>
              <Button type="button" variant="outline" onClick={onClose} style={{ width: '100%' }}>
                Close
              </Button>
            </div>
          ) : (
            <>
              <p className="panel-desc">
                Fill out your details below and our team will contact you shortly.
              </p>
              <form className="enquiry-form" onSubmit={handleSubmit}>
                {projectName && (
                  <div className="form-group">
                    <label htmlFor="panel-project">Project</label>
                    <input
                      id="panel-project"
                      type="text"
                      value={projectName}
                      readOnly
                      className="readonly-input"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="panel-name">Name</label>
                  <input
                    id="panel-name"
                    type="text"
                    required
                    minLength={2}
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="panel-phone">Phone Number</label>
                  <input
                    id="panel-phone"
                    type="tel"
                    required
                    placeholder="Your contact number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="sr-honeypot" aria-hidden="true">
                  <label htmlFor="panel-website">Website</label>
                  <input
                    id="panel-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="enquiry-error" role="alert">
                    {error}
                  </p>
                )}

                <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
                  {submitting ? 'Sending...' : 'Enquire Now'}
                </Button>

                <p className="whatsapp-prompt">
                  Or prefer to chat? <br />
                  <a href={getWaLink()} target="_blank" rel="noopener noreferrer" className="text-gold wa-link">
                    <MessageCircle size={18} /> Message on WhatsApp
                  </a>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}
