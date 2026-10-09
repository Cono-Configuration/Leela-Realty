import { Button } from '../ui/Button';
import './PropertyFinder.css';

interface PropertyFinderProps {
  onEnquire: () => void;
}

export function PropertyFinder({ onEnquire }: PropertyFinderProps) {
  return (
    <section className="section finder-section">
      <div className="container property-finder">
        <div className="finder-content">
          <h2>Find Your Perfect Space</h2>
          <p>
            Tell us what you're looking for, and our experts will match you with the ideal property from our exclusive portfolio.
          </p>
          <Button onClick={onEnquire} variant="primary">
            Start Property Match
          </Button>
        </div>
      </div>
    </section>
  );
}
