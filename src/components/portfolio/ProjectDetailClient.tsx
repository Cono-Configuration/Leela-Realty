'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useEnquiry } from '@/components/providers/EnquiryProvider';
import { siteConfig } from '@/data/siteConfig';

export function ProjectGallery({
  photos,
  coverPhoto,
  name,
  tag,
  status,
}: {
  photos: string[];
  coverPhoto: string | null;
  name: string;
  tag: string;
  status: 'Available' | 'Sold Out';
}) {
  const orderedPhotos = photos.length > 0 ? photos : [coverPhoto || '/images/hero.jpg'];
  const initialActive =
    coverPhoto && orderedPhotos.includes(coverPhoto) ? coverPhoto : orderedPhotos[0];
  const [activePhoto, setActivePhoto] = useState(initialActive);
  const isSoldOut = status === 'Sold Out';

  return (
    <div className="project-detail-media-wrap">
      <div className="project-detail-media">
        <img src={activePhoto} alt={name} />
        <div className={`project-tag ${isSoldOut ? 'project-tag-sold-out' : ''}`}>
          {isSoldOut ? 'Sold Out' : tag}
        </div>
        <span className="project-image-label">Representative image</span>
      </div>

      {orderedPhotos.length > 1 && (
        <div className="project-detail-thumbs" role="group" aria-label="Project photos">
          {orderedPhotos.map((photoUrl, idx) => (
            <button
              key={photoUrl}
              type="button"
              className={`project-detail-thumb ${activePhoto === photoUrl ? 'is-active' : ''}`}
              onClick={() => setActivePhoto(photoUrl)}
              aria-label={`View photo ${idx + 1} of ${name}`}
            >
              <img src={photoUrl} alt={`${name} photo ${idx + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProjectQrImage({ qrImage, projectName }: { qrImage: string | null; projectName: string }) {
  const [missing, setMissing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      const frame = window.requestAnimationFrame(() => setMissing(true));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [qrImage]);

  if (!qrImage || missing) {
    return null;
  }

  return (
    <div className="project-qr-wrap">
      <img
        ref={imgRef}
        src={qrImage}
        alt={`${projectName} MahaRERA QR code`}
        className="project-qr-img"
        loading="lazy"
        onError={() => setMissing(true)}
      />
    </div>
  );
}

export function ProjectDetailActions({ projectName }: { projectName: string }) {
  const { openEnquiry } = useEnquiry();
  const waHref = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
    `Hi Leela Realty team, I am interested in ${projectName} and would like verified project details.`
  )}`;

  return (
    <div className="project-detail-actions">
      <Button variant="primary" onClick={() => openEnquiry(projectName)}>
        Enquire Now
      </Button>
      <div className="project-detail-secondary-actions">
        <Button as="a" href={`tel:${siteConfig.contact.phone}`} variant="outline">
          <Phone size={16} aria-hidden="true" />
          <span>Call Now</span>
        </Button>
        <Button
          as="a"
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          variant="outline"
        >
          <MessageCircle size={16} aria-hidden="true" />
          <span>WhatsApp</span>
        </Button>
      </div>
    </div>
  );
}
