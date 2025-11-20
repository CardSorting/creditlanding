import { IconCheck } from "../icons";
import { AnimatedNumber } from "../common";
import { creators } from "../../data/landing";

export function CreatorShowcase() {
  const topCreators = creators.slice(0, 4);

  return (
    <section className="mt-30 scroll-reveal creator-showcase">
      <div className="text-center max-w-[900px] mx-auto mb-20 relative z-10 section-header">
        <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Creator Success Stories</span>
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
          Real creators. Real earnings.<br />
          <span className="title-accent">Real credit cards.</span>
        </h2>
        <p className="text-lg text-muted max-w-2xl mx-auto section-description">
          Meet the artists designing physical credit card skins that customers actually receive. 
          These creators have built successful businesses designing custom card finishes.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 creator-grid">
        {topCreators.map((creator, index) => (
          <div key={creator.username} className="relative p-6 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 hover:border-accent/50 hover:shadow-glow creator-card scroll-reveal" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="flex items-start gap-4 mb-4 creator-card-header">
              <div className="relative flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-accent/20 to-accent-3/20 border-2 border-accent/30 flex items-center justify-center text-xl font-bold text-accent creator-avatar-large">
                {creator.avatar}
                {creator.verified && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-accent border-2 border-bg flex items-center justify-center creator-verified">
                    <IconCheck size={14} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 creator-info">
                <div className="flex items-center gap-2 mb-1 creator-name-row">
                  <h4 className="text-lg font-bold truncate">{creator.fullName}</h4>
                  {creator.verified && <span className="px-2 py-0.5 rounded text-xs font-semibold text-accent bg-accent/10 border border-accent/30 creator-badge-verified">Verified</span>}
                </div>
                <p className="text-sm text-muted truncate creator-username">{creator.username}</p>
                <p className="text-xs text-muted truncate creator-specialty">{creator.specialty}</p>
              </div>
            </div>
            <p className="m-0 mb-4 text-sm text-muted line-clamp-2 creator-bio">{creator.bio}</p>
            <div className="grid grid-cols-3 gap-4 mb-4 creator-metrics">
              <div className="text-center creator-metric">
                <AnimatedNumber value={creator.totalEarnings / 1000} prefix="$" suffix="K" className="creator-metric-value" duration={1800} decimals={0} />
                <div className="text-xs text-muted mt-1 creator-metric-label">Total Earnings</div>
              </div>
              <div className="text-center creator-metric">
                <AnimatedNumber value={creator.totalDesigns} className="creator-metric-value" duration={1500} />
                <div className="text-xs text-muted mt-1 creator-metric-label">Decal Designs</div>
              </div>
              <div className="text-center creator-metric">
                <AnimatedNumber value={creator.totalSales} suffix="+" className="creator-metric-value" duration={2000} />
                <div className="text-xs text-muted mt-1 creator-metric-label">Decals Sold</div>
              </div>
            </div>
            <div className="text-xs text-muted creator-joined">
              <span>Joined {new Date(creator.joinedDate + "-01").toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}