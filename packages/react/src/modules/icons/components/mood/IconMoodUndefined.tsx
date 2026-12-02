import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodUndefined = ({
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
      fill="#949494"
      d="M1 12.024Q1 7.48 4.24 4.24T12.023 1t7.76 3.24T23 12.023t-3.215 7.76Q16.57 23 12.025 23q-4.546 0-7.786-3.215T1 12.025m2.78-.653q-.217 3.046 1.524 5.44L16.812 5.303q-2.395-1.764-5.44-1.523T6.174 6.173Q4.022 8.325 3.78 11.371m3.457 7.374q2.394 1.766 5.416 1.523 3.022-.24 5.198-2.417 2.176-2.175 2.418-5.198.24-3.022-1.524-5.416z"
    />
  </svg>
);
export default SvgIconMoodUndefined;
