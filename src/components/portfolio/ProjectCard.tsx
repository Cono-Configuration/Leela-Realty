import type { Project } from '../../data/projects';
import { Button } from '../ui/Button';
import './ProjectCard.css';

interface ProjectCardProps {
  project: Project;
  onEnquire: (projectName: string) => void;
}

export function ProjectCard({ project, onEnquire }: ProjectCardProps) {
  return (
    <div className="project-card group">
      <div className="project-image">
        <img src={project.image} alt={project.name} loading="lazy" />
        <div className="project-tag">{project.tag}</div>
      </div>
      <div className="project-info">
        <div className="project-meta">
          <span>{project.type}</span>
          <span className="dot">•</span>
          <span>{project.location}</span>
        </div>
        <h3 className="project-title">{project.name}</h3>
        <p className="project-desc">{project.description}</p>
        <div className="project-actions">
          <Button 
            as="a" 
            href={project.drive} 
            target="_blank" 
            rel="noopener noreferrer"
            variant="text"
          >
            Project Media
          </Button>
          <Button 
            onClick={() => onEnquire(project.name)}
            variant="outline"
          >
            Enquire
          </Button>
        </div>
      </div>
    </div>
  );
}
