import { NotificationListContainer } from '../../../modules/homepage/components/Notifications/NotificationListContainer';
import PageLayoutOverlay from '../../PageLayout/components/PageLayoutOverlay';
import { useOverlay } from '../../PageLayout/hook/useOverlay';

export interface HeaderNotificationsOverlayProps {
  dataProduct?: string;
}

const HeaderNotificationsOverlay = ({
  dataProduct = 'edifice2d',
}: HeaderNotificationsOverlayProps) => {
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
      data-product={dataProduct}
    >
      {isOverlayOpen && (
        <NotificationListContainer
          onCloseNotifications={handleClose}
          dataProduct={dataProduct}
        />
      )}
    </PageLayoutOverlay>
  );
};

HeaderNotificationsOverlay.displayName = 'Layout.HeaderNotificationsOverlay';

export default HeaderNotificationsOverlay;
