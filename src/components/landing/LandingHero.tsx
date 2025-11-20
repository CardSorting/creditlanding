import { useEffect, useRef } from "react";
import { IconSparkle } from "../icons";
import { AnimatedNumber } from "../common";

export function LandingHero() {
  const cardRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!cardRef.current || !heroRef.current) return;
      
      const rect = cardRef.current.getBoundingClientRect();
      const heroRect = heroRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Ultra-smooth 3D rotation with enhanced interpolation and physics-based motion
      const rotateX = (y - centerY) / 10; // More responsive rotation
      const rotateY = (centerX - x) / 10;
      const scale = 1.08; // Enhanced scale for more immersive effect
      
      // Calculate mouse position relative to hero section with smooth interpolation
      const heroX = (e.clientX - heroRect.left) / heroRect.width;
      const heroY = (e.clientY - heroRect.top) / heroRect.height;
      
      // Use requestAnimationFrame for ultra-smooth interpolation
      requestAnimationFrame(() => {
        if (!cardRef.current) return;
        
        // Get current rotation values from CSS custom properties for smoother interpolation
        const currentRotX = parseFloat(cardRef.current.style.getPropertyValue('--rotate-x') || '0');
        const currentRotY = parseFloat(cardRef.current.style.getPropertyValue('--rotate-y') || '0');
        
        // Enhanced smooth interpolation with adaptive lerp speed based on distance
        const distanceX = Math.abs(rotateX - currentRotX);
        const distanceY = Math.abs(rotateY - currentRotY);
        
        // Adaptive lerp speed - faster when far, slower when close for precision
        let lerpSpeedX = 0.22;
        let lerpSpeedY = 0.22;
        
        if (distanceX > 5) {
          lerpSpeedX = 0.35; // Fast when far
        } else if (distanceX > 2) {
          lerpSpeedX = 0.28; // Medium
        } else {
          lerpSpeedX = 0.15; // Slow when close for precision
        }
        
        if (distanceY > 5) {
          lerpSpeedY = 0.35;
        } else if (distanceY > 2) {
          lerpSpeedY = 0.28;
        } else {
          lerpSpeedY = 0.15;
        }
        
        // Apply smooth interpolation
        const smoothRotX = currentRotX + (rotateX - currentRotX) * lerpSpeedX;
        const smoothRotY = currentRotY + (rotateY - currentRotY) * lerpSpeedY;
        
        // Enhanced 3D transform with ultra-smooth perspective and depth
        cardRef.current.style.setProperty('--rotate-x', `${smoothRotX}`);
        cardRef.current.style.setProperty('--rotate-y', `${smoothRotY}`);
        cardRef.current.style.transform = `perspective(1200px) rotateX(${smoothRotX}deg) rotateY(${smoothRotY}deg) scale3d(${scale}, ${scale}, ${scale}) translateZ(40px)`;
      });
      
      // Enhanced dynamic glow with smooth interpolation
      const glowIntensity = Math.abs(rotateX) + Math.abs(rotateY);
      const currentGlow = parseFloat(cardRef.current.style.getPropertyValue('--glow-intensity') || '0');
      const targetGlow = Math.min(glowIntensity * 0.45, 1);
      const smoothGlow = currentGlow + (targetGlow - currentGlow) * 0.2;
      
      cardRef.current.style.setProperty('--glow-intensity', `${smoothGlow}`);
      cardRef.current.style.setProperty('--mouse-x', `${heroX * 100}%`);
      cardRef.current.style.setProperty('--mouse-y', `${heroY * 100}%`);
      
      // Ultra-smooth floating shapes movement with enhanced parallax and depth
      const shapes = heroRef.current.querySelectorAll('.floating-shape');
      shapes.forEach((shape, index) => {
        // Different speeds for depth perception
        const speed = (index + 1) * 0.3;
        const depth = (index + 1) * 0.2; // Depth multiplier
        const offsetX = (heroX - 0.5) * 80 * speed * depth;
        const offsetY = (heroY - 0.5) * 80 * speed * depth;
        
        // Smooth interpolation for shapes with requestAnimationFrame
        requestAnimationFrame(() => {
          const currentTransform = (shape as HTMLElement).style.transform;
          const currentX = parseFloat(currentTransform.match(/translate\(([^,]+)px/)?.[1] || '0');
          const currentY = parseFloat(currentTransform.match(/translate\([^,]+,([^)]+)\)/)?.[1] || '0');
          
          // Adaptive lerp speed based on distance
          const distanceX = Math.abs(offsetX - currentX);
          const distanceY = Math.abs(offsetY - currentY);
          const shapeLerp = distanceX > 10 || distanceY > 10 ? 0.2 : 0.12;
          
          const smoothX = currentX + (offsetX - currentX) * shapeLerp;
          const smoothY = currentY + (offsetY - currentY) * shapeLerp;
          
          // Add subtle rotation based on movement
          const rotation = (smoothX + smoothY) * 0.1;
          
          (shape as HTMLElement).style.transform = `translate(${smoothX}px, ${smoothY}px) rotate(${rotation}deg)`;
        });
      });
    };

    const handleMouseLeave = () => {
      if (cardRef.current) {
        cardRef.current.style.transform = 'perspective(1200px) rotateX(0) rotateY(0) scale3d(1, 1, 1) translateZ(0)';
        cardRef.current.style.setProperty('--glow-intensity', '0');
      }
      
      // Reset floating shapes
      if (heroRef.current) {
        const shapes = heroRef.current.querySelectorAll('.floating-shape');
        shapes.forEach((shape) => {
          (shape as HTMLElement).style.transform = '';
        });
      }
    };

    // Enhanced magnetic effect for buttons with smooth interpolation
    const handleMagneticMove = (e: MouseEvent) => {
      requestAnimationFrame(() => {
        const magneticElements = document.querySelectorAll('.magnetic-element');
        magneticElements.forEach((element) => {
          const rect = element.getBoundingClientRect();
          const x = e.clientX - (rect.left + rect.width / 2);
          const y = e.clientY - (rect.top + rect.height / 2);
          const distance = Math.sqrt(x * x + y * y);
          const maxDistance = 120; // Increased magnetic field
          
          if (distance < maxDistance) {
            const force = Math.pow((maxDistance - distance) / maxDistance, 1.5); // Smooth falloff curve
            const moveX = x * force * 0.4; // Increased movement
            const moveY = y * force * 0.4;
            
            // Get current transform for smooth interpolation
            const currentTransform = (element as HTMLElement).style.transform;
            const currentX = parseFloat(currentTransform.match(/translate\(([^,]+)px/)?.[1] || '0');
            const currentY = parseFloat(currentTransform.match(/translate\([^,]+,([^)]+)\)/)?.[1] || '0');
            
            // Smooth interpolation
            const lerpSpeed = 0.25;
            const smoothX = currentX + (moveX - currentX) * lerpSpeed;
            const smoothY = currentY + (moveY - currentY) * lerpSpeed;
            
            (element as HTMLElement).style.transform = `translate(${smoothX}px, ${smoothY}px)`;
            
            // Update mouse position for glow effect
            const elementX = (e.clientX - rect.left) / rect.width;
            const elementY = (e.clientY - rect.top) / rect.height;
            (element as HTMLElement).style.setProperty('--mouse-x', `${elementX * 100}%`);
            (element as HTMLElement).style.setProperty('--mouse-y', `${elementY * 100}%`);
          } else {
            // Smooth return to center
            const currentTransform = (element as HTMLElement).style.transform;
            const currentX = parseFloat(currentTransform.match(/translate\(([^,]+)px/)?.[1] || '0');
            const currentY = parseFloat(currentTransform.match(/translate\([^,]+,([^)]+)\)/)?.[1] || '0');
            
            if (Math.abs(currentX) > 0.1 || Math.abs(currentY) > 0.1) {
              const lerpSpeed = 0.2;
              const smoothX = currentX * (1 - lerpSpeed);
              const smoothY = currentY * (1 - lerpSpeed);
              (element as HTMLElement).style.transform = `translate(${smoothX}px, ${smoothY}px)`;
            } else {
              (element as HTMLElement).style.transform = '';
            }
          }
        });
      });
    };

    const card = cardRef.current;
    const hero = heroRef.current;
    
    if (card && hero) {
      hero.addEventListener('mousemove', handleMouseMove);
      hero.addEventListener('mouseleave', handleMouseLeave);
      document.addEventListener('mousemove', handleMagneticMove);
    }

    return () => {
      if (hero) {
        hero.removeEventListener('mousemove', handleMouseMove);
        hero.removeEventListener('mouseleave', handleMouseLeave);
      }
      document.removeEventListener('mousemove', handleMagneticMove);
    };
  }, []);

  return (
    <header className="flex flex-col gap-12 relative mt-15 mb-20 min-h-[90vh] items-center justify-center transform translate-z-0 will-change-transform isolate overflow-hidden hero" ref={heroRef}>
      <div className="hero-background">
        <div className="floating-shape floating-shape-1" />
        <div className="floating-shape floating-shape-2" />
        <div className="floating-shape floating-shape-3" />
      </div>
      <div className="grid grid-cols-[minmax(400px,1.1fr)_minmax(380px,0.9fr)] gap-15 items-center perspective-[1200px] relative isolate w-full hero-grid">
        <div className="hero-copy">
          <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow eyebrow-animate">
            <span className="eyebrow-dot" />
            Premium Vinyl Decals
          </span>
          <h1 className="text-[clamp(48px,7.5vw,84px)] leading-[1.02] my-6 tracking-[-1.5px] font-bold flex flex-col gap-1.5 relative z-10 hero-title">
            <span className="title-line">Premium vinyl decals.</span>
            <span className="title-line">Design that transforms</span>
            <span className="title-line">any credit card.</span>
          </h1>
          <p className="text-[clamp(17px,2vw,22px)] leading-[1.75] text-muted max-w-[600px] mb-9 font-normal tracking-[0.01em] will-change-[transform,opacity] backface-hidden transform translate-z-0 relative transition-[color,transform] duration-300 hover:text-[rgba(242,245,255,0.9)] hover:translate-x-1 hover:drop-shadow-[0_2px_10px_rgba(124,231,198,0.2)] hero-subtitle">
            Design custom vinyl decals with holographic foils, matte textures, and precision patterns. 
            Create physical products that customers apply to their cards. Publish to a gallery tuned for conversion.
          </p>
          <div className="flex gap-[18px] my-9 flex-wrap hero-actions">
            <button className="btn btn-primary bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] shadow-[0_8px_32px_rgba(90,209,245,0.3)] px-8 py-4 text-base font-semibold btn-hero-primary magnetic-element" aria-label="Start creating your card design">
              <span>Start a Drop</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="btn btn-secondary btn-hero-secondary magnetic-element" aria-label="Preview a sample card design">
              Preview Sample
            </button>
          </div>
          <div className="flex gap-12 mt-13 pt-9 border-t border-border hero-stats">
            <div className="flex-1 min-w-[120px] text-center stat-item scroll-reveal-child">
              <AnimatedNumber value={12000} suffix="+" className="stat-value" duration={1800} />
              <div className="text-sm text-muted font-medium stat-label">Active Creators</div>
            </div>
            <div className="flex-1 min-w-[120px] text-center stat-item scroll-reveal-child">
              <AnimatedNumber value={48000} suffix="+" className="stat-value" duration={2000} />
              <div className="text-sm text-muted font-medium stat-label">Skins Designed</div>
            </div>
            <div className="flex-1 min-w-[120px] text-center stat-item scroll-reveal-child">
              <AnimatedNumber value={98} suffix="%" className="stat-value" duration={1600} />
              <div className="text-sm text-muted font-medium stat-label">Satisfaction</div>
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-center hero-visual parallax-layer-3">
          <div className="card-3d" ref={cardRef}>
            <div className="card-glow" />
            <div className="card-chip" />
            <div className="card-details">
              <div className="card-number">4920 •••• •••• 8291</div>
              <div className="card-meta">
                <span>Lina.Eth</span>
                <span>EXP 09/28</span>
              </div>
            </div>
            <div className="card-shine" />
          </div>
          <div className="absolute bottom-[-24px] right-6 p-4 px-5 rounded-[18px] bg-gradient-to-br from-white/[0.14] to-white/[0.08] border border-accent/50 shadow-[0_10px_36px_rgba(0,0,0,0.3),0_0_24px_rgba(124,231,198,0.18)] flex gap-3 items-center hero-badge">
            <div className="badge-icon">
              <IconSparkle size={20} />
            </div>
            <div>
              <div className="badge-label">Featured Design</div>
              <div className="badge-value">Nebula Alloy</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}