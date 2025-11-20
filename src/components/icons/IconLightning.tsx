export function IconLightning({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-lightning ${className}`}>
      <path className="lightning-bolt" d="M13 2L4 14H12L11 22L20 10H12L13 2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}

