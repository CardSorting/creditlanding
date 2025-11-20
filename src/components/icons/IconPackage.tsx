export function IconPackage({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-package ${className}`}>
      <path className="package-box" d="M4 8L12 4L20 8V16L12 20L4 16V8Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      <path className="package-top" d="M4 8L12 12L20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="package-side" d="M12 4V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

