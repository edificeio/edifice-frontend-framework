import { createContext, useContext } from 'react';

import { FormControlProps } from './FormControl';

type Props = Omit<FormControlProps, 'className' | 'children'>;

export type FormContextProps = Props & {
  /**
   * DOM node where `FormText` renders its message, when the field provides
   * one (e.g. `TextArea` puts the message on the same line as its counter).
   */
  footerSlot?: HTMLElement | null;
  /**
   * Callback ref the field puts on its message slot.
   */
  setFooterSlot?: (node: HTMLElement | null) => void;
  /**
   * Ids of the `FormText` messages rendered in this FormControl, so the
   * field can reference them through `aria-describedby`.
   */
  messageIds?: string[];
  /**
   * Called by `FormText` to register its id; returns the cleanup.
   */
  registerMessage?: (messageId: string) => () => void;
};

export const Context = createContext<FormContextProps | null>(null!);

export const useFormControl = () => {
  const context = useContext(Context);
  if (!context) {
    throw new Error(`Cannot be rendered outside the FormControl component`);
  }
  return context;
};
