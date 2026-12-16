import { TimePicker as AntTimePicker } from 'antd';
import clsx from 'clsx';
import dayjs, { Dayjs } from 'dayjs';
import { forwardRef } from 'react';

import { IconClock } from '../../modules/icons/components';

/**
 * TimePicker component props
 *
 * Minimal interface that only exposes what is necessary.
 * Ant Design implementation is hidden and no Ant Design-specific props are exposed.
 * Standard HTML attributes are supported (passed through to the underlying input element).
 */
export interface TimePickerProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  // Excluded because they are redefined below with different signatures:
  // onSelect is excluded because it conflicts with Ant Design's own onSelect signature.
  'onChange' | 'value' | 'defaultValue' | 'onSelect' // defaultValue is excluded by design choice to simplify the API (only controlled mode with value prop is supported)
> {
  /**
   * Selected time as a 24-hour 'HH:mm' string (e.g. '14:30'),
   * like the value of a native `<input type="time">`.
   * When undefined (or not a valid 'HH:mm' string), the field is empty (no default value).
   */
  value?: string;

  /**
   * Callback called when time changes.
   * Receives a 24-hour 'HH:mm' string, or undefined when the value is cleared.
   */
  onChange?: (value?: string) => void;

  /**
   * Interval between minutes displayed in the dropdown.
   * @default 1
   */
  minuteStep?: number;

  /**
   * Placeholder displayed when no value is selected.
   */
  placeholder?: string;

  /**
   * Disables the input and prevents the time popup from opening.
   * @default false
   */
  disabled?: boolean;
}

const VALUE_FORMAT = 'HH:mm';
const VALUE_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Converts an 'HH:mm' string to a Dayjs instance (today's date, which is irrelevant).
 * Returns undefined for an empty or invalid string.
 */
const toDayjs = (value?: string): Dayjs | undefined => {
  const match = value ? VALUE_PATTERN.exec(value) : null;
  if (!match) return undefined;
  return dayjs()
    .hour(Number(match[1]))
    .minute(Number(match[2]))
    .second(0)
    .millisecond(0);
};

/**
 * TimePicker component
 *
 * Time picker component for selecting hours and minutes.
 * No bound checking is performed: validation is the consumer's responsibility.
 *
 * **Note:** This component uses Ant Design's TimePicker component internally.
 * Only the props defined in TimePickerProps are allowed to prevent
 * dependency on Ant Design-specific features. To replace the implementation,
 * modify the component body below.
 *
 * @example
 * ```tsx
 * <TimePicker
 *   value={time} // e.g. '14:30'
 *   onChange={(time) => setTime(time)} // receives 'HH:mm' or undefined
 *   minuteStep={5}
 * />
 * ```
 */
const TimePicker = forwardRef<HTMLElement, TimePickerProps>(
  (
    {
      value,
      onChange,
      minuteStep = 1,
      placeholder,
      disabled,
      className,
      ...htmlProps
    },
    ref,
  ) => {
    const handleChange = (time: Dayjs | null) => {
      onChange?.(time ? time.format(VALUE_FORMAT) : undefined);
    };

    const antProps = {
      value: toDayjs(value),
      onChange: handleChange,
      format: VALUE_FORMAT,
      minuteStep: minuteStep as any, // Cast necessary because Ant Design types minuteStep as a union of divisors of 60.
      showSecond: false,
      // Selection is applied immediately, without an "OK" confirmation button.
      needConfirm: false,
      showNow: false,
      // Clock icon displayed on the left of the input instead of Ant Design's default right one.
      prefix: <IconClock width={20} height={20} />,
      suffixIcon: null,
      placeholder,
      disabled,
      ref: ref as any, // Cast necessary because AntTimePicker expects a specific type, but our API exposes only HTMLElement to avoid dependency on Ant Design-specific features.
      ...htmlProps,
      // 'time-picker' scopes the Edifice styles (see bootstrap _time-picker.scss).
      className: clsx('time-picker', className),
    };

    const setPopupContainer = (triggerNode: HTMLElement) => {
      return triggerNode.parentElement || document.body;
    };

    return (
      <AntTimePicker {...antProps} getPopupContainer={setPopupContainer} />
    );
  },
);

TimePicker.displayName = 'TimePicker';

export default TimePicker;
