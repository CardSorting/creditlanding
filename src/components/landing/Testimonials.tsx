import { IconStar, IconCheck } from "../icons";

export function Testimonials() {
  const testimonials = [
    {
      name: "Lina Evans",
      role: "Top Creator",
      company: "@lina",
      avatar: "LE",
      earnings: "$124K+",
      text: "I've earned over $124K designing vinyl decals. The platform makes it so easy—I just design, and GALX handles precision cutting and shipping. My customers love the premium vinyl quality!",
      rating: 5,
      verified: true,
    },
    {
      name: "Delia Chen",
      role: "Premium Designer",
      company: "@dels",
      avatar: "DE",
      earnings: "$210K+",
      text: "As a designer, I love that I'm creating actual physical decals. Every design I sell becomes a premium vinyl skin that transforms someone's card. The creative possibilities are endless—holographic, matte, textured—and I keep 85%!",
      rating: 5,
      verified: true,
    },
    {
      name: "Astro Vega",
      role: "Featured Creator",
      company: "@astro",
      avatar: "AS",
      earnings: "$350K+",
      text: "I've built a full-time business designing vinyl decals. The creative freedom is incredible—I can experiment with holographic foils, matte finishes, and custom patterns. The remix feature lets me build on others' work. Best decision I ever made!",
      rating: 5,
      verified: true,
    }
  ];

  return (
    <section className="mt-30 scroll-reveal testimonials">
      <div className="text-center max-w-[900px] mx-auto mb-20 relative z-10 section-header">
        <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Creator Success Stories</span>
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
          Real earnings from real designs.<br />
          <span className="title-accent">See what's possible.</span>
        </h2>
        <p className="text-lg text-muted max-w-2xl mx-auto section-description">
          These creators are designing premium vinyl decals that customers receive and apply to their cards. 
          Every testimonial includes real earnings from actual decal sales. See what's possible with premium vinyl materials.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 testimonials-grid">
        {testimonials.map((testimonial, index) => (
          <div key={index} className="p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm relative overflow-hidden transition-all duration-500 testimonial-card scroll-reveal" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="flex gap-1 mb-4 testimonial-rating">
              {Array.from({ length: testimonial.rating }).map((_, i) => (
                <span key={i}>
                  <IconStar size={18} filled />
                </span>
              ))}
            </div>
            <p className="m-0 mb-6 text-base leading-[1.7] text-text testimonial-text">"{testimonial.text}"</p>
            <div className="flex items-center gap-4 testimonial-author">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-accent/20 to-accent-3/20 border border-accent/30 flex items-center justify-center text-lg font-bold text-accent testimonial-avatar">{testimonial.avatar}</div>
              <div>
                <div className="flex items-center gap-2 mb-1 testimonial-name-row">
                  <div className="font-semibold text-text testimonial-name">{testimonial.name}</div>
                  {testimonial.verified && (
                    <div className="flex items-center justify-center w-5 h-5 rounded-full bg-accent/20 border border-accent/40 testimonial-verified">
                      <IconCheck size={12} />
                    </div>
                  )}
                </div>
                <div className="text-sm text-muted testimonial-role">{testimonial.role} • {testimonial.company}</div>
                {testimonial.earnings && (
                  <div className="text-xs text-accent mt-1 font-semibold testimonial-earnings">{testimonial.earnings} earned</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}