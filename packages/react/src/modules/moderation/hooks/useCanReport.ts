import { useHasWorkflow } from '../../../hooks';
import { MODERATION_CREATE_WORKFLOW } from '../constants';

/**
 * Tells whether the current user is allowed to report a content.
 * Returns `false` until the user's rights are loaded.
 */
export const useCanReport = (): boolean =>
  useHasWorkflow(MODERATION_CREATE_WORKFLOW) === true;
