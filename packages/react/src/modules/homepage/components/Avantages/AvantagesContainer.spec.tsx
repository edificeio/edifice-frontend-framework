import { render, screen } from '~/setup';
import { AvantagesContainer } from './AvantagesContainer';
import { useAvantages } from './hooks/useAvantages';

vi.mock('./hooks/useAvantages', () => ({ useAvantages: vi.fn() }));

const items = [
  {
    id: 'textbooks',
    title: 'Manuels scolaires gratuits',
    subtitle: 'Fourniture gratuite',
    href: 'https://example.com/textbooks',
    imageUrl: '/workspace/document/image-1',
  },
  { id: 'ter', title: 'TER à prix réduits', href: 'https://example.com/ter' },
];

const mockConfig = (config?: { seeMoreUrl?: string; items: typeof items }) =>
  vi.mocked(useAvantages).mockReturnValue({
    config,
    isLoading: false,
    isError: false,
  });

describe('AvantagesContainer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists the configured benefits', () => {
    mockConfig({ seeMoreUrl: 'https://example.com/', items });
    render(<AvantagesContainer />);

    expect(screen.getByTestId('avantages-textbooks-link')).toHaveAttribute(
      'href',
      'https://example.com/textbooks',
    );
    expect(screen.getByTestId('avantages-ter-link')).toBeInTheDocument();
  });

  it('opens the configured "see more" page in a new tab', async () => {
    mockConfig({ seeMoreUrl: 'https://example.com/', items });
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { user } = render(<AvantagesContainer />);

    await user.click(screen.getByTestId('avantages-see-more-button'));

    expect(openSpy).toHaveBeenCalledWith(
      'https://example.com/',
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('has no "see more" action without its page', () => {
    mockConfig({ items });
    render(<AvantagesContainer />);

    expect(
      screen.queryByTestId('avantages-see-more-button'),
    ).not.toBeInTheDocument();
  });

  it('renders nothing without any benefit', () => {
    mockConfig({ seeMoreUrl: 'https://example.com/', items: [] });
    const { container } = render(<AvantagesContainer />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing while the configuration is loading', () => {
    mockConfig(undefined);
    const { container } = render(<AvantagesContainer />);

    expect(container).toBeEmptyDOMElement();
  });
});
