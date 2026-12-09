import { useEffect, useRef } from 'react';
import { UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormControl, Label, Radio, TextArea } from '../../../../components';
import { IconTextPage } from '../../../icons/components';
import { COMMENT_MAX_LENGTH, REPORT_REASONS } from '../../constants';
import type { ReportFormValues, ReportReason } from '../../types';

export interface ReportFormStepProps {
  formId: string;
  /** Currently selected reason */
  reason: ReportReason | '';
  register: UseFormRegister<ReportFormValues>;
  onSubmit: () => void;
}

/** `FAKE_NEWS` -> `fake-news`, for the data-testid convention. */
const toKebabCase = (value: string) => value.toLowerCase().replaceAll('_', '-');

/**
 * Second step of the report modal: the reason (required) and optional
 * details for the administrator.
 */
export function ReportFormStep({
  formId,
  reason,
  register,
  onSubmit,
}: ReportFormStepProps) {
  const { t } = useTranslation();
  const reasonsRef = useRef<HTMLDivElement>(null);

  // The "Next" button turns into the disabled submit button, which drops the
  // keyboard focus: give it to the first reason so it stays in the modal.
  useEffect(() => {
    reasonsRef.current?.querySelector<HTMLInputElement>('input')?.focus();
  }, []);

  return (
    <form
      id={formId}
      className="report-modal__form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div
        ref={reasonsRef}
        className="report-modal__reasons"
        role="radiogroup"
        aria-label={t('moderation.report.reason.label')}
        aria-required="true"
      >
        {REPORT_REASONS.map((value) => (
          <Radio
            key={value}
            value={value}
            model={reason}
            label={t(`moderation.report.reason.${value}`)}
            data-testid={`common-moderation-input-reason-${toKebabCase(value)}`}
            {...register('reason', { required: true })}
          />
        ))}
      </div>
      <FormControl id="moderation-report-comment">
        <Label
          className="report-modal__comment-label"
          leftIcon={<IconTextPage />}
        >
          {t('moderation.report.comment.label')}
        </Label>
        <TextArea
          size="md"
          maxLength={COMMENT_MAX_LENGTH}
          showCounter
          data-testid="common-moderation-input-comment"
          {...register('comment', { maxLength: COMMENT_MAX_LENGTH })}
        />
      </FormControl>
    </form>
  );
}
