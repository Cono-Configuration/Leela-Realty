import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { X, MessageCircle } from 'lucide-react';
import { Button } from './Button';
import { siteConfig } from '../../data/siteConfig';
import './EnquiryPanel.css';

interface EnquiryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  projectName?: string;
}

export function EnquiryPanel({ isOpen, onClose, projectName }: EnquiryPanelProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: ''
  });

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => {
      document.body.classList.remove('no-scroll');
    };
  }, [isOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Use mailto or WhatsApp link logic here as needed
    const text = `Hi Leela Realty team, I am interested in ${projectName || 'general inquiry'}. My name is ${formData.name}. Phone: ${formData.phone}. Message: ${formData.message}`;
    const waUrl = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');
    onClose();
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
      <div className={`side-panel ${isOpen ? 'active' : ''}`}>
        <div className="panel-header">
          <h3>{projectName ? `Enquire: ${projectName}` : 'Enquire Now'}</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close panel">
            <X size={24} />
          </button>
        </div>
        <div className="panel-content">
          <p className="panel-desc">
            Fill out the form below and our team will get back to you shortly.
          </p>
          <form className="enquiry-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input 
                type="text" 
                required 
                placeholder="Your full name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                required 
                placeholder="Your contact number"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Email (Optional)</label>
              <input 
                type="email" 
                placeholder="Your email address"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea 
                rows={4} 
                placeholder="Any specific requirements?"
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
              />
            </div>
            <Button type="submit" style={{ width: '100%' }}>
              Send Enquiry
            </Button>
            <p className="whatsapp-prompt">
              Or prefer to chat? <br/>
              <a href={getWaLink()} target="_blank" rel="noopener noreferrer" className="text-gold wa-link">
                <MessageCircle size={18} /> Message on WhatsApp
              </a>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}
