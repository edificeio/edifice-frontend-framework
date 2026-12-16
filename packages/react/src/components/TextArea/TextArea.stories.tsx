import { StoryFn, StoryObj } from '@storybook/react-vite';

import { Ref, useRef } from 'react';
import FormControl from '../Form/FormControl';
import FormText from '../Form/FormText';
import { Label } from '../Label';
import TextArea from './TextArea';
import { ButtonBeta } from '../ButtonBeta';

// More on default export: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Forms/TextArea',
  component: TextArea,
  argTypes: {
    size: {
      options: ['sm', 'md', 'lg'],
      control: { type: 'select' },
    },
    height: {
      table: { disable: true },
    },
    noValidationIcon: {
      table: { disable: true },
    },
  },
  args: {
    disabled: false,
    size: 'md',
    placeholder: 'Text Placeholder',
  },
  parameters: {
    docs: {
      description: {
        component:
          'TextArea component allows users to input multi-line text. It comes in three sizes (`sm`, `md`, `lg`) that drive its padding, font size and minimum height, and can be resized vertically. It integrates with `FormControl` for id, status, required and read-only states, and is meant to be composed with `Label` and `FormText`. The `height` and `noValidationIcon` props are deprecated and have no effect.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof TextArea>;

const Template: StoryFn<typeof TextArea> = (args) => {
  return (
    <FormControl id="example">
      <Label>Description</Label>
      <TextArea {...args} />
    </FormControl>
  );
};

export const Base: Story = {
  render: Template,

  args: {
    size: 'md',
    placeholder: 'Edifice',
  },
};

export const Small: Story = {
  render: Template,

  args: {
    size: 'sm',
    placeholder: 'Edifice',
  },

  parameters: {
    docs: {
      description: {
        story:
          'Smaller padding and font size, minimum height of 78px. Used when the information to fill is within a dense block.',
      },
    },
  },
};

export const Medium: Story = {
  render: Template,

  args: {
    size: 'md',
    placeholder: 'Edifice',
  },

  parameters: {
    docs: {
      description: {
        story: 'Default size, minimum height of 88px.',
      },
    },
  },
};

export const Large: Story = {
  render: Template,

  args: {
    size: 'lg',
    placeholder: 'Edifice',
  },

  parameters: {
    docs: {
      description: {
        story: 'Larger padding, minimum height of 96px.',
      },
    },
  },
};

export const TextAreaWithValue: Story = {
  render: Template,

  args: {
    defaultValue: 'This textArea has a value.',
  },

  parameters: {
    docs: {
      description: {
        story: 'When TextArea has a value, `border-color` changes.',
      },
    },
  },
};

export const TextAreaFocused: Story = {
  render: (args) => {
    const textAreaRef: Ref<HTMLTextAreaElement> = useRef(null);

    const handleFocus = () => {
      textAreaRef.current?.focus();
    };

    return (
      <FormControl id="example-3">
        <Label>Description</Label>
        <div className="d-flex align-items-start gap-8">
          <TextArea {...args} ref={textAreaRef} />
          <ButtonBeta type="button" variant="filled" onClick={handleFocus}>
            Focus
          </ButtonBeta>
        </div>
      </FormControl>
    );
  },

  parameters: {
    docs: {
      description: {
        story:
          'When TextArea is focused, `border-color` and focus ring change depending on the theme.',
      },
    },
  },
};

export const WithLabelAndMessage: Story = {
  render: (args) => {
    return (
      <FormControl id="example-label" isRequired>
        <Label>Text field title</Label>
        <TextArea {...args} />
        <FormText>Informative message</FormText>
      </FormControl>
    );
  },

  args: {
    showCounter: true,
    maxLength: 50,
  },

  parameters: {
    docs: {
      description: {
        story:
          'TextArea does not render its own label: compose it with `Label` and `FormText` inside a `FormControl`. Any `FormText` placed after the TextArea is rendered on the counter line (message on the left, counter on the right) and referenced by the field through `aria-describedby`, together with the counter.',
      },
    },
  },
};

export const ValidStatus: Story = {
  render: (args) => {
    return (
      <FormControl id="example-4" status="valid">
        <Label>Description</Label>
        <TextArea {...args} />
      </FormControl>
    );
  },

  parameters: {
    docs: {
      description: {
        story:
          "If textArea is valid (if condition met is true), we pass `status='valid'` through FormControl Component. The status is only conveyed by the border color: always pair it with a `FormText` message (icon + text) in real forms.",
      },
    },
  },
};

export const ValidStatusWithMessage: Story = {
  render: (args) => {
    return (
      <FormControl id="example-4" status="valid">
        <Label>Description</Label>
        <TextArea {...args} />
        <FormText>Informative message</FormText>
      </FormControl>
    );
  },

  parameters: {
    docs: {
      description: {
        story:
          "By passing `status='valid'` through FormControl Component, informative message will go green too :)",
      },
    },
  },
};

export const InvalidStatus: Story = {
  render: (args) => {
    return (
      <FormControl id="example-4" status="invalid">
        <Label>Description</Label>
        <TextArea {...args} />
      </FormControl>
    );
  },

  parameters: {
    docs: {
      description: {
        story:
          "If textarea is invalid (if condition met is false), we pass `status='invalid'` through FormControl Component. The field gets `aria-invalid`, but the error is only visible through the border color: always pair it with a `FormText` message (icon + text) in real forms.",
      },
    },
  },
};

export const InvalidStatusWithMessage: Story = {
  render: (args) => {
    return (
      <FormControl id="example-4" status="invalid">
        <Label>Description</Label>
        <TextArea {...args} showCounter maxLength={50} />
        <FormText>Informative message</FormText>
      </FormControl>
    );
  },

  parameters: {
    docs: {
      description: {
        story:
          "By passing `status='invalid'` through FormControl Component, informative message will go red too :( The character counter stays visible.",
      },
    },
  },
};

export const DisabledStatus: Story = {
  render: Template,

  args: {
    disabled: true,
    size: 'md',
    value: 'Hello',
    placeholder: 'Edifice',
  },
};

export const ReadOnly: Story = {
  render: (args) => {
    return (
      <FormControl id="example-readonly" isReadOnly>
        <Label>Description</Label>
        <TextArea {...args} />
      </FormControl>
    );
  },

  args: {
    defaultValue: 'This textArea is read-only.',
  },

  parameters: {
    docs: {
      description: {
        story:
          'When `isReadOnly` is set on FormControl, the field is displayed as plain text.',
      },
    },
  },
};

export const CharacterCount: Story = {
  render: Template,

  args: {
    size: 'md',
    placeholder: 'Enter text',
    showCounter: true,
    maxLength: 100,
  },

  parameters: {
    docs: {
      description: {
        story:
          'The TextArea component can display a character count when `showCounter` is enabled. Use `maxLength` to set the maximum number of characters allowed: the counter then shows `current/max`.',
      },
    },
  },
};

export const CharacterCountWithoutMaxLength: Story = {
  render: Template,

  args: {
    placeholder: 'Enter text',
    showCounter: true,
  },

  parameters: {
    docs: {
      description: {
        story:
          'Without `maxLength`, the counter only shows the current number of characters.',
      },
    },
  },
};

export const CharacterCountLimitReached: Story = {
  render: Template,

  args: {
    showCounter: true,
    maxLength: 26,
    defaultValue: 'abcdefghijklmnopqrstuvwxyz',
  },

  parameters: {
    docs: {
      description: {
        story:
          'When the maximum number of characters is reached, the counter turns bold and red.',
      },
    },
  },
};
