export function Process() {
  return (
    <section id="process" className="mt-30 scroll-reveal section">
      <div className="text-center max-w-[900px] mx-auto mb-20 relative z-10 section-header">
        <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">How It Works</span>
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
          From concept to decal.<br />
          <span className="title-accent">In three simple steps.</span>
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto relative process-steps">
        <div className="relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 hover:border-accent/50 hover:shadow-glow process-step scroll-reveal">
          <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-lg font-bold text-accent step-number">01</div>
          <div className="mt-4 step-content">
            <h3 className="text-xl font-bold mb-3">Design</h3>
            <p className="text-muted leading-[1.7]">Use our advanced editor to create your vinyl decal. Choose materials, apply gradients, patterns, and effects with real-time preview.</p>
          </div>
        </div>
        <div className="hidden md:block absolute top-1/2 left-[33.333%] w-[33.333%] h-0.5 bg-gradient-to-r from-accent via-accent-3 to-accent-2 transform -translate-y-1/2 process-connector" />
        <div className="relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 hover:border-accent/50 hover:shadow-glow process-step scroll-reveal">
          <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-lg font-bold text-accent step-number">02</div>
          <div className="mt-4 step-content">
            <h3 className="text-xl font-bold mb-3">Validate</h3>
            <p className="text-muted leading-[1.7]">Our system automatically checks fit and alignment. Get instant feedback on chip windows, card numbers, and precision cutting requirements.</p>
          </div>
        </div>
        <div className="hidden md:block absolute top-1/2 left-[66.666%] w-[33.333%] h-0.5 bg-gradient-to-r from-accent via-accent-3 to-accent-2 transform -translate-y-1/2 process-connector" />
        <div className="relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 hover:border-accent/50 hover:shadow-glow process-step scroll-reveal">
          <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-lg font-bold text-accent step-number">03</div>
          <div className="mt-4 step-content">
            <h3 className="text-xl font-bold mb-3">Launch</h3>
            <p className="text-muted leading-[1.7]">Publish to your gallery or ours. We handle precision cutting from premium vinyl, packaging, and shipping. You earn royalties on every sale.</p>
          </div>
        </div>
      </div>
      <div className="flex justify-center mt-12 process-cta">
        <button className="btn btn-primary px-8 py-4 text-base btn-large">Get Started Free</button>
      </div>
    </section>
  );
}