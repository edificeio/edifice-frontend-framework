import { useHasWorkflow } from '../../../../../hooks';

/** Workflow right required to report a notification (`PUT /timeline/:id/report`). */
export const REPORT_NOTIFICATION_WORKFLOW =
  'org.entcore.timeline.controllers.TimelineController|reportNotification';

/** Workflow right required to delete a notification (`DELETE /timeline/:id`). */
export const DELETE_NOTIFICATION_WORKFLOW =
  'org.entcore.timeline.controllers.TimelineController|deleteNotification';

// Module-level constant: `useHasWorkflow` re-runs its effect whenever the
// array reference changes, so it must stay stable across renders.
const NOTIFICATION_WORKFLOWS = [
  REPORT_NOTIFICATION_WORKFLOW,
  DELETE_NOTIFICATION_WORKFLOW,
];

export interface NotificationRights {
  /** The user owns the workflow right to report a notification */
  canReport: boolean;
  /** The user owns the workflow right to delete a notification */
  canDelete: boolean;
}

/**
 * Reads the current user's workflow rights on notification actions.
 * Both rights are `false` until the rights are loaded.
 */
export const useNotificationRights = (): NotificationRights => {
  const rights = useHasWorkflow(NOTIFICATION_WORKFLOWS) as
    | Record<string, boolean>
    | undefined;

  return {
    canReport: !!rights?.[REPORT_NOTIFICATION_WORKFLOW],
    canDelete: !!rights?.[DELETE_NOTIFICATION_WORKFLOW],
  };
};
