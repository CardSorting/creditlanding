import { IconTrophy, IconStar, IconRocket, IconPalette, IconMoney } from "../icons";

export function SocialProof() {
  return (
    <section className="mt-30 scroll-reveal social-proof">
      <div className="flex flex-wrap items-center justify-center gap-8 px-6 py-8 rounded-2xl bg-surface/50 border border-border backdrop-blur-sm max-w-7xl mx-auto social-proof-content">
        <div className="flex items-center gap-4 proof-item">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 proof-icon">
            <IconTrophy size={32} />
          </div>
          <div className="flex flex-col proof-text">
            <strong className="text-base font-bold text-text">Design Award 2024</strong>
            <span className="text-sm text-muted">Best Creative Tool</span>
          </div>
        </div>
        <div className="w-px h-12 bg-border proof-divider" />
        <div className="flex items-center gap-4 proof-item">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 proof-icon">
            <IconStar size={32} filled />
          </div>
          <div className="flex flex-col proof-text">
            <strong className="text-base font-bold text-text">4.9/5 Rating</strong>
            <span className="text-sm text-muted">2,400+ Reviews</span>
          </div>
        </div>
        <div className="w-px h-12 bg-border proof-divider" />
        <div className="flex items-center gap-4 proof-item">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 proof-icon">
            <IconRocket size={32} />
          </div>
          <div className="flex flex-col proof-text">
            <strong className="text-base font-bold text-text">Trusted by 500+</strong>
            <span className="text-sm text-muted">Leading Brands</span>
          </div>
        </div>
        <div className="w-px h-12 bg-border proof-divider" />
        <div className="flex items-center gap-4 proof-item">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 proof-icon">
            <IconPalette size={32} />
          </div>
          <div className="flex flex-col proof-text">
            <strong className="text-base font-bold text-text">12K+ Creators</strong>
            <span className="text-sm text-muted">Active Community</span>
          </div>
        </div>
        <div className="w-px h-12 bg-border proof-divider" />
        <div className="flex items-center gap-4 proof-item">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 proof-icon">
            <IconMoney size={32} />
          </div>
          <div className="flex flex-col proof-text">
            <strong className="text-base font-bold text-text">$2.4M+ Earned</strong>
            <span className="text-sm text-muted">By Creators</span>
          </div>
        </div>
      </div>
    </section>
  );
}