import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ButtonBeta as Button, ModalBeta as Modal } from '../../../../..';
import type { ModeratedContent } from './moderatedContent';

export type ModeratedContentModalProps = {
  isOpen: boolean;
  content: ModeratedContent;
  onClose: () => void;
  /**
   * CSS theme (`data-product`) set on the modal root: the modal is portaled
   * out of its caller's subtree, so it cannot inherit the caller's theme.
   */
  dataProduct?: string;
};

/**
 * Modal inviting the user to open a content in its app, where it can be
 * reported to the moderation. It does not report anything itself.
 */
const ModeratedContentModal = ({
  isOpen,
  content,
  onClose,
  dataProduct,
}: ModeratedContentModalProps) => {
  const { t } = useTranslation();

  const getText = (key: 'title' | 'body' | 'confirm') =>
    t(`homepage.notifications.moderation-modal.${key}.${content.appCode}`, {
      defaultValue: t(`homepage.notifications.moderation-modal.${key}.default`),
    });

  const handleConfirm = () => {
    // The page is not left when only the hash of the URL changes.
    onClose();
    window.open(content.uri, '_self');
  };

  // Portaled for the same reason as `ReportNotificationModal`.
  return createPortal(
    <Modal
      id="moderated-content-modal"
      size="m"
      isOpen={isOpen}
      onModalClose={onClose}
      data-product={dataProduct}
    >
      <Modal.Header onModalClose={onClose}>{getText('title')}</Modal.Header>
      <Modal.Body>
        <p>{getText('body')}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button
          color="tertiary"
          variant="ghost"
          onClick={onClose}
          data-testid="notification-moderation-button-cancel"
        >
          {t('cancel')}
        </Button>
        <Button
          onClick={handleConfirm}
          data-testid="notification-moderation-button-open"
        >
          {getText('confirm')}
        </Button>
      </Modal.Footer>
    </Modal>,
    document.getElementById('portal') ?? document.body,
  );
};

ModeratedContentModal.displayName = 'ModeratedContentModal';

export default ModeratedContentModal;
