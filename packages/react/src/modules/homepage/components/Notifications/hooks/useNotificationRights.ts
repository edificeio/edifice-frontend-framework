import { useHasWorkflow } from '../../../../../hooks';
import type { WebNotification } from '../components/notificationAdapter';

/** Workflow right required to report a notification (`PUT /timeline/:id/report`). */
export const REPORT_NOTIFICATION_WORKFLOW =
  'org.entcore.timeline.controllers.TimelineController|reportNotification';

/**
 * Workflow right required to delete a notification. The delete action calls
 * `PUT /timeline/:id`, which discards the notification for the current user
 * only, hence the `discardNotification` right (not `deleteNotification`,
 * which secures `DELETE /timeline/:id`).
 */
export const DISCARD_NOTIFICATION_WORKFLOW =
  'org.entcore.timeline.controllers.TimelineController|discardNotification';

// Module-level constant: `useHasWorkflow` re-runs its effect whenever the
// array reference changes, so it must stay stable across renders.
const NOTIFICATION_WORKFLOWS = [
  REPORT_NOTIFICATION_WORKFLOW,
  DISCARD_NOTIFICATION_WORKFLOW,
];

export interface NotificationRights {
  /** The user owns the workflow right to report a notification */
  canReport: boolean;
  /** The user owns the workflow right to delete (discard) a notification */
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
    canDelete: !!rights?.[DISCARD_NOTIFICATION_WORKFLOW],
  };
};

/**
 * Narrows the user's rights to the actions available on a given
 * notification: only a notification sent by a user can be reported, as there
 * is nobody to report on a system notification.
 */
export const getNotificationActions = (
  notification: WebNotification,
  { canReport, canDelete }: NotificationRights,
): NotificationRights => ({
  canReport: canReport && notification.type === 'user',
  canDelete,
});
