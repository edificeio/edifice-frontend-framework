// Load the package entry first: `Service` sits in an import cycle
// (Framework -> services -> OdeServices -> Service) that only resolves in
// that order.
import '..';
import { IOdeServices } from '../services/OdeServices';
import { IThemeConfOverriding } from './interfaces';
import { ConfService } from './Service';

const entry = (
  overriding: Partial<IThemeConfOverriding>,
): Partial<IThemeConfOverriding> => ({
  parent: 'theme-open-ent',
  bootstrapVersion: 'ode-bootstrap-neo',
  skins: ['default'],
  ...overriding,
});

describe('ConfService', () => {
  let httpMock: {
    get: ReturnType<typeof vi.fn>;
    getScript: ReturnType<typeof vi.fn>;
    isResponseError: ReturnType<typeof vi.fn>;
  };
  let service: ConfService;

  /** Serve a theme-conf and the user's current theme (`null` = logged out). */
  function mockPlatform(
    overriding: Array<Partial<IThemeConfOverriding>>,
    userThemeName: string | null,
  ) {
    httpMock.getScript.mockResolvedValue({ overriding });
    httpMock.isResponseError.mockReturnValue(userThemeName === null);
    httpMock.get.mockImplementation(async (url: string) => {
      if (url === '/applications-list') {
        return userThemeName === null ? '<html/>' : { apps: [] };
      }
      return userThemeName === null ? {} : { themeName: userThemeName };
    });
  }

  const getDesignSystemTheme = async () =>
    (await service.getConf('timeline')).theme.designSystemTheme;

  beforeEach(() => {
    httpMock = { get: vi.fn(), getScript: vi.fn(), isResponseError: vi.fn() };
    const mockContext = {
      http: () => httpMock,
      notify: () => ({ onAppConfReady: () => ({ resolve: vi.fn() }) }),
    } as unknown as IOdeServices;
    service = new ConfService(mockContext);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('designSystemTheme', () => {
    it('defaults to edifice2d on a 2D platform', async () => {
      mockPlatform([entry({ child: 'cg77' })], 'cg77');

      expect(await getDesignSystemTheme()).toBe('edifice2d');
    });

    it('defaults to edifice1d on a 1D platform', async () => {
      mockPlatform(
        [
          entry({
            parent: 'panda',
            child: 'panda-cg77',
            bootstrapVersion: 'ode-bootstrap-one',
          }),
        ],
        'panda-cg77',
      );

      expect(await getDesignSystemTheme()).toBe('edifice1d');
    });

    it('uses the theme declared by the platform', async () => {
      mockPlatform(
        [entry({ child: 'cg77', designSystemTheme: 'ent77' })],
        'cg77',
      );

      expect(await getDesignSystemTheme()).toBe('ent77');
    });

    it('accepts the design system ports of the legacy themes', async () => {
      mockPlatform(
        [entry({ child: 'cg77', designSystemTheme: 'one' })],
        'cg77',
      );

      expect(await getDesignSystemTheme()).toBe('one');
    });

    it('ignores an unknown theme with a warning', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      mockPlatform(
        [entry({ child: 'cg77', designSystemTheme: 'cg77' })],
        'cg77',
      );

      expect(await getDesignSystemTheme()).toBe('edifice2d');
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('"cg77"'));
    });

    it('uses the first neo 2D entry when logged out', async () => {
      mockPlatform(
        [
          entry({
            parent: 'panda',
            child: 'panda-cg77',
            bootstrapVersion: 'ode-bootstrap-one',
            designSystemTheme: 'edifice1d',
          }),
          entry({ child: 'cg77', designSystemTheme: 'ent77' }),
        ],
        null,
      );

      expect(await getDesignSystemTheme()).toBe('ent77');
    });
  });
});
