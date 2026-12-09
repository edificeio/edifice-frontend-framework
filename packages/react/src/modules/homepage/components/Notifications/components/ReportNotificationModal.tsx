import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ButtonBeta, ModalBeta as Modal } from '../../../../..';
import { IconAlertTriangle } from '../../../../icons/components';

export type ReportNotificationModalProps = {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /**
   * CSS theme (`data-product`) set on the modal root: the modal is portaled
   * out of its caller's subtree, so it cannot inherit the caller's theme.
   */
  dataProduct?: string;
};

/**
 * Confirmation modal shown before reporting a notification as inappropriate.
 */
const ReportNotificationModal = ({
  isOpen,
  onCancel,
  onConfirm,
  dataProduct,
}: ReportNotificationModalProps) => {
  const { t } = useTranslation();

  // Portaled so the modal centers on the viewport: a transformed ancestor
  // (e.g. the sliding PageLayout overlay) would otherwise become the
  // containing block of its `position: fixed` root.
  return createPortal(
    <Modal
      id="report-notification-modal"
      size="m"
      isOpen={isOpen}
      onModalClose={onCancel}
      data-product={dataProduct}
    >
      <Modal.Header onModalClose={onCancel}>
        {t('homepage.notifications.report-modal.title')}
      </Modal.Header>
      <Modal.Body>
        <p>{t('homepage.notifications.report-modal.body')}</p>
      </Modal.Body>
      <Modal.Footer>
        <ButtonBeta
          color="tertiary"
          onClick={onCancel}
          type="button"
          variant="ghost"
        >
          {t('cancel')}
        </ButtonBeta>
        <ButtonBeta
          color="default"
          onClick={onConfirm}
          type="button"
          variant="filled"
          leftIcon={<IconAlertTriangle />}
        >
          {t('homepage.notifications.report-modal.confirm')}
        </ButtonBeta>
      </Modal.Footer>
    </Modal>,
    (document.getElementById('portal') as HTMLElement) || document.body,
  );
};

ReportNotificationModal.displayName = 'ReportNotificationModal';

export default ReportNotificationModal;
