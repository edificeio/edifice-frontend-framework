import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '~/setup';
import { ModerationApiError } from '../api/moderationService';
import { useCreateReport, useHasReported } from './moderation';

const {
  toastSuccess,
  toastError,
  toastInfo,
  createCase,
  casesExist,
  hasWorkflow,
} = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  toastInfo: vi.fn(),
  createCase: vi.fn(),
  casesExist: vi.fn(),
  hasWorkflow: vi.fn<() => boolean | undefined>(() => true),
}));

vi.mock('../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../hooks')>()),
  useToast: () => ({
    success: toastSuccess,
    error: toastError,
    info: toastInfo,
  }),
  useHasWorkflow: hasWorkflow,
}));

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  moderationService: { createCase, casesExist },
}));

function createWrapper(
  queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  }),
) {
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

describe('useHasReported', () => {
  const reported = new Map([
    [
      '/a',
      { exists: true, reason: 'HATRED', createdAt: '2026-12-11T10:12:36.043Z' },
    ],
    ['/b', { exists: false, reason: null, createdAt: null }],
  ]);

  beforeEach(() => {
    hasWorkflow.mockReturnValue(true);
    casesExist.mockResolvedValue(reported);
  });

  function check(paths: string[], wrapper = createWrapper()) {
    return renderHook(
      ({ paths }) => useHasReported({ module: 'conversation', paths }),
      { wrapper, initialProps: { paths } },
    );
  }

  it('returns the reported contents by path', async () => {
    const { result } = check(['/a', '/b']);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.get('/a')?.exists).toBe(true);
    expect(casesExist).toHaveBeenCalledWith({
      module: 'conversation',
      paths: ['/a', '/b'],
    });
  });

  it.each([
    ['without paths', [], true],
    ['without the right', ['/a'], false],
    ['while the right is loading', ['/a'], undefined],
  ])('does not call the API %s', async (_label, paths, right) => {
    hasWorkflow.mockReturnValue(right);

    const { result } = check(paths);

    await Promise.resolve();
    expect(result.current.fetchStatus).toBe('idle');
    expect(casesExist).not.toHaveBeenCalled();
  });

  it('does not refetch when the same paths come in another order', async () => {
    const { result, rerender } = check(['/a', '/b']);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    rerender({ paths: ['/b', '/a'] });

    expect(result.current.fetchStatus).toBe('idle');
    expect(casesExist).toHaveBeenCalledTimes(1);
  });

  it('keeps the previous answer while a grown list is loading', async () => {
    const { result, rerender } = check(['/a']);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    casesExist.mockReturnValue(new Promise(() => {}));

    rerender({ paths: ['/a', '/c'] });

    await waitFor(() => expect(casesExist).toHaveBeenCalledTimes(2));
    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data?.get('/a')?.exists).toBe(true);
    expect(result.current.data?.get('/c')).toBeUndefined();
  });

  it('exposes the error without a toast', async () => {
    casesExist.mockRejectedValue(new ModerationApiError(502));

    const { result } = check(['/a']);

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toastError).not.toHaveBeenCalled();
    expect(toastInfo).not.toHaveBeenCalled();
  });

  it.each([
    ['a report', () => createCase.mockResolvedValue({ id: 'case-1' })],
    [
      'an already reported answer',
      () =>
        createCase.mockRejectedValue(
          new ModerationApiError(409, 'case.already.exists'),
        ),
    ],
  ])("refreshes the module's contents after %s", async (_label, answer) => {
    answer();
    const wrapper = createWrapper();
    const conversation = check(['/a'], wrapper);
    const blog = renderHook(
      () => useHasReported({ module: 'blog', paths: ['/a'] }),
      { wrapper },
    );
    await waitFor(() =>
      expect(conversation.result.current.isSuccess).toBe(true),
    );
    await waitFor(() => expect(blog.result.current.isSuccess).toBe(true));
    expect(casesExist).toHaveBeenCalledTimes(2);

    const mutation = renderHook(() => useCreateReport(), { wrapper });
    act(() => mutation.result.current.mutate(payload));

    await waitFor(() => expect(casesExist).toHaveBeenCalledTimes(3));
    expect(casesExist).toHaveBeenLastCalledWith({
      module: 'conversation',
      paths: ['/a'],
    });
  });
});
