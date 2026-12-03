import { createContext, useContext } from 'react';
import type { OpenReportOptions } from '../types';

export interface ModerationContextValue {
  /** Opens the report modal for a content */
  openReport: (options: OpenReportOptions) => void;
}

export const ModerationContext = createContext<ModerationContextValue | null>(
  null,
);

/**
 * Gives access to the report modal of the closest `ModerationProvider`.
 */
export const useReportModal = (): ModerationContextValue => {
  const context = useContext(ModerationContext);
  if (!context) {
    throw new Error('useReportModal must be used within ModerationProvider');
  }
  return context;
};
