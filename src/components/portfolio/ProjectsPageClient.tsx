'use client';

import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Project, ProjectFilter } from '@/types/project';
import { ProjectCard } from './ProjectCard';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import './Projects.css';
import './ProjectsPage.css';

type SortOption = 'default' | 'name-asc' | 'name-desc' | 'location-asc';

const FILTER_OPTIONS: { value: ProjectFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: '1', label: '1 BHK' },
  { value: '2', label: '2 BHK' },
  { value: '3', label: '3 BHK' },
  { value: 'shop', label: 'Shops' },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
  { value: 'location-asc', label: 'Location A–Z' },
];

const VALID_FILTERS = new Set<ProjectFilter>(['All', '1', '2', '3', 'shop']);
const PAGE_SIZE = 9;

interface ProjectsPageClientProps {
  projects: Project[];
  initialBhk?: string;
  initialLocation?: string;
  initialType?: string;
}

export function ProjectsPageClient({
  projects,
  initialBhk,
  initialLocation = '',
  initialType = '',
}: ProjectsPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const rawBhk = (searchParams.get('bhk') ?? initialBhk ?? null) as ProjectFilter | null;
  const filter: ProjectFilter = rawBhk && VALID_FILTERS.has(rawBhk) ? rawBhk : 'All';
  const locationQuery = searchParams.get('location') ?? initialLocation;
  const typeQuery = searchParams.get('type') ?? initialType;

  const filteredAndSortedProjects = useMemo(() => {
    const filtered = projects.filter((p) => {
      const matchesBhk = filter === 'All' || p.bhk.includes(filter);
      const matchesLocation =
        !locationQuery ||
        locationQuery === 'Palghar' ||
        p.area.toLowerCase().includes(locationQuery.toLowerCase());
      const matchesType =
        !typeQuery ||
        typeQuery === 'any' ||
        (typeQuery === 'residential' && p.type === 'Residential') ||
        (typeQuery === 'shop' && p.bhk.includes('shop'));
      return matchesBhk && matchesLocation && matchesType;
    });

    if (sortBy === 'default') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      return a.area.localeCompare(b.area);
    });
  }, [projects, filter, locationQuery, typeQuery, sortBy]);

  const visibleProjects = filteredAndSortedProjects.slice(0, visibleCount);
  const hasMore = filteredAndSortedProjects.length > visibleCount;

  const handleFilterChange = (nextFilter: ProjectFilter) => {
    const nextParams = new URLSearchParams();
    if (nextFilter !== 'All') {
      nextParams.set('bhk', nextFilter);
    }
    if (locationQuery && locationQuery !== 'Palghar') {
      nextParams.set('location', locationQuery);
    }
    if (typeQuery && typeQuery !== 'any' && nextFilter !== 'shop') {
      nextParams.set('type', typeQuery);
    }
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setVisibleCount(PAGE_SIZE);
  };

  const handleClearAllFilters = () => {
    router.replace(pathname, { scroll: false });
    setVisibleCount(PAGE_SIZE);
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSortBy(nextSort);
    setVisibleCount(PAGE_SIZE);
  };

  const hasActiveHeroConstraints =
    (Boolean(locationQuery) && locationQuery !== 'Palghar') ||
    (Boolean(typeQuery) && typeQuery !== 'any');

  return (
    <section className="section projects-page-listing">
      <div className="container">
        <Reveal>
          <div className="sort-bar">
            <div className="filters" role="group" aria-label="Filter projects by configuration">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`filter-btn ${filter === option.value ? 'active' : ''}`}
                  onClick={() => handleFilterChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="sort-control">
              <label htmlFor="projects-sort-select">Sort by</label>
              <select
                id="projects-sort-select"
                className="sort-select"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Reveal>

        <div className="projects-meta-row">
          <p className="projects-count" aria-live="polite">
            Showing {visibleProjects.length} of {filteredAndSortedProjects.length}{' '}
            {filteredAndSortedProjects.length === 1 ? 'project' : 'projects'}
            {locationQuery && locationQuery !== 'Palghar' ? ` in ${locationQuery}` : ''}
            {typeQuery === 'residential' ? ' (Residential)' : ''}
          </p>
          {hasActiveHeroConstraints && (
            <button
              type="button"
              className="projects-clear-filters"
              onClick={handleClearAllFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredAndSortedProjects.length === 0 ? (
          <div className="projects-empty">
            <p>No projects match your current filter selection.</p>
            <Button variant="outline" onClick={handleClearAllFilters}>
              Show All Projects
            </Button>
          </div>
        ) : (
          <>
            <div className="project-grid">
              {visibleProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>

            {hasMore && (
              <div className="projects-load-more">
                <Button
                  variant="outline"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load more
                </Button>
              </div>
            )}
          </>
        )}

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
  );
}
