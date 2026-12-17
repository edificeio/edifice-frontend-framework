import { useEffect, useRef, useState } from 'react';

import { WorkspaceElement } from '@edifice.io/client';
import { useTranslation } from 'react-i18next';

import {
  ButtonBeta as Button,
  ModalBeta as Modal,
} from '../../../../../components';
import { useHttpErrorToast, useToast } from '../../../../../hooks';
import { VideoRecorder } from '../../../../multimedia';
import { VideoRecorderRef } from '../../../../multimedia/VideoRecorder/VideoRecorder';
import { CaptationCloseConfirmModal } from '../CaptationCloseConfirmModal';

export interface CaptationVideoProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess?: (resource: WorkspaceElement) => void;
  /** Application code used to upload the video (defaults to `homepage`). */
  appCode?: string;
  /**
   * Shows a toast once the record is saved. Turn it off when the caller tells
   * the user about the save itself (e.g. once sent elsewhere).
   * @default true
   */
  showSuccessToast?: boolean;
}

export function CaptationVideo({
  isOpen,
  onClose,
  onSaveSuccess,
  appCode = 'homepage',
  showSuccessToast = true,
}: CaptationVideoProps) {
  const { t } = useTranslation();
  const recorderRef = useRef<VideoRecorderRef>(null);
  const [recordURL, setRecordURL] = useState<string>();
  const [hasName, setHasName] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  const toast = useToast();

  // Only listen while uploading, so HTTP errors raised elsewhere on the page
  // (other widgets) are not shown inside this modal.
  useHttpErrorToast({
    active: isOpen && isSaving,
    isDismissible: true,
    duration: Infinity,
  });

  useEffect(() => {
    if (isOpen) {
      setHasName(true);
      setIsCloseConfirmOpen(false);
    }
  }, [isOpen]);

  const handleRequestClose = () => {
    if (isCloseConfirmOpen || isSaving) return;
    setIsCloseConfirmOpen(true);
  };

  const handleConfirmClose = () => {
    setIsCloseConfirmOpen(false);
    onClose();
  };

  const handleSuccess = (resources: WorkspaceElement[]) => {
    if (showSuccessToast) {
      toast.success(t('homepage.captationVideo.save.success'));
    }
    if (resources[0]) onSaveSuccess?.(resources[0]);
    onClose();
  };

  const handleError = (error: string) => {
    toast.error(t('homepage.captationVideo.save.error'));
    console.error(error);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await recorderRef.current?.save();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Modal
        id="captation-video-modal"
        isOpen={isOpen}
        size="xl"
        onModalClose={handleRequestClose}
      >
        <Modal.Header onModalClose={handleRequestClose}>
          {t('homepage.captationVideo.modal.title')}
        </Modal.Header>
        <Modal.Body>
          <VideoRecorder
            ref={recorderRef}
            appCode={appCode}
            hideSaveAction
            onRecordUpdated={setRecordURL}
            onNameChange={(name) => setHasName(!!name.trim())}
            onSuccess={handleSuccess}
            onError={handleError}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button
            type="button"
            variant="ghost"
            color="tertiary"
            data-testid="captation-video-button-cancel"
            onClick={handleRequestClose}
          >
            {t('homepage.captationVideo.cancel')}
          </Button>
          <Button
            type="button"
            isLoading={isSaving}
            disabled={!recordURL || !hasName || isSaving}
            data-testid="captation-video-button-save"
            onClick={handleSave}
          >
            {t('homepage.captationVideo.save')}
          </Button>
        </Modal.Footer>
      </Modal>
      {isCloseConfirmOpen && (
        <CaptationCloseConfirmModal
          id="captation-video-close-confirm-modal"
          onConfirm={handleConfirmClose}
          onCancel={() => setIsCloseConfirmOpen(false)}
        />
      )}
    </>
  );
}
