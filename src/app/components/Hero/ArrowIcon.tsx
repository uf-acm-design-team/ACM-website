// The short ↗ "opens elsewhere" arrow used on the hero buttons and the navbar links.
export default function ArrowIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M4 10L10 4M5 4h5v5" />
    </svg>
  );
}
