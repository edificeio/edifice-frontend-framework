import { mockNotifications } from '@edifice.io/config';
import { render, screen } from '~/setup';
import NotificationList from './NotificationList';

const { useNotificationRights } = vi.hoisted(() => ({
  useNotificationRights: vi.fn(),
}));

vi.mock('./hooks/useNotificationRights', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./hooks/useNotificationRights')>()),
  useNotificationRights,
}));

beforeEach(() => {
  useNotificationRights.mockReturnValue({ canReport: true, canDelete: true });
});

describe('NotificationList', () => {
  it('displays an empty screen when there are no notifications', () => {
    render(<NotificationList notifications={[]} />);

    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('displays the skeleton instead of the empty screen while loading', () => {
    render(<NotificationList notifications={undefined} isLoading />);

    expect(
      screen.queryByText('homepage.notifications-list.empty.description'),
    ).not.toBeInTheDocument();
    // Placeholders are hidden from assistive technologies.
    expect(screen.getAllByRole('listitem', { hidden: true })).toHaveLength(8);
  });

  it('renders as many items as notifications passed', () => {
    const notifications = mockNotifications.slice(0, 3);

    render(<NotificationList notifications={notifications} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(notifications.length);
  });

  it('shows the options menu of each notification by default', () => {
    const notifications = mockNotifications.slice(0, 3);

    render(<NotificationList notifications={notifications} />);

    expect(
      screen.getAllByTestId('notification-item-options-button'),
    ).toHaveLength(notifications.length);
  });

  it('hides the options menu when notifications cannot be managed', () => {
    render(
      <NotificationList
        notifications={mockNotifications.slice(0, 3)}
        canManageNotifications={false}
      />,
    );

    expect(
      screen.queryByTestId('notification-item-options-button'),
    ).not.toBeInTheDocument();
  });

  it('portals the report modal out of the list with the given theme', async () => {
    const { user } = render(
      <NotificationList
        notifications={mockNotifications.slice(0, 1)}
        dataProduct="crna"
      />,
    );

    await user.click(screen.getByTestId('notification-item-options-button'));
    // First menu entry is the report action (both rights are granted).
    await user.click((await screen.findAllByRole('menuitem'))[0]);

    const modal = await screen.findByRole('dialog');
    expect(modal.closest('.notification-list')).toBeNull();
    expect(modal).toHaveAttribute('data-product', 'crna');
  });
});
