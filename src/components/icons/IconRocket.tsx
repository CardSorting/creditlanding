export function IconRocket({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-rocket ${className}`}>
      <path className="rocket-body" d="M12 2L15 7L20 8L15 9L12 14L9 9L4 8L9 7L12 2Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      <path className="rocket-trail" d="M12 14V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="rocket-wings" d="M8 18L12 14L16 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

