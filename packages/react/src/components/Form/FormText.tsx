import { ReactNode, useId, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

import clsx from 'clsx';

import { IconError, IconSuccessOutline } from '../../modules/icons/components';
import { useFormControl } from './FormContext';

const FormText = ({ children }: { children: ReactNode }) => {
  const { id, status, footerSlot, registerMessage } = useFormControl();
  const messageId = `${id}-message-${useId().replace(/:/g, '')}`;

  // Let the field reference this message through `aria-describedby`.
  useLayoutEffect(
    () => registerMessage?.(messageId),
    [registerMessage, messageId],
  );

  const classes = clsx('input-message', {
    'input-message--invalid': status === 'invalid',
    'input-message--valid': status === 'valid',
  });
  const Icon =
    status === 'invalid'
      ? IconError
      : status === 'valid'
        ? IconSuccessOutline
        : null;

  const content = (
    <p id={messageId} className={classes}>
      {Icon && <Icon className="input-message__icon" aria-hidden="true" />}
      {children}
    </p>
  );

  // When the field provides a slot (e.g. TextArea), render the message there
  // so it shares a line with the character counter, as in the design.
  return footerSlot ? createPortal(content, footerSlot) : content;
};

FormText.displayName = 'Text';

export default FormText;
