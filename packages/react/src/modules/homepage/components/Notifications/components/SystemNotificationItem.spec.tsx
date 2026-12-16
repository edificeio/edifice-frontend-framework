import {
  supportNotification,
  systemNotificationElea,
} from '@edifice.io/config';
import { render, screen } from '~/setup';
import {
  notificationAdapter,
  SystemWebNotification,
} from './notificationAdapter';
import SystemNotificationItem from './SystemNotificationItem';

const notification = notificationAdapter(
  supportNotification,
) as SystemWebNotification;

describe('SystemNotification', () => {
  it("links the app icon to the notification's resource URI", () => {
    render(<SystemNotificationItem notification={notification} />);

    const link = screen.getByTestId('notification-item-app-icon');

    // Clicking the app icon navigates to the resolved resource URI.
    expect(link).toHaveAttribute('href', notification.uri);
  });

  it('renders the app icon without a link when the notification has no uri', () => {
    // External notification without resourceUri: its links stay in the message.
    const external = notificationAdapter(
      systemNotificationElea,
    ) as SystemWebNotification;
    const { container } = render(
      <SystemNotificationItem notification={external} />,
    );

    expect(external.uri).toBeUndefined();
    const icon = container.querySelector('.notification-item-app-icon');
    expect(icon).toBeInTheDocument();
    // An anchor without href is not focusable: the icon is not wrapped at all.
    expect(icon?.closest('a')).toBeNull();
    expect(
      screen.queryByTestId('notification-item-app-icon'),
    ).not.toBeInTheDocument();
    // The only link left is the one of the message.
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      'https://elea.example/course/view.php?id=12',
    );
  });
});
