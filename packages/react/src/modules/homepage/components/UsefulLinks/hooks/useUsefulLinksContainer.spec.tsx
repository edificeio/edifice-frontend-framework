import { UsefulLink } from '@edifice.io/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getI18n } from 'react-i18next';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '~/setup';
import {
  MAX_USEFUL_LINKS,
  useUsefulLinksContainer,
} from './useUsefulLinksContainer';

const { get, postJson, putJson, del } = vi.hoisted(() => ({
  get: vi.fn(),
  postJson: vi.fn(),
  putJson: vi.fn(),
  del: vi.fn(),
}));

vi.mock('@edifice.io/client', () => ({
  odeServices: {
    http: () => ({
      get,
      postJson,
      putJson,
      delete: del,
    }),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

const links: UsefulLink[] = [
  { id: '1', name: 'Lumni', url: 'https://lumni.fr' },
  { id: '2', name: 'ONISEP', url: 'https://onisep.fr' },
];

const bookmarksResponse = {
  _id: 'owner-doc-1',
  owner: { userId: 'u1', displayName: 'User' },
  bookmarks: links.map(({ id, name, url }) => ({ _id: id, name, url })),
  created: { $date: '2026-09-09T09:59:26.347Z' },
  modified: { $date: '2026-09-09T09:59:26.347Z' },
};

describe('useUsefulLinksContainer', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('exposes the fetched links', async () => {
    get.mockResolvedValue(bookmarksResponse);

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.links).toEqual(links);
  });

  it('sorts links alphabetically by name, ignoring case and accents', async () => {
    const unsorted = ['zotero', 'Lien 10', 'Éduscol', 'apple', 'Lien 2'];
    get.mockResolvedValue({
      ...bookmarksResponse,
      bookmarks: unsorted.map((name, i) => ({
        _id: `${i}`,
        name,
        url: `https://example.com/${i}`,
      })),
    });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.links.map((link) => link.name)).toEqual([
      'apple',
      'Éduscol',
      'Lien 2',
      'Lien 10',
      'zotero',
    ]);
  });

  it('places a newly added link at its alphabetical position', async () => {
    get.mockResolvedValue(bookmarksResponse);
    postJson.mockResolvedValue({ _id: '3' });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Like the real backend, the refetch returns the new link appended last.
    get.mockResolvedValue({
      ...bookmarksResponse,
      bookmarks: [
        ...bookmarksResponse.bookmarks,
        { _id: '3', name: 'Canopé', url: 'https://www.reseau-canope.fr' },
      ],
    });

    await act(async () => {
      await result.current.createLink({
        name: 'Canopé',
        url: 'https://www.reseau-canope.fr',
      });
    });

    await waitFor(() =>
      expect(result.current.links.map((link) => link.name)).toEqual([
        'Canopé',
        'Lumni',
        'ONISEP',
      ]),
    );
  });

  it('orders names differing only by case or accents deterministically', async () => {
    get.mockResolvedValue({
      ...bookmarksResponse,
      bookmarks: [
        { _id: '2', name: 'lumni', url: 'https://a.fr' },
        { _id: '1', name: 'lumni', url: 'https://b.fr' },
        { _id: '3', name: 'Lumni', url: 'https://c.fr' },
      ],
    });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.links.map(({ id, name }) => `${name}#${id}`)).toEqual(
      ['Lumni#3', 'lumni#1', 'lumni#2'],
    );
  });

  it('still sorts links when the i18n language tag is invalid', async () => {
    const i18n = getI18n();
    const previousLanguage = i18n.language;
    // `fr_FR` is not a valid BCP 47 tag: `new Intl.Collator('fr_FR')` throws.
    await i18n.changeLanguage('fr_FR');
    get.mockResolvedValue({
      ...bookmarksResponse,
      bookmarks: [...bookmarksResponse.bookmarks].reverse(),
    });

    try {
      const { result } = renderHook(() => useUsefulLinksContainer(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      expect(result.current.links.map((link) => link.name)).toEqual([
        'Lumni',
        'ONISEP',
      ]);
    } finally {
      await i18n.changeLanguage(previousLanguage);
    }
  });

  it('allows adding a link while under the limit', async () => {
    get.mockResolvedValue(bookmarksResponse);

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.canAddLink).toBe(true);
  });

  it('disallows adding a link once MAX_USEFUL_LINKS is reached', async () => {
    const fullList = Array.from({ length: MAX_USEFUL_LINKS }, (_, i) => ({
      _id: `${i}`,
      name: `Link ${i}`,
      url: `https://example.com/${i}`,
    }));
    get.mockResolvedValue({ ...bookmarksResponse, bookmarks: fullList });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.canAddLink).toBe(false);
  });

  it('creates a link through the service', async () => {
    get.mockResolvedValue(bookmarksResponse);
    postJson.mockResolvedValue({ _id: '3' });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.createLink({ name: 'New', url: 'https://new.fr' });
    });

    expect(postJson).toHaveBeenCalledWith('/bookmark/api/v2/bookmarks', {
      name: 'New',
      url: 'https://new.fr',
    });
  });

  it('updates a link through the service', async () => {
    get.mockResolvedValue(bookmarksResponse);
    putJson.mockResolvedValue({ _id: '1' });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.updateLink('1', {
        name: 'Updated',
        url: 'https://lumni.fr',
      });
    });

    expect(putJson).toHaveBeenCalledWith('/bookmark/api/v2/bookmarks/1', {
      name: 'Updated',
      url: 'https://lumni.fr',
    });
  });

  it('deletes a link through the service', async () => {
    get.mockResolvedValue(bookmarksResponse);
    del.mockResolvedValue({ number: 1 });

    const { result } = renderHook(() => useUsefulLinksContainer(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.deleteLink('1');
    });

    await waitFor(() =>
      expect(del).toHaveBeenCalledWith('/bookmark/api/v2/bookmarks/1'),
    );
  });
});
