import { IconLibrary } from '../../../icons/components';
import { BookLoansSelectionItem } from './models';

export interface BookCardProps {
  /** Book to display. */
  book: BookLoansSelectionItem;
  /** Position of the book in the selection, used for a short and stable test id. */
  index: number;
}

/**
 * A book of the library selection: cover, title and author.
 * Rendered as an external link when the book provides one.
 */
const BookCard = ({ book, index }: BookCardProps) => {
  const content = (
    <>
      <div className="book-card__cover">
        {book.cover ? (
          <img
            src={book.cover}
            alt=""
            loading="lazy"
            className="book-card__cover-image"
          />
        ) : (
          <IconLibrary width={32} height={32} aria-hidden="true" />
        )}
      </div>
      <div className="book-card__caption">
        <span className="book-card__title">{book.title}</span>
        {book.author && (
          <span className="book-card__author">{book.author}</span>
        )}
      </div>
    </>
  );

  if (book.link) {
    return (
      <a
        className="book-card"
        href={book.link}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={`book-loans-link-${index}`}
      >
        {content}
      </a>
    );
  }

  return <article className="book-card">{content}</article>;
};

BookCard.displayName = 'BookCard';

export default BookCard;
