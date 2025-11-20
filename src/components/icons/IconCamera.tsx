export function IconCamera({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-camera ${className}`}>
      <rect className="camera-body" x="3" y="6" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <circle className="camera-lens" cx="10" cy="11" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="camera-flash" d="M7 6L6 4H4V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

