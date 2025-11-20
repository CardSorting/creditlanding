export function ScrollProgress({ progress }: { progress: number }) {
  return (
    <div className="fixed top-0 left-0 w-full h-0.5 bg-white/5 z-[9999] pointer-events-none scroll-progress-container">
      <div 
        className="h-full bg-gradient-to-r from-accent via-accent-3 to-accent-2 shadow-[0_0_14px_rgba(124,231,198,0.4)] transition-[width] duration-100 will-change-[width] transform translate-z-0 relative overflow-hidden scroll-progress-bar" 
        style={{ width: `${progress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
}

