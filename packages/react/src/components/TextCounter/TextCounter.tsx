import clsx from 'clsx';

export interface TextcounterProps {
  /**
   * The current number of characters in the text input
   */
  currentLength: number;
  /**
   * The maximum number of characters allowed in the text input.
   * When omitted, only the current length is displayed.
   */
  maxLength?: number;
  /**
   * Id of the counter, so the field can reference it through
   * `aria-describedby`
   */
  id?: string;
}

const Textcounter = ({ currentLength, maxLength, id }: TextcounterProps) => {
  const hasMax = maxLength !== undefined;
  const isMax = hasMax && currentLength >= maxLength;
  const text = hasMax ? `${currentLength}/${maxLength}` : `${currentLength}`;

  return (
    <>
      <span
        id={id}
        className={clsx('text-counter', {
          'text-counter--max': isMax,
        })}
      >
        {text}
      </span>
      {/* Announce the counter only once the limit is reached: announcing
          every keystroke would be too noisy, and further typing is silently
          ignored by the browser. */}
      <span className="text-counter-live" aria-live="polite">
        {isMax ? text : ''}
      </span>
    </>
  );
};

Textcounter.displayName = 'Textcounter';

export default Textcounter;
