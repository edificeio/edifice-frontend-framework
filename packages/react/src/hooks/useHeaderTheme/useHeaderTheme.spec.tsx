import { type ReactNode } from 'react';

import { renderHook } from '~/setup';

import { EdificeThemeContext } from '../../providers/EdificeThemeProvider/EdificeThemeProvider.context';
import useHeaderTheme from './useHeaderTheme';

const themeWrapper = (theme?: Record<string, unknown>) => {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <EdificeThemeContext.Provider value={{ theme: theme as any }}>
        {children}
      </EdificeThemeContext.Provider>
    );
  };
};

const renderHeaderTheme = (theme?: Record<string, unknown>) =>
  renderHook(() => useHeaderTheme(), { wrapper: themeWrapper(theme) }).result
    .current;

describe('useHeaderTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses edifice2d while the configuration is loading', () => {
    expect(renderHeaderTheme(undefined)).toBe('edifice2d');
  });

  it('follows the design system theme of a 2D platform', () => {
    expect(renderHeaderTheme({ is1d: false, designSystemTheme: 'ent77' })).toBe(
      'ent77',
    );
  });

  it('stays in edifice2d on a 1D platform', () => {
    expect(
      renderHeaderTheme({ is1d: true, designSystemTheme: 'edifice1d' }),
    ).toBe('edifice2d');
  });

  it('prefers the theme of the layout.header override', () => {
    expect(
      renderHeaderTheme({
        is1d: true,
        designSystemTheme: 'edifice1d',
        uiOverrides: { 'layout.header': { variant: 'v2', theme: 'crna' } },
      }),
    ).toBe('crna');
  });

  it('ignores an unknown override theme with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(
      renderHeaderTheme({
        is1d: false,
        designSystemTheme: 'ent77',
        uiOverrides: { 'layout.header': { variant: 'v2', theme: 'cg77' } },
      }),
    ).toBe('ent77');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"cg77"'));
  });

  it('warns only once about the same unknown override theme', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const theme = {
      uiOverrides: { 'layout.header': { variant: 'v2', theme: 'unknown' } },
    };

    renderHeaderTheme(theme);
    renderHeaderTheme(theme);

    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('does not warn about a valid or absent override theme', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    renderHeaderTheme({
      designSystemTheme: 'ent77',
      uiOverrides: { 'layout.header': { variant: 'v2', theme: 'crna' } },
    });
    renderHeaderTheme({
      designSystemTheme: 'ent77',
      uiOverrides: { 'layout.header': 'v2' },
    });

    expect(warn).not.toHaveBeenCalled();
  });

  it('never uses the legacy theme of the app', () => {
    expect(
      renderHeaderTheme({
        is1d: false,
        bootstrapVersion: 'neo',
        designSystemTheme: 'edifice2d',
      }),
    ).toBe('edifice2d');
  });
});
