import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Button } from './Button';
import { ArrowRight, Upload, Palette, Sparkles, Zap, MousePointerClick, Layers, Star, Wand2 } from 'lucide-react';
import { ART_STYLES } from '../constants';

interface LandingStepProps {
  onStart: () => void;
}

const Icons: Record<string, React.FC<any>> = {
  Zap, Palette, Grid: Layers, Sparkles, Brush: Palette, Box: Layers, PenTool: Palette, Star: Sparkles
};

export const LandingStep: React.FC<LandingStepProps> = ({ onStart }) => {
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const mouseMoveTimeoutRef = useRef<number | null>(null);
  
  const words = ["Essence", "Mythos", "Aura", "Echo"];
  const marqueeStyles = [...ART_STYLES, ...ART_STYLES]; // Double for seamless scroll

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Intersection Observer for performance optimization (can be used for lazy loading animations)
  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Can be used to trigger animations only when visible
        if (entry.isIntersecting) {
          // Animations are handled via CSS, but this could trigger additional effects
        }
      },
      { threshold: 0.1 }
    );
    
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Word cycling effect with smoother transitions
  useEffect(() => {
    if (prefersReducedMotion) return;
    
    const interval = setInterval(() => {
      setActiveWordIndex((prev) => (prev + 1) % words.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [words.length, prefersReducedMotion]);

  // Optimized mouse tracking with throttling
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (prefersReducedMotion) return;
    
    if (mouseMoveTimeoutRef.current) {
      cancelAnimationFrame(mouseMoveTimeoutRef.current);
    }
    
    mouseMoveTimeoutRef.current = requestAnimationFrame(() => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseMoveTimeoutRef.current) {
        cancelAnimationFrame(mouseMoveTimeoutRef.current);
      }
    };
  }, [handleMouseMove]);

  // Generate floating particles (reduced for performance)
  useEffect(() => {
    if (prefersReducedMotion) {
      setParticles([]);
      return;
    }
    
    const particleCount = window.innerWidth < 768 ? 10 : 20;
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);
  }, [prefersReducedMotion]);

  // Handle keyboard navigation for scroll
  const handleScrollToStyles = useCallback(() => {
    const stylesSection = document.getElementById('styles');
    if (stylesSection) {
      stylesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="w-full flex flex-col relative overflow-hidden">
       {/* Hero Section */}
       <section 
         ref={sectionRef}
         className="relative min-h-[90vh] flex items-center justify-center overflow-visible"
         aria-label="Hero section"
       >
          {/* Enhanced Abstract background blobs with parallax */}
          <div 
            className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-gradient-to-br from-primary-400/25 via-primary-500/20 to-purple-400/25 rounded-full blur-[120px] mix-blend-multiply transition-transform duration-1000 ease-out"
            style={{ 
              transform: prefersReducedMotion ? 'none' : `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)`,
              animation: prefersReducedMotion ? 'none' : 'blob 10s infinite'
            }}
            aria-hidden="true"
          ></div>
          <div 
            className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-purple-400/25 via-pink-400/20 to-primary-400/25 rounded-full blur-[120px] mix-blend-multiply transition-transform duration-1000 ease-out"
            style={{ 
              transform: prefersReducedMotion ? 'none' : `translate(${-mousePosition.x * 0.5}px, ${-mousePosition.y * 0.5}px)`,
              animation: prefersReducedMotion ? 'none' : 'blob 10s infinite 2s'
            }}
            aria-hidden="true"
          ></div>
          
          {/* Floating particles */}
          {!prefersReducedMotion && particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-2 h-2 rounded-full bg-primary-400/30 blur-sm animate-float"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${8 + Math.random() * 4}s`,
              }}
              aria-hidden="true"
            />
          ))}
          
          {/* Grid overlay for depth */}
          <div className="absolute inset-0 bg-grid-slate-100 opacity-[0.03] pointer-events-none" aria-hidden="true"></div>

          <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
            
            {/* Left: Copy */}
            <div className="text-left space-y-8 relative z-10">
              <div 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-primary-100/50 shadow-lg shadow-primary-500/10 backdrop-blur-xl hover:scale-105 transition-transform duration-300 group"
                style={{ animation: prefersReducedMotion ? 'none' : 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
                role="banner"
                aria-label="Product badge"
              >
                 <Sparkles className="w-4 h-4 text-primary-500 group-hover:rotate-180 transition-transform duration-500" aria-hidden="true" />
                 <span className="text-xs font-bold text-gray-800 tracking-wide uppercase">GALX AI Avatar Generator</span>
                 <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary-500/0 via-primary-500/10 to-primary-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" aria-hidden="true"></div>
              </div>

              <h1 
                className="text-6xl sm:text-7xl lg:text-8xl font-black text-gray-900 tracking-tight leading-[0.95]"
                style={{ animation: prefersReducedMotion ? 'none' : 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards 100ms' }}
              >
                <span className="block mb-2">Manifest your</span>
                <span className="relative inline-block min-w-[320px] h-[1.1em] overflow-hidden">
                  {/* Animated gradient background glow */}
                  <span className="absolute inset-0 bg-gradient-to-r from-primary-500 via-purple-500 via-pink-500 to-primary-500 blur-3xl opacity-40 animate-gradient bg-[length:200%_auto]"></span>
                  
                  {/* Word container with enhanced transitions */}
                  <span className="relative inline-block" aria-live="polite" aria-atomic="true">
                    {words.map((word, idx) => (
                      <span 
                         key={idx} 
                         className={`absolute left-0 top-0 inline-block transform origin-center
                           ${prefersReducedMotion 
                             ? 'transition-opacity duration-300'
                             : 'transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
                           }
                           ${idx === activeWordIndex 
                             ? 'opacity-100 translate-y-0 blur-0 scale-100 rotate-0' 
                             : idx < activeWordIndex
                               ? 'opacity-0 -translate-y-16 blur-lg scale-75 -rotate-12'
                               : 'opacity-0 translate-y-16 blur-lg scale-75 rotate-12'
                           }
                         `}
                         style={{
                           transitionDelay: idx === activeWordIndex ? '0ms' : '0ms',
                         }}
                      >
                        <span className="relative inline-block">
                          {/* Text with animated gradient */}
                          <span 
                            className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-purple-600 to-pink-600"
                            style={{ 
                              backgroundSize: prefersReducedMotion ? '100%' : '200% auto',
                              animation: prefersReducedMotion ? 'none' : 'text-shimmer 2.5s ease-out infinite alternate'
                            }}
                          >
                            {word}
                          </span>
                          {/* Decorative dot with pulse */}
                          <span 
                            className="inline-block w-3 h-3 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 ml-2 align-middle opacity-80"
                            style={{ animation: prefersReducedMotion ? 'none' : 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
                            aria-hidden="true"
                          ></span>
                        </span>
                      </span>
                    ))}
                    {/* Invisible placeholder for consistent sizing */}
                    <span className="opacity-0 pointer-events-none" aria-hidden="true">
                      {words[0]}.
                    </span>
                  </span>
                  
                  {/* Shimmer overlay effect */}
                  {!prefersReducedMotion && (
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer pointer-events-none" aria-hidden="true"></span>
                  )}
                </span>
              </h1>

              <p 
                className="text-lg sm:text-xl text-gray-600 max-w-2xl leading-relaxed font-medium"
                style={{ animation: prefersReducedMotion ? 'none' : 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards 200ms' }}
              >
                <span className="block mb-3 text-gray-500 italic text-base" role="text">
                  "The lens captures reality. We capture potential."
                </span>
                <span className="block">
                  Fuse <strong className="font-bold text-gray-800">biometric precision</strong> with <strong className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600">artistic chaos</strong> to generate avatars that don't just look like you—they <strong className="font-bold text-gray-800 relative">
                    feel
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 to-purple-500 opacity-60" aria-hidden="true"></span>
                  </strong> like you.
                </span>
              </p>

              <div 
                className="flex flex-wrap gap-4 pt-4"
                style={{ animation: prefersReducedMotion ? 'none' : 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards 300ms' }}
              >
                 <Button 
                   size="lg" 
                   onClick={onStart} 
                   className="rounded-full text-lg px-10 py-6 shadow-xl shadow-primary-500/30 hover:shadow-2xl hover:shadow-primary-500/50 hover:scale-105 transition-all duration-300 relative overflow-hidden group focus:outline-none focus:ring-4 focus:ring-primary-500/50"
                   aria-label="Begin creating your avatar"
                 >
                   <span className="absolute inset-0 bg-gradient-to-r from-primary-500/0 via-white/20 to-primary-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" aria-hidden="true"></span>
                   <span className="relative z-10 flex items-center">
                     Begin Creation <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                   </span>
                 </Button>
                 <Button 
                   variant="secondary" 
                   size="lg" 
                   className="rounded-full text-lg px-10 py-6 bg-white/70 backdrop-blur-xl border-gray-200/50 hover:bg-white/90 hover:border-primary-200 hover:scale-105 transition-all duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-primary-500/50" 
                   onClick={handleScrollToStyles}
                   aria-label="Explore available art styles"
                 >
                   Explore Styles
                 </Button>
              </div>
            </div>

            {/* Right: Enhanced 3D Visual */}
            <div 
              className="relative h-[500px] perspective-1000 hidden lg:flex items-center justify-center"
              style={{ 
                transform: prefersReducedMotion ? 'none' : `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)`,
                animation: prefersReducedMotion ? 'none' : 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards 500ms'
              }}
              aria-label="Style preview cards"
            >
               <div 
                 className="relative w-72 h-96 preserve-3d group cursor-pointer"
                 onMouseEnter={() => !prefersReducedMotion && setIsCardHovered(true)}
                 onMouseLeave={() => setIsCardHovered(false)}
                 onFocus={() => !prefersReducedMotion && setIsCardHovered(true)}
                 onBlur={() => setIsCardHovered(false)}
                 tabIndex={0}
                 role="group"
                 aria-label="Interactive style cards"
               >
                  {/* The Cards Fan */}
                  {[0, 1, 2].map((i) => {
                      const styles = [ART_STYLES[0], ART_STYLES[3], ART_STYLES[5]];
                      const style = styles[i];
                      const Icon = Icons[style.iconName] || Star;
                      
                      const transformStyle = prefersReducedMotion
                        ? 'none'
                        : isCardHovered 
                          ? `rotateY(0deg) rotateX(0deg) translateZ(0px) translateX(${i * 140 - 140}px) rotateZ(${(i - 1) * 10}deg)`
                          : `rotateY(-20deg) rotateX(10deg) translateZ(${i * -40}px) translateX(${i * 20}px) translateY(${i * -20}px)`;

                      return (
                        <div 
                          key={i}
                          className={`absolute inset-0 rounded-[2rem] bg-white shadow-2xl shadow-gray-900/10 border border-gray-100/50 p-6 flex flex-col justify-between overflow-hidden
                            ${i === 0 ? 'z-30' : i === 1 ? 'z-20' : 'z-10'}
                            group/card
                            ${prefersReducedMotion ? '' : 'transition-all duration-700 ease-out'}
                          `}
                          style={{
                            transform: transformStyle
                          }}
                          role="article"
                          aria-label={`${style.name} style preview`}
                        >
                           {/* Animated gradient overlay */}
                           <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 via-purple-500/0 to-pink-500/0 group-hover/card:from-primary-500/5 group-hover/card:via-purple-500/5 group-hover/card:to-pink-500/5 transition-all duration-700"></div>
                           
                           <div className={`w-16 h-16 rounded-2xl ${style.previewColor} bg-opacity-20 flex items-center justify-center text-gray-800 group-hover/card:scale-110 group-hover/card:rotate-6 transition-all duration-500 relative z-10`}>
                              <Icon className="w-8 h-8 group-hover/card:scale-110 transition-transform duration-500" />
                              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                           </div>
                           <div className="relative z-10">
                              <h3 className="text-2xl font-bold text-gray-900 group-hover/card:text-transparent group-hover/card:bg-clip-text group-hover/card:bg-gradient-to-r group-hover/card:from-primary-600 group-hover/card:to-purple-600 transition-all duration-500">{style.name}</h3>
                              <p className="text-sm text-gray-500 mt-2 group-hover/card:text-gray-600 transition-colors duration-500">{style.description}</p>
                           </div>
                           <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 rounded-[2rem] pointer-events-none opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
                           
                           {/* Shine effect */}
                           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000 ease-in-out rounded-[2rem] pointer-events-none"></div>
                        </div>
                      );
                  })}
               </div>
               {/* Enhanced Floor Shadow with animation */}
               <div className="absolute -bottom-12 w-64 h-20 bg-gradient-to-t from-gray-900/20 via-gray-900/10 to-transparent blur-2xl rounded-[100%] transform rotate-x-60 animate-pulse-slow"></div>
               <div className="absolute -bottom-8 w-48 h-16 bg-primary-500/10 blur-xl rounded-[100%] transform rotate-x-60 animate-pulse animation-delay-1000"></div>
            </div>
          </div>
       </section>

       {/* Enhanced Animated Skewed Marquee */}
       <section 
         className="py-20 relative z-20 overflow-hidden -mt-20 pointer-events-none select-none"
         aria-label="Art styles showcase"
       >
          <div className="transform -rotate-3 origin-left scale-110 bg-white/50 backdrop-blur-xl border-y border-white/50 py-8 shadow-2xl relative overflow-hidden">
             {/* Gradient fade edges for seamless loop */}
             <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-white/50 via-white/30 to-transparent z-10 pointer-events-none" aria-hidden="true"></div>
             <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-white/50 via-white/30 to-transparent z-10 pointer-events-none" aria-hidden="true"></div>
             
             {/* Seamless marquee container */}
             <div 
               className="flex gap-12 w-max" 
               style={{ animation: prefersReducedMotion ? 'none' : 'marquee 30s linear infinite' }}
               aria-hidden="true"
             >
                {/* First set */}
                {marqueeStyles.map((style, idx) => (
                   <div key={`first-${style.id}-${idx}`} className="flex items-center gap-4 opacity-70 grayscale hover:grayscale-0 transition-all duration-500 shrink-0 group/item">
                      <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-800 via-gray-600 to-gray-400 uppercase tracking-tighter whitespace-nowrap group-hover/item:from-primary-600 group-hover/item:via-purple-600 group-hover/item:to-pink-600 transition-all duration-500">
                        {style.name}
                      </span>
                      <Star className="w-6 h-6 text-primary-400 fill-current shrink-0 animate-pulse group-hover/item:scale-125 group-hover/item:text-purple-500 transition-all duration-500" />
                   </div>
                ))}
                {/* Duplicate set for seamless loop */}
                {marqueeStyles.map((style, idx) => (
                   <div key={`second-${style.id}-${idx}`} className="flex items-center gap-4 opacity-70 grayscale hover:grayscale-0 transition-all duration-500 shrink-0 group/item">
                      <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-800 via-gray-600 to-gray-400 uppercase tracking-tighter whitespace-nowrap group-hover/item:from-primary-600 group-hover/item:via-purple-600 group-hover/item:to-pink-600 transition-all duration-500">
                        {style.name}
                      </span>
                      <Star className="w-6 h-6 text-primary-400 fill-current shrink-0 animate-pulse group-hover/item:scale-125 group-hover/item:text-purple-500 transition-all duration-500" />
                   </div>
                ))}
             </div>
          </div>
       </section>

       {/* How It Works */}
       <section className="py-32 relative z-10" aria-label="How it works">
          <div className="max-w-7xl mx-auto px-6 text-center mb-20">
             <h2 className="text-4xl font-bold text-gray-900">Alchemy in Three Steps</h2>
             <p className="mt-4 text-gray-500">A frictionless path from reality to hyper-reality.</p>
          </div>
          
          <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-8">
             {[
                { icon: Upload, title: "Secure Portal", desc: "Drop your photo into the secure portal. Data is processed in-memory and vanishes after generation." },
                { icon: MousePointerClick, title: "Curated Aesthetics", desc: "Select from our library of fine-tuned visual languages, from Cyberpunk to Oil Painting." },
                { icon: Wand2, title: "Neural Synthesis", desc: "The Gemini 2.5 engine reconstructs your features into a new artistic existence." }
             ].map((step, idx) => (
               <article 
                 key={idx} 
                 className="group relative p-8 rounded-3xl bg-white border border-gray-100 shadow-xl shadow-gray-200/50 hover:-translate-y-2 transition-all duration-500 focus-within:ring-4 focus-within:ring-primary-500/50 focus-within:outline-none"
                 tabIndex={0}
               >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-50 to-transparent rounded-bl-[100px] opacity-50 group-hover:scale-110 transition-transform"></div>
                  
                  <div className="relative z-10 w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-gray-900/30 group-hover:rotate-6 transition-transform duration-300" aria-hidden="true">
                     <step.icon className="w-7 h-7" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">{step.title}</h3>
                  <p className="text-gray-500 leading-relaxed relative z-10">{step.desc}</p>
               </article>
             ))}
          </div>
       </section>

       {/* Bento Grid Styles */}
       <section id="styles" className="py-32 bg-white/60 backdrop-blur-lg relative">
          <div className="max-w-7xl mx-auto px-6">
             <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-5xl font-black text-gray-900 tracking-tight">Visual Languages</h2>
                  <p className="mt-4 text-xl text-gray-500 max-w-xl">Select the medium for your new identity.</p>
                </div>
                <Button onClick={onStart} className="hidden md:flex" icon={<ArrowRight className="w-4 h-4"/>}>View All</Button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-6 h-auto md:h-[600px]">
                {/* Featured Large Item */}
                <div 
                   onClick={onStart}
                   onKeyDown={(e) => {
                     if (e.key === 'Enter' || e.key === ' ') {
                       e.preventDefault();
                       onStart();
                     }
                   }}
                   className="md:col-span-2 md:row-span-2 relative rounded-[2rem] overflow-hidden cursor-pointer group shadow-2xl shadow-purple-900/5 focus:outline-none focus:ring-4 focus:ring-primary-500/50"
                   tabIndex={0}
                   role="button"
                   aria-label="View Cyberpunk style"
                >
                   <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-blue-600 mix-blend-multiply opacity-90 transition-opacity group-hover:opacity-100"></div>
                   <div className="absolute inset-0 p-10 flex flex-col justify-between">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
                         <Sparkles className="w-8 h-8" />
                      </div>
                      <div>
                         <h3 className="text-4xl font-bold text-white mb-2">Cyberpunk</h3>
                         <p className="text-purple-100 text-lg">Neon-soaked aesthetic with high contrast and futuristic elements.</p>
                      </div>
                   </div>
                   {/* Hover Shine */}
                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                </div>

                {/* Smaller Grid Items */}
                {ART_STYLES.slice(1, 5).map((style) => {
                   const Icon = Icons[style.iconName] || Star;
                   return (
                      <div 
                        key={style.id} 
                        onClick={onStart}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onStart();
                          }
                        }}
                        className="relative rounded-[2rem] bg-white border border-gray-100 p-6 flex flex-col justify-between cursor-pointer hover:border-primary-300 hover:shadow-xl transition-all duration-300 group overflow-hidden focus:outline-none focus:ring-4 focus:ring-primary-500/50"
                        tabIndex={0}
                        role="button"
                        aria-label={`View ${style.name} style`}
                      >
                         <div className={`absolute top-0 right-0 w-24 h-24 ${style.previewColor} opacity-10 rounded-bl-full group-hover:scale-150 transition-transform duration-500`}></div>
                         
                         <Icon className="w-8 h-8 text-gray-700 mb-4 relative z-10" />
                         
                         <div className="relative z-10">
                            <h4 className="font-bold text-lg text-gray-900 group-hover:text-primary-600 transition-colors">{style.name}</h4>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{style.description}</p>
                         </div>
                      </div>
                   )
                })}
             </div>
             
             <div className="mt-12 text-center md:hidden">
                <Button onClick={onStart} className="w-full">View All Styles</Button>
             </div>
          </div>
       </section>

       {/* CTA Footer */}
       <section className="py-24 text-center relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary-50/50 pointer-events-none"></div>
           <div className="max-w-3xl mx-auto px-6 relative z-10">
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 tracking-tight">Your reality is just the raw material.</h2>
              <Button size="lg" onClick={onStart} variant="magical" className="rounded-full px-12 py-6 text-lg shadow-2xl shadow-primary-500/40 hover:scale-105 transition-transform duration-300">
                 Begin Metamorphosis
              </Button>
              <p className="mt-6 text-xs text-gray-400 uppercase tracking-widest font-medium">Instant Processing • 4K Fidelity • Pure Magic</p>
           </div>
       </section>
    </div>
  );
};

