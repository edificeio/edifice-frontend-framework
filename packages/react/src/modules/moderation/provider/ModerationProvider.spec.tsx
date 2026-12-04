import { render, renderHook, screen } from '~/setup';
import { useReportModal } from '../context/ModerationContext';
import type { OpenReportOptions } from '../types';
import { ModerationProvider } from './ModerationProvider';

const options: OpenReportOptions = {
  module: 'conversation',
  path: '/conversation/messages/m1',
};

function ReportButton() {
  const { openReport } = useReportModal();
  return (
    <button type="button" onClick={() => openReport(options)}>
      report
    </button>
  );
}

function renderWithProvider() {
  return render(
    <ModerationProvider>
      <ReportButton />
    </ModerationProvider>,
  );
}

describe('ModerationProvider', () => {
  it('opens the report modal on the warning step', async () => {
    const { user } = renderWithProvider();

    expect(screen.queryByText('Signaler le message')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'report' }));

    expect(screen.getByText('Signaler le message')).toBeInTheDocument();
    expect(screen.getByTestId('moderation-report-next')).toBeInTheDocument();
  });

  it('starts a fresh report when reopened', async () => {
    const { user } = renderWithProvider();
    await user.click(screen.getByRole('button', { name: 'report' }));
    await user.click(screen.getByTestId('moderation-report-next'));
    await user.click(screen.getByLabelText('Harcèlement'));

    await user.click(screen.getByTestId('moderation-report-cancel'));
    await user.click(screen.getByRole('button', { name: 'report' }));
    await user.click(screen.getByTestId('moderation-report-next'));

    expect(screen.getByLabelText('Harcèlement')).not.toBeChecked();
  });

  it('goes back to the warning step when opened again while open', async () => {
    const { user } = render(
      <ModerationProvider>
        <OpenTwice />
      </ModerationProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'first' }));
    await user.click(screen.getByTestId('moderation-report-next'));
    // The modal traps the focus, so trigger the second opening directly.
    screen.getByRole('button', { name: 'second', hidden: true }).click();

    expect(
      await screen.findByTestId('moderation-report-next'),
    ).toBeInTheDocument();
  });

  it('throws an explicit error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      renderHook(() => useReportModal(), { wrapper: undefined }),
    ).toThrow('useReportModal must be used within ModerationProvider');
  });
});

function OpenTwice() {
  const { openReport } = useReportModal();
  return (
    <>
      <button type="button" onClick={() => openReport(options)}>
        first
      </button>
      <button
        type="button"
        onClick={() => openReport({ ...options, author: 'LINDO Chloé' })}
      >
        second
      </button>
    </>
  );
}
