export function IconX({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-x ${className}`}>
      <path className="x-line-1" d="M4 4L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path className="x-line-2" d="M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

