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
import { notificationService } from './services/api';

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

  describe('when reporting a content handled by the moderation', () => {
    const LEGACY_TITLE = 'Signaler une notification';

    const openReportModal = async (notification: NotificationModel) => {
      const { user } = render(<NotificationItem notification={notification} />);
      await user.click(screen.getByTestId('notification-item-options-button'));
      await user.click(
        await screen.findByRole('menuitem', { name: /signaler/i }),
      );
      return { user, modal: await screen.findByRole('dialog') };
    };

    beforeEach(() => {
      useNotificationRights.mockReturnValue({
        canReport: true,
        canDelete: true,
        canModerate: true,
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('invites the user to report a message from the messaging app', async () => {
      const { modal } = await openReportModal(messageNotification);

      expect(modal).toHaveTextContent('Signaler un message');
      expect(modal).toHaveTextContent(
        "Pour signaler ce message, ouvrez-le dans la Messagerie et cliquez sur le bouton d'options.",
      );
      expect(modal).toHaveAttribute('data-product', 'edifice2d');
    });

    it('opens the message without reporting the notification', async () => {
      const open = vi.spyOn(window, 'open').mockReturnValue(null);
      const report = vi.spyOn(notificationService, 'reportNotification');
      const { user } = await openReportModal(messageNotification);

      await user.click(
        screen.getByRole('button', { name: 'Afficher le message' }),
      );

      expect(open).toHaveBeenCalledWith(
        '/conversation/conversation#/read-mail/90311e61-32a0-44c5-9cc1-3ea96057d29e',
        '_self',
      );
      expect(report).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('stays on the page when cancelled', async () => {
      const open = vi.spyOn(window, 'open').mockReturnValue(null);
      const { user } = await openReportModal(messageNotification);

      await user.click(
        screen.getByTestId('notification-moderation-button-cancel'),
      );

      expect(open).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('reports the notification itself without the moderation right', async () => {
      useNotificationRights.mockReturnValue({
        canReport: true,
        canDelete: true,
        canModerate: false,
      });

      const { modal } = await openReportModal(messageNotification);

      expect(modal).toHaveTextContent(LEGACY_TITLE);
    });

    it('reports the notification itself for an app without moderation', async () => {
      const { modal } = await openReportModal(
        userNotificationCollaborativeWall,
      );

      expect(modal).toHaveTextContent(LEGACY_TITLE);
    });

    // The Zimbra connector sends the same notification type as Conversation.
    it('reports the notification itself for a message of another messaging app', async () => {
      const { modal } = await openReportModal({
        ...messageNotification,
        params: {
          ...messageNotification.params,
          resourceUri: '/zimbra/zimbra#/read-mail/42',
        },
      });

      expect(modal).toHaveTextContent(LEGACY_TITLE);
    });

    it('reports the notification itself when it has no link to the content', async () => {
      const { modal } = await openReportModal({
        ...messageNotification,
        params: { ...messageNotification.params, resourceUri: undefined },
      });

      expect(modal).toHaveTextContent(LEGACY_TITLE);
    });
  });
});
