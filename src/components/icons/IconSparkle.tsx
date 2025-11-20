export function IconSparkle({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-sparkle ${className}`}>
      <path className="sparkle-main" d="M10 2L11.5 7.5L17 9L11.5 10.5L10 16L8.5 10.5L3 9L8.5 7.5L10 2Z" fill="currentColor" opacity="0.9"/>
      <path className="sparkle-small-1" d="M4 4L4.5 6L6 6.5L4.5 7L4 9L3.5 7L2 6.5L3.5 6L4 4Z" fill="currentColor" opacity="0.6"/>
      <path className="sparkle-small-2" d="M16 13L16.3 14L17 14.3L16.3 14.6L16 15.6L15.7 14.6L15 14.3L15.7 14L16 13Z" fill="currentColor" opacity="0.5"/>
    </svg>
  );
}

