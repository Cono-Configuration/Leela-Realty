'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { siteConfig } from '@/data/siteConfig';
import '../ui/EnquiryPanel.css';
import './ContactPage.css';

export function ContactFormClient() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const loadedAtRef = useRef<number>(0);

  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          website,
          startedAt: loadedAtRef.current,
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
    const text = 'Hi Leela Realty team, I am interested in your projects and would like more details.';
    return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="contact-form-card">
      <h2>Enquire Now</h2>
      <p className="contact-form-desc">
        Share your name and phone number below and our team will contact you shortly.
      </p>

      {submitted ? (
        <div className="enquiry-success-box" role="status">
          <CheckCircle2 size={28} aria-hidden="true" />
          <h4>Enquiry Received</h4>
          <p>Thank you! Your details have been saved and our team will reach out shortly.</p>
          <Button type="button" variant="outline" onClick={() => setSubmitted(false)}>
            Send Another Enquiry
          </Button>
        </div>
      ) : (
        <form className="enquiry-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              type="text"
              required
              minLength={2}
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-phone">Phone Number</label>
            <input
              id="contact-phone"
              type="tel"
              required
              placeholder="Your contact number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="sr-honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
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
            {submitting ? 'Sending...' : 'Send Enquiry'}
          </Button>
          <p className="whatsapp-prompt">
            Or prefer to chat? <br />
            <a
              href={getWaLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-wa-link"
            >
              <MessageCircle size={18} aria-hidden="true" /> Message on WhatsApp
            </a>
          </p>
        </form>
      )}
    </div>
  );
}
