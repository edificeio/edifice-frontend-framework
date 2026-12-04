import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconMoodDetermined = ({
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
      fill="#2A9CC8"
      d="M22.655 1.132q.418.285.33.792L19.86 20.778a.8.8 0 0 1-.396.55.73.73 0 0 1-.397.11.7.7 0 0 1-.285-.066l-5.568-2.288-2.97 3.63A.71.71 0 0 1 9.65 23a.7.7 0 0 1-.264-.044.74.74 0 0 1-.375-.286.95.95 0 0 1-.154-.462v-4.29l10.607-12.98L6.349 16.29l-4.864-2.002q-.44-.175-.484-.66-.022-.506.396-.726L21.818 1.11a.78.78 0 0 1 .837.022"
    />
  </svg>
);
export default SvgIconMoodDetermined;
