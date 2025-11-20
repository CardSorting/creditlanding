export function IconChat({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-chat ${className}`}>
      <path className="chat-bubble" d="M17 9C17 13 13.5 16 10 16L4 19L5 14C3 12.5 3 10 3 9C3 5 6.5 2 10 2C13.5 2 17 5 17 9Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      <circle className="chat-dot-1" cx="8" cy="9" r="1" fill="currentColor"/>
      <circle className="chat-dot-2" cx="12" cy="9" r="1" fill="currentColor"/>
    </svg>
  );
}

