import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '../../../../..';
import CommonNotificationItem from './CommonNotificationItem';
import type { SystemWebNotification } from './notificationAdapter';

export type SystemNotificationItemProps = {
  notification: SystemWebNotification;
  menu?: ReactNode;
};

/**
 * Renders a system notification (no sender) using an app icon as the picture.
 *
 * Wraps `NotificationItem` — prefer using `Notification` at the top level
 * rather than this component directly.
 */
const SystemNotificationItem = ({
  notification,
  menu,
}: SystemNotificationItemProps) => {
  const { params, message, date, uri } = notification;
  const { t } = useTranslation();
  const appName = t(params.appCode);
  const appIcon = (
    <AppIcon
      app={params.appCode}
      size="24"
      variant="square"
      className="notification-item-app-icon"
    />
  );

  return (
    <CommonNotificationItem
      uri={uri}
      message={message}
      date={date}
      menu={menu}
      picture={
        // Without uri there is nothing to open: an anchor without href would
        // be announced as a link while being unreachable with the keyboard.
        uri ? (
          <a
            href={uri}
            title={appName}
            data-testid="notification-item-app-icon"
            aria-label={t('homepage.notifications.app-icon.placeholder')}
          >
            {appIcon}
          </a>
        ) : (
          appIcon
        )
      }
    />
  );
};

SystemNotificationItem.displayName = 'SystemNotificationItem';

export default SystemNotificationItem;
