import type { ReactNode } from 'react';
import { renderHook, waitFor } from '~/setup';
import { ModerationProvider } from '../provider/ModerationProvider';
import { useCanReport } from './useCanReport';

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

function withProvider(canReportOverride?: boolean) {
  return ({ children }: { children: ReactNode }) => (
    <ModerationProvider canReportOverride={canReportOverride}>
      {children}
    </ModerationProvider>
  );
}

describe('useCanReport', () => {
  it('is false until the right is loaded', () => {
    hasWorkflowRight.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useCanReport(), {
      wrapper: withProvider(),
    });

    expect(result.current).toBe(false);
  });

  it('follows the workflow right', async () => {
    hasWorkflowRight.mockResolvedValue(true);

    const { result } = renderHook(() => useCanReport(), {
      wrapper: withProvider(),
    });

    await waitFor(() => expect(result.current).toBe(true));
  });

  it('can be forced on by the provider', async () => {
    hasWorkflowRight.mockResolvedValue(false);

    const { result } = renderHook(() => useCanReport(), {
      wrapper: withProvider(true),
    });

    await waitFor(() => expect(hasWorkflowRight).toHaveBeenCalled());
    expect(result.current).toBe(true);
  });

  it('can be forced off by the provider', async () => {
    hasWorkflowRight.mockResolvedValue(true);

    const { result } = renderHook(() => useCanReport(), {
      wrapper: withProvider(false),
    });

    await waitFor(() => expect(hasWorkflowRight).toHaveBeenCalled());
    expect(result.current).toBe(false);
  });
});
