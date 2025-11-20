export function FinalCTA() {
  return (
    <section className="mt-30 py-20 px-6 rounded-3xl bg-gradient-to-br from-surface to-surface-strong border border-border relative overflow-hidden scroll-reveal final-cta">
      <div className="max-w-4xl mx-auto text-center final-cta-content">
        <div className="inline-block px-4 py-2 mb-6 rounded-full bg-accent/10 border border-accent/30 text-sm font-bold text-accent uppercase tracking-wide final-cta-badge">Limited Time</div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-center final-cta-title">
          Ready to create your first design?
        </h2>
        <p className="text-xl text-muted mb-8 max-w-2xl mx-auto final-cta-subtitle">
          Join 12,000+ creators already designing premium vinyl decals. Start free, no credit card required.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 final-cta-actions">
          <button className="btn btn-primary px-8 py-4 text-base btn-large btn-cta-primary">
            <span>Start Creating Free</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="btn btn-secondary px-8 py-4 text-base btn-large">Schedule Demo</button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6 final-cta-trust">
          <div className="flex items-center gap-2 text-sm text-muted trust-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-accent">
              <path d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
            </svg>
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted trust-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-accent">
              <path d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
            </svg>
            <span>30-day money-back guarantee</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted trust-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-accent">
              <path d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
            </svg>
            <span>Cancel anytime</span>
          </div>
        </div>
      </div>
    </section>
  );
}