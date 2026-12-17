import { School } from '@edifice.io/client';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { useSession } from 'src/hooks/useSession';
import { mediacentreService } from '../services/mediacentreService';
import { MediacentreView } from '../types';

const STALE_TIME = 5 * 60 * 1000;

export const mediacentreQueryKeys = {
  all: () => ['mediacentre'] as const,
  favorites: () => [...mediacentreQueryKeys.all(), 'favorites'] as const,
  pins: (structureId: string) =>
    [...mediacentreQueryKeys.all(), 'pins', structureId] as const,
  orientation: () => [...mediacentreQueryKeys.all(), 'orientation'] as const,
  universalis: () =>
    [...mediacentreQueryKeys.all(), 'resource', 'universalis'] as const,
};

export const mediacentreQueryOptions = {
  getFavorites() {
    return queryOptions({
      queryKey: mediacentreQueryKeys.favorites(),
      queryFn: () => mediacentreService.getFavorites(),
      staleTime: STALE_TIME,
    });
  },
  getPins(structureId: string) {
    return queryOptions({
      queryKey: mediacentreQueryKeys.pins(structureId),
      queryFn: () => mediacentreService.getPins(structureId),
      staleTime: STALE_TIME,
    });
  },
  getOrientation() {
    return queryOptions({
      queryKey: mediacentreQueryKeys.orientation(),
      queryFn: () => mediacentreService.getOrientation(),
      staleTime: STALE_TIME,
    });
  },
  hasUniversalis() {
    return queryOptions({
      queryKey: mediacentreQueryKeys.universalis(),
      queryFn: () => mediacentreService.hasUniversalis(),
      staleTime: STALE_TIME,
    });
  },
};

export interface UseMediacentreOptions {
  /**
   * The list to load. Each list is only fetched once it is displayed.
   * @default 'favorites'
   */
  view?: MediacentreView;
  /**
   * The school whose pins are loaded and whose UAI feeds the Universalis
   * search. Defaults to the user's first school.
   */
  school?: School;
}

export function useMediacentre({
  view = 'favorites',
  school,
}: UseMediacentreOptions = {}) {
  const { data: session } = useSession();
  const selectedSchool = school ?? session?.userDescription?.schools?.[0];
  const structureId = selectedSchool?.id ?? '';

  const favoritesQuery = useQuery({
    ...mediacentreQueryOptions.getFavorites(),
    enabled: view === 'favorites',
  });
  const pinsQuery = useQuery({
    ...mediacentreQueryOptions.getPins(structureId),
    enabled: view === 'pins' && !!structureId,
  });
  const orientationQuery = useQuery({
    ...mediacentreQueryOptions.getOrientation(),
    enabled: view === 'orientation',
  });
  const universalisQuery = useQuery(mediacentreQueryOptions.hasUniversalis());

  const viewQuery = {
    favorites: favoritesQuery,
    pins: pinsQuery,
    orientation: orientationQuery,
  }[view];

  return {
    resources: viewQuery.data ?? [],
    isLoading: viewQuery.isLoading,
    isError: viewQuery.isError,
    hasUniversalis: universalisQuery.data ?? false,
    uai: selectedSchool?.UAI || undefined,
  };
}
