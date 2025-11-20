export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-bg z-[10000] flex items-center justify-center loading-screen">
      <div className="text-center flex flex-col items-center gap-7 loading-content">
        <div className="text-2xl font-bold bg-gradient-to-r from-accent via-accent-3 to-accent-2 bg-clip-text text-transparent loading-text">GALX</div>
        <div className="w-60 h-1.5 bg-white/10 rounded overflow-hidden loading-bar">
          <div className="h-full bg-gradient-to-r from-accent via-accent-3 to-accent-2 rounded-[3px] loading-progress" style={{ width: '100%' }} />
        </div>
      </div>
    </div>
  );
}

