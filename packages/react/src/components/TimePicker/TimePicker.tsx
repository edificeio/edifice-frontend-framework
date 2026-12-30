import { TimePicker as AntTimePicker, GetRef } from 'antd';
import clsx from 'clsx';
import dayjs, { Dayjs } from 'dayjs';
import {
  forwardRef,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';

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
  // placeholder is excluded because it is always the 'HH:mm' format, matching the input mask.
  | 'onChange'
  | 'value'
  | 'defaultValue' // defaultValue is excluded by design choice to simplify the API (only controlled mode with value prop is supported)
  | 'onSelect'
  | 'placeholder'
> {
  /**
   * Selected time as a 24-hour 'HH:mm' string (e.g. '14:30'),
   * like the value of a native `<input type="time">`.
   * When undefined (or not a valid 'HH:mm' string), the field is empty (no default value).
   */
  value?: string;

  /**
   * Callback called when time changes, also while it is typed: with each valid
   * time the field displays (e.g. '09:01', then '09:15').
   * Receives a 24-hour 'HH:mm' string, or undefined when the value is cleared.
   */
  onChange?: (value?: string) => void;

  /**
   * Interval between minutes displayed in the dropdown.
   * @default 1
   */
  minuteStep?: number;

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
 * Wraps the time panel to adjust two Ant Design behaviors:
 *
 * - Focus: clicking a cell would move the focus from the input to the panel.
 * Preventing the mousedown default keeps it on the input, so the user can
 * keep typing and the field stays focused.
 *
 * - Hover preview: hovering a cell
 * would otherwise display that time (greyed) in the input. Ant Design has no
 * option for it. React computes mouseenter/mouseleave from the native
 * mouseout/mouseover events of the element left (possibly outside the panel,
 * e.g. the input), so those involving the panel are stopped at document
 * capture, before reaching React's root listener.
 * CSS :hover styles of the cells are not affected.
 */
const TimePanelWrapper = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isInPanel = (node: EventTarget | null) =>
      node instanceof Node && !!ref.current?.contains(node);
    const stop = (event: MouseEvent) => {
      if (isInPanel(event.target) || isInPanel(event.relatedTarget)) {
        event.stopPropagation();
      }
    };
    document.addEventListener('mouseover', stop, true);
    document.addEventListener('mouseout', stop, true);
    return () => {
      document.removeEventListener('mouseover', stop, true);
      document.removeEventListener('mouseout', stop, true);
    };
  }, []);

  return (
    <div ref={ref} onMouseDown={(event) => event.preventDefault()}>
      {children}
    </div>
  );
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
      onKeyDown,
      minuteStep = 1,
      disabled,
      className,
      ...htmlProps
    },
    ref,
  ) => {
    const pickerRef = useRef<GetRef<typeof AntTimePicker>>(null);

    // Keep exposing Ant Design's picker instance through the forwarded ref.
    useImperativeHandle(ref, () => pickerRef.current as any);

    // Ant Design's clear button prevents the mousedown default, so clicking it
    // never focuses the input. Focus it explicitly, like the Input component.
    // This native listener runs before Ant Design's onClear (React delegated
    // handler), which then closes the popup the focus may have opened.
    useEffect(() => {
      const root = pickerRef.current?.nativeElement;
      if (!root) return;
      const handleClick = (event: MouseEvent) => {
        if ((event.target as Element).closest('.ant-picker-clear')) {
          pickerRef.current?.focus();
        }
      };
      root.addEventListener('click', handleClick);
      return () => root.removeEventListener('click', handleClick);
    }, []);

    // Ant Design's onChange waits for the field to be left. onCalendarChange is
    // called with each valid time displayed, typed or picked: it gives the times,
    // and onChange is only used when the value is cleared.
    const handleCalendarChange = (time: Dayjs | Dayjs[] | null) => {
      if (time && !Array.isArray(time)) onChange?.(time.format(VALUE_FORMAT));
    };
    const handleChange = (time: Dayjs | null) => {
      if (!time) onChange?.(undefined);
    };

    const isOpenRef = useRef(false);
    const handleOpenChange = (isOpen: boolean) => {
      isOpenRef.current = isOpen;
    };

    // Escape closes the popup only, not also the modal the field may be in,
    // which listens to the key on the window.
    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === 'Escape' && isOpenRef.current) event.stopPropagation();
      onKeyDown?.(event);
    };

    const antProps = {
      value: toDayjs(value),
      onChange: handleChange,
      onCalendarChange: handleCalendarChange,
      onOpenChange: handleOpenChange,
      onKeyDown: handleKeyDown,
      // Mask mode: the ":" separator is inserted automatically, users only type digits.
      format: { format: VALUE_FORMAT, type: 'mask' as const },
      minuteStep: minuteStep as any, // Cast necessary because Ant Design types minuteStep as a union of divisors of 60.
      showSecond: false,
      // Selection is applied immediately, without an "OK" confirmation button.
      needConfirm: false,
      showNow: false,
      // Clock icon displayed on the left of the input instead of Ant Design's default right one.
      prefix: <IconClock width={20} height={20} />,
      suffixIcon: null,
      disabled,
      ref: pickerRef,
      ...htmlProps,
      // Same as the mask shown on focus. Set after htmlProps so it cannot be overridden.
      placeholder: VALUE_FORMAT,
      // 'time-picker' scopes the Edifice styles (see bootstrap _time-picker.scss).
      className: clsx('time-picker', className),
    };

    const setPopupContainer = (triggerNode: HTMLElement) => {
      return triggerNode.parentElement || document.body;
    };

    const renderPanel = (panel: ReactNode) => (
      <TimePanelWrapper>{panel}</TimePanelWrapper>
    );

    return (
      <AntTimePicker
        {...antProps}
        getPopupContainer={setPopupContainer}
        panelRender={renderPanel}
      />
    );
  },
);

TimePicker.displayName = 'TimePicker';

export default TimePicker;
