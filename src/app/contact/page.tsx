import type { Metadata } from 'next';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { ContactFormClient } from '@/components/contact/ContactFormClient';
import { siteConfig } from '@/data/siteConfig';
import '@/components/contact/ContactPage.css';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: `Connect with ${siteConfig.business.name} on +91 ${siteConfig.contact.phone} or ${siteConfig.contact.email} for Palghar project details, availability, and site visits.`,
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactPage() {
  const waHref = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
    'Hi Leela Realty team, I am interested in your projects and would like more details.'
  )}`;

  return (
    <div className="contact-page">
      <section className="contact-page-hero">
        <div className="container">
          <span className="contact-page-eyebrow">Get in Touch</span>
          <h1>Contact {siteConfig.business.name}</h1>
          <div className="contact-page-divider" aria-hidden="true"></div>
          <p className="contact-page-lead">{siteConfig.business.description}</p>
        </div>
      </section>

      <section className="section contact-page-body">
        <div className="container">
          <Reveal className="contact-grid">
            <div className="contact-details-card">
              <div>
                <h2>Direct Contact</h2>
                <p className="contact-details-intro">
                  Reach out to our team by phone, email, or WhatsApp for verified project details, current availability, and site visits.
                </p>
              </div>

              <div className="contact-methods">
                <a href={`tel:${siteConfig.contact.phone}`} className="contact-method-item">
                  <span className="contact-method-icon" aria-hidden="true">
                    <Phone size={20} />
                  </span>
                  <div className="contact-method-text">
                    <span className="contact-method-label">Phone</span>
                    <span className="contact-method-value">+91 {siteConfig.contact.phone}</span>
                  </div>
                </a>

                <a href={`mailto:${siteConfig.contact.email}`} className="contact-method-item">
                  <span className="contact-method-icon" aria-hidden="true">
                    <Mail size={20} />
                  </span>
                  <div className="contact-method-text">
                    <span className="contact-method-label">Email</span>
                    <span className="contact-method-value contact-email-value">
                      {siteConfig.contact.email}
                    </span>
                  </div>
                </a>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-method-item"
                >
                  <span className="contact-method-icon" aria-hidden="true">
                    <MessageCircle size={20} />
                  </span>
                  <div className="contact-method-text">
                    <span className="contact-method-label">WhatsApp</span>
                    <span className="contact-method-value">Message on WhatsApp</span>
                  </div>
                </a>
              </div>
            </div>

            <ContactFormClient />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
