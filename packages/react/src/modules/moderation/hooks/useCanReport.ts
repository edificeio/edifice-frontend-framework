import { useContext } from 'react';
import { useHasWorkflow } from '../../../hooks';
import { MODERATION_CREATE_WORKFLOW } from '../constants';
import { ModerationContext } from '../context/ModerationContext';

/**
 * Tells whether the current user is allowed to report a content.
 * Returns `false` until the user's rights are loaded.
 */
export const useCanReport = (): boolean => {
  const canReportOverride = useContext(ModerationContext)?.canReportOverride;
  const hasRight = useHasWorkflow(MODERATION_CREATE_WORKFLOW) === true;

  return canReportOverride ?? hasRight;
};
