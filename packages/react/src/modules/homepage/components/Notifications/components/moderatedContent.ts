import { NotificationModel } from '@edifice.io/client';
import { getAppCodeAndI18nKey } from './notificationAdapter';

/**
 * Apps whose contents are reported through the moderation, from the app
 * itself. Reporting one of their notifications sends the user to the content
 * instead of reporting the notification.
 *
 * Each app comes with the prefix of its links, because several apps may send the
 * same notification type: the Zimbra connector also sends `MESSAGERIE` ones, but
 * its mails cannot be reported from Conversation.
 *
 * To support another app:
 * 1. add its `appCode` (see `getAppCodeAndI18nKey`) and link prefix here;
 * 2. optionally add its own texts, `default` being used otherwise:
 *    `homepage.notifications.moderation-modal.{title,body,confirm}.<appCode>`.
 */
const MODERATED_APPS: Readonly<Record<string, string | undefined>> = {
  conversation: '/conversation/',
};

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
  const uriPrefix = MODERATED_APPS[appCode];
  return uri && uriPrefix && uri.startsWith(uriPrefix)
    ? { appCode, uri }
    : undefined;
};
