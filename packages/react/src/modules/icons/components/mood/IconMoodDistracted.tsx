import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodDistracted = ({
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
      fill="#C232AA"
      d="M24 16.1q0 2.037-1.39 3.457T19.205 21H5.603q-2.309 0-3.967-1.672Q-.023 17.658 0 15.275q0-1.695.896-3.092.897-1.396 2.33-2.084a10 10 0 0 1-.022-.55q0-2.702 1.883-4.625T9.613 3q1.973 0 3.563 1.122a6.68 6.68 0 0 1 2.353 2.955 2.98 2.98 0 0 1 2.084-.802q1.322 0 2.263.962.94.96.94 2.313.001.96-.515 1.763 1.614.39 2.667 1.717 1.054 1.328 1.03 3.068z"
    />
  </svg>
);
export default SvgIconMoodDistracted;
