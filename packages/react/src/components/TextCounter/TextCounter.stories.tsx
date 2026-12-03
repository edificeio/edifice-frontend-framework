import type { Meta, StoryObj } from '@storybook/react-vite';
import TextCounter from './TextCounter';

const meta: Meta<typeof TextCounter> = {
  title: 'Forms/TextCounter',
  component: TextCounter,
  args: {
    currentLength: 42,
    maxLength: 160,
  },
  argTypes: {
    currentLength: {
      control: { type: 'number', min: 0 },
      description: 'Current number of characters in the field.',
    },
    maxLength: {
      control: { type: 'number', min: 0 },
      description: 'Maximum number of characters allowed in the field.',
    },
  },
  // The counter is designed to overlap the bottom-right corner of a text field
  // (`float-end mt-n32`): give it room above so it is not clipped.
  decorators: [
    (Story) => (
      <div style={{ width: 320, paddingTop: 32 }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Character counter displayed in the bottom-right corner of a text field (used by `TextArea` with `showCounter`). It turns to the danger color when the maximum length is reached.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof TextCounter>;

export const Default: Story = {};

/**
 * Maximum length reached: the counter switches to the danger color.
 */
export const LimitReached: Story = {
  args: {
    currentLength: 160,
    maxLength: 160,
  },
};
