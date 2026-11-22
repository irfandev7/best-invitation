"use client";

import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from "react";

/** Simple line icons (inherit text colour). */
const paths: Record<string, ReactNode> = {
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </>
  ),
  phone: <path d="M6.6 3h2.6l1.5 4.2-2 1.4a12 12 0 0 0 6.7 6.7l1.4-2 4.2 1.5v2.6A2.6 2.6 0 0 1 18.4 20 15.4 15.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3Z" />,
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 9-9M17 6l3 3M15 8l2 2" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
};

export type IconName = "email" | "lock" | "user" | "phone" | "key";

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name]}
    </svg>
  );
}

type Props = InputHTMLAttributes<HTMLInputElement> & {
  icon: IconName;
  /** Extra classes for the wrapper. */
  wrapClassName?: string;
  /** Labels for the show/hide button (password fields). */
  showLabel?: string;
  hideLabel?: string;
};

/**
 * Text input with a leading icon. Password fields get a show/hide toggle.
 * Uses logical (start/end) positioning so it mirrors correctly in Urdu (RTL).
 */
export const IconInput = forwardRef<HTMLInputElement, Props>(function IconInput(
  { icon, type = "text", className = "", wrapClassName = "", showLabel = "Show password", hideLabel = "Hide password", ...rest },
  ref,
) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    // The wrapper follows the input direction so the icon sits on the same side as its padding.
    <div dir={rest.dir} className={`group relative ${wrapClassName}`}>
      <span className="pointer-events-none absolute inset-y-0 start-0 flex w-11 items-center justify-center text-white/40 transition group-focus-within:text-gold">
        <Icon name={icon} />
      </span>
      <input ref={ref} type={isPassword && show ? "text" : type} className={`input !ps-11 ${isPassword ? "!pe-11" : ""} ${className}`} {...rest} />
      {isPassword ? (
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? hideLabel : showLabel}
          title={show ? hideLabel : showLabel}
          className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-white/40 transition hover:text-gold"
        >
          <Icon name={show ? "eyeOff" : "eye"} />
        </button>
      ) : null}
    </div>
  );
});
