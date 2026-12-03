import type { Meta, StoryObj } from '@storybook/react-vite';
import Logo from './Logo';

const meta: Meta<typeof Logo> = {
  title: 'Layout/Logo',
  component: Logo,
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
          'Platform logo used in the legacy portal header. It links back to the timeline (home page) and is hidden below the `md` breakpoint (`d-none d-md-block`); use `LogoBeta` when the logo must stay visible on small screens.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Logo>;

export const Default: Story = {};

/**
 * First degree platform: the alternative text becomes "logo ONE".
 */
export const FirstDegree: Story = {
  args: {
    is1d: true,
  },
};
