import { odeServices } from '@edifice.io/client';
import {
  supportNotification,
  userNotificationCollaborativeWall,
} from '@edifice.io/config';
import { renderHook, waitFor } from '~/setup';
import { notificationAdapter } from '../components/notificationAdapter';
import {
  getNotificationActions,
  useNotificationRights,
} from './useNotificationRights';
import { MODERATION_CREATE_WORKFLOW as MODERATE } from '../../../../moderation/constants';

// Literal backend names, on purpose: they pin the contract with entcore's
// TimelineController (`<controller class>|<java method>`), so a wrong name
// fails here instead of being echoed back from the constants under test.
const REPORT =
  'org.entcore.timeline.controllers.TimelineController|reportNotification';
const DISCARD =
  'org.entcore.timeline.controllers.TimelineController|discardNotification';

const mockRights = (
  sessionHasWorkflowRights: (workflows: string[]) => Promise<unknown>,
) => {
  const spy = vi.fn(sessionHasWorkflowRights);
  vi.spyOn(odeServices, 'rights').mockReturnValue({
    sessionHasWorkflowRights: spy,
  } as unknown as ReturnType<typeof odeServices.rights>);
  return spy;
};

describe('useNotificationRights', () => {
  it('denies every action while the rights are loading', () => {
    mockRights(() => new Promise(() => {}));

    const { result } = renderHook(() => useNotificationRights());

    expect(result.current).toEqual({
      canReport: false,
      canDelete: false,
      canModerate: false,
    });
  });

  it('checks the report, discard and moderation workflow rights of the backend', () => {
    const spy = mockRights(() => new Promise(() => {}));

    renderHook(() => useNotificationRights());

    expect(spy).toHaveBeenCalledWith([REPORT, DISCARD, MODERATE]);
  });

  it.each([
    [
      { [REPORT]: true, [DISCARD]: false, [MODERATE]: false },
      { canReport: true, canDelete: false, canModerate: false },
    ],
    [
      { [REPORT]: false, [DISCARD]: true, [MODERATE]: false },
      { canReport: false, canDelete: true, canModerate: false },
    ],
    [
      { [REPORT]: false, [DISCARD]: false, [MODERATE]: true },
      { canReport: false, canDelete: false, canModerate: true },
    ],
  ])('maps the rights %j to %j', async (rights, expected) => {
    mockRights(() => Promise.resolve(rights));

    const { result } = renderHook(() => useNotificationRights());

    await waitFor(() => expect(result.current).toEqual(expected));
  });
});

describe('getNotificationActions', () => {
  const allRights = { canReport: true, canDelete: true, canModerate: true };

  it('keeps both actions on a notification sent by a user', () => {
    const notification = notificationAdapter(userNotificationCollaborativeWall);

    expect(getNotificationActions(notification, allRights)).toEqual({
      canReport: true,
      canDelete: true,
    });
  });

  it('removes the report action on a system notification', () => {
    const notification = notificationAdapter(supportNotification);

    expect(getNotificationActions(notification, allRights)).toEqual({
      canReport: false,
      canDelete: true,
    });
  });
});
