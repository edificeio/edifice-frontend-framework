import { render, screen } from '~/setup';
import Avantages from './Avantages';
import { AvantagesItem } from './types';

const items: AvantagesItem[] = [
  {
    id: 'textbooks',
    title: 'Manuels scolaires gratuits',
    subtitle: 'Fourniture gratuite pour tous les lycéens',
    href: 'https://example.com/textbooks',
    imageUrl: 'https://example.com/textbooks.jpg',
  },
  {
    id: 'ter',
    title: 'TER à prix réduits',
    href: 'https://example.com/ter',
  },
];

describe('Avantages', () => {
  it('renders the title', () => {
    render(<Avantages handleActionClick={vi.fn()} items={items} />);

    expect(screen.getByText('Mes avantages')).toBeInTheDocument();
  });

  it('calls handleActionClick when the see more button is clicked', async () => {
    const handleActionClick = vi.fn();
    const { user } = render(
      <Avantages handleActionClick={handleActionClick} items={items} />,
    );

    await user.click(screen.getByTestId('avantages-see-more-button'));

    expect(handleActionClick).toHaveBeenCalledTimes(1);
  });

  it('renders a link pill for each benefit', () => {
    render(<Avantages handleActionClick={vi.fn()} items={items} />);

    const textbooks = screen.getByTestId('avantages-textbooks-link');
    expect(textbooks).toHaveAttribute('href', items[0].href);
    expect(textbooks).toHaveTextContent(
      'Fourniture gratuite pour tous les lycéens',
    );
    expect(textbooks.querySelector('img')).toHaveAttribute(
      'src',
      items[0].imageUrl,
    );
    // Without an image, the pill falls back to its default icon.
    expect(
      screen.getByTestId('avantages-ter-link').querySelector('img'),
    ).toBeNull();
  });

  it('has no "see more" action without callback', () => {
    render(<Avantages items={items} />);

    expect(
      screen.queryByTestId('avantages-see-more-button'),
    ).not.toBeInTheDocument();
  });
});
