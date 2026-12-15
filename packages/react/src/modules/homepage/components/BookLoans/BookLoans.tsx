import { useTranslation } from 'react-i18next';

import { IconExternalLink } from '../../../icons/components';
import HomeCard from '../HomeCard/HomeCard';
import BookLoansChildren from './BookLoansChildren';
import BookLoansList from './BookLoansList';
import BookLoansSelection from './BookLoansSelection';
import { Book, ChildBookLoans, BookLoan } from './models';

export interface BookLoansProps {
  /** Books currently borrowed by the user, displayed in the "Mes prêts" section. */
  loans: BookLoan[];
  /** Number of books borrowed by each child of a relative, displayed in the "Prêts de mes enfants" section. */
  childrenLoans?: ChildBookLoans[];
  /** Books selection coming from the library RSS feed, displayed in the carousel. */
  books: Book[];
  /** Handle a click on the "See more" button. When omitted, the button is hidden. */
  onSeeMoreClick?: () => void;
}

/**
 * Book loans widget of the homepage.
 *
 * Displays the user's current loans, or the number of books borrowed by each
 * child for a relative, and the books selection provided by the library RSS
 * feed. Each section is hidden when it has no content.
 */
export function BookLoans({
  loans,
  childrenLoans = [],
  books,
  onSeeMoreClick,
}: BookLoansProps) {
  const { t } = useTranslation();

  return (
    <HomeCard variant="primary" className="book-loans-card">
      <HomeCard.Header
        title={t('homepage.book-loans.title')}
        actionLabel={t('homepage.book-loans.see.more')}
        onActionClick={onSeeMoreClick}
        actionRightIcon={<IconExternalLink />}
      />
      <HomeCard.Content className="book-loans-card-content">
        <BookLoansList loans={loans} />
        <BookLoansChildren childrenLoans={childrenLoans} />
        <BookLoansSelection books={books} />
      </HomeCard.Content>
    </HomeCard>
  );
}

BookLoans.displayName = 'BookLoans';
