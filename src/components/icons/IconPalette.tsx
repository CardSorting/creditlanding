export function IconPalette({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-palette ${className}`}>
      <path className="palette-circle" d="M12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <circle className="palette-dot-1" cx="8" cy="10" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-2" cx="12" cy="8" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-3" cx="16" cy="10" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-4" cx="14" cy="14" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-5" cx="10" cy="16" r="1.5" fill="currentColor"/>
    </svg>
  );
}

