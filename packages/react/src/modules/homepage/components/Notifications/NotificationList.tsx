import illuEmptyNotification from '@edifice.io/bootstrap/dist/images/homepage/illu-empty-notifications.png';
import { NotificationModel } from '@edifice.io/client';
import { useTranslation } from 'react-i18next';
import {
  ButtonBeta,
  Divider,
  EmptyScreen,
  Flex,
  useInfiniteScroll,
} from '../../../..';
import { useHeaderTheme } from '../../../../hooks';
import { IconClose } from '../../../icons/components';
import NotificationFilterMenu from './components/NotificationFilterMenu';
import NotificationItem from './NotificationItem';
import NotificationListSkeleton from './NotificationListSkeleton';
import NotificationSkeleton from './NotificationSkeleton';

export type NotificationListProps = {
  /** List of notifications to display */
  notifications?: NotificationModel[];

  /** All notification types available to filter on */
  notificationTypes?: string[];
  /** Notification types currently applied as filter */
  selectedTypes?: string[];
  /** Callback when the user validates a new filter selection */
  onFilterChange?: (types: string[]) => void;

  /** Callback when the notifications list is closed */
  onCloseNotifications?: () => void;

  /** Callback to load the next page of notifications, used for infinite scrolling */
  onLoadNextPage?: () => void;
  /** Indicates if there are more notifications to load, used for infinite scrolling */
  hasNextPage?: boolean;
  /** Loading state for fetching notifications, used to prevent multiple simultaneous fetches */
  isLoading?: boolean;

  /**
   * Allows the user to report or delete notifications (default: true). Each
   * action still requires its workflow right, see `NotificationItem`.
   */
  canManageNotifications?: boolean;

  /**
   * CSS theme (`data-product`) of the list and of the modals portaled out of
   * its subtree (filter and report), which cannot inherit its theme.
   * Defaults to `useHeaderTheme()`, the theme of the header v2, so a list
   * mounted by an app (e.g. inside `PageLayout`) matches the header.
   */
  dataProduct?: string;
};

const NotificationList = ({
  notifications,
  notificationTypes,
  selectedTypes = [],
  onFilterChange,
  onCloseNotifications,
  onLoadNextPage,
  hasNextPage,
  isLoading,
  canManageNotifications = true,
  dataProduct,
}: NotificationListProps) => {
  const { t } = useTranslation();
  const headerTheme = useHeaderTheme();
  const theme = dataProduct ?? headerTheme;

  const loadNextRef = useInfiniteScroll({
    callback: () => onLoadNextPage?.(),
  });

  const handleFilterChange = (types: string[]) => onFilterChange?.(types);

  const handleCloseClick = () => {
    if (onCloseNotifications) {
      onCloseNotifications();
    }
  };

  return (
    <section role="region" className="notification-list" data-product={theme}>
      <Flex direction="column" className="notification-list-body">
        <Flex
          justify="between"
          align="center"
          wrap="nowrap"
          className="py-16 ps-24 pe-8"
        >
          <Flex align="center" gap="8" className="notification-list-title">
            <h4 className="text-truncate">
              {t('homepage.notifications-list.title')}
            </h4>
            {notificationTypes && notificationTypes.length > 0 && (
              <NotificationFilterMenu
                notificationTypes={notificationTypes}
                selectedTypes={selectedTypes}
                onFilterChange={handleFilterChange}
                dataProduct={theme}
              />
            )}
          </Flex>
          {onCloseNotifications && (
            <ButtonBeta
              color="tertiary"
              variant="ghost"
              rightIcon={<IconClose />}
              onClick={handleCloseClick}
              aria-label={t('homepage.notifications-list.close')}
              title={t('homepage.notifications-list.close')}
              data-testid="notification-list-close-button"
            ></ButtonBeta>
          )}
        </Flex>
        {isLoading && !notifications?.length ? (
          <NotificationListSkeleton />
        ) : !notifications || notifications.length === 0 ? (
          <div className="mx-24">
            <EmptyScreen
              size={135}
              imageSrc={illuEmptyNotification}
              imageAlt={t('homepage.notifications-list.empty.description')}
              text={t('homepage.notifications-list.empty.description')}
            />
          </div>
        ) : (
          <>
            <ul>
              {notifications.map((notification, index) => (
                <li key={'notification-list-' + notification._id + '-' + index}>
                  <NotificationItem
                    notification={notification}
                    canManage={canManageNotifications}
                    dataProduct={theme}
                  />
                  <Divider className="border-grey-300 my-0" />
                </li>
              ))}
            </ul>
            {hasNextPage && <NotificationSkeleton ref={loadNextRef} />}
          </>
        )}
      </Flex>
    </section>
  );
};

NotificationList.displayName = 'NotificationList';

export default NotificationList;
