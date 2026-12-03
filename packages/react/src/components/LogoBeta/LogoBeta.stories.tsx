import type { Meta, StoryObj } from '@storybook/react-vite';
import LogoBeta from './LogoBeta';

const meta: Meta<typeof LogoBeta> = {
  title: 'Layout/LogoBeta',
  component: LogoBeta,
  args: {
    // Relative: Storybook is deployed under a sub-path on GitHub Pages.
    src: './assets/img/illustrations/logo.png',
    is1d: false,
    translate: 'Retour accueil',
  },
  argTypes: {
    src: {
      control: 'text',
      description: 'URL of the platform logo image.',
    },
    is1d: {
      control: 'boolean',
      description:
        'First degree (école) platform: only changes the image alternative text ("logo ONE" instead of "logo NEO").',
    },
    translate: {
      control: 'text',
      description: 'Accessible label of the link back to the home page.',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Variant of `Logo` that stays visible at every breakpoint (no `d-none d-md-block`). Same markup otherwise: a link back to the timeline wrapping the platform logo.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof LogoBeta>;

export const Default: Story = {};

/**
 * Unlike `Logo`, the logo remains displayed on mobile.
 */
export const Mobile: Story = {
  globals: {
    viewport: { value: 'mobile' },
  },
};
