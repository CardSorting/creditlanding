'use client';

import { useState, useEffect, useRef } from "react";
import { Check, Sparkles, Zap, Layers, Cpu, Play, Pause, RotateCcw, Eye, Download, Upload, Wand2 } from "lucide-react";

type Step = 1 | 2 | 3;

export function DesignerDemo() {
  const [step, setStep] = useState<Step>(1);
  const [progress, setProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Initializing...");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [currentFeature, setCurrentFeature] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const phraseIntervalRef = useRef<number | null>(null);
  const allTimeoutsRef = useRef<number[]>([]);

  // Demo overlay image - using a more sophisticated pattern
  const demoOverlay = "data:image/svg+xml," + encodeURIComponent(`
    <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#5ad1f5;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#7ce7c6;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#5ad1f5;stop-opacity:1" />
        </linearGradient>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.15)"/>
        </pattern>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <rect width="400" height="300" fill="url(#grad)"/>
      <rect width="400" height="300" fill="url(#dots)" opacity="0.5"/>
      <g filter="url(#glow)">
        <circle cx="200" cy="150" r="60" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
        <circle cx="200" cy="150" r="80" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
        <path d="M200,90 L210,130 L250,140 L210,150 L200,190 L190,150 L150,140 L190,130 Z" fill="white" opacity="0.9"/>
      </g>
      <text x="200" y="240" font-family="Arial" font-size="14" font-weight="bold" fill="white" text-anchor="middle" opacity="0.8">AI Design Asset</text>
    </svg>
  `);

  // Enhanced mock result images with more realistic card designs
  const mockResult1 = "data:image/svg+xml," + encodeURIComponent(`
    <svg width="400" height="250" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="card1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0fffc7;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#3d9dff;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#5918df;stop-opacity:1" />
        </linearGradient>
        <pattern id="texture1" width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.5" fill="rgba(255,255,255,0.08)"/>
        </pattern>
        <filter id="shimmer1">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <rect width="400" height="250" rx="20" fill="url(#card1)"/>
      <rect width="400" height="250" rx="20" fill="url(#texture1)"/>
      <rect x="20" y="20" width="65" height="45" rx="6" fill="rgba(255,255,255,0.25)" filter="url(#shimmer1)"/>
      <rect x="22" y="22" width="61" height="41" rx="5" fill="rgba(255,255,255,0.15)"/>
      <path d="M30,35 L35,45 L45,35 L40,30 Z" fill="rgba(255,255,255,0.6)"/>
      <text x="35" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="white" letter-spacing="2">4920</text>
      <text x="100" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="rgba(255,255,255,0.7)" letter-spacing="2">••••</text>
      <text x="165" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="rgba(255,255,255,0.7)" letter-spacing="2">••••</text>
      <text x="230" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="white" letter-spacing="2">8291</text>
      <text x="35" y="220" font-family="Arial" font-size="12" fill="rgba(255,255,255,0.9)" font-weight="bold">JANE SMITH</text>
      <text x="340" y="220" font-family="Arial" font-size="12" fill="rgba(255,255,255,0.9)" font-weight="bold" text-anchor="end">12/28</text>
      <g transform="translate(340, 25)">
        <circle cx="0" cy="0" r="20" fill="rgba(255,255,255,0.3)"/>
        <circle cx="15" cy="0" r="20" fill="rgba(255,255,255,0.4)"/>
      </g>
    </svg>
  `);

  const mockResult2 = "data:image/svg+xml," + encodeURIComponent(`
    <svg width="400" height="250" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="card2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f093fb;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#f5576c;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#ffa726;stop-opacity:1" />
        </linearGradient>
        <pattern id="texture2" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill="rgba(255,255,255,0.05)"/>
        </pattern>
        <filter id="shimmer2">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <rect width="400" height="250" rx="20" fill="url(#card2)"/>
      <rect width="400" height="250" rx="20" fill="url(#texture2)"/>
      <rect x="20" y="20" width="65" height="45" rx="6" fill="rgba(255,255,255,0.25)" filter="url(#shimmer2)"/>
      <rect x="22" y="22" width="61" height="41" rx="5" fill="rgba(255,255,255,0.15)"/>
      <circle cx="38" cy="42" r="8" fill="rgba(255,255,255,0.5)"/>
      <circle cx="52" cy="42" r="8" fill="rgba(255,255,255,0.6)"/>
      <text x="35" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="white" letter-spacing="2">4920</text>
      <text x="100" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="rgba(255,255,255,0.7)" letter-spacing="2">••••</text>
      <text x="165" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="rgba(255,255,255,0.7)" letter-spacing="2">••••</text>
      <text x="230" y="190" font-family="'Courier New', monospace" font-size="22" font-weight="bold" fill="white" letter-spacing="2">8291</text>
      <text x="35" y="220" font-family="Arial" font-size="12" fill="rgba(255,255,255,0.9)" font-weight="bold">JANE SMITH</text>
      <text x="340" y="220" font-family="Arial" font-size="12" fill="rgba(255,255,255,0.9)" font-weight="bold" text-anchor="end">12/28</text>
      <g transform="translate(340, 25)">
        <circle cx="0" cy="0" r="20" fill="rgba(255,255,255,0.3)"/>
        <circle cx="15" cy="0" r="20" fill="rgba(255,255,255,0.4)"/>
      </g>
    </svg>
  `);

  const features = [
    {
      icon: <Sparkles className="w-4 h-4" />,
      title: "AI Pattern Recognition",
      description: "Neural network analyzes design elements and composition"
    },
    {
      icon: <Layers className="w-4 h-4" />,
      title: "Smart Layering",
      description: "Automatically optimizes layer hierarchy for print quality"
    },
    {
      icon: <Cpu className="w-4 h-4" />,
      title: "Dual Variant Generation",
      description: "Creates two unique variations from your source design"
    },
    {
      icon: <Zap className="w-4 h-4" />,
      title: "Instant Render",
      description: "Real-time preview with production-ready output"
    }
  ];

  const handlePause = () => {
    setIsPaused(true);
    if (intervalRef.current !== null) window.cancelAnimationFrame(intervalRef.current);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (phraseIntervalRef.current) window.clearInterval(phraseIntervalRef.current);
    allTimeoutsRef.current.forEach(t => window.clearTimeout(t));
    allTimeoutsRef.current = [];
  };

  const handlePlay = () => {
    setIsPaused(false);
    startDemo();
  };

  const handleRestart = () => {
    handlePause();
    setStep(1);
    setProgress(0);
    setIsGenerating(false);
    setShowResults(false);
    setIsTransitioning(false);
    setOverlayVisible(false);
    setSelectedCard(null);
    setIsPaused(false);
    const timeout = window.setTimeout(() => startDemo(), 300);
    allTimeoutsRef.current.push(timeout);
  };

  const startDemo = () => {
    if (isPaused) return;
    
    // Step 1: Show upload (3 seconds with smooth transitions)
    setStep(1);
    setIsTransitioning(false);
    setOverlayVisible(false);
    setProgress(0);
    setShowResults(false);
    setCurrentFeature(0);
    
    const t1 = window.setTimeout(() => {
      if (isPaused) return;
      // Smooth transition to step 2
      setIsTransitioning(true);
      setCurrentFeature(1);
      
      const t2 = window.setTimeout(() => {
        if (isPaused) return;
        setStep(2);
        setIsTransitioning(false);
        setOverlayVisible(true);
        
        // Small delay before starting generation
        const t3 = window.setTimeout(() => {
          if (isPaused) return;
          setIsGenerating(true);
          setProgress(0);
          setCurrentFeature(2);
          
          // Simulate generation progress with smoother phrase changes
          const phrases = [
            "Analyzing Geometry",
            "Initiating Dual Fabrication",
            "Calibrating Variant Alpha",
            "Synthesizing Variant Beta",
            "Finalizing Composites"
          ];
          
          let phraseIndex = 0;
          setLoadingMessage(phrases[0]);
          
          phraseIntervalRef.current = window.setInterval(() => {
            if (isPaused) return;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            setLoadingMessage(phrases[phraseIndex]);
          }, 1800);

          // Smoother progress bar animation with easing
          let currentProgress = 0;
          const targetProgress = 100;
          const duration = 6500; // 6.5 seconds
          const startTime = Date.now();
          
          const updateProgress = () => {
            if (isPaused) return;
            const elapsed = Date.now() - startTime;
            const progressRatio = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out cubic)
            const eased = 1 - Math.pow(1 - progressRatio, 3);
            currentProgress = eased * targetProgress;
            
            setProgress(Math.min(currentProgress, 99));
            
            if (progressRatio < 1) {
              intervalRef.current = window.requestAnimationFrame(updateProgress);
            } else {
              setProgress(100);
            }
          };
          
          intervalRef.current = window.requestAnimationFrame(updateProgress);

          // Complete after 6.5 seconds
          timeoutRef.current = window.setTimeout(() => {
            if (isPaused) return;
            if (intervalRef.current !== null) window.cancelAnimationFrame(intervalRef.current);
            if (phraseIntervalRef.current) window.clearInterval(phraseIntervalRef.current);
            setProgress(100);
            setCurrentFeature(3);
            
            // Smooth transition to results
            const t4 = window.setTimeout(() => {
              if (isPaused) return;
              setIsGenerating(false);
              setIsTransitioning(true);
              
              const t5 = window.setTimeout(() => {
                if (isPaused) return;
                setStep(3);
                setIsTransitioning(false);
                setShowResults(true);
                
                // Reset after showing results for 6 seconds
                const t6 = window.setTimeout(() => {
                  if (isPaused) return;
                  setIsTransitioning(true);
                  
                  const t7 = window.setTimeout(() => {
                    if (isPaused) return;
                    setShowResults(false);
                    setProgress(0);
                    setOverlayVisible(false);
                    setStep(1);
                    setIsTransitioning(false);
                    setSelectedCard(null);
                    // Restart demo after a brief pause
                    const t8 = window.setTimeout(() => {
                      if (!isPaused) startDemo();
                    }, 800);
                    allTimeoutsRef.current.push(t8);
                  }, 300);
                  allTimeoutsRef.current.push(t7);
                }, 6000);
                allTimeoutsRef.current.push(t6);
              }, 300);
              allTimeoutsRef.current.push(t5);
            }, 200);
            allTimeoutsRef.current.push(t4);
          }, 6500);
        }, 400);
        allTimeoutsRef.current.push(t3);
      }, 300);
      allTimeoutsRef.current.push(t2);
    }, 3000);
    allTimeoutsRef.current.push(t1);
  };

  useEffect(() => {
    // Initial delay before starting
    const initialTimeout = window.setTimeout(() => {
      if (!isPaused) startDemo();
    }, 500);
    allTimeoutsRef.current.push(initialTimeout);

    return () => {
      if (intervalRef.current !== null) window.cancelAnimationFrame(intervalRef.current);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      if (phraseIntervalRef.current) window.clearInterval(phraseIntervalRef.current);
      allTimeoutsRef.current.forEach(t => window.clearTimeout(t));
      allTimeoutsRef.current = [];
    };
  }, []);

  return (
    <section 
      className="py-24 px-6 border-t border-[rgba(255,255,255,0.12)] relative overflow-hidden"
      aria-labelledby="demo-heading"
    >
      {/* Ambient Background */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-[rgba(124,231,198,0.02)] to-transparent pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#7ce7c6]/5 rounded-full blur-[100px] pointer-events-none" style={{ willChange: "transform", transform: "translateZ(0)", contain: "layout style paint" }} />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#5ad1f5]/5 rounded-full blur-[100px] pointer-events-none" style={{ willChange: "transform", transform: "translateZ(0)", contain: "layout style paint" }} />
      
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(124,231,198,0.08)] border border-[rgba(124,231,198,0.2)] backdrop-blur-sm">
            <Wand2 className="w-4 h-4 text-[#7ce7c6]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#7ce7c6]">Interactive Demo</span>
          </div>
          
          <div className="space-y-4">
            <h2 
              id="demo-heading" 
              className="text-5xl md:text-6xl font-bold tracking-tight"
            >
              See It <span className="bg-linear-to-r from-[#7ce7c6] to-[#5ad1f5] bg-clip-text text-transparent">In Action</span>
            </h2>
            <p className="text-xl md:text-2xl text-[#9fb3c9] max-w-2xl mx-auto leading-relaxed">
              Watch how AI transforms your design into premium card variants in seconds
            </p>
          </div>
        </div>

          {/* Demo Container with Better Structure */}
          <div className="bg-linear-to-br from-[#030510] to-[#040814] border border-[rgba(255,255,255,0.1)] rounded-3xl overflow-hidden relative shadow-2xl shadow-black/50 group/container backdrop-blur-xl">
            
            {/* Enhanced Background with Depth */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-size-[32px_32px]"></div>
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#030510]/30 to-[#030510]/80"></div>

            {/* Enhanced Interactive Controls */}
            <div className="absolute top-6 right-6 z-40 flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
                <div className={`w-1.5 h-1.5 rounded-full ${isPaused ? 'bg-yellow-400' : 'bg-[#7ce7c6] animate-pulse'}`} />
                <span className="text-xs font-medium text-white/60">{isPaused ? 'Paused' : 'Live'}</span>
              </div>
              
              <div className="flex gap-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-1">
                {isPaused ? (
                  <button
                    onClick={handlePlay}
                    className="p-2 rounded-lg bg-[rgba(124,231,198,0.15)] hover:bg-[rgba(124,231,198,0.25)] text-[#7ce7c6] transition-[background-color,transform] duration-200 hover:scale-105 active:scale-95"
                    aria-label="Play demo"
                    title="Play"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                ) : (
                  <button
                    onClick={handlePause}
                    className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-[background-color,color,transform] duration-200 hover:scale-105 active:scale-95"
                    aria-label="Pause demo"
                    title="Pause"
                  >
                    <Pause className="w-4 h-4 fill-current" />
                  </button>
                )}
                <button
                  onClick={handleRestart}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200 hover:scale-105 active:scale-95"
                  aria-label="Restart demo"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Enhanced Progress Bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-white/5 to-white/10 z-30 overflow-hidden">
              <div 
                className="h-full bg-linear-to-r from-[#5ad1f5] via-[#7ce7c6] to-[#5ad1f5] shadow-[0_0_20px_rgba(124,231,198,0.5)] transition-[width] duration-1000 ease-out relative"
                style={{ width: `${((step - 1) / 2) * 100}%` }}
              >
                <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              </div>
            </div>
            
            {/* Enhanced Step Indicators */}
            <div className="absolute top-8 left-8 z-30 flex gap-6">
              {[
                { num: 1, label: "Upload", icon: <Upload className="w-3.5 h-3.5" /> },
                { num: 2, label: "Process", icon: <Cpu className="w-3.5 h-3.5" /> },
                { num: 3, label: "Result", icon: <Sparkles className="w-3.5 h-3.5" /> },
              ].map((s) => (
                <div 
                  key={s.num} 
                  className={`
                    flex items-center gap-3 transition-[opacity,transform] duration-500 
                    ${step >= s.num ? 'opacity-100 scale-100' : 'opacity-40 scale-95'}
                  `}
                  role="progressbar"
                  aria-valuenow={step}
                  aria-valuemin={1}
                  aria-valuemax={3}
                  aria-label={`Step ${s.num}: ${s.label}`}
                >
                  <div className={`
                    relative w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-[background-color,transform] duration-500
                    ${step === s.num 
                      ? 'bg-linear-to-br from-[#7ce7c6] to-[#5ad1f5] text-[#030510] shadow-lg shadow-[#7ce7c6]/30 scale-110' 
                      : step > s.num 
                        ? 'bg-[rgba(124,231,198,0.2)] border border-[#7ce7c6] text-[#7ce7c6]'
                        : 'bg-white/5 border border-white/20 text-white/50'
                    }
                  `}>
                    {step > s.num ? <Check className="w-4 h-4" /> : s.icon}
                    {step === s.num && (
                      <div className="absolute inset-0 rounded-xl border-2 border-[#7ce7c6] animate-ping opacity-75" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className={`
                      text-sm font-bold tracking-wide transition-colors duration-500
                      ${step === s.num ? 'text-[#7ce7c6]' : step > s.num ? 'text-white' : 'text-white/50'}
                    `}>
                      {s.label}
                    </span>
                    <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider">
                      Step {s.num}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Main Content Area with Fixed Height */}
            <div className="relative z-20 h-[650px] flex flex-col items-center justify-center p-12 pt-32">

              {/* Step 1: Upload State */}
              {step === 1 && (
                <div className={`absolute inset-x-12 top-32 bottom-12 flex items-center justify-center transition-[opacity,transform] duration-700 ease-out ${
                  isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
                }`}>
                <div className="w-full max-w-3xl mx-auto">
                  <div className="text-center mb-10 space-y-4">
                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-linear-to-r from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.3)] text-[#7ce7c6] text-xs font-bold uppercase tracking-widest backdrop-blur-md">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      AI Design Engine Ready
                    </div>
                    <h3 className="text-4xl font-bold transition-[opacity,transform] duration-500 tracking-tight">
                      Upload Your <span className="text-[#7ce7c6]">Design</span>
                    </h3>
                    <p className="text-lg text-[#9fb3c9] transition-[opacity,transform] duration-500">
                      Drop your artwork and watch the magic happen
                    </p>
                  </div>

                  {/* Enhanced Upload Area */}
                  <div className="relative group">
                    <div className="absolute inset-0 bg-linear-to-r from-[#5ad1f5]/20 to-[#7ce7c6]/20 blur-xl rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative w-full aspect-16/10 bg-linear-to-br from-[rgba(255,255,255,0.05)] to-[rgba(255,255,255,0.02)] border-2 border-dashed border-[rgba(124,231,198,0.3)] rounded-2xl flex items-center justify-center overflow-hidden transition-[border-color,background-color] duration-500 hover:border-[rgba(124,231,198,0.6)] hover:bg-[rgba(255,255,255,0.08)]">
                      {/* Animated Background */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,231,198,0.08)_0%,transparent_50%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                      <div className="absolute inset-0 bg-linear-to-br from-[rgba(90,209,245,0.05)] via-transparent to-[rgba(124,231,198,0.05)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      
                      {/* Content */}
                      <div className="relative z-10 flex flex-col items-center gap-6 transform transition-all duration-500 group-hover:scale-105">
                        <div className="relative">
                          <div className="absolute inset-0 bg-[#7ce7c6]/20 blur-2xl rounded-full" />
                          <div className="relative p-6 rounded-2xl bg-linear-to-br from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.3)] backdrop-blur-sm transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_40px_rgba(124,231,198,0.4)]">
                            <Layers className="w-12 h-12 text-[#7ce7c6] transition-transform duration-500 group-hover:rotate-12" />
                          </div>
                        </div>
                        <div className="text-center space-y-2">
                          <div className="text-base font-semibold text-white">Preparing upload...</div>
                          <div className="text-sm text-[#9fb3c9]">Demo will start automatically</div>
                        </div>
                        
                        {/* Loading Dots */}
                        <div className="flex gap-2">
                          {[0, 1, 2].map((i) => (
                            <div
                              key={i}
                              className="w-2 h-2 rounded-full bg-[#7ce7c6] animate-pulse"
                              style={{ animationDelay: `${i * 0.15}s` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tech Badges */}
                  <div className="mt-10 flex justify-center gap-6">
                    {[
                      { icon: <Layers className="w-5 h-5" />, label: "Smart Layers", color: "from-[#7ce7c6] to-[#5ad1f5]" },
                      { icon: <Cpu className="w-5 h-5" />, label: "Neural AI", color: "from-[#5ad1f5] to-[#8fa7ff]" },
                      { icon: <Zap className="w-5 h-5" />, label: "Instant", color: "from-[#f6c27b] to-[#7ce7c6]" },
                    ].map((tech, i) => (
                      <div 
                        key={i}
                        className="flex flex-col items-center gap-3 text-white/60 hover:text-white transition-all duration-300 hover:scale-105 cursor-default group/tech"
                      >
                        <div className={`p-3 rounded-xl bg-white/5 border border-white/10 group-hover/tech:border-white/20 transition-all duration-300`}>
                          {tech.icon}
                        </div>
                        <span className="text-xs uppercase tracking-widest font-bold">
                          {tech.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                </div>
              )}

          {/* Step 2: Enhanced Processing State */}
          {step === 2 && (
            <div className={`absolute inset-x-12 top-32 bottom-12 flex items-center justify-center transition-all duration-700 ease-out ${
              isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}>
            <div className="w-full max-w-3xl mx-auto">
              <div className="relative aspect-16/10 bg-linear-to-br from-[#030510] to-[#040814] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                {/* Enhanced Grid Background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-size-[20px_20px]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,231,198,0.05)_0%,transparent_70%)]" />
                
                {/* Content */}
                <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
                  {/* Asset Preview */}
                  <div className={`relative transition-all duration-1000 ${
                    isGenerating ? 'scale-90 opacity-40 blur-sm' : 'scale-100 opacity-100'
                  } ${overlayVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
                    <div className="relative">
                      <div className="absolute inset-0 bg-linear-to-r from-[#5ad1f5]/30 to-[#7ce7c6]/30 blur-3xl animate-pulse" />
                      <img
                        src={demoOverlay}
                        alt="Processing asset"
                        className="relative w-56 h-56 object-contain drop-shadow-[0_0_40px_rgba(90,209,245,0.4)]"
                      />
                    </div>
                  </div>

                  {/* Enhanced Processing Overlay */}
                  {isGenerating && (
                    <div className="absolute inset-0 z-20 overflow-hidden">
                      {/* Scanning Lines */}
                      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-[#7ce7c6] to-transparent shadow-[0_0_30px_#7ce7c6] animate-[scan_3s_ease-in-out_infinite]" />
                      <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-white to-transparent animate-[scan_2s_ease-in-out_infinite]" style={{ animationDelay: '0.5s' }} />
                      
                      {/* Processing UI */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md">
                        <div className="flex flex-col items-center gap-8 max-w-md">
                          {/* Enhanced Progress Ring */}
                          <div className="relative w-32 h-32">
                            {/* Outer Glow Ring */}
                            <div className="absolute inset-0 rounded-full bg-linear-to-r from-[#5ad1f5] to-[#7ce7c6] opacity-20 blur-xl animate-pulse" />
                            
                            {/* Progress SVG */}
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                              {/* Background Circle */}
                              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                              {/* Progress Circle */}
                              <circle 
                                cx="50" cy="50" r="42" fill="none" 
                                stroke="url(#progressGradient)" 
                                strokeWidth="5"
                                strokeLinecap="round"
                                strokeDasharray="264"
                                strokeDashoffset={264 - (264 * progress) / 100}
                                className="transition-all duration-300 ease-linear drop-shadow-[0_0_8px_rgba(124,231,198,0.6)]"
                              />
                              <defs>
                                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#5ad1f5" />
                                  <stop offset="100%" stopColor="#7ce7c6" />
                                </linearGradient>
                              </defs>
                            </svg>
                            
                            {/* Center Content */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <div className="text-3xl font-mono font-bold text-[#7ce7c6] drop-shadow-[0_0_8px_rgba(124,231,198,0.6)]">
                                {Math.round(progress)}%
                              </div>
                              <div className="text-xs text-white/40 uppercase tracking-wider mt-1">
                                Complete
                              </div>
                            </div>
                          </div>
                          
                          {/* Status Messages */}
                          <div className="flex flex-col items-center gap-3 text-center">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(124,231,198,0.1)] border border-[rgba(124,231,198,0.3)]">
                              <Cpu className="w-3.5 h-3.5 text-[#7ce7c6] animate-pulse" />
                              <span className="text-xs font-bold text-[#7ce7c6] uppercase tracking-wider">Processing</span>
                            </div>
                            
                            <h4 className="text-xl font-bold text-white tracking-wide">
                              {loadingMessage}
                            </h4>
                            <p className="text-sm text-white/50 font-mono uppercase tracking-wider">
                              Neural Network Active
                            </p>
                          </div>
                          
                          {/* Activity Indicators */}
                          <div className="flex gap-1.5">
                            {[0, 1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className="w-1.5 h-8 rounded-full bg-[#7ce7c6]/30"
                                style={{
                                  animation: `pulse 1.2s ease-in-out infinite`,
                                  animationDelay: `${i * 0.1}s`
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            </div>
          )}

          {/* Step 3: Enhanced Results State */}
          {step === 3 && showResults && (
            <div className={`absolute inset-x-12 top-32 bottom-12 flex items-center justify-center transition-all duration-700 ease-out overflow-y-auto ${
              isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}>
            <div className="w-full max-w-5xl mx-auto py-8">
              {/* Results Header */}
              <div className="text-center mb-8 space-y-3">
                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-linear-to-r from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.3)] backdrop-blur-md animate-pulse">
                  <Check className="w-4 h-4 text-[#7ce7c6]" />
                  <span className="text-xs font-bold text-[#7ce7c6] uppercase tracking-widest">Generation Complete</span>
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  Choose Your <span className="text-[#7ce7c6]">Variant</span>
                </h3>
                <p className="text-base text-[#9fb3c9]">
                  Two unique designs generated from your artwork
                </p>
              </div>

              {/* Enhanced Results Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { img: mockResult1, name: "Holographic Foil", id: 1, desc: "Premium metallic finish", badge: "Popular" },
                  { img: mockResult2, name: "Matte Finish", id: 2, desc: "Smooth elegant texture", badge: "New" }
                ].map((card, index) => (
                  <div
                    key={card.id}
                    onClick={() => setSelectedCard(selectedCard === card.id ? null : card.id)}
                    className={`
                      group/card relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500
                      ${selectedCard === card.id 
                        ? 'ring-2 ring-[#7ce7c6] shadow-[0_0_40px_rgba(124,231,198,0.3)] scale-[1.03] -translate-y-2' 
                        : 'border border-white/10 hover:border-[#7ce7c6]/50 hover:scale-[1.02] hover:-translate-y-1'
                      }
                    `}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* Glow Effect */}
                    <div className={`
                      absolute -inset-1 bg-linear-to-r from-[#5ad1f5] to-[#7ce7c6] rounded-2xl opacity-0 blur-xl transition-opacity duration-500
                      ${selectedCard === card.id ? 'opacity-30' : 'group-hover/card:opacity-20'}
                    `} />
                    
                    <div className="relative bg-linear-to-br from-[#030510] to-[#040814]">
                      {/* Image Container */}
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={card.img} 
                          alt={card.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105" 
                        />
                        
                        {/* Selection Overlay */}
                        <div className={`
                          absolute inset-0 bg-linear-to-br from-[#7ce7c6]/20 to-[#5ad1f5]/20 transition-opacity duration-300
                          ${selectedCard === card.id ? 'opacity-100' : 'opacity-0'}
                        `} />
                        
                        {/* Badge */}
                        <div className="absolute top-4 left-4">
                          <div className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white uppercase tracking-wider">
                            {card.badge}
                          </div>
                        </div>
                        
                        {/* Hover Controls */}
                        <div className={`
                          absolute top-4 right-4 flex gap-2 transition-all duration-300
                          ${selectedCard === card.id ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 group-hover/card:opacity-100 group-hover/card:translate-y-0'}
                        `}>
                          <button 
                            className="p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/20 hover:bg-white/10 hover:border-[#7ce7c6]/50 transition-all duration-200 hover:scale-110"
                            aria-label="Preview"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Eye className="w-4 h-4 text-white" />
                          </button>
                          <button 
                            className="p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/20 hover:bg-white/10 hover:border-[#7ce7c6]/50 transition-all duration-200 hover:scale-110"
                            aria-label="Download"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Download className="w-4 h-4 text-white" />
                          </button>
                        </div>
                        
                        {/* Selection Checkmark */}
                        {selectedCard === card.id && (
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                            <div className="w-16 h-16 rounded-full bg-[#7ce7c6] flex items-center justify-center shadow-lg shadow-[#7ce7c6]/50 animate-scale-in">
                              <Check className="w-8 h-8 text-[#030510]" strokeWidth={3} />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Card Info */}
                      <div className="p-5 bg-linear-to-br from-[rgba(255,255,255,0.05)] to-transparent border-t border-white/5">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-lg text-white">{card.name}</h4>
                          {selectedCard === card.id && (
                            <div className="flex items-center gap-1.5 bg-[#7ce7c6] text-[#030510] text-xs font-bold px-3 py-1 rounded-full">
                              <Check className="w-3 h-3" />
                              Selected
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-[#9fb3c9]">{card.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Action Hint */}
              {selectedCard && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-[#9fb3c9] flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#7ce7c6]" />
                    <span>Ready to proceed with your selection</span>
                  </p>
                </div>
              )}
            </div>
            </div>
          )}
            </div>

            {/* Enhanced Features Bar */}
            <div className="relative bg-linear-to-br from-white/3 to-white/1 border-t border-white/10 p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(124,231,198,0.03)_0%,transparent_50%)]" />
              
              <div className="relative grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
                {features.map((feature, index) => (
                  <div 
                    key={index} 
                    className={`
                      group/feature flex items-start gap-4 transition-all duration-500 cursor-default
                      ${currentFeature === index 
                        ? 'opacity-100 scale-100' 
                        : 'opacity-50 scale-95 hover:opacity-70 hover:scale-100'
                      }
                    `}
                  >
                    <div className={`
                      relative p-3 rounded-xl transition-all duration-500
                      ${currentFeature === index 
                        ? 'bg-linear-to-br from-[rgba(124,231,198,0.2)] to-[rgba(90,209,245,0.2)] text-[#7ce7c6] shadow-lg shadow-[#7ce7c6]/20 border border-[#7ce7c6]/30' 
                        : 'bg-white/5 text-white/40 border border-transparent group-hover/feature:bg-white/10 group-hover/feature:text-white/60'
                      }
                    `}>
                      {currentFeature === index && (
                        <div className="absolute inset-0 rounded-xl bg-[#7ce7c6]/20 animate-ping" />
                      )}
                      <div className="relative">
                        {feature.icon}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`
                        text-xs font-bold uppercase tracking-wider mb-2 transition-colors duration-500
                        ${currentFeature === index 
                          ? 'text-[#7ce7c6]' 
                          : 'text-white/60 group-hover/feature:text-white/80'
                        }
                      `}>
                        {feature.title}
                      </h4>
                      <p className="text-[11px] text-[#9fb3c9] leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Progress Dots */}
              <div className="flex justify-center gap-2 mt-6">
                {features.map((_, index) => (
                  <div
                    key={index}
                    className={`
                      h-1 rounded-full transition-all duration-500
                      ${currentFeature === index 
                        ? 'w-8 bg-[#7ce7c6]' 
                        : 'w-1 bg-white/20'
                      }
                    `}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>
    </section>
  );
}