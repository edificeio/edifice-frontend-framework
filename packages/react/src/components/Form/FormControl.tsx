import {
  forwardRef,
  ReactNode,
  Ref,
  useCallback,
  useMemo,
  useState,
} from 'react';

import { Context } from './FormContext';
import FormText from './FormText';
import { Input } from '../Input';
import { Label } from '../Label';

export interface FormControlProps extends React.ComponentPropsWithRef<'div'> {
  /**
   * For accessibility
   */
  id: string;
  /**
   * Is field optional ?
   */
  isOptional?: boolean;
  /**
   * Is field required ?
   */
  isRequired?: boolean;
  /**
   * Is field readonly ?
   */
  isReadOnly?: boolean;
  /**
   * Label, Input and Text
   */
  children: ReactNode;
  /**
   * Optional class for styling purpose
   */
  className?: string;
  /**
   * Status to handle Form Validation
   */
  status?: 'valid' | 'invalid';
}

/**
 * Form Control Component
 */

const Root = forwardRef(
  (
    {
      children,
      className,
      id,
      isOptional,
      isReadOnly,
      isRequired,
      status,
      ...restProps
    }: FormControlProps,
    ref?: Ref<HTMLDivElement>,
  ) => {
    // Slot provided by the field (e.g. TextArea) for `FormText` to render
    // into, and ids of the registered messages for `aria-describedby`.
    const [footerSlot, setFooterSlot] = useState<HTMLElement | null>(null);
    const [messageIds, setMessageIds] = useState<string[]>([]);

    const registerMessage = useCallback((messageId: string) => {
      setMessageIds((ids) => [...ids, messageId]);
      return () => setMessageIds((ids) => ids.filter((x) => x !== messageId));
    }, []);

    const values = useMemo(
      () => ({
        id,
        isOptional: isOptional!,
        isRequired: isRequired!,
        isReadOnly: isReadOnly!,
        status: status!,
        footerSlot,
        setFooterSlot,
        messageIds,
        registerMessage,
      }),
      [
        id,
        isOptional,
        isReadOnly,
        isRequired,
        status,
        footerSlot,
        messageIds,
        registerMessage,
      ],
    );

    return (
      <Context.Provider value={values}>
        <div ref={ref} className={className} {...restProps}>
          {children}
        </div>
      </Context.Provider>
    );
  },
);

const FormControl = Object.assign(Root, {
  Label,
  Input,
  Text: FormText,
});

Root.displayName = 'FormControl';

export default FormControl;
