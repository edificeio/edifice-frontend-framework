import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, useDirectory } from '../../../../..';
import CommonNotificationItem from './CommonNotificationItem';
import type { UserWebNotification } from './notificationAdapter';
import NotificationItemResource from './NotificationItemResource';

export type UserMoodNotificationItemProps = {
  notification: UserWebNotification;
  menu?: ReactNode;
};

/**
 * Renders a mood notification (`USERBOOK_MOOD`): a user updated their mood.
 *
 * For now it renders exactly like `UserNotificationItem`, with the sender's
 * avatar as the picture.
 *
 * The avatar and its link are resolved via `useDirectory`. Wraps `NotificationItem`
 * — prefer using `Notification` at the top level rather than this component directly.
 */
const UserMoodNotificationItem = ({
  notification,
  menu,
}: UserMoodNotificationItemProps) => {
  const { getAvatarURL, getUserbookURL } = useDirectory();
  const { params, message, date, uri } = notification;
  const { t } = useTranslation();
  const userName = t(params.username);
  return (
    <CommonNotificationItem
      uri={uri}
      message={message}
      date={date}
      menu={menu}
      picture={
        <a
          href={getUserbookURL(params.userId, 'user')}
          title={userName}
          data-testid="notification-item-avatar"
        >
          <Avatar
            aria-label={t('homepage.notifications.avatar.placeholder')}
            src={getAvatarURL(params.userId, 'user')}
            alt={userName}
            variant="circle"
            className="notification-item-avatar"
          />
        </a>
      }
    >
      <NotificationItemResource
        appCode={params.appCode}
        appI18nKey={params.appI18nKey}
      />
    </CommonNotificationItem>
  );
};

UserMoodNotificationItem.displayName = 'UserMoodNotificationItem';

export default UserMoodNotificationItem;
