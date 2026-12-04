import { ComponentProps, ComponentType, ReactNode, useId } from 'react';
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
import NotificationItemResource from './NotificationItemResource';
import type { UserWebNotification } from './notificationAdapter';

export type UserMoodNotificationItemProps = {
  notification: UserWebNotification;
  menu?: ReactNode;
};

type MoodIcon = ComponentType<ComponentProps<typeof IconMoodUndefined>>;

/**
 * The backend still sends the legacy mood codes: maps each of them to the
 * current mood displayed.
 */
const LEGACY_TO_CURRENT_MOODS: Record<string, string> = {
  happy: 'accomplish',
  joker: 'determined',
  sad: 'distracted',
  angry: 'focus',
  sick: 'impatient',
  love: 'inspired',
  dreamy: 'nervous',
  proud: 'serene',
  tired: 'stressed',
  worried: 'uncertain',
};

/** Icon and screen reader label of each mood. */
const MOODS: Record<string, { Icon: MoodIcon; i18nKey: string }> = {
  accomplish: {
    Icon: IconMoodAccomplish,
    i18nKey: 'homepage.notifications.mood.accomplish',
  },
  determined: {
    Icon: IconMoodDetermined,
    i18nKey: 'homepage.notifications.mood.determined',
  },
  distracted: {
    Icon: IconMoodDistracted,
    i18nKey: 'homepage.notifications.mood.distracted',
  },
  focus: { Icon: IconMoodFocus, i18nKey: 'homepage.notifications.mood.focus' },
  impatient: {
    Icon: IconMoodImpatient,
    i18nKey: 'homepage.notifications.mood.impatient',
  },
  inspired: {
    Icon: IconMoodInspired,
    i18nKey: 'homepage.notifications.mood.inspired',
  },
  nervous: {
    Icon: IconMoodNervous,
    i18nKey: 'homepage.notifications.mood.nervous',
  },
  serene: {
    Icon: IconMoodSerene,
    i18nKey: 'homepage.notifications.mood.serene',
  },
  stressed: {
    Icon: IconMoodStressed,
    i18nKey: 'homepage.notifications.mood.stressed',
  },
  uncertain: {
    Icon: IconMoodUncertain,
    i18nKey: 'homepage.notifications.mood.uncertain',
  },
};

const UNDEFINED_MOOD = {
  Icon: IconMoodUndefined,
  i18nKey: 'homepage.notifications.mood.undefined',
};

/**
 * Renders a mood notification (`USERBOOK_MOOD`): a user updated their mood.
 *
 * Renders like `UserNotificationItem`, with the sender's avatar as the
 * picture, plus the icon of the new mood at the right of the message. An
 * unknown or missing mood falls back to the "undefined" mood icon. The icon
 * is labelled with the mood, so that screen readers announce it.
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
  // Current mood codes are accepted as is, in case the backend sends them.
  const moodCode =
    params.mood && (LEGACY_TO_CURRENT_MOODS[params.mood] ?? params.mood);
  const mood = (moodCode && MOODS[moodCode]) || UNDEFINED_MOOD;
  const moodTitleId = useId();
  return (
    <CommonNotificationItem
      uri={uri}
      message={message}
      date={date}
      menu={menu}
      messageSuffix={
        <mood.Icon
          role="img"
          // The generated icons are hidden by default: this one conveys the mood.
          aria-hidden={false}
          title={t(mood.i18nKey)}
          titleId={moodTitleId}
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
