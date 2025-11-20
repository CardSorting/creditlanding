export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-bg z-[10000] flex items-center justify-center animate-[fadeOut_0.5s_cubic-bezier(0.25,0.46,0.45,0.94)_0.4s_forwards] will-change-[opacity,transform] backface-hidden transform translate-z-0 overflow-hidden loading-screen">
      <div className="text-center flex flex-col items-center gap-7 relative z-10 loading-content">
        <div className="loading-logo">
          <div className="logo-glyph" />
        </div>
        <div className="text-2xl font-bold bg-gradient-to-r from-accent via-accent-3 to-accent-2 bg-clip-text text-transparent bg-[length:200%_200%] tracking-[-0.5px] animate-[loadingTextGradient_3s_ease-in-out_infinite,loadingTextReveal_1s_cubic-bezier(0.34,1.56,0.64,1)_0.2s_both,loadingTextPulse_2s_ease-in-out_infinite] drop-shadow-[0_2px_16px_rgba(124,231,198,0.35)] relative transition-[filter] duration-300 hover:drop-shadow-[0_4px_28px_rgba(124,231,198,0.5)] loading-text">GALX</div>
        <div className="w-60 h-1.5 bg-white/10 rounded overflow-hidden relative shadow-[inset_0_2px_6px_rgba(0,0,0,0.18),0_0_24px_rgba(124,231,198,0.08)] transition-shadow duration-300 hover:shadow-[inset_0_2px_6px_rgba(0,0,0,0.18),0_0_32px_rgba(124,231,198,0.15)] loading-bar">
          <div className="h-full bg-gradient-to-r from-accent via-accent-3 to-accent-2 bg-[length:200%_100%] rounded-[3px] animate-[loadingProgress_0.8s_cubic-bezier(0.34,1.56,0.64,1)_forwards,loadingProgressGradient_2s_ease-in-out_infinite] shadow-[0_0_28px_rgba(124,231,198,0.5),0_0_50px_rgba(143,167,255,0.35),inset_0_0_12px_rgba(124,231,198,0.25)] will-change-[width,background-position] transform translate-z-0 relative overflow-hidden transition-shadow duration-300 loading-progress" />
        </div>
      </div>
    </div>
  );
}

