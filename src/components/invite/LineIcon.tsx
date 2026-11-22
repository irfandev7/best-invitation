/** Small line icons for the guest page (drawn in the current text colour). */
export type LineIconName = "pin" | "calendar" | "phone" | "hanger" | "music" | "musicOff" | "sparkle" | "letter" | "lock" | "hands";

const PATHS: Record<LineIconName, React.ReactNode> = {
  pin: (
    <>
      <path d="M12 21s-6.5-6.1-6.5-11.2A6.5 6.5 0 0 1 12 3.3a6.5 6.5 0 0 1 6.5 6.5C18.5 14.9 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.8h17M8 3v4M16 3v4" />
      <path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01" strokeWidth="2.6" />
    </>
  ),
  phone: <path d="M5 4.5h3.2l1.6 4-2 1.3a10.5 10.5 0 0 0 6.4 6.4l1.3-2 4 1.6V19a1.6 1.6 0 0 1-1.7 1.6C10.6 20 4 13.4 3.4 6.2A1.6 1.6 0 0 1 5 4.5Z" />,
  hanger: (
    <>
      <path d="M12 8.2V7a2 2 0 1 1 2 2c-1 0-2 .7-2 1.6" />
      <path d="M12 10.6 3.4 16.4a1.4 1.4 0 0 0 .8 2.6h15.6a1.4 1.4 0 0 0 .8-2.6L12 10.6Z" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V5.5l11-2.2v12" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="15.3" r="2.5" />
      <path d="M9 9.5l11-2.2" />
    </>
  ),
  musicOff: (
    <>
      <path d="M9 17.5V9.6M9 5.5l11-2.2v9" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <path d="M3 3l18 18" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6L12 3Z" />
      <path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" />
    </>
  ),
  letter: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="m3.5 7 8.5 6.2L20.5 7" />
      <path d="M12 3.8c-.9-1.2-3-.9-3 .7 0 1.2 1.6 2.2 3 3.2 1.4-1 3-2 3-3.2 0-1.6-2.1-1.9-3-.7Z" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.2" r="1.4" />
      <path d="M12 16.6v1.8" />
    </>
  ),
  hands: (
    <>
      <path d="M11 21v-5.5L7.4 11a1.4 1.4 0 0 1 2.2-1.7L11 11V5.2a1.3 1.3 0 0 1 2.6 0" />
      <path d="M13 21v-5.5l3.6-4.5a1.4 1.4 0 0 0-2.2-1.7L13 11" />
      <path d="M7.5 21c-1.6-1.6-3-3.6-3-6.5V9.8a1.3 1.3 0 0 1 2.6 0V12M16.5 21c1.6-1.6 3-3.6 3-6.5V9.8a1.3 1.3 0 0 0-2.6 0V12" />
    </>
  ),
};

export function LineIcon({ name, className = "h-4 w-4" }: { name: LineIconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 text-[var(--icon,currentColor)] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
