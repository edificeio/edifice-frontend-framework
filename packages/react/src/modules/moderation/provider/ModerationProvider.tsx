import { ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { ReportModal } from '../components/ReportModal';
import { ModerationContext } from '../context/ModerationContext';
import type { OpenReportOptions } from '../types';

export interface ModerationProviderProps {
  children: ReactNode;
  // TODO(IMPULS-6399): remove once the real workflow key is known
  /**
   * Temporary: forces the result of `useCanReport`, to test the report flow
   * before the workflow right exists.
   */
  canReportOverride?: boolean;
}

interface OpenedReport {
  /** Changes on each opening, to start every report from scratch */
  key: number;
  options: OpenReportOptions;
}

/**
 * Renders the report modal once for the whole app, opened with
 * `useReportModal().openReport(options)`.
 */
export function ModerationProvider({
  children,
  canReportOverride,
}: ModerationProviderProps) {
  const [report, setReport] = useState<OpenedReport | null>(null);
  const openingCount = useRef(0);

  const openReport = useCallback((options: OpenReportOptions) => {
    openingCount.current += 1;
    setReport({ key: openingCount.current, options });
  }, []);

  const closeReport = useCallback(() => setReport(null), []);

  const value = useMemo(
    () => ({ openReport, canReportOverride }),
    [openReport, canReportOverride],
  );

  return (
    <ModerationContext.Provider value={value}>
      {children}
      {report && (
        <ReportModal
          key={report.key}
          isOpen
          options={report.options}
          onClose={closeReport}
        />
      )}
    </ModerationContext.Provider>
  );
}
