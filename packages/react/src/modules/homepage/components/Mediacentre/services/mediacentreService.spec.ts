import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mediacentreService } from './mediacentreService';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  isResponseError: vi.fn(),
}));

vi.mock('@edifice.io/client', () => ({
  odeServices: {
    http: () => ({
      get: mocks.get,
      isResponseError: mocks.isResponseError,
    }),
  },
}));

describe('mediacentreService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isResponseError.mockReturnValue(false);
  });

  describe('getFavorites', () => {
    it('maps the favorites to resources', async () => {
      mocks.get.mockResolvedValue({
        status: 'ok',
        data: [
          {
            _id: '1',
            title: 'Global resource',
            plain_text: 'Éditions Nathan',
            link: 'https://example.com/global',
            image: 'https://example.com/global.png',
          },
          {
            _id: '2',
            title: 'Personal signet',
            plain_text: '',
            url: 'https://example.com/personal',
            image: '',
          },
        ],
      });

      await expect(mediacentreService.getFavorites()).resolves.toEqual([
        {
          id: '1',
          title: 'Global resource',
          subtitle: 'Éditions Nathan',
          href: 'https://example.com/global',
          imageUrl: 'https://example.com/global.png',
        },
        {
          id: '2',
          title: 'Personal signet',
          subtitle: undefined,
          href: 'https://example.com/personal',
          imageUrl: undefined,
        },
      ]);
      expect(mocks.get).toHaveBeenCalledWith('/mediacentre/favorites');
    });

    it('returns an empty list when the user never selected a favorite', async () => {
      mocks.get.mockResolvedValue({
        status: 'ok',
        state: 'initialization',
        data: {},
      });

      await expect(mediacentreService.getFavorites()).resolves.toEqual([]);
    });

    it('throws when the backend answers with an error status', async () => {
      mocks.get.mockResolvedValue({ status: 'ko', data: [] });

      await expect(mediacentreService.getFavorites()).rejects.toThrow();
    });

    it('throws when the request fails', async () => {
      mocks.get.mockResolvedValue(undefined);
      mocks.isResponseError.mockReturnValue(true);

      await expect(mediacentreService.getFavorites()).rejects.toThrow();
    });
  });

  describe('getPins', () => {
    it('maps the pins of a school, preferring the pinned title and description', async () => {
      mocks.get.mockResolvedValue([
        {
          _id: '1',
          title: 'Original title',
          pinned_title: 'Pinned title',
          pinned_description: 'Pinned description',
          plain_text: 'Original description',
          link: 'https://example.com/pinned',
          image: '',
        },
        {
          _id: '2',
          title: 'Not renamed',
          plain_text: 'Éditions Hatier',
          url: 'https://example.com/personal',
        },
      ]);

      await expect(mediacentreService.getPins('school-1')).resolves.toEqual([
        {
          id: '1',
          title: 'Pinned title',
          subtitle: 'Pinned description',
          href: 'https://example.com/pinned',
          imageUrl: undefined,
        },
        {
          id: '2',
          title: 'Not renamed',
          subtitle: 'Éditions Hatier',
          href: 'https://example.com/personal',
          imageUrl: undefined,
        },
      ]);
      expect(mocks.get).toHaveBeenCalledWith(
        '/mediacentre/structures/school-1/pins',
      );
    });

    it('accepts pins wrapped in a status envelope', async () => {
      mocks.get.mockResolvedValue({
        status: 'ok',
        data: [{ _id: '1', title: 'Pin', link: 'https://example.com' }],
      });

      await expect(mediacentreService.getPins('school-1')).resolves.toEqual([
        expect.objectContaining({ id: '1', title: 'Pin' }),
      ]);
    });

    it('throws when the backend answers with an error status', async () => {
      mocks.get.mockResolvedValue({ status: 'ko', data: [] });

      await expect(mediacentreService.getPins('school-1')).rejects.toThrow();
    });

    it('throws when the request fails', async () => {
      mocks.get.mockResolvedValue(undefined);
      mocks.isResponseError.mockReturnValue(true);

      await expect(mediacentreService.getPins('school-1')).rejects.toThrow();
    });
  });

  describe('getOrientation', () => {
    it('returns only the signets flagged orientation', async () => {
      mocks.get.mockResolvedValue({
        status: 'ok',
        data: {
          signets: {
            resources: [
              {
                id: '42',
                title: 'Onisep',
                image: 'https://example.com/onisep.png',
                link: 'https://www.onisep.fr',
                plain_text: ['métiers', 'formations'],
                document_types: ['Orientation'],
              },
              {
                id: '43',
                title: 'Not orientation',
                link: 'https://example.com',
                plain_text: [],
                document_types: ['Signet'],
              },
            ],
          },
        },
      });

      await expect(mediacentreService.getOrientation()).resolves.toEqual([
        {
          id: '42',
          title: 'Onisep',
          subtitle: 'métiers, formations',
          href: 'https://www.onisep.fr',
          imageUrl: 'https://example.com/onisep.png',
        },
      ]);
      expect(mocks.get).toHaveBeenCalledWith('/mediacentre/signets');
    });

    it('returns an empty list when no signet is published', async () => {
      mocks.get.mockResolvedValue({ status: 'ok', data: {} });

      await expect(mediacentreService.getOrientation()).resolves.toEqual([]);
    });

    it('throws when the backend answers with an error status', async () => {
      mocks.get.mockResolvedValue({ status: 'ko', data: {} });

      await expect(mediacentreService.getOrientation()).rejects.toThrow();
    });
  });

  describe('hasUniversalis', () => {
    it('returns true when the Universalis resource exists', async () => {
      mocks.get.mockResolvedValue({ _id: 'universalis', title: 'Universalis' });

      await expect(mediacentreService.hasUniversalis()).resolves.toBe(true);
      expect(mocks.get).toHaveBeenCalledWith(
        '/mediacentre/resource/universalis',
      );
    });

    it('returns false when the resource is missing', async () => {
      mocks.get.mockResolvedValue(null);

      await expect(mediacentreService.hasUniversalis()).resolves.toBe(false);
    });

    it('returns false when the request fails', async () => {
      mocks.get.mockResolvedValue(undefined);
      mocks.isResponseError.mockReturnValue(true);

      await expect(mediacentreService.hasUniversalis()).resolves.toBe(false);
    });
  });
});
