import { useState } from 'react';
import { Layout } from './components/layout/Layout';
import { Hero } from './components/home/Hero';
import { About } from './components/home/About';
import { Projects } from './components/portfolio/Projects';
import { PropertyFinder } from './components/portfolio/PropertyFinder';
import { EnquiryPanel } from './components/ui/EnquiryPanel';

export default function App() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | undefined>();

  const handleEnquire = (projectName?: string) => {
    if (typeof projectName === 'string') {
      setSelectedProject(projectName);
    } else {
      setSelectedProject(undefined);
    }
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
  };

  return (
    <>
      <Layout>
        <Hero />
        <About />
        <Projects onEnquire={handleEnquire} />
        <PropertyFinder onEnquire={() => handleEnquire()} />
      </Layout>
      <EnquiryPanel 
        isOpen={isPanelOpen} 
        onClose={handleClosePanel} 
        projectName={selectedProject} 
      />
    </>
  );
}
