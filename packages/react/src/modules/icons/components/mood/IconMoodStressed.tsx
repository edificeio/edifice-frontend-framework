import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodStressed = ({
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
      fill="#E13A3A"
      d="M12 1 7.47 7.47 4.884 3.589C4.029 5.09 1 8.764 1 12.647 1 18.367 6.28 23 12 23s11-4.633 11-10.353c0-3.883-3.029-7.558-3.883-9.059L16.53 7.471zm0 10.353s4.53 3.468 4.53 6.47c0 1.295-1.942 2.589-4.53 2.589s-4.53-1.294-4.53-2.588c0-2.899 4.53-6.47 4.53-6.47"
    />
  </svg>
);
export default SvgIconMoodStressed;
