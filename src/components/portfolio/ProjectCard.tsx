'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/types/project';
import { Button } from '../ui/Button';
import { useEnquiry } from '../providers/EnquiryProvider';
import './ProjectCard.css';

interface ProjectCardProps {
  project: Project;
  onEnquire?: (projectName: string) => void;
}

export function ProjectCard({ project, onEnquire }: ProjectCardProps) {
  const [qrMissing, setQrMissing] = useState(false);
  const qrRef = useRef<HTMLImageElement>(null);
  const { openEnquiry } = useEnquiry();
  const handleEnquire = onEnquire ?? ((name: string) => openEnquiry(name));
  const projectHref = `/projects/${project.slug}`;
  const coverImage = project.coverPhoto || project.photos[0] || '/images/hero.jpg';
  const isSoldOut = project.status === 'Sold Out';

  useEffect(() => {
    const img = qrRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      const frame = window.requestAnimationFrame(() => setQrMissing(true));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [project.qrImage]);

  return (
    <div className="project-card group">
      <Link href={projectHref} className="project-image">
        <img src={coverImage} alt={project.name} loading="lazy" />
        <div className={`project-tag ${isSoldOut ? 'project-tag-sold-out' : ''}`}>
          {isSoldOut ? 'Sold Out' : project.tag}
        </div>
        <span className="project-image-label">Representative image</span>
      </Link>
      <div className="project-info">
        <div className="project-meta">
          <span>{project.type}</span>
          <span className="dot">•</span>
          <span>{project.area}</span>
        </div>
        <h3 className="project-title">
          <Link href={projectHref} className="project-title-link">
            {project.name}
          </Link>
        </h3>
        {project.builder && (
          <p className="project-builder">By {project.builder}</p>
        )}
        <p className="project-homes">{project.homes}</p>
        <p className="project-desc">{project.description}</p>
        {project.rera && (
          <div className="project-rera">
            <div className="project-rera-details">
              <span className="project-rera-number">MahaRERA {project.rera}</span>
              <a
                href="https://maharera.maharashtra.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="project-rera-link"
              >
                maharera.maharashtra.gov.in
              </a>
            </div>
            {project.qrImage && !qrMissing && (
              <div className="project-qr-wrap">
                <img
                  ref={qrRef}
                  src={project.qrImage}
                  alt={`${project.name} MahaRERA QR code`}
                  className="project-qr-img"
                  loading="lazy"
                  onError={() => setQrMissing(true)}
                />
              </div>
            )}
          </div>
        )}
        <div className="project-actions">
          <Button
            onClick={() => handleEnquire(project.name)}
            variant="outline"
          >
            Enquire Now
          </Button>
        </div>
      </div>
    </div>
  );
}
