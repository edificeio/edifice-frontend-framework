import { useEffect, useMemo } from 'react';

import { useConf } from '../../hooks/useConf';
import AntProvider from '../AntThemeProvider/AntProvider';
import { useEdificeClient } from '../EdificeClientProvider/EdificeClientProvider.hook';
import {
  EdificeThemeContext,
  EdificeThemeProps,
} from './EdificeThemeProvider.context';

export function EdificeThemeProvider({
  defaultTheme,
  redesigned = false,
  children,
}: EdificeThemeProps) {
  const { appCode } = useEdificeClient();

  const confQuery = useConf({ appCode });

  useEffect(() => {
    // The host page may not declare a `#favicon` link, and the theme basePath is
    // unknown until the conf is loaded: skip instead of crashing or 404-ing.
    const favicon = document.getElementById(
      'favicon',
    ) as HTMLLinkElement | null;
    const basePath = confQuery?.data?.theme?.basePath;
    if (favicon && basePath) {
      favicon.href = `${basePath}/img/illustrations/favicon.ico`;
    }
    const bootstrapVersion =
      confQuery?.data?.theme?.bootstrapVersion?.split('-');
    const dataProduct = bootstrapVersion
      ? bootstrapVersion[bootstrapVersion.length - 1]
      : undefined;

    const attributes = [
      {
        data: 'data-skin',
        value: confQuery?.data?.theme?.skinName,
      },
      {
        data: 'data-theme',
        // WB2-1885, add npmTheme for dynamic theme on springboard
        value:
          confQuery?.data?.theme?.npmTheme ?? confQuery?.data?.theme?.themeName,
      },
      {
        data: 'data-product',
        value: defaultTheme === 'none' ? '' : (defaultTheme ?? dataProduct),
      },
    ];

    attributes.forEach((attribute) => {
      if (attribute.value === undefined) return;
      document
        .querySelector('html')
        ?.setAttribute(attribute.data, attribute.value);
    });
  }, [confQuery?.data, defaultTheme]);

  const designSystemTheme = confQuery?.data?.theme?.designSystemTheme;

  useEffect(() => {
    // The design system theme goes on <body>, not <html>: the legacy
    // `[data-product=neo|one]` rules matched from <html> keep styling the
    // legacy elements still on the page (buttons, base font, dyslexic skin).
    if (!redesigned || !designSystemTheme) return;
    const { body } = document;
    // Restored on unmount or opt-out, e.g. the initial theme of the app HTML.
    const previous = body.getAttribute('data-product');
    body.setAttribute('data-product', designSystemTheme);
    return () => {
      if (previous === null) body.removeAttribute('data-product');
      else body.setAttribute('data-product', previous);
    };
  }, [redesigned, designSystemTheme]);

  const values = useMemo(
    () => ({
      theme: confQuery?.data?.theme,
    }),
    [confQuery?.data?.theme],
  );

  return (
    <EdificeThemeContext.Provider value={values}>
      <AntProvider>{children}</AntProvider>
    </EdificeThemeContext.Provider>
  );
}
