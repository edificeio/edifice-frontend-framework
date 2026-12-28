import { NotificationModel } from '@edifice.io/client';
import { getAppCodeAndI18nKey } from './notificationAdapter';

/**
 * Apps whose contents are reported through the moderation, from the app
 * itself. Reporting one of their notifications sends the user to the content
 * instead of reporting the notification.
 *
 * To support another app:
 * 1. add its `appCode` here (see `getAppCodeAndI18nKey`);
 * 2. optionally add its own texts, `default` being used otherwise:
 *    `homepage.notifications.moderation-modal.{title,body,confirm}.<appCode>`.
 */
const MODERATED_APP_CODES: readonly string[] = ['conversation'];

/** Content to report from its own app, rather than from its notification. */
export type ModeratedContent = {
  /** App owning the content, also used to pick the texts of the modal */
  appCode: string;
  /** Link to the content */
  uri: string;
};

/**
 * Returns the content of a notification when it must be reported through the
 * moderation, `undefined` when the notification itself must be reported.
 */
export const getModeratedContent = ({
  type,
  params,
}: NotificationModel): ModeratedContent | undefined => {
  const [appCode] = getAppCodeAndI18nKey(type);
  // Not the uri of the adapted notification: without a `resourceUri`, it falls
  // back to the profile of the sender.
  const uri = params.resourceUri;
  return uri && MODERATED_APP_CODES.includes(appCode)
    ? { appCode, uri }
    : undefined;
};
