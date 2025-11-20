import { IconSparkle, IconRuler, IconPackage } from "../icons";

function FeatureCard({ number, iconType, title, desc, gradient }: { 
  number: string, 
  iconType: 'sparkle' | 'ruler' | 'package', 
  title: string, 
  desc: string,
  gradient: string 
}) {
  const renderIcon = () => {
    switch (iconType) {
      case 'sparkle':
        return <IconSparkle size={40} />;
      case 'ruler':
        return <IconRuler size={40} />;
      case 'package':
        return <IconPackage size={40} />;
      default:
        return <IconSparkle size={40} />;
    }
  };

  return (
    <div className={`p-8 rounded-[20px] border border-border bg-gradient-to-br from-white/[0.08] to-white/[0.03] relative overflow-hidden transition-all duration-600 grid gap-4 backdrop-blur-[10px] transform translate-z-0 will-change-[transform,box-shadow,filter] isolate backface-hidden preserve-3d feature-card ${gradient}`}>
      <div className="absolute top-5 right-5 text-sm font-bold text-accent-3 opacity-40 tracking-[1px] feature-number">{number}</div>
      <div className="flex items-center justify-center text-accent mb-2 drop-shadow-[0_0_12px_rgba(124,231,198,0.3)] transition-all duration-700 will-change-[transform,filter] feature-icon">
        {renderIcon()}
      </div>
      <h3 className="m-0 text-2xl font-bold tracking-[-0.3px]">{title}</h3>
      <p className="m-0 text-muted leading-[1.7] text-[15px]">{desc}</p>
      <div className="mt-2 text-accent opacity-0 transform -translate-x-3 scale-90 transition-all duration-500 drop-shadow-[0_0_6px_rgba(124,231,198,0.25)] group-hover:opacity-100 group-hover:translate-x-1 group-hover:scale-110 group-hover:drop-shadow-[0_0_12px_rgba(124,231,198,0.4)] feature-arrow">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="mt-30 scroll-reveal section">
      <div className="text-center max-w-[900px] mx-auto mb-20 relative z-10 section-header">
        <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Design Tools</span>
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
          Premium vinyl decals.<br />
          <span className="title-accent">Precision-cut results.</span>
        </h2>
        <p className="text-lg text-muted max-w-2xl mx-auto section-description">
          Design vinyl decals with precision. Choose from premium materials, create custom patterns, 
          and preview your designs before production. Every decal is precision-cut and ready to ship.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 grid-3">
        <FeatureCard 
          number="01"
          iconType="sparkle"
          title="Design Vinyl Decals"
          desc="Create custom decals with holographic foils, matte textures, and precision patterns. Preview how your design looks on a card before production."
          gradient="gradient-1"
        />
        <FeatureCard 
          number="02"
          iconType="ruler"
          title="Precision Cutting"
          desc="Laser-precise cuts that fit perfectly around chip windows, card numbers, and logos. Every decal is cut to exact specifications."
          gradient="gradient-2"
        />
        <FeatureCard 
          number="03"
          iconType="package"
          title="Production & Shipping"
          desc="We cut from premium vinyl, pack professionally, and ship worldwide. You keep creative control and royalties. Zero inventory risk."
          gradient="gradient-3"
        />
      </div>
    </section>
  );
}