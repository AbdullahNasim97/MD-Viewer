import React, { createContext, useContext } from 'react';
import { useViewerState } from './useViewerState';

export type ViewerContextType = ReturnType<typeof useViewerState>;

const ViewerContext = createContext<ViewerContextType | null>(null);

export const ViewerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ViewerContext.Provider value={useViewerState()}>{children}</ViewerContext.Provider>
);

export const useViewer = (): ViewerContextType => {
  const context = useContext(ViewerContext);
  if (!context) throw new Error('useViewer must be used within a ViewerProvider');
  return context;
};
