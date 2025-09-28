import type { SVGProps } from 'react';

export function ScholixLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M12 14.24c-1.425 0-2.6-1.12-2.6-2.5 0-1.38 1.175-2.5 2.6-2.5.901 0 1.686.46 2.155 1.161" />
      <path d="M12 9.74c1.425 0 2.6 1.12 2.6 2.5 0 1.38-1.175 2.5-2.6 2.5-.901 0-1.686-.46-2.155-1.161" />
    </svg>
  );
}
