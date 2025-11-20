export function IconRuler({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-ruler ${className}`}>
      <path className="ruler-line-1" d="M3 8L21 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="ruler-line-2" d="M3 16L21 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="ruler-line-3" d="M3 12L21 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="ruler-marks" d="M6 4V20M9 4V20M12 4V20M15 4V20M18 4V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

