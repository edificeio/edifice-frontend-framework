import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../hooks';
import type { CreateCasePayload } from '../../types';
import { isAlreadyReportedError, moderationService } from '../api';

/**
 * Reports a content to the moderation API and informs the user with a toast:
 * success, already reported, or error.
 */
export const useCreateReport = () => {
  const { t } = useTranslation();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: CreateCasePayload) =>
      moderationService.createCase(payload),
    onSuccess: () => {
      toast.success(t('moderation.report.toast.success'));
    },
    onError: (error) => {
      if (isAlreadyReportedError(error)) {
        toast.info(t('moderation.report.toast.already'));
      } else {
        toast.error(t('moderation.report.toast.error'));
      }
    },
  });
};
