import { act, fireEvent, render, screen } from '~/setup';

import Header from './Header';

const { useHasNotificationTodayMock } = vi.hoisted(() => ({
  useHasNotificationTodayMock: vi.fn(),
}));

vi.mock('../Notifications/hooks/useNotificationList', () => ({
  useHasNotificationToday: useHasNotificationTodayMock,
}));

const {
  useBreakpoint,
  useCarbonioUnread,
  useConversation,
  useUser,
  useHeader,
  useHeaderTheme,
  useEdificeTheme,
} = vi.hoisted(() => ({
  useBreakpoint: vi.fn(),
  useCarbonioUnread: vi.fn(),
  useConversation: vi.fn(),
  useUser: vi.fn(),
  useHeader: vi.fn(),
  useHeaderTheme: vi.fn(),
  useEdificeTheme: vi.fn(),
}));

vi.mock('../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../hooks')>()),
  useCarbonioUnread,
  useConversation,
  useUser,
  useBreakpoint,
  useHeaderTheme,
}));

vi.mock('../../../../components/Layout/hooks/useHeader', () => ({
  default: useHeader,
}));

vi.mock('../../../../providers/', () => ({ useEdificeTheme }));

/**
 * Tabs forward until `target` has focus (bounded, so an unreachable target
 * fails fast instead of hanging). Avoids hard-coding how many nav items
 * precede `target` — brittle, since a popover that opens on focus inserts
 * its own content into the tab order too.
 */
async function tabUntilFocused(
  user: ReturnType<typeof render>['user'],
  target: HTMLElement,
  maxTabs = 15,
) {
  for (let i = 0; i < maxTabs && document.activeElement !== target; i++) {
    await user.tab();
  }
}

function setup({
  messages = 0,
  carbonio = { hasCarbonioWorkflow: false, unreadCount: 0 },
  communitiesWorkflow = false,
  conversationWorflow = false,
  theme = { logoutCallback: '/portal' },
  headerTheme = 'edifice2d',
  dataProduct,
  onNotificationsClick,
  bookmarkedApps = [],
  isDesktop = true,
  isTablet = true,
}: {
  messages?: number;
  carbonio?: { hasCarbonioWorkflow: boolean; unreadCount: number };
  communitiesWorkflow?: boolean;
  conversationWorflow?: boolean;
  theme?: { logoutCallback?: string };
  headerTheme?: string;
  dataProduct?: string;
  onNotificationsClick?: () => void;
  bookmarkedApps?: unknown[];
  isDesktop?: boolean;
  isTablet?: boolean;
} = {}) {
  useConversation.mockReturnValue({ messages });
  useUser.mockReturnValue({
    user: { userId: 'user-1' },
    avatar: '/avatar.png',
  });
  useCarbonioUnread.mockReturnValue(carbonio);
  useEdificeTheme.mockReturnValue({ theme });
  useHeaderTheme.mockReturnValue(headerTheme);
  useBreakpoint.mockReturnValue({ md: isTablet, lg: isDesktop });
  useHeader.mockReturnValue({
    userAvatar: '/avatar.png',
    userName: 'Pascal',
    communitiesWorkflow,
    conversationWorflow,
    bookmarkedApps,
  });

  return render(
    <Header
      src="/assets"
      dataProduct={dataProduct}
      onNotificationsClick={onNotificationsClick}
    />,
  );
}

describe('homepage Header', () => {
  it('always offers home, applications, notifications and the user menu', () => {
    setup();

    expect(screen.getByTestId('header-home-button')).toHaveAttribute(
      'href',
      '/timeline/timeline',
    );
    expect(screen.getByTestId('header-my-apps-button')).toHaveAttribute(
      'href',
      '/welcome',
    );
    expect(screen.getByTestId('header-user-profile-button')).toHaveAttribute(
      'href',
      '/userbook/mon-compte',
    );
    expect(screen.getByTestId('header-user-profile-button')).toHaveAttribute(
      'aria-haspopup',
      'true',
    );
  });

  it('points the logo at the theme assets', () => {
    setup();

    expect(document.querySelector('img')).toHaveAttribute(
      'src',
      '/assets/img/illustrations/logo-v2.png',
    );
  });

  it('carries the beta header classes', () => {
    setup();

    expect(document.querySelector('header')).toHaveClass(
      'header-beta',
      'd-print-none',
      'no-2d',
      'no-1d',
    );
  });

  it('renders with its own header theme by default', () => {
    setup({ headerTheme: 'ent77' });

    expect(document.querySelector('header')).toHaveAttribute(
      'data-product',
      'ent77',
    );
  });

  it('lets a given product win over the header theme', () => {
    setup({ headerTheme: 'ent77', dataProduct: 'one' });

    expect(document.querySelector('header')).toHaveAttribute(
      'data-product',
      'one',
    );
  });

  describe('communities', () => {
    it('is offered when the workflow is granted', () => {
      setup({ communitiesWorkflow: true });

      expect(screen.getByTestId('header-community-button')).toHaveAttribute(
        'href',
        '/communities',
      );
    });

    it('is hidden otherwise', () => {
      setup();

      expect(
        screen.queryByTestId('header-community-button'),
      ).not.toBeInTheDocument();
    });
  });

  describe('conversation', () => {
    it('links to the conversation when the workflow is granted', () => {
      setup({ conversationWorflow: true });

      expect(screen.getByTestId('header-messagerie-button')).toHaveAttribute(
        'href',
        '/conversation/conversation',
      );
    });

    it('badges the unread messages', () => {
      setup({ conversationWorflow: true, messages: 4 });

      expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('shows no badge without any message', () => {
      setup({ conversationWorflow: true });

      expect(screen.queryByText('0')).not.toBeInTheDocument();
    });

    it('falls back to the carbonio preauth link in a new tab', () => {
      setup({ carbonio: { hasCarbonioWorkflow: true, unreadCount: 0 } });

      const link = screen.getByTestId('header-messagerie-button');
      expect(link).toHaveAttribute('href', '/auth/carbonio/preauth');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('badges the unread carbonio messages', () => {
      setup({ carbonio: { hasCarbonioWorkflow: true, unreadCount: 7 } });

      expect(screen.getByTestId('header-messagerie-button')).toHaveTextContent(
        '7',
      );
    });

    it('shows no carbonio badge without any unread message', () => {
      setup({ carbonio: { hasCarbonioWorkflow: true, unreadCount: 0 } });

      expect(screen.queryByText('0')).not.toBeInTheDocument();
    });

    it('shows no messaging entry without any workflow', () => {
      setup();

      expect(
        screen.queryByTestId('header-messagerie-button'),
      ).not.toBeInTheDocument();
    });
  });

  describe('notifications', () => {
    it('calls back on click', async () => {
      const onNotificationsClick = vi.fn();
      const { user } = setup({ onNotificationsClick });

      await user.click(screen.getAllByRole('button')[0]);

      expect(onNotificationsClick).toHaveBeenCalledTimes(1);
    });

    it('does not fail without a callback', async () => {
      const { user } = setup();

      await user.click(screen.getAllByRole('button')[0]);

      expect(screen.getByTestId('header-home-button')).toBeInTheDocument();
    });
  });

  describe('user avatar', () => {
    const getAvatar = () =>
      screen.getByTestId('header-user-profile-button').querySelector('.avatar');

    it('is the small avatar from the tablet breakpoint', () => {
      setup({ isTablet: true });

      expect(getAvatar()).toHaveClass('avatar-sm');
    });

    it('is the extra small avatar below the tablet breakpoint', () => {
      setup({ isDesktop: false, isTablet: false });

      expect(getAvatar()).toHaveClass('avatar-xs');
    });
  });

  describe('user popover', () => {
    // The logout link lives inside the popover, which only renders on hover.
    it('appends the theme callback to the logout link', async () => {
      const { user } = setup();

      await user.hover(screen.getByTestId('header-user-profile-button'));

      expect(screen.getByTestId('header-logout-button')).toHaveAttribute(
        'href',
        '/auth/logout?callback=/portal',
      );
    });

    it('logs out without a callback when the theme has none', async () => {
      const { user } = setup({ theme: {} });

      await user.hover(screen.getByTestId('header-user-profile-button'));

      expect(screen.getByTestId('header-logout-button')).toHaveAttribute(
        'href',
        '/auth/logout?callback=',
      );
    });

    it('opens on hover', async () => {
      const { user } = setup();
      const item = screen.getByTestId('header-user-profile-button');

      expect(item).toHaveAttribute('aria-expanded', 'false');

      await user.hover(item);

      expect(item).toHaveAttribute('aria-expanded', 'true');
    });

    it('does not open on hover on mobile/tablet', async () => {
      const { user } = setup({ isDesktop: false });
      const item = screen.getByTestId('header-user-profile-button');

      await user.hover(item);

      expect(item).toHaveAttribute('aria-expanded', 'false');
    });

    it.each([true, false])(
      'opens on click without navigating (desktop: %s)',
      (isDesktop) => {
        setup({ isDesktop });
        const link = screen.getByTestId('header-user-profile-button');

        const dispatched = fireEvent.click(link);

        expect(dispatched).toBe(false); // preventDefault() was called
        expect(link).toHaveAttribute('aria-expanded', 'true');
      },
    );

    it('stays open when clicked after a hover on desktop', async () => {
      const { user } = setup({ isDesktop: true });
      const item = screen.getByTestId('header-user-profile-button');

      await user.hover(item);
      await user.click(item);

      expect(item).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes when clicking outside', () => {
      setup({ isDesktop: false });
      const trigger = screen.getByTestId('header-user-profile-button');
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      fireEvent.pointerDown(document.body);

      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens on keyboard focus', async () => {
      const { user } = setup();
      const item = screen.getByTestId('header-user-profile-button');

      // floating-ui's useFocus only opens on a real `:focus-visible` match
      // (keyboard navigation), not a bare `fireEvent.focus`.
      await tabUntilFocused(user, item);

      expect(item).toHaveFocus();
      expect(item).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('my apps popover', () => {
    it('opens when hovered on desktop', async () => {
      const { user } = setup({ isDesktop: true });
      const trigger = screen.getByTestId('header-my-apps-button');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');

      await user.hover(trigger);

      expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    it('does not open on hover on mobile/tablet', async () => {
      const { user } = setup({ isDesktop: false });
      const trigger = screen.getByTestId('header-my-apps-button');

      await user.hover(trigger);

      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens on keyboard focus', async () => {
      const { user } = setup({ isDesktop: true });
      const trigger = screen.getByTestId('header-my-apps-button');

      // floating-ui's useFocus only opens on a real `:focus-visible` match
      // (keyboard navigation), not a bare `fireEvent.focus`.
      await tabUntilFocused(user, trigger);

      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    it('opens on click on mobile/tablet, without navigating', async () => {
      setup({ isDesktop: false });
      const link = screen.getByTestId('header-my-apps-button');

      const dispatched = fireEvent.click(link);
      // floating-ui positions the opened popover asynchronously.
      await act(async () => {});

      expect(dispatched).toBe(false); // preventDefault() was called
      expect(link).toHaveAttribute('aria-expanded', 'true');
    });

    it('navigates on click on desktop', () => {
      setup({ isDesktop: true });
      const link = screen.getByTestId('header-my-apps-button');
      // Record whether the Header let the navigation through, then cancel it
      // anyway: jsdom does not implement navigation and would log an error.
      let navigationPrevented: boolean | undefined;
      const cancelNavigation = (event: MouseEvent) => {
        navigationPrevented = event.defaultPrevented;
        event.preventDefault();
      };
      window.addEventListener('click', cancelNavigation);

      try {
        fireEvent.click(link);
      } finally {
        window.removeEventListener('click', cancelNavigation);
      }

      expect(navigationPrevented).toBe(false);
    });

    it('closes when clicking outside, on mobile/tablet', async () => {
      setup({ isDesktop: false });
      const trigger = screen.getByTestId('header-my-apps-button');
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      fireEvent.pointerDown(document.body);

      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });
});

describe('Header notification badge', () => {
  it('announces new notifications when a notification is dated today', async () => {
    useHasNotificationTodayMock.mockReturnValue(true);

    setup();

    expect(
      await screen.findByText("Nouvelles notifications aujourd'hui"),
    ).toBeInTheDocument();
  });

  it('does not announce new notifications when none is dated today', async () => {
    useHasNotificationTodayMock.mockReturnValue(false);

    setup();

    expect(
      await screen.findByRole('button', { name: 'Notifications' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Nouvelles notifications aujourd'hui"),
    ).not.toBeInTheDocument();
  });
});
