import { ComponentType, ReactNode, SVGProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, useDirectory } from '../../../../..';
import {
  IconMoodAccomplish,
  IconMoodDetermined,
  IconMoodDistracted,
  IconMoodFocus,
  IconMoodImpatient,
  IconMoodInspired,
  IconMoodNervous,
  IconMoodSerene,
  IconMoodStressed,
  IconMoodUncertain,
  IconMoodUndefined,
} from '../../../../icons/components/mood';
import CommonNotificationItem from './CommonNotificationItem';
import type { UserWebNotification } from './notificationAdapter';
import NotificationItemResource from './NotificationItemResource';

export type UserMoodNotificationItemProps = {
  notification: UserWebNotification;
  menu?: ReactNode;
};

const MOOD_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  accomplish: IconMoodAccomplish,
  determined: IconMoodDetermined,
  distracted: IconMoodDistracted,
  focus: IconMoodFocus,
  impatient: IconMoodImpatient,
  inspired: IconMoodInspired,
  nervous: IconMoodNervous,
  serene: IconMoodSerene,
  stressed: IconMoodStressed,
  uncertain: IconMoodUncertain,
};

/**
 * Renders a mood notification (`USERBOOK_MOOD`): a user updated their mood.
 *
 * Renders like `UserNotificationItem`, with the sender's avatar as the
 * picture, plus the icon of the new mood at the right of the message. An
 * unknown or missing mood falls back to the "undefined" mood icon.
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
  const MoodIcon =
    (params.mood && MOOD_ICONS[params.mood]) || IconMoodUndefined;
  return (
    <CommonNotificationItem
      uri={uri}
      message={message}
      date={date}
      menu={menu}
      messageSuffix={
        <MoodIcon
          className="notification-item-mood-icon"
          data-testid="notification-item-mood-icon"
        />
      }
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
