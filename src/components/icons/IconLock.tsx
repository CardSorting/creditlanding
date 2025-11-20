export function IconLock({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-lock ${className}`}>
      <rect className="lock-body" x="6" y="10" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="lock-shackle" d="M8 10V7C8 4.5 9.5 3 12 3C14.5 3 16 4.5 16 7V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle className="lock-keyhole" cx="12" cy="15" r="1.5" fill="currentColor"/>
    </svg>
  );
}

