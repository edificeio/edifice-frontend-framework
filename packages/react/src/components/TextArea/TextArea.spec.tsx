import { useState } from 'react';

import { render, screen } from '~/setup';
import { FormControl } from '../Form';
import TextArea from './TextArea';

describe('TextArea', () => {
  it('renders a textarea wired to the FormControl id', () => {
    render(
      <FormControl id="bio">
        <TextArea size="md" placeholder="About you" />
      </FormControl>,
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('id', 'bio');
    expect(textarea).toHaveAttribute('placeholder', 'About you');
  });

  it('calls onChange with the native event and updates its value', async () => {
    const handleChange = vi.fn();
    const { user } = render(
      <FormControl id="bio">
        <TextArea size="md" onChange={handleChange} />
      </FormControl>,
    );

    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'hey');

    expect(handleChange).toHaveBeenCalledTimes(3);
    expect(textarea).toHaveValue('hey');
  });

  it('is disabled when the disabled prop is set', () => {
    render(
      <FormControl id="bio">
        <TextArea size="md" disabled />
      </FormControl>,
    );

    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('applies size, status, className and style to the wrapper', () => {
    render(
      <FormControl id="bio" status="invalid">
        <TextArea size="lg" className="custom" style={{ marginTop: '4px' }} />
      </FormControl>,
    );

    const textarea = screen.getByRole('textbox');
    const wrapper = textarea.parentElement;
    expect(textarea).toHaveClass('textarea__field');
    expect(wrapper).toHaveClass('textarea', 'textarea--lg');
    expect(wrapper).toHaveClass('textarea--invalid', 'custom');
    expect(wrapper).toHaveStyle({ marginTop: '4px' });
    expect(textarea).not.toHaveAttribute('style');
  });

  it('sets aria-invalid only when the FormControl status is invalid', () => {
    const { rerender } = render(
      <FormControl id="bio" status="invalid">
        <TextArea size="md" />
      </FormControl>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');

    rerender(
      <FormControl id="bio" status="valid">
        <TextArea size="md" />
      </FormControl>,
    );
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('shows a character counter with the max length when showCounter is set', () => {
    render(
      <FormControl id="bio">
        <TextArea size="md" showCounter maxLength={20} defaultValue="abc" />
      </FormControl>,
    );

    expect(screen.getByText('3/20')).toBeInTheDocument();
  });

  it('shows only the current length when maxLength is not set', () => {
    render(
      <FormControl id="bio">
        <TextArea size="md" showCounter defaultValue="abc" />
      </FormControl>,
    );

    expect(screen.getByText('3')).toHaveClass('text-counter');
  });

  it('does not show a counter when showCounter is not set', () => {
    const { container } = render(
      <FormControl id="bio">
        <TextArea size="md" maxLength={20} defaultValue="abc" />
      </FormControl>,
    );

    expect(container.querySelector('.text-counter')).not.toBeInTheDocument();
  });

  it('keeps the counter visible when the field has a status', () => {
    render(
      <FormControl id="bio" status="invalid">
        <TextArea size="md" showCounter maxLength={20} defaultValue="abc" />
      </FormControl>,
    );

    expect(screen.getByText('3/20')).toBeInTheDocument();
  });

  it('flags the counter when the max length is reached', async () => {
    const { user } = render(
      <FormControl id="bio">
        <TextArea size="md" showCounter maxLength={3} />
      </FormControl>,
    );

    await user.type(screen.getByRole('textbox'), 'abc');

    expect(screen.getByText('3/3')).toHaveClass('text-counter--max');
  });

  it('follows the value of a controlled textarea', async () => {
    const Controlled = () => {
      const [value, setValue] = useState('hi');
      return (
        <FormControl id="bio">
          <TextArea
            size="md"
            showCounter
            maxLength={10}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button type="button" onClick={() => setValue('')}>
            reset
          </button>
        </FormControl>
      );
    };
    const { user } = render(<Controlled />);

    expect(screen.getByText('2/10')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'reset' }));
    expect(screen.getByText('0/10')).toBeInTheDocument();
  });

  it('counts a value set imperatively through the ref', () => {
    render(
      <FormControl id="bio">
        <TextArea
          size="md"
          showCounter
          maxLength={10}
          ref={(node) => {
            if (node) node.value = 'hello';
          }}
        />
      </FormControl>,
    );

    expect(screen.getByText('5/10')).toBeInTheDocument();
  });
});
