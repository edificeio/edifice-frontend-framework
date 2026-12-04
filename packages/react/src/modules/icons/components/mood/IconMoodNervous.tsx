import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodNervous = ({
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
      d="M18.255 6.328q.258.285.103.62l-7.802 16.69A.62.62 0 0 1 9.96 24q-.051 0-.206-.026a.66.66 0 0 1-.361-.284.52.52 0 0 1-.078-.413l2.842-11.652-5.84 1.447a.44.44 0 0 1-.18.026.6.6 0 0 1-.44-.18.5.5 0 0 1-.18-.543L8.41.465a.57.57 0 0 1 .232-.336Q8.823 0 9.031 0h4.728q.284 0 .465.18.181.182.18.44a.9.9 0 0 1-.05.258l-2.481 6.666 5.71-1.395a.6.6 0 0 1 .18-.052q.284 0 .492.231"
    />
  </svg>
);
export default SvgIconMoodNervous;
