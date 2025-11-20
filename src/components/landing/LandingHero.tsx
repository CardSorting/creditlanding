import { IconSparkle } from "../icons";
import { AnimatedNumber } from "../common";

export function LandingHero() {

  return (
    <header className="flex flex-col gap-12 relative mt-15 mb-20 min-h-[90vh] items-center justify-center hero">
      <div className="hero-background">
        <div className="floating-shape floating-shape-1" />
        <div className="floating-shape floating-shape-2" />
        <div className="floating-shape floating-shape-3" />
      </div>
      <div className="grid grid-cols-[minmax(400px,1.1fr)_minmax(380px,0.9fr)] gap-15 items-center relative w-full hero-grid">
        <div className="hero-copy">
          <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">
            Premium Vinyl Decals
          </span>
          <h1 className="text-[clamp(48px,7.5vw,84px)] leading-[1.02] my-6 tracking-[-1.5px] font-bold flex flex-col gap-1.5 relative z-10 hero-title">
            <span className="title-line">Premium vinyl decals.</span>
            <span className="title-line">Design that transforms</span>
            <span className="title-line">any credit card.</span>
          </h1>
          <p className="text-[clamp(17px,2vw,22px)] leading-[1.75] text-muted max-w-[600px] mb-9 font-normal tracking-[0.01em] hero-subtitle">
            Design custom vinyl decals with holographic foils, matte textures, and precision patterns. 
            Create physical products that customers apply to their cards. Publish to a gallery tuned for conversion.
          </p>
          <div className="flex gap-[18px] my-9 flex-wrap hero-actions">
            <button className="btn btn-primary bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] shadow-[0_8px_32px_rgba(90,209,245,0.3)] px-8 py-4 text-base font-semibold btn-hero-primary" aria-label="Start creating your card design">
              <span>Start a Drop</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="btn btn-secondary btn-hero-secondary" aria-label="Preview a sample card design">
              Preview Sample
            </button>
          </div>
          <div className="flex gap-12 mt-13 pt-9 border-t border-border hero-stats">
            <div className="flex-1 min-w-[120px] text-center stat-item scroll-reveal-child">
              <AnimatedNumber value={12000} suffix="+" className="stat-value" duration={1800} />
              <div className="text-sm text-muted font-medium stat-label">Active Creators</div>
            </div>
            <div className="flex-1 min-w-[120px] text-center stat-item scroll-reveal-child">
              <AnimatedNumber value={48000} suffix="+" className="stat-value" duration={2000} />
              <div className="text-sm text-muted font-medium stat-label">Skins Designed</div>
            </div>
            <div className="flex-1 min-w-[120px] text-center stat-item scroll-reveal-child">
              <AnimatedNumber value={98} suffix="%" className="stat-value" duration={1600} />
              <div className="text-sm text-muted font-medium stat-label">Satisfaction</div>
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-center hero-visual">
          <div className="card-3d">
            <div className="card-glow" />
            <div className="card-chip" />
            <div className="card-details">
              <div className="card-number">4920 •••• •••• 8291</div>
              <div className="card-meta">
                <span>Lina.Eth</span>
                <span>EXP 09/28</span>
              </div>
            </div>
            <div className="card-shine" />
          </div>
          <div className="absolute bottom-[-24px] right-6 p-4 px-5 rounded-[18px] bg-gradient-to-br from-white/[0.14] to-white/[0.08] border border-accent/50 shadow-[0_10px_36px_rgba(0,0,0,0.3),0_0_24px_rgba(124,231,198,0.18)] flex gap-3 items-center hero-badge">
            <div className="badge-icon">
              <IconSparkle size={20} />
            </div>
            <div>
              <div className="badge-label">Featured Design</div>
              <div className="badge-value">Nebula Alloy</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}