import NotificationList from './NotificationList';
import { useNotificationListContainer } from './hooks/useNotificationList';

export type NotificationListContainerProps = {
  /** Callback when the notifications list is closed */
  onCloseNotifications?: () => void;
  /**
   * CSS theme (`data-product`) of the list and of the modals portaled out of
   * its subtree (filter and report). Defaults to `useHeaderTheme()`, see
   * `NotificationList`.
   */
  dataProduct?: string;
};
export const NotificationListContainer = ({
  onCloseNotifications,
  dataProduct,
}: NotificationListContainerProps) => {
  const {
    notifications,
    notificationTypes,
    selectedTypes,
    setSelectedTypes,
    hasNextPage,
    loadNextPage,
    isLoading,
    canManageNotifications,
  } = useNotificationListContainer();

  const handleLoadNextPage = () => {
    if (hasNextPage && !isLoading) {
      loadNextPage();
    }
  };

  return (
    <NotificationList
      notifications={notifications}
      notificationTypes={notificationTypes}
      selectedTypes={selectedTypes}
      onFilterChange={setSelectedTypes}
      onCloseNotifications={onCloseNotifications}
      onLoadNextPage={handleLoadNextPage}
      hasNextPage={hasNextPage}
      isLoading={isLoading}
      canManageNotifications={canManageNotifications}
      dataProduct={dataProduct}
    />
  );
};

NotificationListContainer.displayName = 'NotificationListContainer';

export default NotificationListContainer;
