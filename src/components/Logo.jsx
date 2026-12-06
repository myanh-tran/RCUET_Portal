export function Logo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-teal-700 dark:fill-teal-500" />
      <path
        d="M9 23V9h8.2a4.2 4.2 0 0 1 0 8.4H13.2"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M14 17.4 21.5 23" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="23.5" cy="9.2" r="1.7" className="fill-amber-300" />
    </svg>
  );
}
