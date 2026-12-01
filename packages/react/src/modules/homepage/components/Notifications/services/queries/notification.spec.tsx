import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '~/setup';
import { useReportNotification } from './notification';

const { toastSuccess, toastError, reportNotification } = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  reportNotification: vi.fn(),
}));

vi.mock('../../../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../../../hooks')>()),
  useToast: () => ({ success: toastSuccess, error: toastError }),
}));

vi.mock('../api', () => ({
  notificationService: { reportNotification },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useReportNotification', () => {
  beforeEach(() => {
    toastSuccess.mockClear();
    toastError.mockClear();
    reportNotification.mockReset();
  });

  it('shows a success toast when the report succeeds', async () => {
    reportNotification.mockResolvedValue(undefined);
    const { result } = renderHook(() => useReportNotification(), {
      wrapper: createWrapper(),
    });

    act(() => result.current.mutate('n1'));

    await waitFor(() => expect(toastSuccess).toHaveBeenCalledTimes(1));
    expect(reportNotification).toHaveBeenCalledWith('n1');
    expect(toastError).not.toHaveBeenCalled();
  });

  it('shows an error toast when the report fails', async () => {
    reportNotification.mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useReportNotification(), {
      wrapper: createWrapper(),
    });

    act(() => result.current.mutate('n1'));

    await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
    expect(toastSuccess).not.toHaveBeenCalled();
  });
});
