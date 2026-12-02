import { createContext, useContext } from 'react';
import type { OpenReportOptions } from '../types';

export interface ModerationContextValue {
  /** Opens the report modal for a content */
  openReport: (options: OpenReportOptions) => void;
  // TODO(IMPULS-6399): remove once the real workflow key is known
  /** Forces the result of `useCanReport`, see `ModerationProvider` */
  canReportOverride?: boolean;
}

export const ModerationContext = createContext<ModerationContextValue | null>(
  null,
);

/**
 * Gives access to the report modal of the closest `ModerationProvider`.
 */
export const useReportModal = (): Pick<
  ModerationContextValue,
  'openReport'
> => {
  const context = useContext(ModerationContext);
  if (!context) {
    throw new Error('useReportModal must be used within ModerationProvider');
  }
  return { openReport: context.openReport };
};
