import envelope from '@edifice.io/bootstrap/dist/images/moderation/envelope-moderation.webp';
import { Trans, useTranslation } from 'react-i18next';
import { Alert } from '../../../../components';

export interface ReportWarningStepProps {
  /** Display name of the content author, if any */
  author?: string;
}

/**
 * First step of the report modal: reminds the user that reporting is meant
 * to protect people, and that the author will not know who reported.
 */
export function ReportWarningStep({ author }: ReportWarningStepProps) {
  const { t } = useTranslation();

  return (
    <div className="report-modal__warning">
      <div className="report-modal__banner">
        <p className="report-modal__catchphrase">
          <Trans i18nKey="moderation.report.catchphrase" />
        </p>
        <img
          className="report-modal__envelope"
          src={envelope}
          alt=""
          width={196}
          height={212}
          data-testid="moderation-report-envelope"
        />
      </div>
      <Alert type="info">
        {author
          ? t('moderation.report.anonymity.author', { author })
          : t('moderation.report.anonymity.default')}
      </Alert>
    </div>
  );
}
