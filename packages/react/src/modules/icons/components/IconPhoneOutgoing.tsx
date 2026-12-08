import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const SvgIconPhoneOutgoing = ({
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
      fill="currentColor"
      d="M22 7V2h-5a1 1 0 1 1 0-2h6a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0"
    />
    <path
      fill="currentColor"
      d="M22.293.293a1 1 0 1 1 1.414 1.414l-7 7a1 1 0 1 1-1.414-1.414z"
    />
    <path
      fill="currentColor"
      d="M7.11 1a3 3 0 0 1 2.94 2.312l.05.268.001.009c.117.884.333 1.754.645 2.59l.068.203a3 3 0 0 1-.743 2.96l-.004.006-.716.714a15 15 0 0 0 4.586 4.585l.72-.718a3 3 0 0 1 3.162-.676c.836.312 1.706.529 2.592.645l.008.001A3 3 0 0 1 23 16.92v2.997a3 3 0 0 1-3.269 3l-.019-.002a20.8 20.8 0 0 1-9.065-3.225 20.5 20.5 0 0 1-6.3-6.302 20.8 20.8 0 0 1-3.22-9.101l-.002-.016A3 3 0 0 1 4.109 1zm-3 2a1 1 0 0 0-.995 1.074l.066.549a18.8 18.8 0 0 0 2.555 7.215l.293.469.005.006a18.5 18.5 0 0 0 5.692 5.693l.008.005a18.8 18.8 0 0 0 8.179 2.913 1 1 0 0 0 .763-.26 1 1 0 0 0 .324-.74v-3.029a1 1 0 0 0-.851-1.014 14 14 0 0 1-3.028-.754l-.003-.001a1 1 0 0 0-1.055.225l-1.266 1.266c-.318.318-.81.385-1.202.162a17 17 0 0 1-6.375-6.375 1 1 0 0 1 .163-1.201l1.265-1.267a1 1 0 0 0 .226-1.054l-.001-.002a13.8 13.8 0 0 1-.753-3.02l-.017-.09A1 1 0 0 0 7.12 3z"
    />
  </svg>
);
export default SvgIconPhoneOutgoing;
