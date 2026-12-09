import { act, render, screen } from '~/setup';

import { EdificeThemeContext } from '../../../providers/EdificeThemeProvider/EdificeThemeProvider.context';
import { useOverlayStore } from '../../PageLayout/store/overlayStore';
import HeaderNotificationsOverlay from './HeaderNotificationsOverlay';

vi.mock(
  '../../../modules/homepage/components/Notifications/NotificationListContainer',
  () => ({
    NotificationListContainer: ({
      onCloseNotifications,
      dataProduct,
    }: {
      onCloseNotifications?: () => void;
      dataProduct?: string;
    }) => (
      <div
        data-testid="notification-list-container"
        data-list-product={dataProduct}
      >
        <button onClick={onCloseNotifications}>close-from-list</button>
      </div>
    ),
  }),
);

afterEach(() => {
  act(() => useOverlayStore.setState({ overlayOpen: false }));
  vi.restoreAllMocks();
});

const renderWithPlatformTheme = (theme: Record<string, unknown>) =>
  render(
    <EdificeThemeContext.Provider value={{ theme: theme as any }}>
      <HeaderNotificationsOverlay />
    </EdificeThemeContext.Provider>,
  );

const expectPanelTheme = (product: string) => {
  expect(document.querySelector('.pagelayout-overlay')).toHaveAttribute(
    'data-product',
    product,
  );
  expect(screen.getByTestId('notification-list-container')).toHaveAttribute(
    'data-list-product',
    product,
  );
};

describe('HeaderNotificationsOverlay', () => {
  it('does not mount NotificationListContainer while the overlay is closed', () => {
    render(<HeaderNotificationsOverlay />);

    expect(
      screen.queryByTestId('notification-list-container'),
    ).not.toBeInTheDocument();
  });

  it('mounts NotificationListContainer once the overlay is open', () => {
    act(() => useOverlayStore.setState({ overlayOpen: true }));

    render(<HeaderNotificationsOverlay />);

    expect(
      screen.getByTestId('notification-list-container'),
    ).toBeInTheDocument();
  });

  it('closes the overlay when NotificationListContainer requests it', async () => {
    act(() => useOverlayStore.setState({ overlayOpen: true }));
    const { user } = render(<HeaderNotificationsOverlay />);

    await user.click(screen.getByText('close-from-list'));

    expect(useOverlayStore.getState().overlayOpen).toBe(false);
  });

  it('renders the panel with its own edifice2d theme by default', () => {
    act(() => useOverlayStore.setState({ overlayOpen: true }));

    render(<HeaderNotificationsOverlay />);

    expect(document.querySelector('.pagelayout-overlay')).toHaveAttribute(
      'data-product',
      'edifice2d',
    );
    expect(screen.getByTestId('notification-list-container')).toHaveAttribute(
      'data-list-product',
      'edifice2d',
    );
  });

  it('applies the given theme to the panel and forwards it to the list', () => {
    act(() => useOverlayStore.setState({ overlayOpen: true }));

    render(<HeaderNotificationsOverlay dataProduct="crna" />);

    expect(document.querySelector('.pagelayout-overlay')).toHaveAttribute(
      'data-product',
      'crna',
    );
    expect(screen.getByTestId('notification-list-container')).toHaveAttribute(
      'data-list-product',
      'crna',
    );
  });

  it('follows the platform design system theme, like the header', () => {
    act(() => useOverlayStore.setState({ overlayOpen: true }));

    renderWithPlatformTheme({ is1d: false, designSystemTheme: 'ent77' });

    expectPanelTheme('ent77');
  });

  it('takes the theme of the layout.header override', () => {
    act(() => useOverlayStore.setState({ overlayOpen: true }));

    renderWithPlatformTheme({
      is1d: false,
      designSystemTheme: 'ent77',
      uiOverrides: { 'layout.header': { variant: 'v2', theme: 'crna' } },
    });

    expectPanelTheme('crna');
  });

  it('ignores an unknown override theme, like the header', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    act(() => useOverlayStore.setState({ overlayOpen: true }));

    renderWithPlatformTheme({
      is1d: false,
      uiOverrides: { 'layout.header': { variant: 'v2', theme: 'cg77' } },
    });

    expectPanelTheme('edifice2d');
  });
});
