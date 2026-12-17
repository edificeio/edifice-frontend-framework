import { render, screen } from '~/setup';
import UserSpace from './UserSpace';

describe('UserSpace', () => {
  it('renders the user name and profile', () => {
    render(<UserSpace name="Marc" profile="Teacher" avatar="/avatar.png" />);

    expect(screen.getByTestId('user-space-name')).toHaveTextContent('Marc');
  });

  it('does not render a customize-widgets button when no callback is given', () => {
    render(<UserSpace name="Marc" profile="Teacher" avatar="/avatar.png" />);

    expect(
      screen.queryByRole('button', { name: 'Personnaliser mes widgets' }),
    ).not.toBeInTheDocument();
  });

  it('renders and wires the customize-widgets button when a callback is given', async () => {
    const onCustomizeWidgetsClick = vi.fn();
    const { user } = render(
      <UserSpace
        name="Marc"
        profile="Teacher"
        avatar="/avatar.png"
        onCustomizeWidgetsClick={onCustomizeWidgetsClick}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Personnaliser mes widgets' }),
    );

    expect(onCustomizeWidgetsClick).toHaveBeenCalledTimes(1);
  });

  it('renders no action area without actions nor customize button', () => {
    render(<UserSpace name="Marc" profile="Teacher" avatar="/avatar.png" />);

    expect(screen.queryByTestId('user-space-actions')).not.toBeInTheDocument();
  });

  it('renders the given actions before the customize-widgets button', () => {
    render(
      <UserSpace
        name="Marc"
        profile="Teacher"
        avatar="/avatar.png"
        onCustomizeWidgetsClick={vi.fn()}
        actions={<button type="button">Historique</button>}
      />,
    );

    const buttons = screen
      .getByTestId('user-space-actions')
      .querySelectorAll('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveTextContent('Historique');
    expect(buttons[1]).toHaveAccessibleName('Personnaliser mes widgets');
  });
});
