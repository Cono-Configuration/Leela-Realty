import { useState } from 'react';
import { projects } from '../../data/projects';
import { ProjectCard } from './ProjectCard';
import './Projects.css';

type FilterType = 'All' | 'Residential' | 'Commercial';

interface ProjectsProps {
  onEnquire: (projectName: string) => void;
}

export function Projects({ onEnquire }: ProjectsProps) {
  const [filter, setFilter] = useState<FilterType>('All');

  const filteredProjects = projects.filter(
    (p) => filter === 'All' || p.type === filter
  );

  return (
    <section className="section portfolio" id="projects">
      <div className="container">
        <div className="portfolio-header">
          <h2>Featured Projects</h2>
          <div className="filters">
            <button 
              className={`filter-btn ${filter === 'All' ? 'active' : ''}`}
              onClick={() => setFilter('All')}
            >
              All
            </button>
            <button 
              className={`filter-btn ${filter === 'Residential' ? 'active' : ''}`}
              onClick={() => setFilter('Residential')}
            >
              Residential
            </button>
            <button 
              className={`filter-btn ${filter === 'Commercial' ? 'active' : ''}`}
              onClick={() => setFilter('Commercial')}
            >
              Commercial
            </button>
          </div>
        </div>
        <div className="project-grid">
          {filteredProjects.map((project) => (
            <ProjectCard 
              key={project.name} 
              project={project} 
              onEnquire={onEnquire} 
            />
          ))}
        </div>
      </div>
    </section>
  );
}
