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
}

const Textcounter = ({ currentLength, maxLength }: TextcounterProps) => {
  const hasMax = maxLength !== undefined;

  return (
    <span
      className={clsx('text-counter', {
        'text-counter--max': hasMax && currentLength >= maxLength,
      })}
    >
      {hasMax ? `${currentLength}/${maxLength}` : `${currentLength}`}
    </span>
  );
};

Textcounter.displayName = 'Textcounter';

export default Textcounter;
