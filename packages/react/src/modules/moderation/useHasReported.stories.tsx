import { authHandlers } from '@edifice.io/config';
import { Meta, StoryObj } from '@storybook/react-vite';
import { http, HttpResponse } from 'msw';
import { Toaster } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

import { ButtonBeta as Button } from '../../components';
import { CASES_URL, userWithReportRight } from './testing/handlers';
import { ModerationProvider } from './provider';
import { useReportModal } from './context/ModerationContext';
import { useHasReported } from './services/queries';
import type { ReportedContent, ReportReason } from './types';

const MODULE = 'conversation';

const messages = [
  { id: 'fd7e5930', author: 'LINDO Chloé', text: 'Rendez-vous demain à 9h.' },
  { id: '5b7e9c1d', author: 'MARTIN Hugo', text: 'Message déjà signalé.' },
  { id: '3a2f4d6e', author: 'DUPONT Léa', text: 'Merci pour ton aide !' },
];

const pathOf = (id: string) => `/conversation/messages/${id}`;

/** Reports of the current user, kept by the mocked API between requests. */
const reports = new Map<string, { reason: ReportReason; createdAt: string }>();

function resetReports() {
  reports.clear();
  reports.set(pathOf('5b7e9c1d'), {
    reason: 'HATRED',
    createdAt: '2026-12-11T10:12:36.043Z',
  });
}

const moderationHandlers = [
  http.post(`${CASES_URL}/_exists`, async ({ request }) => {
    const { ids } = (await request.json()) as { ids: { path: string }[] };
    return HttpResponse.json(
      ids.map((id) => {
        const report = reports.get(id.path);
        return {
          id,
          exists: !!report,
          reason: report?.reason ?? null,
          createdAt: report?.createdAt ?? null,
        };
      }),
    );
  }),
  http.post(CASES_URL, async ({ request }) => {
    const { path, reason } = (await request.json()) as {
      path: string;
      reason: ReportReason;
    };
    reports.set(path, { reason, createdAt: new Date().toISOString() });
    return HttpResponse.json({ id: crypto.randomUUID() }, { status: 201 });
  }),
];

/** One message of a consumer app, with its "reported" message. */
function MessageItem({
  message,
  report,
}: {
  message: (typeof messages)[number];
  report?: ReportedContent;
}) {
  const { t } = useTranslation();
  const { openReport, canReport } = useReportModal();

  return (
    <li className="d-flex align-items-center justify-content-between gap-16 border rounded p-12">
      <div>
        <strong>{message.author}</strong>
        <p className="mb-0">{message.text}</p>
        {report?.exists && report.createdAt && (
          <p className="small text-gray-700 mb-0">
            Vous avez signalé ce message le{' '}
            {new Date(report.createdAt).toLocaleDateString('fr-FR')} (
            {t(`moderation.report.reason.${report.reason}`)}).
          </p>
        )}
      </div>
      {canReport && !report?.exists && (
        <Button
          color="destructive"
          variant="ghost"
          size="sm"
          onClick={() =>
            openReport({
              module: MODULE,
              path: pathOf(message.id),
              author: message.author,
            })
          }
        >
          Signaler
        </Button>
      )}
    </li>
  );
}

/** List of a consumer app: one `useHasReported` call for all its messages. */
function MessageList() {
  const paths = messages.map(({ id }) => pathOf(id));
  const { data: reported, isFetching } = useHasReported({
    module: MODULE,
    paths,
  });

  return (
    <div>
      <ul className="list-unstyled d-flex flex-column gap-8 mb-8">
        {messages.map((message, index) => (
          <MessageItem
            key={message.id}
            message={message}
            report={reported?.get(paths[index])}
          />
        ))}
      </ul>
      <p className="small text-gray-700" aria-live="polite">
        {isFetching ? 'Vérification des signalements…' : ' '}
      </p>
    </div>
  );
}

const DEMO_SOURCE = `import { useTranslation } from 'react-i18next';
import { useHasReported, useReportModal } from '@edifice.io/react/moderation';

function MessageList({ messages }: { messages: Message[] }) {
  const paths = messages.map(({ id }) => \`/conversation/messages/\${id}\`);
  // One call, one request for the whole list
  const { data: reported } = useHasReported({ module: 'conversation', paths });

  return (
    <ul>
      {messages.map((message, index) => (
        <MessageItem
          key={message.id}
          message={message}
          path={paths[index]}
          report={reported?.get(paths[index])}
        />
      ))}
    </ul>
  );
}

function MessageItem({ message, path, report }: MessageItemProps) {
  const { t } = useTranslation();
  const { openReport, canReport } = useReportModal();

  return (
    <li>
      <strong>{message.author}</strong>
      <p>{message.text}</p>
      {report?.exists && (
        <p>
          Vous avez signalé ce message le{' '}
          {new Date(report.createdAt).toLocaleDateString()} (
          {t(\`moderation.report.reason.\${report.reason}\`)}).
        </p>
      )}
      {canReport && !report?.exists && (
        <Button
          onClick={() =>
            openReport({ module: 'conversation', path, author: message.author })
          }
        >
          Signaler
        </Button>
      )}
    </li>
  );
}`;

const meta: Meta<typeof MessageList> = {
  title: 'Modules/Moderation/useHasReported',
  component: MessageList,
  beforeEach: resetReports,
  decorators: [
    (Story) => (
      <ModerationProvider>
        {Story()}
        <Toaster />
      </ModerationProvider>
    ),
  ],
  parameters: {
    msw: {
      handlers: {
        auth: [userWithReportRight, ...authHandlers],
        moderation: moderationHandlers,
      },
    },
    docs: {
      story: { inline: false, iframeHeight: 700 },
      // The demo code, without the Storybook mocks.
      source: { code: DEMO_SOURCE, language: 'tsx' },
    },
    // The mocked reports live in memory: no stable snapshot.
    chromatic: { disableSnapshot: true },
  },
};

export default meta;
type Story = StoryObj<typeof MessageList>;

export const Default: Story = {};
