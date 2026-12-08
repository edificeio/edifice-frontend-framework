import { render, screen } from '~/setup';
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

  it('displays the placeholder', () => {
    render(<TimePicker placeholder="hh:mm" data-testid="time-picker" />);

    expect(screen.getByTestId('time-picker')).toHaveAttribute(
      'placeholder',
      'hh:mm',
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

  it('calls onChange with an HH:mm string when a time is typed and confirmed', async () => {
    const onChange = vi.fn();
    const { user } = render(
      <TimePicker onChange={onChange} data-testid="time-picker" />,
    );

    const input = screen.getByTestId('time-picker');
    await user.click(input);
    await user.type(input, '10:45{Enter}');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('10:45');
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
