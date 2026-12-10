import type { ReactNode } from 'react';
import { render, renderHook, screen, waitFor } from '~/setup';
import { MODERATION_CREATE_WORKFLOW } from '../constants';
import { useReportModal } from '../context/ModerationContext';
import type { OpenReportOptions } from '../types';
import { ModerationProvider } from './ModerationProvider';

const { hasWorkflowRight } = vi.hoisted(() => ({
  hasWorkflowRight: vi.fn(),
}));

vi.mock('@edifice.io/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@edifice.io/client')>();
  return {
    ...actual,
    odeServices: {
      ...actual.odeServices,
      rights: () => ({ sessionHasWorkflowRight: hasWorkflowRight }),
    },
  };
});

const providerWrapper = ({ children }: { children: ReactNode }) => (
  <ModerationProvider>{children}</ModerationProvider>
);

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
  beforeEach(() => {
    hasWorkflowRight.mockResolvedValue(true);
  });

  describe('canReport', () => {
    it('is false until the right is loaded', () => {
      hasWorkflowRight.mockReturnValue(new Promise(() => {}));

      const { result } = renderHook(() => useReportModal(), {
        wrapper: providerWrapper,
      });

      expect(result.current.canReport).toBe(false);
    });

    it('checks the moderation create workflow right', async () => {
      const { result } = renderHook(() => useReportModal(), {
        wrapper: providerWrapper,
      });

      await waitFor(() => expect(result.current.canReport).toBe(true));
      expect(hasWorkflowRight).toHaveBeenCalledWith(MODERATION_CREATE_WORKFLOW);
    });

    it('is false without the right', async () => {
      hasWorkflowRight.mockResolvedValue(false);

      const { result } = renderHook(() => useReportModal(), {
        wrapper: providerWrapper,
      });

      await waitFor(() => expect(hasWorkflowRight).toHaveBeenCalled());
      expect(result.current.canReport).toBe(false);
    });
  });

  it('opens the report modal on the warning step', async () => {
    const { user } = renderWithProvider();

    expect(screen.queryByText('Signaler le message')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'report' }));

    expect(screen.getByText('Signaler le message')).toBeInTheDocument();
    expect(
      screen.getByTestId('common-moderation-button-next'),
    ).toBeInTheDocument();
  });

  it('starts a fresh report when reopened', async () => {
    const { user } = renderWithProvider();
    await user.click(screen.getByRole('button', { name: 'report' }));
    await user.click(screen.getByTestId('common-moderation-button-next'));
    await user.click(screen.getByLabelText('Harcèlement'));

    await user.click(screen.getByTestId('common-moderation-button-cancel'));
    await user.click(screen.getByRole('button', { name: 'report' }));
    await user.click(screen.getByTestId('common-moderation-button-next'));

    expect(screen.getByLabelText('Harcèlement')).not.toBeChecked();
  });

  it('goes back to the warning step when opened again while open', async () => {
    const { user } = render(
      <ModerationProvider>
        <OpenTwice />
      </ModerationProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'first' }));
    await user.click(screen.getByTestId('common-moderation-button-next'));
    // The modal traps the focus, so trigger the second opening directly.
    screen.getByRole('button', { name: 'second', hidden: true }).click();

    expect(
      await screen.findByTestId('common-moderation-button-next'),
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
