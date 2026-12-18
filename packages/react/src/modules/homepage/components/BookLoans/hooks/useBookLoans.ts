import { Book, ChildBookLoans, BookLoan } from '../models';
import {
  useBookLoansQuery,
  useBookLoansSelection,
} from '../services/queries/bookLoans';

export interface UseBookLoansProps {
  /** URL of the RSS feed listing the current books selection. No selection is fetched when omitted. */
  rssFeedUrl?: string;
  /** URL of the endpoint returning the user's loans. */
  loansUrl: string;
}

export interface UseBookLoansReturn {
  /** Books of the current selection. */
  books: Book[];
  /** Books currently borrowed by the user. */
  loans: BookLoan[];
  /** Number of books borrowed by each child, when the user is a relative. */
  childrenLoans: ChildBookLoans[];
  /** Loading state of the selection and loans queries. */
  isLoading: boolean;
  /** Error state of the selection query. */
  selectionError: Error | null;
  /** Error state of the loans query. */
  loansError: Error | null;
}

/**
 * Custom hook providing the book loans widget data: the books selection coming
 * from an RSS feed and the user's current loans. A relative gets the number of
 * books borrowed by each child instead of loans.
 *
 * Each source is fetched independently so a failing one does not prevent the
 * other from being displayed.
 *
 * @returns Object containing books, loans, children loans, loading and error states.
 */
export const useBookLoans = ({
  rssFeedUrl,
  loansUrl,
}: UseBookLoansProps): UseBookLoansReturn => {
  const selectionQuery = useBookLoansSelection(rssFeedUrl);
  const loansQuery = useBookLoansQuery(loansUrl);

  return {
    books: selectionQuery.data ?? [],
    loans: loansQuery.data?.loans ?? [],
    childrenLoans: loansQuery.data?.children ?? [],
    isLoading: selectionQuery.isLoading || loansQuery.isLoading,
    selectionError: selectionQuery.error,
    loansError: loansQuery.error,
  };
};
