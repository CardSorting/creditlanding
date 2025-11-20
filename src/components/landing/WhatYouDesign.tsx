export function WhatYouDesign() {
  return (
    <section className="mt-30 scroll-reveal what-you-design">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center what-you-design-content">
        <div className="relative what-you-design-visual">
          <div className="design-showcase-card">
            <div className="showcase-card-glow" />
            <div className="showcase-card-chip" />
            <div className="showcase-card-number">4920 •••• •••• 8291</div>
            <div className="showcase-card-meta">
              <span>Lina.Eth</span>
              <span>EXP 09/28</span>
            </div>
            <div className="showcase-card-shine" />
            <div className="showcase-decal-overlay">
              <div className="decal-pattern" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-surface border border-accent/30 backdrop-blur-md design-showcase-badge">
            <IconSparkle size={16} />
            <span className="text-sm font-semibold text-accent">Premium Vinyl Decal</span>
          </div>
        </div>
        <div className="what-you-design-copy">
          <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">What You're Designing</span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 section-title">
            Premium vinyl decals.<br />
            <span className="title-accent">Infinite possibilities.</span>
          </h2>
          <p className="text-lg text-muted max-w-2xl section-description">
            Design custom vinyl decals that transform any credit card into a work of art. 
            Your designs are precision-cut from premium materials and shipped directly to customers. 
            Every decal is a physical product that customers apply to their cards—no printing, no hassle, just pure design.
          </p>
          <div className="space-y-4 mt-8 what-you-design-features">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-surface/50 border border-border/50 transition-all duration-300 hover:border-accent/30 design-feature">
              <IconCheck size={24} className="flex-shrink-0 text-accent mt-0.5" />
              <div>
                <h4 className="text-lg font-bold mb-1">Premium Vinyl Materials</h4>
                <p className="text-sm text-muted m-0">Holographic, matte, gloss, and textured finishes. Professional-grade vinyl that lasts</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-xl bg-surface/50 border border-border/50 transition-all duration-300 hover:border-accent/30 design-feature">
              <IconCheck size={24} className="flex-shrink-0 text-accent mt-0.5" />
              <div>
                <h4 className="text-lg font-bold mb-1">Precision Cut & Apply</h4>
                <p className="text-sm text-muted m-0">Laser-precise cuts that fit perfectly. Easy application with no bubbles or wrinkles</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-xl bg-surface/50 border border-border/50 transition-all duration-300 hover:border-accent/30 design-feature">
              <IconCheck size={24} className="flex-shrink-0 text-accent mt-0.5" />
              <div>
                <h4 className="text-lg font-bold mb-1">Designer Freedom</h4>
                <p className="text-sm text-muted m-0">Create gradients, patterns, textures, and effects. Your creativity is the only limit</p>
              </div>
            </div>
          </div>
          <div className="mt-8 what-you-design-cta">
            <button className="btn btn-primary px-8 py-4 text-base btn-large">
              <span>Start Designing Decals</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}