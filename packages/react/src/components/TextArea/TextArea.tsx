import { forwardRef, Ref, useLayoutEffect, useRef, useState } from 'react';

import clsx from 'clsx';

import { Size } from '../../types';
import { useFormControl } from '../Form/FormContext';
import Textcounter from '../TextCounter/TextCounter';

export type OmitTextAreaProps =
  | 'disabled'
  | 'required'
  | 'size'
  | 'id'
  | 'readOnly';

export interface TextAreaProps extends Omit<
  React.ComponentPropsWithRef<'textarea'>,
  OmitTextAreaProps
> {
  /**
   * Control size of TextArea (padding, font size and minimum height)
   */
  size: Size;
  /**
   * @deprecated The height is now driven by `size` — this prop has no
   * effect and will be removed in a future major version.
   */
  height?: Size;
  /**
   * Change text of placeholder
   */
  placeholder?: string;
  /**
   * Disabled status
   */
  disabled?: boolean;
  /**
   * @deprecated Validation icons no longer render inside the field —
   * this prop has no effect and will be removed in a future major version.
   */
  noValidationIcon?: boolean;
  /**
   * Optional class for styling purpose, applied to the field wrapper
   */
  className?: string;
  /**
   * Show count of characters. Displays `current/max` when `maxLength` is
   * set, `current` otherwise.
   */
  showCounter?: boolean;
}

/**
 * TextArea Form Component
 */

const TextArea = forwardRef(
  (
    {
      placeholder,
      size = 'md',
      className,
      style,
      showCounter = false,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      height,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      noValidationIcon,
      ...restProps
    }: TextAreaProps,
    forwardedRef: Ref<HTMLTextAreaElement>,
  ) => {
    const { id, isRequired, isReadOnly, status, setFooterSlot, messageIds } =
      useFormControl();
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const [uncontrolledLength, setUncontrolledLength] = useState(
      restProps.defaultValue?.toString().length || 0,
    );

    // Uncontrolled consumers (e.g. react-hook-form's `register()`) set the
    // field's initial value imperatively through `ref`, bypassing the
    // `defaultValue` prop above and React's `onChange` — without this, the
    // counter stays stuck at 0 until the user types.
    useLayoutEffect(() => {
      if (textareaRef.current) {
        setUncontrolledLength(textareaRef.current.value.length);
      }
    }, []);

    // Controlled consumers drive the value: derive the length from it so the
    // counter follows programmatic updates too.
    const currentLength =
      restProps.value !== undefined
        ? restProps.value.toString().length
        : uncontrolledLength;

    const setRefs = (node: HTMLTextAreaElement | null) => {
      textareaRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        (
          forwardedRef as React.MutableRefObject<HTMLTextAreaElement | null>
        ).current = node;
      }
    };

    const wrapperClasses = clsx(
      'textarea',
      {
        'textarea--lg': size === 'lg',
        'textarea--sm': size === 'sm',
        'textarea--invalid': status === 'invalid',
        'textarea--valid': status === 'valid',
        'textarea--plaintext': isReadOnly,
      },
      className,
    );

    // Reference the FormText messages and the counter, on top of any
    // description the consumer already provides.
    const counterId = showCounter ? `${id}-counter` : undefined;
    const describedBy =
      [restProps['aria-describedby'], ...(messageIds ?? []), counterId]
        .filter(Boolean)
        .join(' ') || undefined;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setUncontrolledLength(e.target.value.length);
      restProps.onChange?.(e);
    };

    return (
      <>
        <div className={wrapperClasses} style={style}>
          <textarea
            ref={setRefs}
            id={id}
            className="textarea__field"
            placeholder={placeholder}
            required={isRequired}
            readOnly={isReadOnly}
            // Expose the error state to assistive technologies, not only
            // through the border color. Placed before the spread so a
            // consumer can still override it.
            aria-invalid={status === 'invalid' || undefined}
            {...restProps}
            aria-describedby={describedBy}
            onChange={handleChange}
          />
        </div>
        {/* Bottom line: FormText renders its message into the slot (see
            FormText), on the left of the counter. */}
        <div className="textarea-footer">
          <div ref={setFooterSlot} className="textarea-footer__message" />
          {showCounter && (
            <Textcounter
              id={counterId}
              currentLength={currentLength}
              maxLength={restProps.maxLength}
            />
          )}
        </div>
      </>
    );
  },
);

TextArea.displayName = 'TextArea';

export default TextArea;
