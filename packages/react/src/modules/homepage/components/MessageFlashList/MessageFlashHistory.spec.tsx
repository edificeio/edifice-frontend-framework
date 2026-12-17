import { IFlashMessageModel } from '@edifice.io/client';
import { render, screen } from '~/setup';
import MessageFlashHistory from './MessageFlashHistory';

const { useEdificeClient, useBreakpoint } = vi.hoisted(() => ({
  useEdificeClient: vi.fn(),
  useBreakpoint: vi.fn(),
}));

vi.mock('../../../..', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../..')>()),
  useEdificeClient,
  useBreakpoint,
}));

const messages = [
  {
    id: 'flash-1',
    title: 'Rentrée',
    contents: { fr: 'Bonne rentrée à tous' },
    color: 'blue',
    signature: '',
  },
  {
    id: 'flash-2',
    title: 'Maintenance',
    contents: { fr: 'Coupure samedi' },
    color: 'orange',
    signature: '',
  },
] as unknown as IFlashMessageModel[];

describe('MessageFlashHistory', () => {
  beforeEach(() => {
    useEdificeClient.mockReturnValue({ currentLanguage: 'fr' });
    useBreakpoint.mockReturnValue({ lg: true });
  });

  it('renders the title', () => {
    render(<MessageFlashHistory messages={messages} />);

    expect(
      screen.getByRole('heading', { name: 'Historique des messages flash' }),
    ).toBeInTheDocument();
  });

  it('lists every message, without their close button', () => {
    render(<MessageFlashHistory messages={messages} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(
      screen.queryByTestId('message-flash-close-button'),
    ).not.toBeInTheDocument();
  });

  it('renders the empty state without message', () => {
    render(<MessageFlashHistory messages={[]} />);

    expect(screen.getByTestId('message-flash-history-empty')).toHaveTextContent(
      'Aucun message à afficher',
    );
  });

  it('renders the loading state', () => {
    render(<MessageFlashHistory isLoading />);

    expect(
      screen.getByTestId('message-flash-history-loading'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('message-flash-history-empty'),
    ).not.toBeInTheDocument();
  });

  it('renders no close button without onClose', () => {
    render(<MessageFlashHistory messages={messages} />);

    expect(
      screen.queryByTestId('message-flash-history-close-button'),
    ).not.toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    const { user } = render(
      <MessageFlashHistory messages={messages} onClose={onClose} />,
    );

    await user.click(screen.getByTestId('message-flash-history-close-button'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
