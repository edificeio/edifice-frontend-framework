import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '~/setup';
import { ModerationApiError } from '../api/moderationService';
import { useCreateReport } from './moderation';

const { toastSuccess, toastError, toastInfo, createCase } = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  toastInfo: vi.fn(),
  createCase: vi.fn(),
}));

vi.mock('../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../hooks')>()),
  useToast: () => ({
    success: toastSuccess,
    error: toastError,
    info: toastInfo,
  }),
}));

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  moderationService: { createCase },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

const payload = {
  module: 'conversation',
  path: '/conversation/messages/m1',
  reason: 'HATRED' as const,
};

function report() {
  const { result } = renderHook(() => useCreateReport(), {
    wrapper: createWrapper(),
  });
  act(() => result.current.mutate(payload));
}

describe('useCreateReport', () => {
  it('shows a success toast when the report is created', async () => {
    createCase.mockResolvedValue({ id: 'case-1' });

    report();

    await waitFor(() => expect(toastSuccess).toHaveBeenCalledTimes(1));
    expect(createCase).toHaveBeenCalledWith(payload);
    expect(toastInfo).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
  });

  it('shows an info toast when the content is already reported', async () => {
    createCase.mockRejectedValue(
      new ModerationApiError(409, 'case.already.exists'),
    );

    report();

    await waitFor(() => expect(toastInfo).toHaveBeenCalledTimes(1));
    expect(toastSuccess).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
  });

  it.each([
    ['another conflict', new ModerationApiError(409, 'something.else')],
    ['a forbidden access', new ModerationApiError(403)],
  ])('shows an error toast on %s', async (_label, error) => {
    createCase.mockRejectedValue(error);

    report();

    await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
    expect(toastSuccess).not.toHaveBeenCalled();
    expect(toastInfo).not.toHaveBeenCalled();
  });
});
