import { useEffect, useState } from "react";

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  return (
    <button 
      className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center hover:bg-surface-strong hover:border-accent/50 transition-all duration-400 hover:scale-110 hover:shadow-glow focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 back-to-top"
      onClick={scrollToTop}
      aria-label="Back to top"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="transition-transform duration-300">
        <path d="M10 15V5M5 10L10 5L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  );
}

