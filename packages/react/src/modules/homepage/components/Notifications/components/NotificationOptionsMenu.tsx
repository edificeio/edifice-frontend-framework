import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dropdown, IconButton } from '../../../../..';
import {
  IconAlertTriangle,
  IconDelete,
  IconOptions,
} from '../../../../icons/components';
import {
  useDeleteNotification,
  useReportNotification,
} from '../services/queries/notification';
import type { ModeratedContent } from './moderatedContent';
import ModeratedContentModal from './ModeratedContentModal';
import ReportNotificationModal from './ReportNotificationModal';

export type NotificationOptionsMenuProps = {
  notificationId: string;
  /** Shows the report action (default: true) */
  canReport?: boolean;
  /** Shows the delete action (default: true) */
  canDelete?: boolean;
  /**
   * Content to report through the moderation: the report action then invites
   * the user to open it, instead of reporting the notification.
   */
  moderatedContent?: ModeratedContent;
  /** CSS theme (`data-product`) applied to the portaled report modal */
  dataProduct?: string;
};

/**
 * Options menu for a single notification row, allowing the user to report
 * or delete it.
 */
const NotificationOptionsMenu = ({
  notificationId,
  canReport = true,
  canDelete = true,
  moderatedContent,
  dataProduct,
}: NotificationOptionsMenuProps) => {
  const { t } = useTranslation();
  const { mutate: reportNotification } = useReportNotification();
  const { mutate: deleteNotification } = useDeleteNotification();
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const handleConfirmReport = () => {
    reportNotification(notificationId);
    setIsReportModalOpen(false);
  };

  return (
    <>
      <Dropdown overflow={false}>
        {(triggerProps) => (
          <>
            <IconButton
              {...triggerProps}
              type="button"
              aria-label={t('homepage.notifications.options.label')}
              color="tertiary"
              variant="ghost"
              icon={<IconOptions />}
              data-testid="notification-item-options-button"
            />
            <Dropdown.Menu>
              {canReport && (
                <Dropdown.Item
                  icon={<IconAlertTriangle />}
                  onClick={() => setIsReportModalOpen(true)}
                >
                  {t('homepage.notifications.options.report')}
                </Dropdown.Item>
              )}
              {canDelete && (
                <Dropdown.Item
                  icon={<IconDelete />}
                  onClick={() => deleteNotification(notificationId)}
                >
                  {t('homepage.notifications.options.delete')}
                </Dropdown.Item>
              )}
            </Dropdown.Menu>
          </>
        )}
      </Dropdown>
      {isReportModalOpen &&
        (moderatedContent ? (
          <ModeratedContentModal
            isOpen={isReportModalOpen}
            content={moderatedContent}
            onClose={() => setIsReportModalOpen(false)}
            dataProduct={dataProduct}
          />
        ) : (
          <ReportNotificationModal
            isOpen={isReportModalOpen}
            onCancel={() => setIsReportModalOpen(false)}
            onConfirm={handleConfirmReport}
            dataProduct={dataProduct}
          />
        ))}
    </>
  );
};

NotificationOptionsMenu.displayName = 'NotificationOptionsMenu';

export default NotificationOptionsMenu;
