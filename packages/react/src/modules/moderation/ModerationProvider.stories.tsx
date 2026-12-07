import { authHandlers, userInfo } from '@edifice.io/config';
import { Meta, StoryObj } from '@storybook/react-vite';
import { http, HttpResponse } from 'msw';
import { Toaster } from 'react-hot-toast';
import { getI18n } from 'react-i18next';

import { ButtonBeta as Button } from '../../components';
import { MODERATION_CREATE_WORKFLOW } from './constants';
import { useCanReport } from './hooks';
import { ModerationProvider } from './provider';
import { useReportModal } from './context/ModerationContext';
import type { OpenReportOptions } from './types';

const CASES_URL = '/moderation/api/v1/cases';

const createdHandler = http.post(CASES_URL, () =>
  HttpResponse.json(
    { id: 'da78af90-4e75-49db-b9b8-ef5c423fd596' },
    { status: 201 },
  ),
);

/** Mocked user owning the report workflow right. */
const userWithReportRight = http.get('/auth/oauth2/userinfo', () =>
  HttpResponse.json({
    ...userInfo,
    authorizedActions: [
      ...userInfo.authorizedActions,
      {
        name: MODERATION_CREATE_WORKFLOW,
        displayName: MODERATION_CREATE_WORKFLOW,
        type: 'SECURED_ACTION_WORKFLOW',
      },
    ],
  }),
);

/** Report button of a consumer app, shown only to users allowed to report. */
function ReportDemo(options: OpenReportOptions) {
  const { openReport } = useReportModal();
  const canReport = useCanReport();

  if (!canReport) return <p>Vous n'avez pas le droit de signaler.</p>;

  return (
    <Button
      color="destructive"
      variant="outline"
      onClick={() =>
        openReport({
          ...options,
          onSuccess: ({ caseId }) => console.info('Report created', caseId),
        })
      }
    >
      Signaler
    </Button>
  );
}

const meta: Meta<typeof ReportDemo> = {
  title: 'Modules/Moderation/ReportModal',
  component: ReportDemo,
  args: {
    module: 'conversation',
    path: '/conversation/messages/fd7e5930-11f6-4b6c-ba5f-ea257c9814a0',
    author: 'LINDO Chloé',
  },
  decorators: [
    (Story) => (
      <ModerationProvider>
        {Story()}
        {/* The toasts need a Toaster, rendered by PageLayout in the apps. */}
        <Toaster />
      </ModerationProvider>
    ),
  ],
  parameters: {
    msw: {
      handlers: {
        auth: [userWithReportRight, ...authHandlers],
        moderation: [createdHandler],
      },
    },
    docs: {
      story: {
        inline: false, // Renders in an iframe
        iframeHeight: 700, // Sets height in pixels
      },
      description: {
        component:
          "Modale de signalement ouverte par `useReportModal().openReport(options)`. L'API moderation est mockée via MSW. Cliquez sur « Signaler » pour l'ouvrir.",
      },
    },
    // Interaction demo: the modal only shows after a click.
    chromatic: { disableSnapshot: true },
  },
};

export default meta;
type Story = StoryObj<typeof ReportDemo>;

export const Default: Story = {};

export const WithoutAuthor: Story = {
  args: { author: undefined },
};

export const UnknownModule: Story = {
  name: 'Unknown module (fallback title)',
  args: { module: 'wiki', path: '/wiki/pages/1', author: undefined },
};

export const AlreadyReported: Story = {
  parameters: {
    msw: {
      handlers: {
        moderation: [
          http.post(CASES_URL, () =>
            HttpResponse.json(
              {
                status: 409,
                type: 'case.already.exists',
                errors: ['case.already.exists'],
              },
              { status: 409 },
            ),
          ),
        ],
      },
    },
  },
};

export const ModuleUnreachable: Story = {
  parameters: {
    msw: {
      handlers: {
        moderation: [
          http.post(CASES_URL, () =>
            HttpResponse.json(
              {
                status: 502,
                type: 'resource.check.failed',
                errors: ['resource.check.failed'],
              },
              { status: 502 },
            ),
          ),
        ],
      },
    },
  },
};

/**
 * Long translation and author name: the catchphrase must wrap and never
 * overlap the envelope of the illustration.
 */
export const LongText: Story = {
  args: { author: 'VAN DER BERGHE-MONTGOMERY Anne-Charlotte Marie-Louise' },
  beforeEach: () => {
    const i18n = getI18n();
    const key = 'moderation.report.catchphrase';
    const original = i18n.t(key);
    i18n.addResource(
      i18n.language,
      'translation',
      key,
      'Melden ist dazu da, <strong>Menschen zu schützen und zu unterstützen</strong>, nicht zum Spielen oder Zeitvertreib!',
    );
    return () => {
      i18n.addResource(i18n.language, 'translation', key, original);
    };
  },
};
