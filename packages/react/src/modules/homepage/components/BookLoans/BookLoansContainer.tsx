import { useTranslation } from 'react-i18next';

import { TextSkeleton } from '../../../../components';
import HomeCard from '../HomeCard/HomeCard';
import { useBookLoans } from './hooks/useBookLoans';
import { BookLoans } from './BookLoans';

export interface BookLoansContainerProps {
  /** URL of the RSS feed listing the current books selection. The section is hidden when omitted. */
  rssFeedUrl?: string;
  /** URL of the endpoint returning the books borrowed by the user. */
  loansUrl?: string;
  /** Handle a click on the "See more" button. When omitted, the button is hidden. */
  onSeeMoreClick?: () => void;
}

/**
 * Fetches the library data (RSS selection + user loans) and renders the
 * Book loans widget, with an empty state when there is nothing to display.
 */
export function BookLoansContainer({
  rssFeedUrl,
  loansUrl = '/appregistry/esidoc/loans',
  onSeeMoreClick,
}: BookLoansContainerProps = {}) {
  const { t } = useTranslation();
  const { books, loans, childrenLoans, isLoading, loansError } = useBookLoans({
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

  return (
    <BookLoans
      books={books}
      loans={loans}
      childrenLoans={childrenLoans}
      hasLoansError={!!loansError}
      onSeeMoreClick={onSeeMoreClick}
    />
  );
}

BookLoansContainer.displayName = 'BookLoansContainer';
