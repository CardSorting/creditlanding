import { IconSparkle, IconRocket, IconMoney, IconPalette } from "../icons";
import { AnimatedNumber } from "../common";
import { gallery, type SkinDesign } from "../../data/landing";

function GalleryItem({ item, index }: { item: SkinDesign, index: number }) {
  return (
    <div 
      className={`rounded-[20px] overflow-hidden bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-border transition-all duration-600 backdrop-blur-[10px] transform translate-z-0 will-change-[transform,box-shadow,filter] relative cursor-pointer isolate backface-hidden gallery-item scroll-reveal ${item.featured ? 'border-accent/40 shadow-[0_0_0_1px_rgba(124,231,198,0.2)]' : ''} ${item.trending ? 'border-[rgba(246,194,123,0.3)]' : ''}`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {(item.featured || item.trending) && (
        <div className="absolute top-3 left-3 flex gap-2 z-10 flex-wrap gallery-badges">
          {item.featured && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[20px] text-[11px] font-bold uppercase tracking-wide backdrop-blur-[10px] shadow-[0_4px_16px_rgba(0,0,0,0.18)] bg-gradient-to-r from-accent/20 to-accent-3/15 border border-accent/40 text-accent gallery-badge gallery-badge-featured">
              <IconSparkle size={12} />
              Featured
            </span>
          )}
          {item.trending && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[20px] text-[11px] font-bold uppercase tracking-wide backdrop-blur-[10px] shadow-[0_4px_16px_rgba(0,0,0,0.18)] bg-gradient-to-r from-[rgba(246,194,123,0.2)] to-[rgba(245,158,11,0.15)] border border-[rgba(246,194,123,0.4)] text-[#f6c27b] gallery-badge gallery-badge-trending">
              <IconRocket size={12} />
              Trending
            </span>
          )}
        </div>
      )}
      <div className="relative aspect-[4/3] overflow-hidden gallery-preview">
        <div 
          className="absolute inset-0 gallery-card-visual"
          style={{
            background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
          }}
        >
          <div className="card-chip-mini" />
          <div className="card-shimmer" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 transition-opacity duration-300 hover:opacity-100 bg-black/20 backdrop-blur-sm gallery-overlay-content">
          <button className="flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-border text-text transition-all duration-300 hover:bg-surface-strong hover:scale-110 btn-gallery-action" aria-label="View details">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1V17M1 9H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <button className="flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-border text-text transition-all duration-300 hover:bg-surface-strong hover:scale-110 btn-gallery-action" aria-label="Add to favorites">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 9L7 13L15 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="p-6 gallery-details">
        <div className="flex items-start justify-between mb-4 gallery-header">
          <div>
            <h4 className="text-lg font-bold mb-1">{item.name}</h4>
            {item.category && (
              <span className="inline-block px-2 py-1 rounded text-xs text-muted bg-surface border border-border gallery-category">{item.category}</span>
            )}
          </div>
          <span className="px-2 py-1 rounded text-xs font-semibold text-accent-2 bg-accent-2/10 border border-accent-2/20 gallery-mood">{item.mood}</span>
        </div>
        <div className="flex items-center gap-3 mb-4 gallery-creator-section">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-accent/20 to-accent-3/20 border border-accent/30 flex items-center justify-center text-sm font-bold text-accent gallery-creator-avatar">
            {item.creatorAvatar || item.creator.charAt(1).toUpperCase()}
          </div>
          <div className="flex flex-col gap-0.5 flex-1 min-w-0 gallery-creator-info">
            <span className="font-semibold text-text truncate gallery-creator">{item.creator}</span>
            {item.creatorFullName && (
              <span className="text-xs text-muted truncate gallery-creator-name">{item.creatorFullName}</span>
            )}
            {item.creatorEarnings && (
              <span className="text-xs text-accent font-semibold gallery-creator-earnings">${(item.creatorEarnings / 1000).toFixed(0)}K earned</span>
            )}
          </div>
        </div>
        {item.description && (
          <p className="m-0 mb-4 text-sm text-muted line-clamp-2 gallery-description">{item.description}</p>
        )}
        <div className="flex items-center gap-4 mb-4 gallery-metrics">
          <div className="flex items-center gap-1.5 text-muted text-sm gallery-metric">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 12L3.08 7.5C1.5 5.5 1.5 2.5 3.5 1C4.5 0.5 5.5 0.75 6.5 1.5L7 2L7.5 1.5C8.5 0.75 9.5 0.5 10.5 1C12.5 2.5 12.5 5.5 10.92 7.5L7 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>{item.likes.toLocaleString()}</span>
          </div>
          {item.sales !== undefined && (
            <div className="flex items-center gap-1.5 text-muted text-sm gallery-metric">
              <IconMoney size={14} />
              <span>{item.sales.toLocaleString()}</span>
            </div>
          )}
          {item.remixes !== undefined && (
            <div className="flex items-center gap-1.5 text-muted text-sm gallery-metric">
              <IconPalette size={14} />
              <span>{item.remixes}</span>
            </div>
          )}
        </div>
        {item.price !== undefined && (
          <div className="mb-4 gallery-price">
            <span className="text-2xl font-bold text-text gallery-price-amount">${item.price}</span>
            <span className="text-sm text-muted ml-1 gallery-price-label">per design</span>
          </div>
        )}
        <div className="flex gap-2 gallery-palette">
          {item.colors.map((color, i) => (
            <span key={i} className="w-6 h-6 rounded-full border border-border/50" style={{ background: color }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Gallery() {
  const totalSales = gallery.reduce((sum, item) => sum + (item.sales || 0), 0);
  const totalRemixes = gallery.reduce((sum, item) => sum + (item.remixes || 0), 0);
  const totalEarnings = gallery.reduce((sum, item) => sum + ((item.price || 0) * (item.sales || 0) * 0.7), 0);

  return (
    <section id="gallery" className="mt-30 scroll-reveal section">
      <div className="text-center max-w-[900px] mx-auto mb-20 relative z-10 section-header">
        <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Community Gallery</span>
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
          Credit card designs that sell.<br />
          <span className="title-accent">Created by artists, for artists.</span>
        </h2>
        <p className="text-lg text-muted max-w-2xl mx-auto section-description">
          Every design in our gallery is a real vinyl decal created by our community. 
          These are actual premium decals that customers receive and apply to their cards. 
          Browse designs, remix templates, or create your own. Each decal is precision-cut and ready to ship.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 mt-12 mb-8 gallery-stats">
          <div className="text-center gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={gallery.length} suffix="+" className="gallery-stat-value" duration={1500} />
            <div className="text-sm text-muted mt-1 gallery-stat-label">Decal Designs</div>
          </div>
          <div className="text-center gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={totalSales} suffix="+" className="gallery-stat-value" duration={1800} />
            <div className="text-sm text-muted mt-1 gallery-stat-label">Decals Sold</div>
          </div>
          <div className="text-center gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={totalRemixes} suffix="+" className="gallery-stat-value" duration={1700} />
            <div className="text-sm text-muted mt-1 gallery-stat-label">Remixes</div>
          </div>
          <div className="text-center gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={totalEarnings / 1000} prefix="$" suffix="K+" className="gallery-stat-value" duration={2000} decimals={0} />
            <div className="text-sm text-muted mt-1 gallery-stat-label">Creator Earnings</div>
          </div>
          <div className="text-center gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={12} suffix="+" className="gallery-stat-value" duration={1400} />
            <div className="text-sm text-muted mt-1 gallery-stat-label">Vinyl Types</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 gallery-grid">
        {gallery.map((item, index) => (
          <GalleryItem key={item.id} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}