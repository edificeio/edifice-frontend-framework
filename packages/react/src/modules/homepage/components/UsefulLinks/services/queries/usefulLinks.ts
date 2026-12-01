import { UsefulLink, UsefulLinkPayload } from '@edifice.io/client';
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { usefulLinksService } from '../api';

export const usefulLinksQueryKeys = {
  all: () => ['usefulLinks'] as const,
};

export const usefulLinksQueryOptions = {
  getUsefulLinks() {
    return queryOptions({
      queryKey: usefulLinksQueryKeys.all(),
      queryFn: async (): Promise<UsefulLink[]> =>
        usefulLinksService.getUsefulLinks(),
    });
  },
};

const COLLATOR_OPTIONS: Intl.CollatorOptions = {
  sensitivity: 'base',
  numeric: true,
};

/**
 * Builds a collator for the given language, falling back to the runtime
 * default locale when the language tag is invalid (e.g. `fr_FR` or `''`),
 * which would otherwise make `Intl.Collator` throw during render.
 */
const createCollator = (language: string | undefined) => {
  try {
    return new Intl.Collator(language, COLLATOR_OPTIONS);
  } catch {
    return new Intl.Collator(undefined, COLLATOR_OPTIONS);
  }
};

/** Plain code-point comparison, used as a deterministic tie-breaker. */
const compareCodePoints = (a: string, b: string) =>
  a < b ? -1 : a > b ? 1 : 0;

/**
 * Fetches the user's useful links, sorted alphabetically by name according to
 * the current i18n language (case- and accent-insensitive, numeric-aware).
 * Names that only differ by case or accents are ordered by exact name, then
 * by id, so the order never depends on the backend's.
 * Sorting happens in `select`, so it also applies to optimistic cache updates
 * and to refetches triggered by create / update / delete mutations.
 */
export const useUsefulLinks = () => {
  const { i18n } = useTranslation();
  const language = i18n.language;

  const collator = useMemo(() => createCollator(language), [language]);

  const sortByName = useCallback(
    (links: UsefulLink[]) =>
      [...links].sort(
        (a, b) =>
          collator.compare(a.name, b.name) ||
          compareCodePoints(a.name, b.name) ||
          compareCodePoints(a.id, b.id),
      ),
    [collator],
  );

  return useQuery({
    ...usefulLinksQueryOptions.getUsefulLinks(),
    select: sortByName,
  });
};

export const useCreateUsefulLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UsefulLinkPayload) =>
      usefulLinksService.createUsefulLink(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usefulLinksQueryKeys.all() });
    },
  });
};

export const useUpdateUsefulLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UsefulLinkPayload }) =>
      usefulLinksService.updateUsefulLink(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usefulLinksQueryKeys.all() });
    },
  });
};

export const useDeleteUsefulLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => usefulLinksService.deleteUsefulLink(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: usefulLinksQueryKeys.all() });
      const previousLinks = queryClient.getQueryData<UsefulLink[]>(
        usefulLinksQueryKeys.all(),
      );
      queryClient.setQueryData<UsefulLink[]>(
        usefulLinksQueryKeys.all(),
        (links) => links?.filter((link) => link.id !== id),
      );
      return { previousLinks };
    },
    onError: (_error, _id, context) => {
      if (context?.previousLinks) {
        queryClient.setQueryData(
          usefulLinksQueryKeys.all(),
          context.previousLinks,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: usefulLinksQueryKeys.all() });
    },
  });
};
