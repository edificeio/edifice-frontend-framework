import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useHasWorkflow, useToast } from '../../../../hooks';
import { MODERATION_CREATE_WORKFLOW } from '../../constants';
import type { CasesExistPayload, CreateCasePayload } from '../../types';
import { isAlreadyReportedError, moderationService } from '../api';

export const moderationQueryKeys = {
  /** All the "already reported" queries of a module, or one of its lists */
  exists: (module: string, paths?: string[]) =>
    paths
      ? (['moderation', 'cases', 'exists', module, [...paths].sort()] as const)
      : (['moderation', 'cases', 'exists', module] as const),
};

/**
 * Tells, for each path, whether the current user already reported it.
 * Call it once per list: each call is one request. No request while the
 * list is empty or the user is not allowed to report. Refreshed after a
 * report made with the report modal. Errors show no toast.
 * When the list changes (pagination, new message), the previous answer stays
 * in `data` until the new one arrives (`isPlaceholderData` is then true):
 * new paths are missing from it meanwhile.
 */
export const useHasReported = ({ module, paths }: CasesExistPayload) => {
  const canReport = useHasWorkflow(MODERATION_CREATE_WORKFLOW) === true;

  return useQuery({
    queryKey: moderationQueryKeys.exists(module, paths),
    queryFn: () => moderationService.casesExist({ module, paths }),
    enabled: canReport && paths.length > 0,
    // A grown list keeps showing what is already known while it loads.
    placeholderData: keepPreviousData,
    retry: false,
  });
};

/**
 * Reports a content to the moderation API and informs the user with a toast:
 * success, already reported, or error.
 */
export const useCreateReport = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();

  /** The content is now reported: refresh what the apps show about it. */
  const refreshReportedContents = (module: string) =>
    queryClient.invalidateQueries({
      queryKey: moderationQueryKeys.exists(module),
    });

  return useMutation({
    mutationFn: (payload: CreateCasePayload) =>
      moderationService.createCase(payload),
    onSuccess: (_result, { module }) => {
      toast.success(t('moderation.report.toast.success'));
      refreshReportedContents(module);
    },
    onError: (error, { module }) => {
      if (isAlreadyReportedError(error)) {
        toast.info(t('moderation.report.toast.already'));
        refreshReportedContents(module);
      } else {
        toast.error(t('moderation.report.toast.error'));
      }
    },
  });
};
