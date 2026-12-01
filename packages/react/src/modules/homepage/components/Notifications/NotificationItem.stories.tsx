import { supportNotification, userNotificationForm } from '@edifice.io/config';
import type { Meta, StoryObj } from '@storybook/react-vite';
import NotificationItem from './NotificationItem';
import NotificationOptionsMenu from './components/NotificationOptionsMenu';
import SystemNotificationItem from './components/SystemNotificationItem';
import UserNotificationItem from './components/UserNotificationItem';
import { notificationAdapter } from './components/notificationAdapter';
import {
  getNotificationActions,
  type NotificationRights,
} from './hooks/useNotificationRights';

const meta = {
  title: 'Modules/Homepage/Notification',
  component: NotificationItem,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'The `NotificationItem` component renders a single notification from a raw `NotificationModel`. It adapts the model internally and picks one of two display variants: **user** when another user triggered the event (a shared resource, for instance) — the author avatar is then shown; **system** when the event comes from an application — the app icon is shown instead. Callers only pass the model: the variant is inferred, never chosen through a prop. The report and delete actions of the options menu each require a workflow right of the session user (`TimelineController|reportNotification` and `TimelineController|discardNotification`), and only a notification sent by a user can be reported; the options button is hidden when no action is left.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ width: '400px' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NotificationItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const UserNotificationForm: Story = {
  args: {
    notification: userNotificationForm,
  },
};

export const SystemNotification: Story = {
  args: {
    notification: supportNotification,
  },
};

/**
 * Renders a notification as `NotificationItem` does, but with the given
 * workflow rights instead of the ones of the session user: those rights come
 * from `/auth/oauth2/userinfo`, cached for the whole page, so they cannot vary
 * between stories displayed together on the docs page.
 */
const renderWithRights =
  (rights: NotificationRights): Story['render'] =>
  ({ notification }) => {
    const notif = notificationAdapter(notification);
    const { canReport, canDelete } = getNotificationActions(notif, rights);
    const menu =
      canReport || canDelete ? (
        <NotificationOptionsMenu
          notificationId={notification._id}
          canReport={canReport}
          canDelete={canDelete}
        />
      ) : undefined;
    return notif.type === 'user' ? (
      <UserNotificationItem notification={notif} menu={menu} />
    ) : (
      <SystemNotificationItem notification={notif} menu={menu} />
    );
  };

const openOptionsMenu: Story['play'] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByTestId('notification-item-options-button'));
};

export const WithoutReportRight: Story = {
  args: {
    notification: userNotificationForm,
  },
  render: renderWithRights({ canReport: false, canDelete: true }),
  play: openOptionsMenu,
  parameters: {
    docs: {
      description: {
        story:
          'The user lacks the `TimelineController|reportNotification` workflow right: the options menu only offers to delete the notification.',
      },
    },
  },
};

export const WithoutDeleteRight: Story = {
  args: {
    notification: userNotificationForm,
  },
  render: renderWithRights({ canReport: true, canDelete: false }),
  play: openOptionsMenu,
  parameters: {
    docs: {
      description: {
        story:
          'The user lacks the `TimelineController|discardNotification` workflow right: the options menu only offers to report the notification.',
      },
    },
  },
};

export const WithoutReportAndDeleteRights: Story = {
  args: {
    notification: userNotificationForm,
  },
  render: renderWithRights({ canReport: false, canDelete: false }),
  parameters: {
    docs: {
      description: {
        story:
          'The user owns neither workflow right: the options button is not rendered at all, since its menu would be empty.',
      },
    },
  },
};

export const SystemNotificationCannotBeReported: Story = {
  args: {
    notification: supportNotification,
  },
  render: renderWithRights({ canReport: true, canDelete: true }),
  play: openOptionsMenu,
  parameters: {
    docs: {
      description: {
        story:
          'A system notification has no sender, so there is nobody to report: even with both workflow rights, the options menu only offers to delete it.',
      },
    },
  },
};
