import { mockMessages } from '@edifice.io/config';
import { Meta, StoryObj } from '@storybook/react-vite';
import MessageFlashHistory from './MessageFlashHistory';

const meta: Meta<typeof MessageFlashHistory> = {
  title: 'Modules/Homepage/MessageFlashHistory',
  component: MessageFlashHistory,
  decorators: [
    (Story) => <div style={{ width: 420, height: 600 }}>{Story()}</div>,
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Read-only history of the flash messages of the user, read ones included, laid out like the notifications panel. `MessageFlashHistoryContainer` loads the messages.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MessageFlashHistory>;

export const Default: Story = {
  args: { messages: mockMessages, onClose: () => {} },
};

export const Loading: Story = {
  args: { isLoading: true, onClose: () => {} },
};

export const Empty: Story = {
  args: { messages: [], onClose: () => {} },
};
