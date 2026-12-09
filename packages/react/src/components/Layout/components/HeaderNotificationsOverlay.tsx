import { useHeaderTheme } from '../../../hooks';
import { NotificationListContainer } from '../../../modules/homepage/components/Notifications/NotificationListContainer';
import PageLayoutOverlay from '../../PageLayout/components/PageLayoutOverlay';
import { useOverlay } from '../../PageLayout/hook/useOverlay';

export interface HeaderNotificationsOverlayProps {
  /**
   * CSS theme (`data-product`) of the panel and of the modals it opens.
   * Defaults to `useHeaderTheme()`, like the header v2, so both always share
   * the same theme.
   */
  dataProduct?: string;
}

const HeaderNotificationsOverlay = ({
  dataProduct,
}: HeaderNotificationsOverlayProps) => {
  const headerTheme = useHeaderTheme();
  const theme = dataProduct ?? headerTheme;
  const { isOverlayOpen, updateOverlayOpen } = useOverlay();
  const handleClose = () => updateOverlayOpen(false);

  return (
    // NotificationList renders its own header with a close button, so
    // PageLayoutOverlay's default close button would be redundant (double X).
    // `data-product` goes on the overlay's own <aside> (props are spread onto
    // it) so the theme scopes the whole panel, like HeaderV2 does.
    <PageLayoutOverlay
      onClose={handleClose}
      closeButton={false}
      data-product={theme}
    >
      {isOverlayOpen && (
        <NotificationListContainer
          onCloseNotifications={handleClose}
          dataProduct={theme}
        />
      )}
    </PageLayoutOverlay>
  );
};

HeaderNotificationsOverlay.displayName = 'Layout.HeaderNotificationsOverlay';

export default HeaderNotificationsOverlay;
