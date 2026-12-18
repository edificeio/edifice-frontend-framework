import { NotificationModel } from '@edifice.io/client';
import {
  messageNotification,
  supportNotification,
  systemNotificationCollaborativeEditor,
  userMoodNotificationLoison,
  userNotificationCollaborativeWall,
} from '@edifice.io/config';
import { render, screen } from '~/setup';
import NotificationItem from './NotificationItem';

const { useNotificationRights } = vi.hoisted(() => ({
  useNotificationRights: vi.fn(),
}));

vi.mock('./hooks/useNotificationRights', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./hooks/useNotificationRights')>()),
  useNotificationRights,
}));

// Stands in for the mood variant, which renders like the user one for now.
vi.mock('./components/UserMoodNotificationItem', () => ({
  default: () => <div data-testid="user-mood-notification-item" />,
}));

beforeEach(() => {
  useNotificationRights.mockReturnValue({ canReport: true, canDelete: true });
});

describe('Notification Item', () => {
  it.each([
    ['collaborative wall', userNotificationCollaborativeWall],
    ['message (MESSAGERIE)', messageNotification],
  ] as [string, NotificationModel][])(
    'renders a notification item of type user with an avatar for %s',
    (_label, notification) => {
      const { container } = render(
        <NotificationItem notification={notification} />,
      );

      // User notifications (with a `sender`) show the sender's avatar.
      expect(
        container.querySelector('.notification-item-avatar'),
      ).toBeInTheDocument();
      expect(
        container.querySelector('.notification-item-app-icon'),
      ).not.toBeInTheDocument();
    },
  );

  it('renders a mood notification with the mood variant', () => {
    render(<NotificationItem notification={userMoodNotificationLoison} />);

    expect(
      screen.getByTestId('user-mood-notification-item'),
    ).toBeInTheDocument();
  });

  it('does not render other user notifications with the mood variant', () => {
    render(
      <NotificationItem notification={userNotificationCollaborativeWall} />,
    );

    expect(
      screen.queryByTestId('user-mood-notification-item'),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['support', supportNotification],
    ['collaborative editor', systemNotificationCollaborativeEditor],
  ] as [string, NotificationModel][])(
    'renders a notification item of type system with an app icon for %s',
    (_label, notification) => {
      const { container } = render(
        <NotificationItem notification={notification} />,
      );

      // System notifications (no `sender`) show the originating app icon.
      expect(
        container.querySelector('.notification-item-app-icon'),
      ).toBeInTheDocument();
      expect(
        container.querySelector('.notification-item-avatar'),
      ).not.toBeInTheDocument();
    },
  );

  it('shows the options menu by default', () => {
    render(<NotificationItem notification={supportNotification} />);

    expect(
      screen.getByTestId('notification-item-options-button'),
    ).toBeInTheDocument();
  });

  it('hides the options menu when the notification cannot be managed', () => {
    render(
      <NotificationItem notification={supportNotification} canManage={false} />,
    );

    expect(
      screen.queryByTestId('notification-item-options-button'),
    ).not.toBeInTheDocument();
  });

  it('hides the options menu without any right on its actions', () => {
    useNotificationRights.mockReturnValue({
      canReport: false,
      canDelete: false,
    });

    render(<NotificationItem notification={supportNotification} />);

    expect(
      screen.queryByTestId('notification-item-options-button'),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['report', { canReport: true, canDelete: false }, 'Signaler'],
    ['delete', { canReport: false, canDelete: true }, 'Supprimer'],
  ])(
    'only shows the %s action when the user only has its right',
    async (_label, rights, label) => {
      useNotificationRights.mockReturnValue(rights);

      const { user } = render(
        <NotificationItem notification={userNotificationCollaborativeWall} />,
      );
      await user.click(screen.getByTestId('notification-item-options-button'));

      const items = screen.getAllByRole('menuitem');
      expect(items).toHaveLength(1);
      expect(items[0]).toHaveTextContent(label);
    },
  );

  it('does not offer to report a system notification, which has no sender', async () => {
    const { user } = render(
      <NotificationItem notification={supportNotification} />,
    );
    await user.click(screen.getByTestId('notification-item-options-button'));

    const items = screen.getAllByRole('menuitem');
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('Supprimer');
  });

  it('hides the options menu of a system notification with only the report right', () => {
    useNotificationRights.mockReturnValue({
      canReport: true,
      canDelete: false,
    });

    render(<NotificationItem notification={supportNotification} />);

    expect(
      screen.queryByTestId('notification-item-options-button'),
    ).not.toBeInTheDocument();
  });

  it('portals the report modal in the default edifice2d theme when rendered on its own', async () => {
    const { user } = render(
      <div data-product="crna">
        <NotificationItem notification={userNotificationCollaborativeWall} />
      </div>,
    );

    await user.click(screen.getByTestId('notification-item-options-button'));
    await user.click(
      await screen.findByRole('menuitem', { name: /signaler/i }),
    );

    const modal = await screen.findByRole('dialog');
    expect(modal.closest('[data-product="crna"]')).toBeNull();
    expect(modal).toHaveAttribute('data-product', 'edifice2d');
  });
});
