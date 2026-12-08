import { createContext, type ReactNode } from 'react';

import { IOdeTheme } from '@edifice.io/client';

export interface EdificeThemeProps {
  children: ReactNode;
  defaultTheme?: 'one' | 'neo' | 'none';
  /**
   * Set by a redesigned app to opt into the platform's design system theme
   * (`theme.designSystemTheme`), written as `data-product` on `<body>`.
   * `<html>` keeps its legacy attributes, so the legacy elements still on the
   * page keep their look.
   */
  redesigned?: boolean;
}

export interface EdificeThemeContextProps {
  theme: IOdeTheme | undefined;
}

export const EdificeThemeContext =
  createContext<EdificeThemeContextProps | null>(null!);
