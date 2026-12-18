import { queryOptions, useQuery } from '@tanstack/react-query';
import { avantagesService } from '../services/avantagesService';

const STALE_TIME = 5 * 60 * 1000;

export const avantagesQueryKeys = {
  all: () => ['avantages'] as const,
};

export const avantagesQueryOptions = {
  getConfig() {
    return queryOptions({
      queryKey: avantagesQueryKeys.all(),
      queryFn: () => avantagesService.getConfig(),
      staleTime: STALE_TIME,
    });
  },
};

export function useAvantages() {
  const { data, isLoading, isError } = useQuery(
    avantagesQueryOptions.getConfig(),
  );
  return { config: data, isLoading, isError };
}
