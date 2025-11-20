export function PricingPreview() {
  return (
    <section className="mt-30 scroll-reveal pricing-preview">
      <div className="max-w-7xl mx-auto pricing-content">
        <div className="text-center mb-16 pricing-header">
          <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Simple Pricing</span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
            Start free. Scale as you grow.<br />
            <span className="title-accent">No hidden fees.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pricing-cards">
          <div className="relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 pricing-card">
            <div className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-accent/10 border border-accent/30 text-xs font-bold text-accent uppercase tracking-wide pricing-badge">Most Popular</div>
            <h3 className="text-2xl font-bold mb-6 mt-2">Creator</h3>
            <div className="mb-8 pricing-price">
              <span className="text-5xl font-bold text-text price-amount">$0</span>
              <span className="text-muted text-lg ml-2 price-period">/month</span>
            </div>
            <ul className="space-y-3 mb-8 list-none pricing-features">
              <li className="flex items-start gap-2 text-muted">✓ Unlimited designs</li>
              <li className="flex items-start gap-2 text-muted">✓ Basic templates</li>
              <li className="flex items-start gap-2 text-muted">✓ 70% royalty rate</li>
              <li className="flex items-start gap-2 text-muted">✓ Community gallery</li>
              <li className="flex items-start gap-2 text-muted">✓ Email support</li>
            </ul>
            <button className="btn btn-primary w-full py-4 text-base btn-large">Start Free</button>
          </div>
          <div className="relative p-8 rounded-2xl bg-surface border border-accent/50 backdrop-blur-sm transition-all duration-500 scale-105 pricing-card pricing-card-featured">
            <div className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-gradient-to-r from-accent/20 to-accent-3/20 border border-accent/50 text-xs font-bold text-accent uppercase tracking-wide pricing-badge featured">Best Value</div>
            <h3 className="text-2xl font-bold mb-6 mt-2">Pro</h3>
            <div className="mb-8 pricing-price">
              <span className="text-5xl font-bold text-text price-amount">$29</span>
              <span className="text-muted text-lg ml-2 price-period">/month</span>
            </div>
            <ul className="space-y-3 mb-8 list-none pricing-features">
              <li className="flex items-start gap-2 text-muted">✓ Everything in Creator</li>
              <li className="flex items-start gap-2 text-muted">✓ Premium templates</li>
              <li className="flex items-start gap-2 text-muted">✓ 85% royalty rate</li>
              <li className="flex items-start gap-2 text-muted">✓ Advanced effects</li>
              <li className="flex items-start gap-2 text-muted">✓ Priority support</li>
              <li className="flex items-start gap-2 text-muted">✓ Custom branding</li>
            </ul>
            <button className="btn btn-primary w-full py-4 text-base btn-large">Start Pro Trial</button>
          </div>
          <div className="relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 pricing-card">
            <div className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-accent/10 border border-accent/30 text-xs font-bold text-accent uppercase tracking-wide pricing-badge">Enterprise</div>
            <h3 className="text-2xl font-bold mb-6 mt-2">Studio</h3>
            <div className="mb-8 pricing-price">
              <span className="text-5xl font-bold text-text price-amount">Custom</span>
            </div>
            <ul className="space-y-3 mb-8 list-none pricing-features">
              <li className="flex items-start gap-2 text-muted">✓ Everything in Pro</li>
              <li className="flex items-start gap-2 text-muted">✓ White-label options</li>
              <li className="flex items-start gap-2 text-muted">✓ 90% royalty rate</li>
              <li className="flex items-start gap-2 text-muted">✓ API access</li>
              <li className="flex items-start gap-2 text-muted">✓ Dedicated support</li>
              <li className="flex items-start gap-2 text-muted">✓ Volume discounts</li>
            </ul>
            <button className="btn btn-secondary w-full py-4 text-base btn-large">Contact Sales</button>
          </div>
        </div>
        <div className="text-center mt-12 text-muted pricing-note">
          <p className="m-0">All plans include free shipping, no setup fees, and 30-day money-back guarantee.</p>
        </div>
      </div>
    </section>
  );
}