import { renderHook, waitFor } from '~/setup';
import { MODERATION_CREATE_WORKFLOW } from '../constants';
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

describe('useCanReport', () => {
  it('is false until the right is loaded', () => {
    hasWorkflowRight.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useCanReport());

    expect(result.current).toBe(false);
  });

  it('checks the moderation create workflow right', async () => {
    hasWorkflowRight.mockResolvedValue(true);

    const { result } = renderHook(() => useCanReport());

    await waitFor(() => expect(result.current).toBe(true));
    expect(hasWorkflowRight).toHaveBeenCalledWith(MODERATION_CREATE_WORKFLOW);
  });

  it('is false without the right', async () => {
    hasWorkflowRight.mockResolvedValue(false);

    const { result } = renderHook(() => useCanReport());

    await waitFor(() => expect(hasWorkflowRight).toHaveBeenCalled());
    expect(result.current).toBe(false);
  });
});
