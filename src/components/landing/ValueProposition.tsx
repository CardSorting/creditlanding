import { IconLightning, IconPalette, IconMoney, IconCheck, IconGlobe, IconLock, IconSparkle, IconStar } from "../icons";

export function ValueProposition() {
  return (
    <section className="mt-30 scroll-reveal value-prop">
      <div className="max-w-7xl mx-auto value-prop-content">
        <div className="text-center mb-16 value-prop-header">
          <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Why Choose GALX</span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
            Everything you need to create<br />
            <span className="title-accent">stunning card designs.</span>
          </h2>
          <p className="text-lg text-muted max-w-2xl mx-auto mt-5 section-description">
            Join a thriving community of 12,000+ creators. Share designs, remix templates, 
            and earn together. Built for creators, by creators.
          </p>
        </div>
        <div className="value-grid">
          <div className="value-card">
            <div className="value-icon">
              <IconLightning size={48} />
            </div>
            <h3>Lightning Fast</h3>
            <p>Design and publish in minutes, not days. Our streamlined workflow gets your skins to market faster.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconPalette size={48} />
            </div>
            <h3>Unlimited Creativity</h3>
            <p>Access premium vinyl materials, holographic foils, matte textures, and custom patterns. No design experience required.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconMoney size={48} />
            </div>
            <h3>Earn More</h3>
            <p>Keep 100% of your royalties. No hidden fees. We handle fulfillment, you keep the profit.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconCheck size={48} />
            </div>
            <h3>Precision Fit</h3>
            <p>Every decal is designed to fit perfectly on any credit card. Automatic validation ensures proper alignment with chip windows and card numbers.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconGlobe size={48} />
            </div>
            <h3>Global Reach</h3>
            <p>Ship decals worldwide from day one. We handle international logistics, packaging, and delivery.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconLock size={48} />
            </div>
            <h3>Secure & Private</h3>
            <p>Bank-level encryption. Your designs and customer data are always protected.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconSparkle size={48} />
            </div>
            <h3>Thriving Community</h3>
            <p>Join 12K+ creators sharing designs, remixing templates, and building together. Get feedback, inspiration, and support.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconRocket size={48} />
            </div>
            <h3>Remix & Resell</h3>
            <p>Purchase community designs, customize them, and resell. Earn from your remixes while supporting fellow creators.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconStar size={48} filled />
            </div>
            <h3>Featured Showcase</h3>
            <p>Top designs get featured in our gallery, driving traffic and sales. Get discovered by thousands of potential customers.</p>
          </div>
        </div>
        <div className="value-cta">
          <button className="btn btn-primary btn-large">
            <span>Start Creating Now</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="btn btn-secondary btn-large">Watch Demo</button>
        </div>
      </div>
    </section>
  );
}