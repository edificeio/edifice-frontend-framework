import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodFocus = ({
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
      fill="#FF8D2E"
      d="M15.65 12q0 1.513-1.05 2.59-1.053 1.076-2.591 1.076-1.54 0-2.59-1.077A3.67 3.67 0 0 1 8.34 12q-.025-1.513 1.077-2.59 1.103-1.076 2.59-1.076 1.489 0 2.591 1.076T15.651 12m-3.642-7.794a7.63 7.63 0 0 0-3.925 1.05 7.64 7.64 0 0 0-2.82 2.847A7.9 7.9 0 0 0 4.21 12a7.26 7.26 0 0 0 1.051 3.898 8.2 8.2 0 0 0 2.821 2.845q1.744 1.05 3.925 1.051t3.899-1.05 2.821-2.846A6.97 6.97 0 0 0 19.78 12a8.3 8.3 0 0 0-1.05-3.897 7.4 7.4 0 0 0-2.822-2.846 7.67 7.67 0 0 0-3.9-1.051M22.987 12q0 3-1.463 5.513a10.95 10.95 0 0 1-4.001 4A10.7 10.7 0 0 1 12.008 23q-2.976 0-5.54-1.487t-3.977-4Q1.081 15 1.004 12T2.49 6.487q1.566-2.512 3.976-4Q8.88 1 12.007 1q3.13 0 5.516 1.487 2.385 1.488 4.001 4T22.987 12"
    />
  </svg>
);
export default SvgIconMoodFocus;
