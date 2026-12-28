import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getAllProjects, getProjectBySlug } from '@/lib/projects';
import { siteConfig } from '@/data/siteConfig';
import { ProjectCard } from '@/components/portfolio/ProjectCard';
import {
  ProjectDetailActions,
  ProjectGallery,
  ProjectQrImage,
} from '@/components/portfolio/ProjectDetailClient';
import { GetInTouchSection } from '@/components/layout/GetInTouchSection';
import type { Project } from '@/types/project';
import '@/components/portfolio/ProjectCard.css';
import '@/components/portfolio/Projects.css';
import '@/components/portfolio/ProjectDetail.css';

export const dynamic = 'force-dynamic';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  let project: Project | null = null;

  try {
    project = await getProjectBySlug(slug);
  } catch {
    project = null;
  }

  if (!project) {
    return {
      title: 'Project Details',
    };
  }

  const reraSuffix = project.rera ? ` MahaRERA: ${project.rera}.` : '';
  const description = `${project.name} at ${project.area} — ${project.homes}.${reraSuffix} ${project.description}`;
  const ogImage = project.coverPhoto || project.photos[0] || '/images/hero.jpg';

  return {
    title: `${project.name} — ${project.area}`,
    description,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.name} | ${siteConfig.business.name}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  let project: Project | null = null;
  let allProjects: Project[] = [];
  let dbError = false;

  try {
    [project, allProjects] = await Promise.all([
      getProjectBySlug(slug),
      getAllProjects(),
    ]);
  } catch (err) {
    console.error('Failed to load project details from MySQL:', err);
    dbError = true;
  }

  if (dbError) {
    return (
      <section className="section" style={{ minHeight: '55vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '600px' }}>
          <h1 style={{ marginBottom: '1rem' }}>Project Temporarily Unavailable</h1>
          <p style={{ color: 'var(--text-muted-light)', marginBottom: '1.5rem' }}>
            Unable to connect to the database right now. Please try again once MySQL is configured.
          </p>
          <Link href="/projects" className="btn btn-outline">
            Back to Projects
          </Link>
        </div>
      </section>
    );
  }

  if (!project) {
    notFound();
  }

  const relatedProjects = allProjects.filter((p) => p.slug !== project.slug).slice(0, 3);
  const isSoldOut = project.status === 'Sold Out';

  return (
    <div className="project-detail-page">
      <section className="project-detail-hero">
        <div className="container">
          <Link href="/projects" className="project-detail-back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to All Projects</span>
          </Link>
          <span className="project-detail-eyebrow">
            {project.type} • {project.area}
          </span>
          <h1>{project.name}</h1>
          <div className="project-detail-divider" aria-hidden="true"></div>
          <div className="project-detail-hero-meta">
            <span className="project-detail-homes-pill">{project.homes}</span>
            <span
              className={`project-detail-status-pill ${
                isSoldOut ? 'project-detail-status-sold' : 'project-detail-status-available'
              }`}
            >
              {project.status}
            </span>
          </div>
        </div>
      </section>

      <section className="section project-detail-body">
        <div className="container">
          <div className="project-detail-grid">
            <ProjectGallery
              photos={project.photos}
              coverPhoto={project.coverPhoto}
              name={project.name}
              tag={project.tag}
              status={project.status}
            />

            <div className="project-detail-card">
              <div>
                <h2>Project Overview</h2>
              </div>
              <p className="project-detail-desc">{project.description}</p>

              <div className="project-detail-specs">
                <div className="project-spec-item">
                  <span className="project-spec-label">Property Type</span>
                  <span className="project-spec-value">{project.type}</span>
                </div>
                <div className="project-spec-item">
                  <span className="project-spec-label">Location</span>
                  <span className="project-spec-value">{project.area}</span>
                </div>
                <div className="project-spec-item">
                  <span className="project-spec-label">Configurations</span>
                  <span className="project-spec-value">{project.homes}</span>
                </div>
                <div className="project-spec-item">
                  <span className="project-spec-label">Status</span>
                  <span className="project-spec-value">{project.status}</span>
                </div>
                {project.builder && (
                  <div className="project-spec-item">
                    <span className="project-spec-label">Builder</span>
                    <span className="project-spec-value">{project.builder}</span>
                  </div>
                )}
                {project.rera && (
                  <div className="project-spec-item">
                    <span className="project-spec-label">MahaRERA Registration</span>
                    <span className="project-spec-value">{project.rera}</span>
                  </div>
                )}
              </div>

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
                  <ProjectQrImage qrImage={project.qrImage} projectName={project.name} />
                </div>
              )}

              <ProjectDetailActions projectName={project.name} />
            </div>
          </div>

          <p className="portfolio-disclaimer">
            Please confirm price, area, availability and possession date with us and on{' '}
            <a
              href="https://maharera.maharashtra.gov.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              maharera.maharashtra.gov.in
            </a>{' '}
            before booking.
          </p>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="section project-detail-more">
          <div className="container">
            <div className="project-detail-more-header">
              <div>
                <span className="portfolio-eyebrow">Palghar Portfolio</span>
                <h2>Explore More Projects</h2>
              </div>
              <Link href="/projects" className="btn btn-text">
                <span>View All Projects</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="project-grid">
              {relatedProjects.map((related) => (
                <ProjectCard key={related.id} project={related} />
              ))}
            </div>
          </div>
        </section>
      )}

      <GetInTouchSection variant="navy" />
    </div>
  );
}
