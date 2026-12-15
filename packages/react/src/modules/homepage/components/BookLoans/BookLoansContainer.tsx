import { useTranslation } from 'react-i18next';

import { TextSkeleton } from '../../../../components';
import HomeCard from '../HomeCard/HomeCard';
import { useBookLoans } from './hooks/useBookLoans';
import { BookLoans } from './BookLoans';

export interface BookLoansContainerProps {
  /**
   * URL of the RSS feed listing the current books selection.
   * i.e. "/mediacentre/library/selection/rss"
   */
  rssFeedUrl: string;
  /**
   * URL of the endpoint returning the books borrowed by the user.
   * i.e. "/appregistry/esidoc/loans"
   */
  loansUrl: string;
  /** Handle a click on the "See more" button. When omitted, the button is hidden. */
  onSeeMoreClick?: () => void;
}

/**
 * Fetches the library data (RSS selection + user loans) and renders the
 * Book loans widget. The widget is hidden when there is nothing to display.
 */
export function BookLoansContainer({
  rssFeedUrl,
  loansUrl,
  onSeeMoreClick,
}: BookLoansContainerProps) {
  const { t } = useTranslation();
  const { books, loans, childrenLoans, isLoading } = useBookLoans({
    rssFeedUrl,
    loansUrl,
  });

  if (isLoading) {
    return (
      <HomeCard variant="primary" className="book-loans-card">
        <HomeCard.Header title={t('homepage.book-loans.title')} />
        <HomeCard.Content className="book-loans-card-content">
          <TextSkeleton size="lg" />
          <TextSkeleton size="lg" />
          <TextSkeleton size="lg" />
        </HomeCard.Content>
      </HomeCard>
    );
  }

  // Hide the widget when every section is empty or failed to load
  const hasChildrenLoans = childrenLoans.some((child) => child.loansCount > 0);
  if (books.length === 0 && loans.length === 0 && !hasChildrenLoans) {
    return null;
  }

  return (
    <BookLoans
      books={books}
      loans={loans}
      childrenLoans={childrenLoans}
      onSeeMoreClick={onSeeMoreClick}
    />
  );
}

BookLoansContainer.displayName = 'BookLoansContainer';
