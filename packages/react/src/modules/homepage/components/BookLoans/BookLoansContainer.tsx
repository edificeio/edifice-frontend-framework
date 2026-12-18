import { useTranslation } from 'react-i18next';

import { TextSkeleton } from '../../../../components';
import { useUser } from '../../../../hooks';
import HomeCard from '../HomeCard/HomeCard';
import { useBookLoans } from './hooks/useBookLoans';
import { BookLoans } from './BookLoans';

export interface BookLoansContainerProps {
  /** URL of the RSS feed listing the current books selection, relayed by the backend. Only fetched for a student. */
  rssFeedUrl?: string;
  /** URL of the endpoint returning the books borrowed by the user. */
  loansUrl?: string;
  /** URL opening the e-sidoc portal of the user, already logged in. */
  portalUrl?: string;
}

/**
 * Fetches the library data (RSS selection + user loans) and renders the
 * Book loans widget, with an empty state when there is nothing to display.
 * Only a student gets the books selection and the button opening the e-sidoc portal.
 */
export function BookLoansContainer({
  rssFeedUrl = '/appregistry/esidoc/selection',
  loansUrl = '/appregistry/esidoc/loans',
  portalUrl = '/appregistry/esidoc/portal',
}: BookLoansContainerProps = {}) {
  const { t } = useTranslation();
  const { user } = useUser();
  const isStudent = user?.type === 'ELEVE';
  const openPortal = isStudent
    ? () => window.open(portalUrl, '_blank', 'noopener')
    : undefined;
  const { books, loans, childrenLoans, isLoading, loansError } = useBookLoans({
    rssFeedUrl: isStudent ? rssFeedUrl : undefined,
    loansUrl,
  });

  if (isLoading) {
    return (
      <HomeCard variant="primary" className="book-loans-card">
        <HomeCard.Header title={t('homepage.book-loans.title')} />
        <HomeCard.Content
          className="book-loans-card-content"
          data-testid="book-loans-label-loading"
        >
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
      onOpenPortalClick={openPortal}
    />
  );
}

BookLoansContainer.displayName = 'BookLoansContainer';
