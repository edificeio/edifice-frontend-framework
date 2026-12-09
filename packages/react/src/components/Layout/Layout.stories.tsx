import {
  mockNotifications,
  timelineHandlers,
  userbookHandlers,
} from '@edifice.io/config';
import { Meta, StoryObj } from '@storybook/react-vite';
import { HttpResponse, http } from 'msw';

import Layout from './Layout';

/**
 * Notification types saved by the filter modal, seeded with the types of the
 * mocked notifications so the panel is not empty: the global userbook mock
 * saves BLOG and WIKI, which no mocked notification matches.
 */
let timelineTypes = [...new Set(mockNotifications.map((n) => n.type))];

/**
 * Replaces the global `userbook` and `timeline` handlers for the
 * Notifications panel. The overrides come first so MSW picks them over the
 * global routes. The list is filtered on the requested types, like the real
 * endpoint, so the filter modal changes it. Only the first page has results:
 * the infinite scroll stops on an empty page.
 */
const notificationsHandlers = {
  userbook: [
    http.get('/userbook/preference/timeline', () =>
      HttpResponse.json({
        preference: JSON.stringify({ page: 0, type: timelineTypes }),
      }),
    ),
    http.put('/userbook/preference/timeline', async ({ request }) => {
      const { type } = (await request.json()) as { type?: string[] };
      timelineTypes = type ?? [];
      return HttpResponse.json({});
    }),
    ...userbookHandlers,
  ],
  timeline: [
    http.get('/timeline/lastNotifications', ({ request }) => {
      const { searchParams } = new URL(request.url);
      const page = searchParams.get('page') ?? '0';
      const types = searchParams.getAll('type');
      const results =
        page === '0'
          ? mockNotifications.filter((n) => types.includes(n.type))
          : [];
      return HttpResponse.json({
        number: results.length,
        results,
        status: 'ok',
      });
    }),
    ...timelineHandlers,
  ],
};

/**
 * Builds the `/theme` + `/assets/theme-conf.js` MSW handler pair for a given
 * `uiOverrides` payload. Keyed object form so Storybook deep-merges with the
 * global handlers (see `Header.stories.tsx`): the `theme` key bundles BOTH
 * routes as one array — the merge replaces the whole key, so both must be
 * repeated on every override (not just the one route being changed),
 * otherwise `/theme` falls through to a 404. `platform` adds keys to the
 * platform entry (e.g. `designSystemTheme`).
 */
function mockThemeConfWithUiOverrides(
  uiOverrides: Record<string, unknown>,
  platform: Record<string, unknown> = {},
) {
  return {
    theme: [
      http.get('/theme', () =>
        HttpResponse.json({
          template: '/public/template/portal.html',
          logoutCallback: '',
          skin: '/assets/skins/default/',
          themeName: 'cg77',
          skinName: 'default',
        }),
      ),
      http.get('/assets/theme-conf.js', () =>
        HttpResponse.json({
          overriding: [
            {
              parent: 'theme-open-ent',
              child: 'cg77',
              skins: ['default', 'dyslexic'],
              help: '/help-2d',
              bootstrapVersion: 'ode-bootstrap-one',
              edumedia: {
                uri: 'https://www.edumedia-sciences.com',
                pattern: 'uai-token-hash-[[uai]]',
                ignoreSubjects: ['n-92', 'n-93'],
              },
              uiOverrides,
              ...platform,
            },
          ],
        }),
      ),
    ],
  };
}

const meta: Meta<typeof Layout> = {
  title: 'Layout/Layout',
  component: Layout,
  args: {
    children: <div className="p-24">Page content</div>,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Legacy portal layout: renders the header, main content area, cookies banner and toaster. Which header it renders is driven by the `uiOverrides` mechanism from the platform theme-conf — see the `HeaderV2` story.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Layout>;

/**
 * Default legacy header (`components/Layout/components/Header`).
 */
export const Default: Story = {};

/**
 * `theme-conf.js` registers `uiOverrides: { 'layout.header': { variant: 'v2' } }`
 * on the matching platform entry: `Layout` switches to the new Header
 * (`modules/homepage/components/Header`) and mounts the Notifications overlay
 * behind the bell icon — click it to open the panel.
 */
export const HeaderV2: Story = {
  parameters: {
    msw: {
      handlers: {
        ...mockThemeConfWithUiOverrides({
          'layout.header': { variant: 'v2' },
        }),
        ...notificationsHandlers,
      },
    },
    docs: {
      description: {
        story:
          'The header, the Notifications panel and its modals (filter, report) always render in their own `edifice2d` theme, so the theme toolbar does not change their look. The panel uses the real `NotificationListContainer` (list content mocked by `notificationsHandlers`): open a notification options menu to report it.',
      },
    },
  },
};

/**
 * Same as `HeaderV2`, with a platform theme imposed through
 * `uiOverrides: { 'layout.header': { variant: 'v2', theme: 'crna' } }`:
 * the header, the Notifications panel and its modals (filter, report) take that theme
 * instead of edifice2d.
 */
export const HeaderV2WithProductOverride: Story = {
  parameters: {
    msw: {
      handlers: {
        ...mockThemeConfWithUiOverrides({
          'layout.header': { variant: 'v2', theme: 'crna' },
        }),
        ...notificationsHandlers,
      },
    },
    docs: {
      description: {
        story:
          'The `theme` of the `layout.header` override (here `crna`) is applied to the header, the Notifications panel and its modals (filter, report).',
      },
    },
  },
};

/**
 * Same as `HeaderV2`, on a platform declaring `designSystemTheme: 'ent77'`
 * in its theme-conf entry, without any `layout.header` theme: the header,
 * the Notifications panel and its modals (filter, report) follow the
 * platform theme (see `useHeaderTheme`).
 */
export const HeaderV2WithPlatformTheme: Story = {
  parameters: {
    msw: {
      handlers: {
        ...mockThemeConfWithUiOverrides(
          { 'layout.header': { variant: 'v2' } },
          { designSystemTheme: 'ent77' },
        ),
        ...notificationsHandlers,
      },
    },
    docs: {
      description: {
        story:
          'The platform `designSystemTheme` (here `ent77`) is applied to the header, the Notifications panel and its modals (filter, report) when the `layout.header` override sets no `theme`. An override `theme` would still take precedence.',
      },
    },
  },
};

/**
 * `theme-conf.js` registers `uiOverrides: { 'layout.helpzone': 'edifice-in-product' }`
 * on the matching platform entry: `Layout` switches from the legacy raw
 * Zendesk widget (no visible custom UI) to the new `HelpZone` badge — same
 * `useUiOverride` rollout mechanism as `HeaderV2` above. `useZendeskGuide`
 * itself is mocked globally (`help: zendeskGuideHandlers` in `preview.tsx`),
 * so both paths exercise the real hook.
 */
export const HelpZoneEdificeInProduct: Story = {
  parameters: {
    msw: {
      handlers: mockThemeConfWithUiOverrides({
        'layout.helpzone': 'edifice-in-product',
      }),
    },
  },
};
