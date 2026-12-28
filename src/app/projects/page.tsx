import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllProjects } from '@/lib/projects';
import { ProjectsPageClient } from '@/components/portfolio/ProjectsPageClient';
import { GetInTouchSection } from '@/components/layout/GetInTouchSection';
import type { Project } from '@/types/project';
import '@/components/portfolio/ProjectsPage.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Projects in Palghar',
  description:
    'Explore Leela Realty residential 1, 2, and 3 BHK homes and commercial shops across Palghar, with MahaRERA registration details.',
  alternates: {
    canonical: '/projects',
  },
};

type SearchParamValue = string | string[] | undefined;

interface ProjectsRouteProps {
  searchParams: Promise<{
    bhk?: SearchParamValue;
    location?: SearchParamValue;
    type?: SearchParamValue;
  }>;
}

function firstParam(val: SearchParamValue): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function ProjectsRoute({ searchParams }: ProjectsRouteProps) {
  const params = await searchParams;
  const initialBhk = firstParam(params.bhk);
  const initialLocation = firstParam(params.location);
  const initialType = firstParam(params.type);

  let projects: Project[] = [];
  let dbError = false;

  try {
    projects = await getAllProjects();
  } catch (err) {
    console.error('Failed to load projects from MySQL:', err);
    dbError = true;
  }

  return (
    <div className="projects-page">
      <section className="projects-page-hero">
        <div className="container">
          <span className="projects-page-eyebrow">Portfolio</span>
          <h1>Our Projects</h1>
          <div className="projects-page-divider" aria-hidden="true"></div>
          <p className="projects-page-lead">
            Explore residential homes and commercial spaces across Palghar, with verified MahaRERA registration details.
          </p>
        </div>
      </section>

      {dbError ? (
        <section className="section projects-page-listing">
          <div className="container">
            <div className="projects-empty">
              <p>Projects are currently unavailable while database configuration is pending.</p>
            </div>
          </div>
        </section>
      ) : (
        <Suspense fallback={null}>
          <ProjectsPageClient
            projects={projects}
            initialBhk={initialBhk}
            initialLocation={initialLocation}
            initialType={initialType}
          />
        </Suspense>
      )}

      <GetInTouchSection variant="navy" />
    </div>
  );
}
