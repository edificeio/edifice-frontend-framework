import { beforeEach, describe, expect, it, vi } from 'vitest';
import { avantagesService } from './avantagesService';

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

describe('avantagesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isResponseError.mockReturnValue(false);
  });

  it('maps the configured benefits', async () => {
    mocks.get.mockResolvedValue({
      seeMoreUrl: 'https://example.com/',
      items: [
        {
          id: '1',
          title: 'Manuels',
          description: 'Gratuits',
          url: 'https://example.com/manuels',
          image: '/workspace/document/img',
        },
        {
          id: '2',
          title: 'TER',
          description: '',
          url: 'https://example.com/ter',
          image: '',
        },
      ],
    });

    await expect(avantagesService.getConfig()).resolves.toEqual({
      seeMoreUrl: 'https://example.com/',
      items: [
        {
          id: '1',
          title: 'Manuels',
          subtitle: 'Gratuits',
          href: 'https://example.com/manuels',
          imageUrl: '/workspace/document/img',
        },
        {
          id: '2',
          title: 'TER',
          subtitle: undefined,
          href: 'https://example.com/ter',
          imageUrl: undefined,
        },
      ],
    });
    expect(mocks.get).toHaveBeenCalledWith('/appregistry/avantages/widget');
  });

  it('returns no benefit without configuration', async () => {
    mocks.get.mockResolvedValue({});

    await expect(avantagesService.getConfig()).resolves.toEqual({
      seeMoreUrl: undefined,
      items: [],
    });
  });

  it('returns no benefit to a user without the widget', async () => {
    mocks.get.mockResolvedValue({ error: 'widget.avantages.unauthorized' });

    await expect(avantagesService.getConfig()).resolves.toEqual({ items: [] });
  });

  it('returns no benefit when the request fails', async () => {
    mocks.get.mockResolvedValue(undefined);
    mocks.isResponseError.mockReturnValue(true);

    await expect(avantagesService.getConfig()).resolves.toEqual({ items: [] });
  });
});
