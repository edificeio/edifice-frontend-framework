import {
  isDesignSystemTheme,
  type DesignSystemTheme,
} from '@edifice.io/client';

import { useEdificeTheme } from '../../providers/EdificeThemeProvider/EdificeThemeProvider.hook';
import useUiOverride from '../useUiOverride/useUiOverride';

/**
 * Whether the header v2 has a 1D design. Until it does, the header and the
 * notifications stay in `edifice2d` on 1D platforms. Switch to `true` with the
 * 1D redesign of the header.
 */
export const HEADER_SUPPORTS_1D = false;

/**
 * Theme (`data-product`) of the header v2 and of the notifications panel, in
 * every app: never the legacy theme of the app.
 *
 * 1. the platform's `layout.header` override theme, when valid;
 * 2. `edifice2d` on a 1D platform, while the header has no 1D design;
 * 3. the platform's design system theme (`edifice2d` by default).
 */
export default function useHeaderTheme(): DesignSystemTheme {
  const { theme } = useEdificeTheme();
  const overrideTheme = useUiOverride('layout.header')?.theme;

  if (isDesignSystemTheme(overrideTheme)) return overrideTheme;
  if (theme?.is1d && !HEADER_SUPPORTS_1D) return 'edifice2d';
  return theme?.designSystemTheme ?? 'edifice2d';
}
