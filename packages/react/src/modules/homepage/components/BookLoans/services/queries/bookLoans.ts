import { queryOptions, useQuery } from '@tanstack/react-query';

import { BookLoansSelectionItem, BookLoansResponse } from '../../models';
import { bookLoansService } from '../api';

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
    });
  },

  getLoans(loansUrl: string) {
    return queryOptions({
      queryKey: bookLoansQueryKeys.loans(loansUrl),
      queryFn: (): Promise<BookLoansResponse> =>
        bookLoansService.getLoans(loansUrl),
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
