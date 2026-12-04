import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodSerene = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
    aria-labelledby={titleId}
    {...props}
  >
    {title ? <title id={titleId}>{title}</title> : null}
    <path
      fill="#46BFAF"
      d="M6.032 4.968q4.648-2.71 12.922-1.688 4.29.563 5.005 1.28.102.152-.05.255-1.941 1.022-3.32 2.787-1.38 1.764-1.992 3.375-.613 1.612-1.66 3.376t-2.375 2.685q-3.525 2.455-9.755.102-1.686 1.944-2.912 4.5-.306.615-1.2.18t-.638-.998q1.124-2.557 3.294-4.935 2.17-2.379 4.494-3.913a60 60 0 0 1 4.494-2.71q2.171-1.177 3.6-1.74l1.38-.511q-.357 0-1.047.025t-2.656.358-3.78.971T5.7 10.517a19 19 0 0 0-4.112 3.605q-.562-6.188 4.443-9.155z"
    />
  </svg>
);
export default SvgIconMoodSerene;
