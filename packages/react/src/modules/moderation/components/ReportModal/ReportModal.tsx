import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ButtonBeta as Button, ModalBeta } from '../../../../components';
import { IconRafterRight, IconSend } from '../../../icons/components';
import { isAlreadyReportedError } from '../../services/api';
import { useCreateReport } from '../../services/queries';
import type { OpenReportOptions } from '../../types';
import { ReportFormStep, ReportFormValues } from './ReportFormStep';
import { ReportWarningStep } from './ReportWarningStep';

export interface ReportModalProps {
  isOpen: boolean;
  options: OpenReportOptions;
  onClose: () => void;
}

const FORM_ID = 'moderation-report-form';

/**
 * Two-step modal to report a content: a warning, then the report form.
 */
export function ReportModal({ isOpen, options, onClose }: ReportModalProps) {
  const { module, path, author, onSuccess } = options;
  const { t } = useTranslation();
  const [step, setStep] = useState<'warning' | 'form'>('warning');
  const { mutate, isPending } = useCreateReport();
  // Form validation is asynchronous: this flag blocks a second submission
  // (e.g. a double click) before `isPending` disables the submit button.
  const isSubmittingRef = useRef(false);

  const { register, watch, handleSubmit } = useForm<ReportFormValues>({
    defaultValues: { reason: '', comment: '' },
  });
  const reason = watch('reason');

  const title = t(`moderation.report.title.${module}`, {
    defaultValue: t('moderation.report.title.default'),
  });

  // The modal cannot be closed while the report is being sent.
  const handleClose = () => {
    if (!isPending) onClose();
  };

  const submit = handleSubmit(({ reason, comment }) => {
    if (!reason || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    mutate(
      { module, path, reason, comment },
      {
        onSettled: () => {
          isSubmittingRef.current = false;
        },
        onSuccess: ({ id }) => {
          onClose();
          onSuccess?.({ caseId: id });
        },
        onError: (error) => {
          if (isAlreadyReportedError(error)) onClose();
        },
      },
    );
  });

  return (
    <ModalBeta
      id="moderation-report-modal"
      isOpen={isOpen}
      size="l"
      onModalClose={handleClose}
    >
      <ModalBeta.Header
        onModalClose={handleClose}
        subtitle={step === 'form' ? t('moderation.report.subtitle') : undefined}
      >
        {title}
      </ModalBeta.Header>
      <ModalBeta.Body>
        {step === 'warning' ? (
          <ReportWarningStep author={author} />
        ) : (
          <ReportFormStep
            formId={FORM_ID}
            reason={reason}
            register={register}
            onSubmit={submit}
          />
        )}
      </ModalBeta.Body>
      <ModalBeta.Footer>
        <Button
          type="button"
          variant="ghost"
          color="tertiary"
          data-testid="moderation-report-cancel"
          disabled={isPending}
          onClick={handleClose}
        >
          {t('moderation.report.cancel')}
        </Button>
        {step === 'warning' ? (
          <Button
            type="button"
            rightIcon={<IconRafterRight />}
            data-testid="moderation-report-next"
            onClick={() => setStep('form')}
          >
            {t('moderation.report.next')}
          </Button>
        ) : (
          <Button
            type="submit"
            form={FORM_ID}
            leftIcon={<IconSend />}
            isLoading={isPending}
            disabled={!reason || isPending}
            data-testid="moderation-report-submit"
          >
            {t('moderation.report.submit')}
          </Button>
        )}
      </ModalBeta.Footer>
    </ModalBeta>
  );
}
