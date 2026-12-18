import { useTranslation } from 'react-i18next';

import { IconExternalLink } from '../../../icons/components';
import HomeCard from '../HomeCard/HomeCard';
import BookLoansChildren from './BookLoansChildren';
import BookLoansList from './BookLoansList';
import BookLoansSelection from './BookLoansSelection';
import {
  BookLoansSelectionItem,
  BookLoansChild,
  BookLoansItem,
} from './models';

export interface BookLoansProps {
  /** Books currently borrowed by the user, displayed in the "Mes prêts" section. */
  loans: BookLoansItem[];
  /** Number of books borrowed by each child of a relative, displayed in the "Prêts de mes enfants" section. */
  childrenLoans?: BookLoansChild[];
  /** Books selection coming from the library RSS feed, displayed in the carousel. */
  books: BookLoansSelectionItem[];
  /** Whether the loans could not be fetched, to tell it apart from having no loan. */
  hasLoansError?: boolean;
  /** Handle a click on the button opening the e-sidoc portal. When omitted, the button is hidden. */
  onOpenPortalClick?: () => void;
}

/**
 * Book loans widget of the homepage.
 *
 * Displays the user's current loans, or the number of books borrowed by each
 * child for a relative, and the books selection provided by the library RSS
 * feed. Each section is hidden when it has no content; a message replaces
 * them when they are all empty. A failed loans request is always reported,
 * even when the selection is displayed.
 */
export function BookLoans({
  loans,
  childrenLoans = [],
  books,
  hasLoansError = false,
  onOpenPortalClick,
}: BookLoansProps) {
  const { t } = useTranslation();
  const isEmpty =
    loans.length === 0 &&
    books.length === 0 &&
    !childrenLoans.some((child) => child.loansCount > 0);

  return (
    <HomeCard variant="primary" className="book-loans-card">
      <HomeCard.Header
        title={t('homepage.book-loans.title')}
        actionLabel={t('homepage.book-loans.open-portal')}
        onActionClick={onOpenPortalClick}
        actionRightIcon={<IconExternalLink />}
        actionProps={{ 'data-testid': 'book-loans-button-open-portal' }}
      />
      <HomeCard.Content className="book-loans-card-content">
        {hasLoansError && (
          <p
            className="book-loans-card-empty"
            data-testid="book-loans-label-error"
          >
            {t('homepage.book-loans.error')}
          </p>
        )}
        <BookLoansList loans={loans} />
        <BookLoansChildren childrenLoans={childrenLoans} />
        <BookLoansSelection books={books} />
        {isEmpty && !hasLoansError && (
          <p
            className="book-loans-card-empty"
            data-testid="book-loans-label-empty"
          >
            {t('homepage.book-loans.empty')}
          </p>
        )}
      </HomeCard.Content>
    </HomeCard>
  );
}

BookLoans.displayName = 'BookLoans';
