import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import type { ReportFormValues } from '../components/ReportModal/ReportFormStep';
import { isAlreadyReportedError } from '../services/api';
import { useCreateReport } from '../services/queries';
import type { OpenReportOptions } from '../types';

export interface UseReportFormOptions extends Pick<
  OpenReportOptions,
  'module' | 'path' | 'onSuccess'
> {
  /** Closes the modal, once the report is created or already exists */
  onClose: () => void;
}

/**
 * State and submission of the report form: keeps the report modal free of
 * data fetching.
 */
export function useReportForm({
  module,
  path,
  onSuccess,
  onClose,
}: UseReportFormOptions) {
  const { mutate, isPending } = useCreateReport();
  // Form validation is asynchronous: this flag blocks a second submission
  // (e.g. a double click) before `isPending` disables the submit button.
  const isSubmittingRef = useRef(false);

  const { register, watch, handleSubmit } = useForm<ReportFormValues>({
    defaultValues: { reason: '', comment: '' },
  });
  const reason = watch('reason');

  const submit = handleSubmit(({ reason, comment }) => {
    if (!reason || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    mutate(
      { module, path, reason, comment },
      {
        onSettled: () => {
          isSubmittingRef.current = false;
        },
        onSuccess: ({ id }) => {
          onClose();
          onSuccess?.({ caseId: id });
        },
        onError: (error) => {
          if (isAlreadyReportedError(error)) onClose();
        },
      },
    );
  });

  return { register, reason, submit, isPending };
}
