export function IconTrophy({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-trophy ${className}`}>
      <path className="trophy-cup" d="M6 3H18V7C18 9.5 16.5 11.5 14.5 12C14.5 13.5 14.5 15 12 15C9.5 15 9.5 13.5 9.5 12C7.5 11.5 6 9.5 6 7V3Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="trophy-rim" d="M6 7H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="trophy-base" d="M9 15V19H15V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="trophy-handle" d="M12 19V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

