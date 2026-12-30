import { useState } from 'react';

import { fireEvent, render, screen, waitFor } from '~/setup';
import TimePicker from './TimePicker';

describe('TimePicker', () => {
  beforeAll(() => {
    // antd's TimePicker (rc-picker) relies on ResizeObserver, absent from jsdom.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  it('renders empty when no value is provided', () => {
    render(<TimePicker data-testid="time-picker" />);

    expect(screen.getByTestId('time-picker')).toHaveValue('');
  });

  it('renders empty when the value is not a valid HH:mm string', () => {
    render(<TimePicker value="25:99" data-testid="time-picker" />);

    expect(screen.getByTestId('time-picker')).toHaveValue('');
  });

  it('displays the given value with the default HH:mm format', () => {
    render(<TimePicker value="09:05" data-testid="time-picker" />);

    expect(screen.getByTestId('time-picker')).toHaveValue('09:05');
  });

  it('always uses HH:mm as placeholder', () => {
    render(<TimePicker data-testid="time-picker" />);

    expect(screen.getByTestId('time-picker')).toHaveAttribute(
      'placeholder',
      'HH:mm',
    );
  });

  it('adds the time-picker class to the root, merged with className', () => {
    const { container } = render(<TimePicker className="custom" />);

    expect(container.querySelector('.ant-picker')).toHaveClass(
      'time-picker',
      'custom',
    );
  });

  it('displays the clock icon on the left of the input only', () => {
    const { container } = render(<TimePicker data-testid="time-picker" />);

    expect(container.querySelector('.ant-picker-prefix svg')).not.toBeNull();
    expect(container.querySelector('.ant-picker-suffix svg')).toBeNull();
  });

  it('does not display a seconds column', async () => {
    const { user } = render(<TimePicker data-testid="time-picker" />);

    await user.click(screen.getByTestId('time-picker'));

    expect(
      document.querySelectorAll('.ant-picker-time-panel-column'),
    ).toHaveLength(2);
  });

  it('displays the HH:mm mask when the empty input is focused', async () => {
    const { user } = render(<TimePicker data-testid="time-picker" />);

    const input = screen.getByTestId('time-picker');
    expect(input).toHaveValue('');

    await user.click(input);

    expect(input).toHaveValue('HH:mm');
  });

  it('inserts the ":" separator automatically when only digits are typed', async () => {
    const onChange = vi.fn();
    const { user } = render(
      <TimePicker onChange={onChange} data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    await user.keyboard('1045{Enter}');

    expect(input).toHaveValue('10:45');
    expect(onChange).toHaveBeenLastCalledWith('10:45');
  });

  it('also accepts the ":" separator when typed', async () => {
    const onChange = vi.fn();
    const { user } = render(
      <TimePicker onChange={onChange} data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    await user.keyboard('10:45{Enter}');

    expect(onChange).toHaveBeenCalledWith('10:45');
  });

  it('calls onChange while typing, with each valid time displayed', async () => {
    const onChange = vi.fn();
    const { user } = render(
      <TimePicker onChange={onChange} data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    await user.keyboard('09');
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard('1');
    expect(input).toHaveValue('09:01');
    await user.keyboard('5');

    expect(input).toHaveFocus();
    expect(onChange.mock.calls).toStrictEqual([['09:01'], ['09:15']]);

    // Nothing more to tell once the field is left
    await user.tab();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('replaces the time when controlled', async () => {
    const Controlled = () => {
      const [time, setTime] = useState<string | undefined>('09:15');
      return (
        <>
          <TimePicker
            value={time}
            onChange={setTime}
            data-testid="time-picker"
          />
          <output>{time}</output>
        </>
      );
    };
    const { user } = render(<Controlled />);

    // With the keyboard: a click would select the minutes
    await user.tab();
    await user.keyboard('1420');

    expect(screen.getByTestId('time-picker')).toHaveValue('14:20');
    expect(screen.getByRole('status')).toHaveTextContent('14:20');
  });

  it('closes its popup only on Escape, then lets the key through', async () => {
    const onWindowKeyDown = vi.fn();
    const onKeyDown = vi.fn();
    window.addEventListener('keydown', onWindowKeyDown);
    const { user } = render(
      <TimePicker onKeyDown={onKeyDown} data-testid="time-picker" />,
    );

    await user.click(screen.getByTestId('time-picker'));
    await user.keyboard('{Escape}');
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onWindowKeyDown).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(
        document.querySelector(
          '.ant-picker-dropdown:not(.ant-picker-dropdown-hidden)',
        ),
      ).toBeNull(),
    );

    await user.keyboard('{Escape}');
    expect(onWindowKeyDown).toHaveBeenCalledTimes(1);
    window.removeEventListener('keydown', onWindowKeyDown);
  });

  it.each([
    ['incomplete', '10'],
    ['invalid', '2599'],
  ])('does not call onChange for an %s time', async (_, digits) => {
    const onChange = vi.fn();
    const { user } = render(
      <TimePicker onChange={onChange} data-testid="time-picker" />,
    );

    await user.click(screen.getByTestId('time-picker'));
    await user.keyboard(digits);
    await user.tab();

    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not display a footer (no "Now" nor "OK" button)', async () => {
    const { user } = render(<TimePicker data-testid="time-picker" />);

    await user.click(screen.getByTestId('time-picker'));

    expect(document.querySelector('.ant-picker-footer')).toBeNull();
  });

  it('applies a time picked in the panel without confirmation', async () => {
    const { user } = render(<TimePicker data-testid="time-picker" />);

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    const [hours, minutes] = document.querySelectorAll(
      '.ant-picker-time-panel-column',
    );
    await user.click(
      hours.querySelectorAll('.ant-picker-time-panel-cell-inner')[14],
    );
    await user.click(
      minutes.querySelectorAll('.ant-picker-time-panel-cell-inner')[30],
    );

    expect(input).toHaveValue('14:30');
  });

  it('keeps the focus on the input when a time is picked in the panel', async () => {
    const { user } = render(<TimePicker data-testid="time-picker" />);

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    const [hours] = document.querySelectorAll('.ant-picker-time-panel-column');
    await user.click(
      hours.querySelectorAll('.ant-picker-time-panel-cell-inner')[14],
    );

    expect(input).toHaveFocus();
  });

  it('does not preview a hovered time in the input', async () => {
    const { user } = render(
      <TimePicker value="09:00" data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    const [hours] = document.querySelectorAll('.ant-picker-time-panel-column');
    await user.hover(
      hours.querySelectorAll('.ant-picker-time-panel-cell-inner')[14],
    );

    expect(input).toHaveValue('09:00');
  });

  it('calls onChange with undefined when the value is cleared', async () => {
    const onChange = vi.fn();
    const { user, container } = render(
      <TimePicker
        value="09:00"
        onChange={onChange}
        data-testid="time-picker"
      />,
    );

    await user.hover(screen.getByTestId('time-picker'));
    await user.click(
      container.querySelector('.ant-picker-clear') as HTMLElement,
    );

    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('focuses the input when the clear button is clicked while unfocused', () => {
    const { container } = render(
      <TimePicker value="09:00" data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    expect(input).not.toHaveFocus();

    // fireEvent does not move the focus by itself (unlike user-event),
    // mirroring browsers where Ant Design prevents the mousedown default.
    fireEvent.click(container.querySelector('.ant-picker-clear') as Element);

    expect(input).toHaveFocus();
  });

  it('forwards the ref to the picker instance', () => {
    const ref = { current: null as any };
    render(<TimePicker ref={ref} data-testid="time-picker" />);

    ref.current.focus();

    expect(screen.getByTestId('time-picker')).toHaveFocus();
  });

  it('disables the input and does not open the popup when disabled', async () => {
    const onChange = vi.fn();
    const { user } = render(
      <TimePicker onChange={onChange} disabled data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    expect(input).toBeDisabled();

    await user.click(input);

    expect(
      document.querySelector('.ant-picker-time-panel'),
    ).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
