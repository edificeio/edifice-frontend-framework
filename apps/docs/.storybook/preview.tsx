import { Preview } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initialize, mswLoader } from 'msw-storybook-addon';
import { I18nextProvider } from 'react-i18next';
import '../../../packages/bootstrap/dist/index.css';
// Import the providers directly: the providers barrel also exposes the
// test-only MockedProvider, which relies on Vitest globals.
import { EdificeClientProvider } from '../../../packages/react/src/providers/EdificeClientProvider/EdificeClientProvider';
import { EdificeThemeProvider } from '../../../packages/react/src/providers/EdificeThemeProvider/EdificeThemeProvider';

import React from 'react';
import i18n from '../i18n';
import { customViewports } from './viewports';

import {
  actualitesHandlers,
  authHandlers,
  blogHandlers,
  calendarHandlers,
  carnetDeBordHandlers,
  commonHandlers,
  conversationHandlers,
  directoryHandlers,
  embedHandlers,
  publicConfigHandlers,
  rssHandlers,
  screenTimeHandlers,
  shareHandlers,
  themeHandlers,
  timelineHandlers,
  userbookHandlers,
  wikiHandlers,
  workspaceHandlers,
  zendeskGuideHandlers,
} from '@edifice.io/config';

// Themes selectable in the toolbar, also rendered together in "side-by-side".
const THEMES = ['one', 'neo', 'edifice2d', 'edifice1d', 'crna', 'ent77'];

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const preview: Preview = {
  beforeAll: async () => {
    // Awaiting initialize() is the documented msw-storybook-addon usage: it
    // resolves once the service worker is registered and controlling the
    // page, avoiding a (rare, hard to reproduce) race where a very first
    // cold load's requests could otherwise reach the real network before
    // the worker is ready.
    await initialize({
      onUnhandledRequest: 'bypass',
      serviceWorker: {
        url: './mockServiceWorker.js',
      },
    });
  },
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      name: 'theme',
      description: 'Select theming',
      defaultValue: 'one',
      toolbar: {
        icon: 'switchalt',
        items: [...THEMES, 'side-by-side'],
      },
    },
    app: {
      defaultValue: 'wiki',
    },
  },
  parameters: {
    viewMode: 'docs',
    // Register the Edifice custom viewports so stories can select them via
    // `globals.viewport.value` (Storybook 9+ API).
    viewport: {
      options: customViewports,
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          ['Welcome', 'Getting Started', '*'],
          'Design System',
          'Edifice Design System',
          'Components',
          ['Base', '*'],
          'Forms',
          'Hooks',
          'Client',
          'Layout',
          'Modules',
          'Integrations',
        ],
      },
    },
    msw: {
      handlers: {
        config: publicConfigHandlers,
        embed: embedHandlers,
        userbook: userbookHandlers,
        theme: themeHandlers,
        directory: directoryHandlers,
        workspace: workspaceHandlers,
        common: commonHandlers,
        conversation: conversationHandlers,
        auth: authHandlers,
        wiki: wikiHandlers,
        blog: blogHandlers,
        share: shareHandlers,
        actualites: actualitesHandlers,
        timeline: timelineHandlers,
        help: zendeskGuideHandlers,
        calendar: calendarHandlers,
        rss: rssHandlers,
        screenTime: screenTimeHandlers,
        carnetDeBord: carnetDeBordHandlers,
      },
    },
  },
  // Provide the MSW addon loader globally
  loaders: [mswLoader],
  decorators: [
    (Story, context) => {
      /**
       * App value default to "one"
       */
      const theme = context.globals.theme;
      /**
       * App value default to "wiki"
       */
      const app = context.globals.app;

      const MockedPortal = () => <div id="portal" />;

      const StoryTheme = ({ themePath }: { themePath: string }) => {
        return (
          <div data-product={themePath} className="my-12">
            <Story />
            <MockedPortal />
          </div>
        );
      };

      const renderStoryTheme = () => {
        if (theme === 'side-by-side') {
          return THEMES.map((themePath) => (
            <StoryTheme key={themePath} themePath={themePath} />
          ));
        }
        return <StoryTheme themePath={theme} />;
      };

      return (
        <QueryClientProvider client={queryClient}>
          <I18nextProvider i18n={i18n}>
            <EdificeClientProvider
              params={{
                app,
              }}
            >
              <EdificeThemeProvider defaultTheme="none">
                {renderStoryTheme()}
              </EdificeThemeProvider>
            </EdificeClientProvider>
          </I18nextProvider>
        </QueryClientProvider>
      );
    },
  ],
};

export default preview;
