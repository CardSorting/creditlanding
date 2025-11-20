export function IconStar({ className = "", size = 20, filled = false }: { className?: string; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-star ${className}`}>
      {filled ? (
        <path className="star-path" d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
      ) : (
        <path className="star-path" d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      )}
    </svg>
  );
}

