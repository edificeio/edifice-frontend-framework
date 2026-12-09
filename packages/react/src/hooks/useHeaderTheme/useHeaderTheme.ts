import { useEffect } from 'react';

import {
  DESIGN_SYSTEM_THEMES,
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
 * Unknown override themes already reported: the hook runs in both the header
 * and the notifications panel, so each value is only warned about once.
 */
const warnedOverrideThemes = new Set<string>();

/**
 * Theme (`data-product`) of the header v2 and of the notifications panel, in
 * every app. Never the legacy theme of the app (`neo` / `one` derived from
 * `bootstrapVersion`); the design system ports `neo` / `one` stay valid when
 * the platform declares them.
 *
 * 1. the platform's `layout.header` override theme, when valid;
 * 2. `edifice2d` on a 1D platform, while the header has no 1D design;
 * 3. the platform's design system theme (`edifice2d` by default).
 */
export default function useHeaderTheme(): DesignSystemTheme {
  const { theme } = useEdificeTheme();
  const overrideTheme = useUiOverride('layout.header')?.theme;
  const isValidOverride = isDesignSystemTheme(overrideTheme);

  useEffect(() => {
    if (overrideTheme === undefined || isValidOverride) return;
    const key = String(overrideTheme);
    if (warnedOverrideThemes.has(key)) return;
    warnedOverrideThemes.add(key);
    console.warn(
      `[theme-conf] Unknown layout.header theme "${String(overrideTheme)}", the header uses the platform theme. Expected one of: ${DESIGN_SYSTEM_THEMES.join(', ')}.`,
    );
  }, [overrideTheme, isValidOverride]);

  if (isValidOverride) return overrideTheme;
  if (theme?.is1d && !HEADER_SUPPORTS_1D) return 'edifice2d';
  return theme?.designSystemTheme ?? 'edifice2d';
}
