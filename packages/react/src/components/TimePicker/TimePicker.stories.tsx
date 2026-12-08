import { useState } from 'react';

import { Meta, StoryObj } from '@storybook/react-vite';

import TimePicker from './TimePicker';

const meta: Meta<typeof TimePicker> = {
  title: 'Forms/TimePicker',
  component: TimePicker,
  decorators: [
    // Vertical room so the time popup is fully visible in the story canvas.
    (Story) => (
      <div style={{ margin: '200px 0' }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    value: {
      control: { type: 'text' },
      description:
        "Selected time as a 24-hour 'HH:mm' string (like a native time input)",
    },
    minuteStep: {
      control: { type: 'select' },
      options: [1, 5, 10, 15, 30],
      description: 'Interval between minutes displayed in the dropdown',
    },
    disabled: {
      control: { type: 'boolean' },
      description:
        'Disables the input and prevents the time popup from opening',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'TimePicker component for selecting hours and minutes. Empty by default, no bound checking: validation is left to the consumer. Simple interface with value and onChange props.',
      },
    },
  },
} as Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof TimePicker>;

export const Default: Story = {
  args: {
    value: undefined,
    minuteStep: 1,
    placeholder: 'hh:mm',
    disabled: false,
    onChange: (time) => {
      console.log('Selected time:', time);
    },
  },
  render: (args) => {
    const [time, setTime] = useState<string | undefined>(args.value);
    return (
      <TimePicker
        value={time}
        minuteStep={args.minuteStep}
        placeholder={args.placeholder}
        disabled={args.disabled}
        data-testid="time-picker-default"
        onChange={(newTime) => {
          setTime(newTime);
          args.onChange?.(newTime);
        }}
      />
    );
  },
};

export const WithMinuteStep: Story = {
  args: {
    ...Default.args,
    minuteStep: 15,
  },
  render: Default.render,
};

export const Disabled: Story = {
  args: {
    value: '09:30',
    disabled: true,
  },
  render: (args) => (
    <TimePicker
      value={args.value}
      disabled={args.disabled}
      data-testid="time-picker-disabled"
    />
  ),
};
