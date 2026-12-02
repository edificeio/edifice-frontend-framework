import { userMoodNotificationLoison } from '@edifice.io/config';
import { render, screen } from '~/setup';
import {
  IconMoodSerene,
  IconMoodUndefined,
} from '../../../../icons/components/mood';
import {
  notificationAdapter,
  UserWebNotification,
} from './notificationAdapter';
import UserMoodNotificationItem from './UserMoodNotificationItem';

const { getUserbookURL, getAvatarURL } = vi.hoisted(() => ({
  getUserbookURL: vi.fn((userId: string) => `/userbook/${userId}`),
  getAvatarURL: vi.fn((userId: string) => `/avatar/${userId}`),
}));

vi.mock('../../../../..', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../../..')>();
  return {
    ...actual,
    useDirectory: () => ({ getUserbookURL, getAvatarURL }),
  };
});

const notification = notificationAdapter(
  userMoodNotificationLoison,
) as UserWebNotification;

describe('UserMoodNotificationItem', () => {
  it("wraps the avatar in a link to the sender's userbook URL", () => {
    render(<UserMoodNotificationItem notification={notification} />);
    // The link target is resolved from the directory hook with the sender's id.
    expect(getUserbookURL).toHaveBeenCalledWith(
      notification.params.userId,
      'user',
    );

    // Clicking the avatar navigates to that resolved userbook URL.
    const link = screen.getByTestId('notification-item-avatar');

    expect(link).toHaveAttribute(
      'href',
      `/userbook/${notification.params.userId}`,
    );
  });

  it.each([
    ['the icon of the mood', 'serene', IconMoodSerene],
    ['the undefined mood icon for an unknown mood', 'tired', IconMoodUndefined],
    ['the undefined mood icon without any mood', undefined, IconMoodUndefined],
  ])('displays %s', (_label, mood, ExpectedIcon) => {
    render(
      <UserMoodNotificationItem
        notification={{
          ...notification,
          params: { ...notification.params, mood },
        }}
      />,
    );
    const { container } = render(<ExpectedIcon />);

    expect(screen.getByTestId('notification-item-mood-icon').innerHTML).toBe(
      container.querySelector('svg')!.innerHTML,
    );
  });
});
