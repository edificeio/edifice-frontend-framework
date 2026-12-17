import { useEffect, useRef, useState } from 'react';

import { WorkspaceElement } from '@edifice.io/client';
import { useTranslation } from 'react-i18next';

import {
  ButtonBeta as Button,
  ModalBeta as Modal,
} from '../../../../../components';
import { CaptationCloseConfirmModal } from '../CaptationCloseConfirmModal';
import { AudioRecorder } from '../../../../multimedia';
import { AudioRecorderRef } from '../../../../multimedia/AudioRecorder/AudioRecorder';
import { useHttpErrorToast, useToast } from '../../../../../hooks';

export interface CaptationAudioProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess?: (resource: WorkspaceElement) => void;
  /**
   * Shows a toast once the record is saved. Turn it off when the caller tells
   * the user about the save itself (e.g. once sent elsewhere).
   * @default true
   */
  showSuccessToast?: boolean;
}

export function CaptationAudio({
  isOpen,
  onClose,
  onSaveSuccess,
  showSuccessToast = true,
}: CaptationAudioProps) {
  const { t } = useTranslation();
  const recorderRef = useRef<AudioRecorderRef>(null);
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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const resource = await recorderRef.current?.save();
      if (!resource) {
        throw new Error('Audio record was not saved');
      }
      onSaveSuccess?.(resource);
      if (showSuccessToast) {
        toast.success(t('homepage.captationAudio.alert.sucess'));
      }
      onClose();
    } catch (err) {
      toast.error(t('homepage.captationAudio.alert.error'));
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Modal
        id="captation-audio-modal"
        isOpen={isOpen}
        size="xl"
        onModalClose={handleRequestClose}
      >
        <Modal.Header onModalClose={handleRequestClose}>
          {t('homepage.captationAudio.modal.title')}
        </Modal.Header>
        <Modal.Body>
          <AudioRecorder
            ref={recorderRef}
            hideSaveAction
            onRecordUpdated={setRecordURL}
            onNameChange={(name) => setHasName(!!name.trim())}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button
            type="button"
            variant="ghost"
            color="tertiary"
            data-testid="captation-audio-button-cancel"
            onClick={handleRequestClose}
          >
            {t('homepage.captationAudio.cancel')}
          </Button>
          <Button
            type="button"
            isLoading={isSaving}
            disabled={!recordURL || !hasName || isSaving}
            data-testid="captation-audio-button-save"
            onClick={handleSave}
          >
            {t('homepage.captationAudio.save')}
          </Button>
        </Modal.Footer>
      </Modal>
      {isCloseConfirmOpen && (
        <CaptationCloseConfirmModal
          id="captation-audio-close-confirm-modal"
          onConfirm={handleConfirmClose}
          onCancel={() => setIsCloseConfirmOpen(false)}
        />
      )}
    </>
  );
}
