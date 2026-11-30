import { odeServices } from '@edifice.io/client';
import { renderHook, waitFor } from '~/setup';
import {
  DELETE_NOTIFICATION_WORKFLOW,
  REPORT_NOTIFICATION_WORKFLOW,
  useNotificationRights,
} from './useNotificationRights';

const mockRights = (rights: Record<string, boolean>) =>
  vi.spyOn(odeServices, 'rights').mockReturnValue({
    sessionHasWorkflowRights: vi.fn().mockResolvedValue(rights),
  } as unknown as ReturnType<typeof odeServices.rights>);

describe('useNotificationRights', () => {
  it('denies every action while the rights are loading', () => {
    vi.spyOn(odeServices, 'rights').mockReturnValue({
      sessionHasWorkflowRights: () => new Promise(() => {}),
    } as unknown as ReturnType<typeof odeServices.rights>);

    const { result } = renderHook(() => useNotificationRights());

    expect(result.current).toEqual({ canReport: false, canDelete: false });
  });

  it('maps each workflow right to its action', async () => {
    mockRights({
      [REPORT_NOTIFICATION_WORKFLOW]: true,
      [DELETE_NOTIFICATION_WORKFLOW]: false,
    });

    const { result } = renderHook(() => useNotificationRights());

    await waitFor(() =>
      expect(result.current).toEqual({ canReport: true, canDelete: false }),
    );
  });
});
