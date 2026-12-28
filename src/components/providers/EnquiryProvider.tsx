'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { EnquiryPanel } from '../ui/EnquiryPanel';

interface EnquiryContextValue {
  openEnquiry: (projectName?: string) => void;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | undefined>();

  const openEnquiry = (projectName?: string) => {
    setSelectedProject(typeof projectName === 'string' ? projectName : undefined);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <EnquiryContext.Provider value={{ openEnquiry }}>
      {children}
      <EnquiryPanel
        isOpen={isOpen}
        onClose={handleClose}
        projectName={selectedProject}
      />
    </EnquiryContext.Provider>
  );
}

export function useEnquiry(): EnquiryContextValue {
  const context = useContext(EnquiryContext);
  if (!context) {
    throw new Error('useEnquiry must be used within an EnquiryProvider');
  }
  return context;
}
