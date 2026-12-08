/**
 * Themes of the design system shipped by `@edifice.io/bootstrap`, applied
 * through the `data-product` attribute. `neo` and `one` are the design system
 * ports of the legacy themes.
 */
export const DESIGN_SYSTEM_THEMES = [
  'edifice2d',
  'edifice1d',
  'ent77',
  'crna',
  'neo',
  'one',
] as const;

export type DesignSystemTheme = (typeof DESIGN_SYSTEM_THEMES)[number];

/** Check that a value names a theme of the design system. */
export function isDesignSystemTheme(
  value: unknown,
): value is DesignSystemTheme {
  return (
    typeof value === 'string' &&
    (DESIGN_SYSTEM_THEMES as readonly string[]).includes(value)
  );
}

/**
 * Resolve the design system theme of a platform from the `designSystemTheme`
 * key of its theme-conf entry. Without a valid declaration, the theme is
 * `edifice1d` for a 1D platform and `edifice2d` otherwise.
 */
export function resolveDesignSystemTheme(
  declared: unknown,
  is1d: boolean,
): DesignSystemTheme {
  if (isDesignSystemTheme(declared)) return declared;

  if (declared !== undefined) {
    console.warn(
      `[theme-conf] Unknown designSystemTheme "${String(declared)}", the default theme applies. Expected one of: ${DESIGN_SYSTEM_THEMES.join(', ')}.`,
    );
  }
  return is1d ? 'edifice1d' : 'edifice2d';
}
