import dayjs from 'dayjs';

import { render, screen } from '~/setup';
import { BookLoans } from './BookLoans';
import {
  BookLoansSelectionItem,
  BookLoansChild,
  BookLoansItem,
} from './models';
import { parseRssFeed } from './services/api';

const books = [
  {
    id: 'book-1',
    title: '1984',
    author: 'George Orwell',
    cover: 'https://library.example.com/covers/1984.jpg',
    link: 'https://library.example.com/books/1984',
  },
  {
    id: 'book-2',
    title: 'Le Meilleur des mondes',
    author: 'Aldous Huxley',
  },
] satisfies Array<BookLoansSelectionItem>;

const loans = [
  {
    id: 'loan-1',
    title: "Journal d'un dégonflé - Tome 3",
    cover: 'https://library.example.com/covers/loan.jpg',
    dueDate: '2099-04-30',
  },
] satisfies Array<BookLoansItem>;

const mockScrollMetrics = () => {
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
};

describe('BookLoans', () => {
  it('renders the widget title', () => {
    render(<BookLoans loans={loans} books={books} />);

    expect(
      screen.getByRole('heading', { name: 'Bibliothèque' }),
    ).toBeInTheDocument();
  });

  it('renders the "open e-sidoc" button and calls the callback when clicked', async () => {
    const onOpenPortalClick = vi.fn();
    const { user } = render(
      <BookLoans
        loans={loans}
        books={books}
        onOpenPortalClick={onOpenPortalClick}
      />,
    );

    const button = screen.getByTestId('book-loans-button-open-portal');
    expect(button).toHaveTextContent('Accéder à e-sidoc');

    await user.click(button);
    expect(onOpenPortalClick).toHaveBeenCalledTimes(1);
  });

  it('does not render the "open e-sidoc" button when no callback is provided', () => {
    render(<BookLoans loans={loans} books={books} />);

    expect(
      screen.queryByTestId('book-loans-button-open-portal'),
    ).not.toBeInTheDocument();
  });
});

describe('BookLoansList', () => {
  it('renders the loans with their formatted due date', () => {
    render(<BookLoans loans={loans} books={books} />);

    expect(
      screen.getByRole('heading', { name: 'Mes prêts' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Journal d'un dégonflé - Tome 3"),
    ).toBeInTheDocument();
    expect(screen.getByText('À rendre avant le 30/04')).toBeInTheDocument();
  });

  it('does not highlight a loan due in the future', () => {
    render(<BookLoans loans={loans} books={books} />);

    expect(screen.getByText('À rendre avant le 30/04')).not.toHaveClass(
      'book-loan-due--overdue',
    );
  });

  it('highlights an overdue loan', () => {
    render(
      <BookLoans
        loans={[{ id: 'loan-2', title: '1984', dueDate: '2020-01-15' }]}
        books={books}
      />,
    );

    expect(screen.getByText('À rendre avant le 15/01')).toHaveClass(
      'book-loan-due--overdue',
    );
  });

  it('does not highlight a loan due today', () => {
    const today = dayjs();
    render(
      <BookLoans
        loans={[
          {
            id: 'loan-4',
            title: '1984',
            dueDate: today.format('YYYY-MM-DD'),
          },
        ]}
        books={books}
      />,
    );

    expect(
      screen.getByText(`À rendre avant le ${today.format('DD/MM')}`),
    ).not.toHaveClass('book-loan-due--overdue');
  });

  it('highlights a loan the library states as overdue', () => {
    render(
      <BookLoans
        loans={[
          { id: 'loan-3', title: '1984', dueDate: '2099-01-15', overdue: true },
        ]}
        books={books}
      />,
    );

    expect(screen.getByText('À rendre avant le 15/01')).toHaveClass(
      'book-loan-due--overdue',
    );
  });

  it('hides the section when there is no loan', () => {
    render(<BookLoans loans={[]} books={books} />);

    expect(
      screen.queryByRole('heading', { name: 'Mes prêts' }),
    ).not.toBeInTheDocument();
  });
});

describe('BookLoansChildren', () => {
  const childrenLoans = [
    { id: 'child-1', firstName: 'Emma', loansCount: 2, overdueCount: 1 },
    { id: 'child-2', firstName: 'Louis', loansCount: 1, overdueCount: 0 },
    { id: 'child-3', firstName: 'Jade', loansCount: 0, overdueCount: 0 },
  ] satisfies Array<BookLoansChild>;

  it('renders the number of books borrowed by each child', () => {
    render(
      <BookLoans loans={[]} childrenLoans={childrenLoans} books={books} />,
    );

    expect(
      screen.getByRole('heading', { name: 'Prêts de mes enfants' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Emma')).toBeInTheDocument();
    expect(screen.getByText('2 livres empruntés')).toBeInTheDocument();
    expect(screen.getByText('Louis')).toBeInTheDocument();
    expect(screen.getByText('1 livre emprunté')).toBeInTheDocument();
  });

  it('does not list a child who borrowed no book', () => {
    render(
      <BookLoans loans={[]} childrenLoans={childrenLoans} books={books} />,
    );

    expect(screen.queryByText('Jade')).not.toBeInTheDocument();
  });

  it('hides the section when no child borrowed a book', () => {
    render(
      <BookLoans
        loans={[]}
        childrenLoans={[
          { id: 'child-3', firstName: 'Jade', loansCount: 0, overdueCount: 0 },
        ]}
        books={books}
      />,
    );

    expect(
      screen.queryByRole('heading', { name: 'Prêts de mes enfants' }),
    ).not.toBeInTheDocument();
  });
});

describe('BookLoansSelection', () => {
  it('renders the books with title and author', () => {
    render(<BookLoans loans={loans} books={books} />);

    expect(
      screen.getByRole('heading', { name: 'Sélection du moment' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1984')).toBeInTheDocument();
    expect(screen.getByText('George Orwell')).toBeInTheDocument();
    expect(screen.getByText('Le Meilleur des mondes')).toBeInTheDocument();
    expect(screen.getByText('Aldous Huxley')).toBeInTheDocument();
  });

  it('renders a book as an external link when it provides one', () => {
    render(<BookLoans loans={loans} books={books} />);

    const link = screen.getByTestId('book-loans-link-book-1');
    expect(link).toHaveAccessibleName('1984 George Orwell');
    expect(link).toHaveAttribute(
      'href',
      'https://library.example.com/books/1984',
    );
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('hides the section when there is no book', () => {
    render(<BookLoans loans={loans} books={[]} />);

    expect(
      screen.queryByRole('heading', { name: 'Sélection du moment' }),
    ).not.toBeInTheDocument();
  });

  it('disables the previous button when the carousel is at the beginning', () => {
    mockScrollMetrics();
    render(<BookLoans loans={loans} books={books} />);

    expect(screen.getByTestId('book-loans-button-previous')).toBeDisabled();
    expect(screen.getByTestId('book-loans-button-next')).toBeEnabled();
  });

  it('scrolls the carousel by one page when clicking the next button', async () => {
    mockScrollMetrics();
    const scrollBySpy = vi.fn();
    HTMLElement.prototype.scrollBy =
      scrollBySpy as unknown as typeof HTMLElement.prototype.scrollBy;

    const { user } = render(<BookLoans loans={loans} books={books} />);

    await user.click(screen.getByTestId('book-loans-button-next'));

    expect(scrollBySpy).toHaveBeenCalledWith({
      left: 300,
      behavior: 'smooth',
    });
  });
});

describe('parseRssFeed', () => {
  const rssFeed = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
      <channel>
        <title>Sélection du CDI</title>
        <item>
          <title>1984</title>
          <link>https://library.example.com/books/1984</link>
          <guid>book-1984</guid>
          <dc:creator>George Orwell</dc:creator>
          <enclosure url="https://library.example.com/covers/1984.jpg" type="image/jpeg"/>
        </item>
        <item>
          <title>Le Meilleur des mondes</title>
          <link>https://library.example.com/books/le-meilleur-des-mondes</link>
          <author>Aldous Huxley</author>
          <enclosure url="https://library.example.com/extract.mp3" type="audio/mpeg"/>
          <media:thumbnail url="https://library.example.com/covers/le-meilleur-des-mondes.jpg"/>
        </item>
        <item>
          <title>Fahrenheit 451</title>
          <description>&lt;p&gt;&lt;img src="https://library.example.com/covers/fahrenheit-451.jpg"/&gt;Un roman de Ray Bradbury&lt;/p&gt;</description>
        </item>
      </channel>
    </rss>`;

  it('parses items into books', () => {
    const parsedBooks = parseRssFeed(rssFeed);

    expect(parsedBooks).toHaveLength(3);
    expect(parsedBooks[0]).toEqual({
      id: 'book-1984',
      title: '1984',
      author: 'George Orwell',
      cover: 'https://library.example.com/covers/1984.jpg',
      link: 'https://library.example.com/books/1984',
    });
  });

  it('falls back to the author element and the media thumbnail, skipping non-image enclosures', () => {
    const parsedBooks = parseRssFeed(rssFeed);

    expect(parsedBooks[1]).toEqual({
      id: 'https://library.example.com/books/le-meilleur-des-mondes',
      title: 'Le Meilleur des mondes',
      author: 'Aldous Huxley',
      cover: 'https://library.example.com/covers/le-meilleur-des-mondes.jpg',
      link: 'https://library.example.com/books/le-meilleur-des-mondes',
    });
  });

  it('falls back to the description image and generates an id when guid and link are missing', () => {
    const parsedBooks = parseRssFeed(rssFeed);

    expect(parsedBooks[2]).toEqual({
      id: 'book-2',
      title: 'Fahrenheit 451',
      author: undefined,
      cover: 'https://library.example.com/covers/fahrenheit-451.jpg',
      link: undefined,
    });
  });

  it('drops a link or a cover that is not an http(s) URL', () => {
    const [parsedBook] = parseRssFeed(`<rss version="2.0">
      <channel>
        <item>
          <title>1984</title>
          <link>javascript:alert(document.cookie)</link>
          <enclosure url="javascript:alert(1)" type="image/jpeg"/>
        </item>
      </channel>
    </rss>`);

    expect(parsedBook.link).toBeUndefined();
    expect(parsedBook.cover).toBeUndefined();
  });

  it('throws on an invalid feed', () => {
    expect(() => parseRssFeed('not an xml document')).toThrow(
      'Invalid RSS feed',
    );
  });
});
