import React from 'react';

type SvgProps = React.SVGProps<SVGSVGElement>;

export function VismedAIChatTabIcon(props: SvgProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      {...props}
    >
      {/* Bold solid speech bubble in vivid Vismed highlight teal */}
      <path
        d="M5.5 4.5H15.5C17.43 4.5 19 6.07 19 8V14C19 15.93 17.43 17.5 15.5 17.5H8.2L4.1 20.8C3.52 21.26 2.67 20.85 2.67 20.11V17.15C2.25 16.53 2 15.79 2 15V8C2 6.07 3.57 4.5 5.5 4.5Z"
        fill="hsl(var(--highlight))"
      />
      {/* Crisp cutout chat typing dots */}
      <circle
        cx="6.8"
        cy="11"
        r="1.35"
        fill="hsl(var(--background))"
      />
      <circle
        cx="10.5"
        cy="11"
        r="1.35"
        fill="hsl(var(--background))"
      />
      <circle
        cx="14.2"
        cy="11"
        r="1.35"
        fill="hsl(var(--background))"
      />
      {/* High-contrast 4-point AI sparkle accent */}
      <path
        d="M19.5 1.2L20.45 3.95L23.2 4.9L20.45 5.85L19.5 8.6L18.55 5.85L15.8 4.9L18.55 3.95L19.5 1.2Z"
        fill="#FFFFFF"
        stroke="hsl(var(--background))"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckCircleIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="10"
        cy="10"
        r="7.5"
      />
      <path d="m7 10.2 2 2 4-4.2" />
    </svg>
  );
}

export function SendArrowIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 15.5V4.5" />
      <path d="m5.5 9 4.5-4.5L14.5 9" />
    </svg>
  );
}

export function PlusIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 4.5v11M4.5 10h11" />
    </svg>
  );
}

export function ChevronDownIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5.5 7.5 4.5 4.5 4.5-4.5" />
    </svg>
  );
}

export function ModelDiamondIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 1.5 14.5 8 8 14.5 1.5 8 8 1.5Zm0 3.2L4.7 8 8 11.3 11.3 8 8 4.7Z" />
    </svg>
  );
}

export function ResetIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 9.5a5.5 5.5 0 1 1 1.4 3.7" />
      <path d="M4.5 5.5v4h4" />
    </svg>
  );
}

export function ContextCardIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="4"
        width="14"
        height="12"
        rx="2"
      />
      <path d="M7 8h6M7 11.5h4" />
    </svg>
  );
}
