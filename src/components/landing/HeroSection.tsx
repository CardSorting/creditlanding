'use client';

interface HeroSectionProps {
  onGetStarted: () => void;
}

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section className="pt-24 sm:pt-32 pb-20 sm:pb-32 px-4 sm:px-6 min-h-screen flex items-center justify-center">
      <div className="max-w-5xl mx-auto w-full text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-[rgba(124,231,198,0.1)] border border-[rgba(124,231,198,0.2)] mb-8">
          <div className="w-2.5 h-2.5 rounded-full bg-[#7ce7c6]"></div>
          <span className="text-xs font-bold text-[#7ce7c6] uppercase tracking-wider">AI-Powered Designer</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-tight tracking-tight mb-6">
          <span className="block text-[#f2f5ff] mb-2">Design studio</span>
          <span className="block text-[#7ce7c6]">in your browser</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl md:text-2xl text-[#9fb3c9] mb-10 max-w-3xl mx-auto leading-relaxed">
          Professional design tools powered by AI. Create premium vinyl decals with{" "}
          <span className="text-[#7ce7c6] font-semibold">holographic foils</span>,{" "}
          <span className="text-[#7ce7c6] font-semibold">matte textures</span>, and{" "}
          <span className="text-[#7ce7c6] font-semibold">precision patterns</span>—no experience required.
        </p>

        {/* CTA Button */}
        <button
          onClick={onGetStarted}
          className="px-10 py-5 bg-[#7ce7c6] text-[#081420] font-bold text-lg rounded-xl hover:opacity-90"
        >
          Launch Designer
        </button>

        {/* Trust Indicators */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-[#9fb3c9]">
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
              <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>No design experience needed</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
              <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>300+ DPI print quality</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
              <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Real-time preview</span>
          </div>
        </div>
      </div>
    </section>
  );
}
