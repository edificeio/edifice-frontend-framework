import {
  messageNotification,
  supportNotification,
  systemNotificationElea,
  userMoodNotificationLoison,
  userNotificationElea,
  userNotificationForm,
} from '@edifice.io/config';
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { http, HttpResponse } from 'msw';
import { Toaster } from 'react-hot-toast';
import NotificationItem from './NotificationItem';
import { getModeratedContent } from './components/moderatedContent';
import NotificationOptionsMenu from './components/NotificationOptionsMenu';
import SystemNotificationItem from './components/SystemNotificationItem';
import UserMoodNotificationItem from './components/UserMoodNotificationItem';
import UserNotificationItem from './components/UserNotificationItem';
import {
  isMoodNotification,
  notificationAdapter,
  type UserWebNotification,
} from './components/notificationAdapter';
import {
  getNotificationActions,
  type NotificationActions,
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

export const UserMoodNotification: Story = {
  args: {
    notification: userMoodNotificationLoison,
  },
  parameters: {
    docs: {
      description: {
        story:
          'A `USERBOOK_MOOD` notification: a user updated their mood, displayed with the author avatar.',
      },
    },
  },
};

export const SystemNotification: Story = {
  args: {
    notification: supportNotification,
  },
};

export const ExternalUserNotification: Story = {
  args: {
    notification: userNotificationElea,
  },
  parameters: {
    docs: {
      description: {
        story:
          'An external notification (ELEA here, sent through `/timeline/external/...`) has no `resourceUri`: its http(s) links are kept in the message, so the item itself is not a link. A link leaving the platform opens in a new tab.',
      },
    },
  },
};

export const ExternalSystemNotification: Story = {
  args: {
    notification: systemNotificationElea,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Same as above without a sender: the app icon is displayed and, as the notification has no target of its own, it is not a link either.',
      },
    },
  },
};

/**
 * Renders a notification as `NotificationItem` does, but with the given
 * workflow rights instead of the ones of the session user: those rights come
 * from `/auth/oauth2/userinfo`, cached for the whole page, so they cannot vary
 * between stories displayed together on the docs page.
 */
const renderWithRights =
  (rights: NotificationActions): Story['render'] =>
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
    if (notif.type === 'user' && isMoodNotification(notification)) {
      return <UserMoodNotificationItem notification={notif} menu={menu} />;
    }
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

export const ModeratedContentNotification: Story = {
  // Kept out of the docs page: its modal, opened on load, would cover it.
  tags: ['!autodocs'],
  args: {
    notification: messageNotification,
  },
  render: ({ notification }) => (
    <UserNotificationItem
      notification={notificationAdapter(notification) as UserWebNotification}
      menu={
        <NotificationOptionsMenu
          notificationId={notification._id}
          moderatedContent={getModeratedContent(notification)}
          dataProduct="edifice2d"
        />
      }
    />
  ),
  play: async (context) => {
    await openOptionsMenu(context);
    await context.userEvent.click(
      await context.canvas.findByRole('menuitem', { name: 'Signaler' }),
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          'The contents of some apps (the messages here) are reported through the moderation, from the app itself: the report action invites the user to open the content. It requires the `admin.moderation.report` workflow right, the notification itself being reported otherwise. The apps are listed in `moderatedContent.ts`.',
      },
    },
  },
};

// The report/delete toasts need a Toaster, rendered by PageLayout in the apps.
const withToaster: Decorator = (Story) => (
  <>
    <Story />
    <Toaster />
  </>
);

/** Report and delete calls answer with the given HTTP status. */
const notificationActionHandlers = (status: number) => ({
  notificationActions: [
    http.put('/timeline/:id/report', () => new HttpResponse(null, { status })),
    http.put('/timeline/:id', () => new HttpResponse(null, { status })),
  ],
});

export const ReportSuccessToast: Story = {
  // Kept out of the docs page: each story renders its own Toaster and MSW
  // handlers, which would clash when rendered side by side.
  tags: ['!autodocs'],
  decorators: [withToaster],
  args: {
    notification: userNotificationForm,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Open the options menu, then report the notification and confirm: a success toast is displayed.',
      },
    },
    msw: { handlers: notificationActionHandlers(200) },
    // Interaction demo: toasts only show up after a user action.
    chromatic: { disableSnapshot: true },
  },
};

export const ReportErrorToast: Story = {
  tags: ['!autodocs'],
  decorators: [withToaster],
  args: {
    notification: userNotificationForm,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Same as above, but the API fails: an error toast is displayed once the report is confirmed.',
      },
    },
    msw: { handlers: notificationActionHandlers(500) },
    chromatic: { disableSnapshot: true },
  },
};
