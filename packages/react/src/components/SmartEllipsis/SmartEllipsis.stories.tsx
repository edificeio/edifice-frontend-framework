import type { Meta, StoryObj } from '@storybook/react-vite';
import SmartEllipsis from './SmartEllipsis';

const meta: Meta<typeof SmartEllipsis> = {
  title: 'Components/SmartEllipsis',
  component: SmartEllipsis,
  args: {
    text: 'Compte-rendu du conseil de classe du deuxième trimestre - version finale.pdf',
  },
  argTypes: {
    text: {
      control: 'text',
      description: 'Full text to display.',
    },
  },
  // The ellipsis only works when the span is a single-line, clipped block. The
  // component ships no style of its own: these rules mirror the ones scoped to
  // `.media-viewer .smart-ellipsis` in @edifice.io/bootstrap.
  decorators: [
    (Story) => (
      <div className="smart-ellipsis-demo" style={{ width: 240 }}>
        <style>
          {`.smart-ellipsis-demo .smart-ellipsis {
            display: inline-block;
            width: 100%;
            white-space: nowrap;
            overflow: hidden;
          }`}
        </style>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Displays a single-line text and, when it overflows its container, replaces the middle of the text with an ellipsis so that both the beginning and the end (e.g. a file extension) remain visible. The text is recomputed on window resize.\n\n⚠️ The component has no style of its own: it relies on `white-space: nowrap; overflow: hidden; display: inline-block` with a constrained width, currently only provided under `.media-viewer` in @edifice.io/bootstrap.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SmartEllipsis>;

/**
 * Long text truncated in the middle: the start and the extension stay visible.
 */
export const Default: Story = {};

/**
 * Text that fits the container is displayed untouched.
 */
export const ShortText: Story = {
  args: {
    text: 'Agenda.pdf',
  },
};
