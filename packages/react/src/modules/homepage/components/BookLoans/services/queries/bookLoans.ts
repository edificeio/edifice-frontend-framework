import { queryOptions, useQuery } from '@tanstack/react-query';

import { BookLoansSelectionItem, BookLoansResponse } from '../../models';
import { bookLoansService } from '../api';

const STALE_TIME = 5 * 60 * 1000;

export const bookLoansQueryKeys = {
  all: () => ['bookLoans'] as const,
  selection: (feedUrl: string) =>
    [...bookLoansQueryKeys.all(), 'selection', feedUrl] as const,
  loans: (loansUrl: string) =>
    [...bookLoansQueryKeys.all(), 'loans', loansUrl] as const,
};

export const bookLoansQueryOptions = {
  getSelection(feedUrl: string) {
    return queryOptions({
      queryKey: bookLoansQueryKeys.selection(feedUrl),
      queryFn: (): Promise<BookLoansSelectionItem[]> =>
        bookLoansService.getSelection(feedUrl),
      staleTime: STALE_TIME,
      // A malformed feed won't be fixed by retrying.
      retry: false,
    });
  },

  getLoans(loansUrl: string) {
    return queryOptions({
      queryKey: bookLoansQueryKeys.loans(loansUrl),
      queryFn: (): Promise<BookLoansResponse> =>
        bookLoansService.getLoans(loansUrl),
      // The widget shows a skeleton while retrying: keep it short when the
      // library backend is down.
      retry: 1,
    });
  },
};

export const useBookLoansSelection = (feedUrl?: string) => {
  return useQuery({
    ...bookLoansQueryOptions.getSelection(feedUrl ?? ''),
    enabled: !!feedUrl,
  });
};

export const useBookLoansQuery = (loansUrl: string) => {
  return useQuery(bookLoansQueryOptions.getLoans(loansUrl));
};
