import { useEffect, useState, useRef, memo } from "react";

interface HeroSectionProps {
  onGetStarted: () => void;
}

export const HeroSection = memo(function HeroSection({ onGetStarted }: HeroSectionProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Interactive mouse tracking for parallax effects - optimized throttling
  useEffect(() => {
    let rafId: number | null = null;
    let lastUpdate = 0;
    const throttleMs = 32; // Reduced frequency for better performance (~30fps)

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastUpdate < throttleMs) {
        // Cancel previous RAF if new event comes too soon
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        return;
      }
      lastUpdate = now;

      if (rafId) cancelAnimationFrame(rafId);
      
      rafId = requestAnimationFrame(() => {
        if (!heroRef.current) return;
        const rect = heroRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        setMousePosition({ x, y });
        rafId = null;
      });
    };

    // Only add listener if user has mouse (not touch-only devices)
    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        if (rafId) cancelAnimationFrame(rafId);
      };
    }
  }, []);

  // Animated canvas background - Deferred until after initial render
  useEffect(() => {
    let animationFrame: number | null = null;
    let resizeHandler: (() => void) | null = null;
    
    // Defer canvas initialization to improve initial load
    // Use requestIdleCallback for better performance
    const initTimeout = setTimeout(() => {
      // Further defer if browser is busy
      const init = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resizeCanvas = () => {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        };
        resizeCanvas();
        resizeHandler = resizeCanvas;
        window.addEventListener("resize", resizeCanvas);

        const particles: Array<{
          x: number;
          y: number;
          vx: number;
          vy: number;
          size: number;
          opacity: number;
        }> = [];

        // Initialize particles - reduced count for better performance
        const particleCount = Math.min(30, Math.floor((canvas.width * canvas.height) / 50000));
        for (let i = 0; i < particleCount; i++) {
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            size: Math.random() * 1.5 + 0.5,
            opacity: Math.random() * 0.4 + 0.15,
          });
        }

        let lastTime = performance.now();
        const targetFPS = 60;
        const frameInterval = 1000 / targetFPS;

        const animate = (currentTime: number) => {
          const deltaTime = currentTime - lastTime;
          
          // Skip frame if too soon (throttle to target FPS)
          if (deltaTime < frameInterval) {
            animationFrame = requestAnimationFrame(animate);
            return;
          }
          
          lastTime = currentTime - (deltaTime % frameInterval);
          
          // Use clearRect efficiently
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          // Batch operations for better performance
          particles.forEach((particle) => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

            // Use simpler rendering for better performance
            const radius = particle.size * 8;
            const gradient = ctx.createRadialGradient(
              particle.x,
              particle.y,
              0,
              particle.x,
              particle.y,
              radius
            );
            gradient.addColorStop(0, `rgba(124, 231, 198, ${particle.opacity})`);
            gradient.addColorStop(0.6, `rgba(90, 209, 245, ${particle.opacity * 0.3})`);
            gradient.addColorStop(1, "transparent");

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
            ctx.fill();
          });

          animationFrame = requestAnimationFrame(animate);
        };

        animationFrame = requestAnimationFrame(animate);
      };

      if ('requestIdleCallback' in window) {
        requestIdleCallback(init, { timeout: 200 });
      } else {
        setTimeout(init, 100);
      }
    }, 200); // Defer by 200ms to prioritize initial render

    return () => {
      clearTimeout(initTimeout);
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      if (resizeHandler) window.removeEventListener("resize", resizeHandler);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative pt-16 sm:pt-20 md:pt-28 lg:pt-32 pb-20 sm:pb-24 md:pb-32 px-4 sm:px-6 min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Enhanced Background Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(90,209,245,0.1)_0%,transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(124,231,198,0.08)_0%,transparent_50%)]"></div>
      
      {/* Animated Blob Orbs - Optimized blur */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#7ce7c6]/8 rounded-full blur-[120px] animate-blob" style={{ willChange: "transform", transform: "translateZ(0)", contain: "layout style paint" }}></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#5ad1f5]/6 rounded-full blur-[100px] animate-blob animation-delay-2000" style={{ willChange: "transform", transform: "translateZ(0)", contain: "layout style paint" }}></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#8fa7ff]/5 rounded-full blur-[80px] animate-pulse" style={{ willChange: "opacity", transform: "translateZ(0)", contain: "layout style paint" }}></div>

      {/* Animated Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full opacity-30"
        style={{ 
          mixBlendMode: "screen",
          willChange: "contents",
          transform: "translateZ(0)"
        }}
      />

      {/* Interactive Gradient Orbs with Parallax - GPU accelerated */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-[15%] right-[10%] w-[500px] h-[500px] sm:w-[700px] sm:h-[700px] md:w-[900px] md:h-[900px] rounded-full blur-[100px] opacity-50"
          style={{
            background: "radial-gradient(circle, rgba(90,209,245,0.4) 0%, transparent 70%)",
            transform: `translate3d(${mousePosition.x * 30}px, ${mousePosition.y * 30}px, 0)`,
            willChange: "transform",
            transition: "transform 0.1s ease-out",
            contain: "layout style paint",
          }}
        />
        <div
          className="absolute bottom-[15%] left-[10%] w-[500px] h-[500px] sm:w-[700px] sm:h-[700px] md:w-[900px] md:h-[900px] rounded-full blur-[100px] opacity-50"
          style={{
            background: "radial-gradient(circle, rgba(124,231,198,0.4) 0%, transparent 70%)",
            transform: `translate3d(${mousePosition.x * -30}px, ${mousePosition.y * -30}px, 0)`,
            willChange: "transform",
            transition: "transform 0.1s ease-out",
            contain: "layout style paint",
          }}
        />
      </div>

      {/* Orbital Rings - Matching LandingPageMinimal Style - GPU accelerated */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[800px] sm:h-[800px] md:w-[1000px] md:h-[1000px] pointer-events-none opacity-30" style={{ willChange: "transform" }}>
        <div className="absolute inset-0 border border-[rgba(124,231,198,0.15)] rounded-full animate-[spin_30s_linear_infinite]" style={{ willChange: "transform", transform: "translateZ(0)" }}>
          <div className="absolute top-0 left-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7ce7c6] shadow-[0_0_20px_rgba(124,231,198,0.8)]"></div>
        </div>
        <div className="absolute inset-[20%] border border-[rgba(90,209,245,0.12)] rounded-full animate-[spin_25s_linear_infinite_reverse]" style={{ willChange: "transform", transform: "translateZ(0)" }}>
          <div className="absolute top-1/2 right-0 w-1.5 h-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5ad1f5] shadow-[0_0_15px_rgba(90,209,245,0.8)]"></div>
        </div>
        <div className="absolute inset-[40%] border border-[rgba(143,167,255,0.08)] rounded-full animate-[spin_35s_linear_infinite]" style={{ willChange: "transform", transform: "translateZ(0)" }}></div>
      </div>

      {/* Enhanced Grid Pattern - GPU accelerated */}
      <div className="absolute inset-0 opacity-[0.04]">
        <div
          className="w-full h-full bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:60px_60px]"
          style={{
            transform: `translate3d(${mousePosition.x * 10}px, ${mousePosition.y * 10}px, 0)`,
            willChange: "transform",
            transition: "transform 0.15s ease-out",
          }}
        />
      </div>

      {/* Floating Geometric Shapes - Enhanced - GPU accelerated */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute border border-[rgba(124,231,198,0.12)]"
            style={{
              width: `${40 + i * 15}px`,
              height: `${40 + i * 15}px`,
              left: `${8 + i * 12}%`,
              top: `${15 + (i % 4) * 25}%`,
              borderRadius: i % 2 === 0 ? "50%" : "20%",
              transform: `translate3d(${mousePosition.x * (8 + i * 1.5)}px, ${mousePosition.y * (8 + i * 1.5)}px, 0) rotate(${i * 45}deg)`,
              willChange: "transform",
              animation: `floatShape ${8 + i * 2}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
              transition: "transform 0.15s ease-out",
            }}
          />
        ))}
        {/* Additional floating shapes with different styles - GPU accelerated */}
        <div className="absolute top-20 left-10 w-20 h-20 border border-[rgba(124,231,198,0.1)] rounded-2xl rotate-12 animate-[spin_20s_linear_infinite]" style={{ willChange: "transform", transform: "translateZ(0)" }}></div>
        <div className="absolute bottom-20 right-20 w-16 h-16 border border-[rgba(90,209,245,0.1)] rounded-full animate-[spin_15s_linear_infinite_reverse]" style={{ willChange: "transform", transform: "translateZ(0)" }}></div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Enhanced Status Badge - Matching LandingPageMinimal Style */}
          <div
            className={`group inline-flex items-center gap-3 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.3)] backdrop-blur-md shadow-xl shadow-[#7ce7c6]/20 hover:shadow-2xl hover:shadow-[#7ce7c6]/30 transition-[opacity,transform,box-shadow] duration-300 mb-8 sm:mb-10 md:mb-12 ${
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-10"
            }`}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[#7ce7c6] rounded-full blur-md opacity-50"></div>
              <div className="relative w-2.5 h-2.5 rounded-full bg-[#7ce7c6] animate-pulse shadow-[0_0_12px_rgba(124,231,198,0.9)]"></div>
            </div>
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none" className="text-[#7ce7c6]">
              <path d="M9 2L11 7L16 8L11 9L9 14L7 9L2 8L7 7L9 2Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            </svg>
            <span className="text-xs sm:text-sm font-black text-[#7ce7c6] uppercase tracking-[0.15em]">
              AI-Powered Designer
            </span>
            <div className="w-px h-3 bg-[rgba(124,231,198,0.3)]"></div>
            <span className="text-[10px] font-semibold text-[#7ce7c6]/70 uppercase">Live Now</span>
          </div>

          {/* Enhanced Main Headline - Multi-line with Staggered Animations */}
          <div className="space-y-1 sm:space-y-2 md:space-y-3 mb-10 sm:mb-12 md:mb-16">
            {/* Line 1: "Design studio" */}
            <div 
              className={`transform transition-[opacity,transform] duration-1000 ${
                isLoaded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-20"
              }`}
              style={{ transitionDelay: "0.2s" }}
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black leading-[0.9] tracking-tight">
                <span className="text-[#f2f5ff] inline-block transform hover:scale-105 transition-transform duration-300">Design studio</span>
              </h1>
            </div>
            
            {/* Line 2: "in your browser" */}
            <div 
              className={`transform transition-[opacity,transform] duration-1200 ${
                isLoaded ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-0 rotate-12"
              }`}
              style={{ transitionDelay: "0.4s" }}
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black leading-[0.9] tracking-tight">
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-[#7ce7c6] via-[#5ad1f5] via-[#8fa7ff] to-[#7ce7c6] bg-clip-text text-transparent bg-[length:300%_auto] animate-[gradient_6s_ease_infinite] inline-block transform hover:scale-110 transition-transform duration-500">
                    in your browser
                  </span>
                  <div 
                    className="absolute -bottom-2 sm:-bottom-3 left-0 h-1 sm:h-1.5 bg-gradient-to-r from-[#7ce7c6] to-[#5ad1f5] blur-sm transition-[width] duration-1000"
                    style={{
                      width: isLoaded ? "100%" : "0%",
                      transitionDelay: "1s",
                    }}
                  ></div>
                </span>
              </h1>
            </div>
            
            {/* Line 3: "Create premium" */}
            <div 
              className={`transform transition-[opacity,transform] duration-1000 ${
                isLoaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-20"
              }`}
              style={{ transitionDelay: "0.6s" }}
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black leading-[0.9] tracking-tight">
                <span className="text-[#f2f5ff] inline-block transform hover:scale-105 transition-transform duration-300">Create premium</span>
              </h1>
            </div>
            
            {/* Line 4: "Card Designs" - Dramatic */}
            <div 
              className={`transform transition-[opacity,transform] duration-1500 ${
                isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-0"
              }`}
              style={{ transitionDelay: "0.8s" }}
            >
              <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[11rem] font-black leading-[0.8] tracking-[-0.05em]">
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-[#5ad1f5] via-[#8fa7ff] via-[#7ce7c6] via-[#f6c27b] to-[#5ad1f5] bg-clip-text text-transparent bg-[length:400%_auto] animate-[gradient_5s_ease_infinite] drop-shadow-[0_0_60px_rgba(90,209,245,0.4)] inline-block transform hover:scale-110 transition-transform duration-500">
                    Card Designs
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#5ad1f5]/30 via-[#8fa7ff]/30 to-[#7ce7c6]/30 blur-3xl -z-10 animate-pulse"></div>
                  <div 
                    className="absolute -bottom-3 sm:-bottom-4 md:-bottom-5 left-0 h-1.5 sm:h-2 md:h-2.5 bg-gradient-to-r from-[#5ad1f5]/0 via-[#8fa7ff]/80 to-[#7ce7c6]/0 blur-md transition-[width] duration-1500"
                    style={{
                      width: isLoaded ? "100%" : "0%",
                      transitionDelay: "1.2s",
                    }}
                  ></div>
                </span>
              </h1>
            </div>
          </div>

            {/* Enhanced Subheadline */}
            <p
              className={`text-base sm:text-lg md:text-xl lg:text-2xl text-[#9fb3c9] mb-10 sm:mb-12 md:mb-14 max-w-4xl mx-auto leading-relaxed px-4 font-medium transform transition-[opacity,transform] duration-1000 ${
                isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
              }`}
              style={{ transitionDelay: "1.2s" }}
            >
              Professional design tools powered by AI. Create premium vinyl decals with{" "}
              <span className="relative inline-block group">
                <span className="text-[#7ce7c6] font-semibold relative z-10">holographic foils</span>
                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#7ce7c6] group-hover:w-full transition-all duration-500"></div>
              </span>
              ,{" "}
              <span className="relative inline-block group">
                <span className="text-[#7ce7c6] font-semibold relative z-10">matte textures</span>
                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#7ce7c6] group-hover:w-full transition-all duration-500"></div>
              </span>
              , and{" "}
              <span className="relative inline-block group">
                <span className="text-[#f6c27b] font-semibold relative z-10">precision patterns</span>
                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f6c27b] group-hover:w-full transition-all duration-500"></div>
              </span>
              —no experience required.
            </p>

          {/* CTA Button */}
          <div
            className={`flex justify-center transition-[opacity,transform] duration-1000 ${
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
            }`}
            style={{ transitionDelay: "0.6s" }}
          >
            <button
              onClick={onGetStarted}
              className="group relative px-12 sm:px-14 md:px-16 py-6 sm:py-7 md:py-8 bg-[linear-gradient(135deg,#5ad1f5_0%,#7ce7c6_50%,#8fa7ff_100%)] text-[#081420] font-black text-lg sm:text-xl md:text-2xl rounded-2xl hover:rounded-3xl transition-[transform,border-radius,border-color,box-shadow] duration-500 hover:scale-110 active:scale-95 shadow-[0_20px_60px_rgba(124,231,198,0.4)] hover:shadow-[0_30px_80px_rgba(124,231,198,0.6)] overflow-hidden min-w-[300px] sm:min-w-[340px] md:min-w-[380px] border-2 border-transparent hover:border-[rgba(124,231,198,0.5)]"
            >
              {/* Animated background sweep */}
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#7ce7c6_0%,#5ad1f5_50%,#8fa7ff_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
              
              {/* Button content */}
              <span className="relative z-10 flex items-center justify-center gap-3">
                <span className="relative">
                  Launch Designer
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#081420] group-hover:w-full transition-all duration-500"></div>
                </span>
                <svg width="24" height="24" viewBox="0 0 16 16" fill="none" className="group-hover:translate-x-3 group-hover:scale-110 transition-[transform] duration-300">
                  <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              
              {/* Animated border glow */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-[#5ad1f5] via-[#7ce7c6] to-[#8fa7ff] rounded-2xl blur-md opacity-0 group-hover:opacity-70 transition-opacity duration-500 -z-10 animate-pulse"></div>
            </button>
          </div>

          {/* Trust Indicators */}
          <div
            className={`mt-12 sm:mt-16 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-sm text-[#9fb3c9] transition-[opacity] duration-1000 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDelay: "0.8s" }}
          >
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                <path
                  d="M2 6L5 9L10 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>No design experience needed</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                <path
                  d="M2 6L5 9L10 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>300+ DPI print quality</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                <path
                  d="M2 6L5 9L10 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Real-time preview</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                <path
                  d="M2 6L5 9L10 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>AI-powered assistance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-[opacity] duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        style={{ transitionDelay: "1s" }}
      >
        <span className="text-xs text-[#9fb3c9] uppercase tracking-wider">Scroll to explore</span>
        <div className="w-px h-8 bg-gradient-to-b from-[#7ce7c6] to-transparent animate-pulse" />
      </div>

      {/* Custom Animations - Optimized for GPU */}
      <style>{`
        @keyframes floatShape {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(0, -20px, 0) rotate(180deg);
          }
        }
        
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        
        @keyframes blob {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          33% {
            transform: translate3d(30px, -50px, 0) scale(1.1);
          }
          66% {
            transform: translate3d(-20px, 20px, 0) scale(0.9);
          }
        }
        
        .animate-blob {
          animation: blob 7s ease-in-out infinite;
          will-change: transform;
          transform: translateZ(0);
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        @media (prefers-reduced-motion: reduce) {
          .animate-blob,
          .animate-[spin_30s_linear_infinite],
          .animate-[spin_25s_linear_infinite_reverse],
          .animate-[spin_35s_linear_infinite],
          .animate-[spin_20s_linear_infinite],
          .animate-[spin_15s_linear_infinite_reverse] {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
});

