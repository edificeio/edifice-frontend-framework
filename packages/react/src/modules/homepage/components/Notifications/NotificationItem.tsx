import { NotificationModel } from '@edifice.io/client';
import { useHeaderTheme } from '../../../../hooks';
import { getModeratedContent } from './components/moderatedContent';
import NotificationOptionsMenu from './components/NotificationOptionsMenu';
import SystemNotificationItem from './components/SystemNotificationItem';
import UserMoodNotificationItem from './components/UserMoodNotificationItem';
import UserNotificationItem from './components/UserNotificationItem';
import {
  isMoodNotification,
  notificationAdapter,
} from './components/notificationAdapter';
import {
  getNotificationActions,
  useNotificationRights,
} from './hooks/useNotificationRights';

export type {
  SystemWebNotification,
  UserWebNotification,
  WebNotification,
} from './components/notificationAdapter';

export type NotificationProps = {
  notification: NotificationModel;
  /**
   * Shows the options menu to report or delete the notification (default: true).
   * Each action is also hidden when the user lacks its workflow right, and
   * the report action when the notification has no sender.
   */
  canManage?: boolean;
  /**
   * CSS theme (`data-product`) applied to the portaled report modal, which
   * cannot inherit it from the page (default: `useHeaderTheme()`, like
   * `NotificationList`).
   */
  dataProduct?: string;
};

/**
 * Renders a single notification from a raw `NotificationModel`.
 *
 * Internally adapts the model into one of two display variants:
 * - **user** — triggered by another user (e.g. shared a resource); shows their avatar.
 * - **system** — triggered by an application event; shows the app icon.
 *
 * @example
 * <NotificationItem notification={notificationModel} />
 */
const NotificationItem = ({
  notification,
  canManage = true,
  dataProduct,
}: NotificationProps) => {
  const headerTheme = useHeaderTheme();
  const notif = notificationAdapter(notification);
  const rights = useNotificationRights();
  const { canReport, canDelete } = getNotificationActions(notif, rights);
  // Without any available action, the options menu would be empty.
  const menu =
    canManage && (canReport || canDelete) ? (
      <NotificationOptionsMenu
        notificationId={notification._id}
        canReport={canReport}
        canDelete={canDelete}
        // Without the moderation right, the user could not report the content
        // once redirected: the notification itself is reported instead.
        moderatedContent={
          rights.canModerate ? getModeratedContent(notification) : undefined
        }
        dataProduct={dataProduct ?? headerTheme}
      />
    ) : undefined;
  return (
    <>
      {notif.type === 'user' &&
        (isMoodNotification(notification) ? (
          <UserMoodNotificationItem notification={notif} menu={menu} />
        ) : (
          <UserNotificationItem notification={notif} menu={menu} />
        ))}
      {notif.type === 'system' && (
        <SystemNotificationItem notification={notif} menu={menu} />
      )}
    </>
  );
};

NotificationItem.displayName = 'NotificationItem';

export default NotificationItem;
