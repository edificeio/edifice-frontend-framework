import { ReactNode } from 'react';
import { Flex, useDate } from '../../../../..';

export type NotificationItemProps = {
  picture: ReactNode;
  message: string;
  date: Date;
  uri?: string;
  children?: ReactNode;
  menu?: ReactNode;
  /** Optional content displayed at the right of the message. */
  messageSuffix?: ReactNode;
};

/**
 * Base layout for a single notification row.
 *
 * Renders a picture slot (avatar or app icon), a clickable message linking to
 * `uri`, a relative timestamp (e.g. "2 hours ago"), and an optional `children`
 * area for extra content below the message.
 *
 * This is a presentational component — it does not know whether the
 * notification comes from a user or a system event. Use `UserNotification` or
 * `SystemNotification` instead of consuming this directly.
 */
const CommonNotificationItem = ({
  picture,
  message,
  date,
  uri,
  children,
  menu,
  messageSuffix,
}: NotificationItemProps) => {
  const { formatRelativeDate, formatLongDateTime } = useDate();

  const content = (
    <Flex direction="column" gap="8">
      <Flex direction="row" align="center" gap="8" wrap="nowrap">
        <div
          className="notification-item-message"
          dangerouslySetInnerHTML={{ __html: message }}
        />
        {messageSuffix}
      </Flex>
      {children}
      <p className="notification-item-date" title={formatLongDateTime(date)}>
        {formatRelativeDate(date)}
      </p>
    </Flex>
  );

  return (
    <Flex direction="column" className="notification-item" gap="8">
      <Flex direction="row" justify="between" wrap="nowrap" gap="8">
        <Flex
          direction="row"
          align="start"
          gap="8"
          className="notification-item-content-wrapper"
        >
          <div className="notification-item-picture">{picture}</div>
          {/* Without uri the message may hold its own links, which cannot be nested in another link */}
          {uri ? (
            <a
              href={uri}
              className="notification-item-link"
              data-testid="notification-item-content"
            >
              {content}
            </a>
          ) : (
            <div
              className="notification-item-link"
              data-testid="notification-item-content"
            >
              {content}
            </div>
          )}
        </Flex>
        {menu && <div className="notification-item-menu">{menu}</div>}
      </Flex>
    </Flex>
  );
};

CommonNotificationItem.displayName = 'CommonNotificationItem';

export default CommonNotificationItem;
