import { useState, useEffect, useRef } from "react";
import { Check, Sparkles, Zap, Layers, Cpu, Play, Pause, RotateCcw, Eye, Download } from "lucide-react";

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
    <section className="py-20 px-6 border-t border-[rgba(255,255,255,0.12)]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">See It In Action</h2>
          <p className="text-xl text-[#9fb3c9] max-w-2xl mx-auto">
            Watch how easy it is to create premium card designs in seconds
          </p>
        </div>

        {/* Demo Container */}
        <div className="bg-[rgba(255,255,255,0.03)] backdrop-blur-sm border border-[rgba(255,255,255,0.12)] rounded-2xl p-6 md:p-8 overflow-hidden relative">
          {/* Interactive Controls */}
          <div className="absolute top-6 right-6 z-30 flex gap-2">
            {isPaused ? (
              <button
                onClick={handlePlay}
                className="p-2.5 rounded-lg bg-[rgba(124,231,198,0.15)] border border-[rgba(124,231,198,0.3)] hover:bg-[rgba(124,231,198,0.25)] hover:border-[rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(124,231,198,0.3)] group"
                aria-label="Play demo"
              >
                <Play className="w-4 h-4 text-[#7ce7c6] group-hover:scale-110 transition-transform" />
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="p-2.5 rounded-lg bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.15)] hover:bg-[rgba(255,255,255,0.12)] hover:border-[rgba(255,255,255,0.25)] transition-all duration-300 hover:scale-110 group"
                aria-label="Pause demo"
              >
                <Pause className="w-4 h-4 text-[#9fb3c9] group-hover:text-[#f2f5ff] group-hover:scale-110 transition-all" />
              </button>
            )}
            <button
              onClick={handleRestart}
              className="p-2.5 rounded-lg bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.15)] hover:bg-[rgba(255,255,255,0.12)] hover:border-[rgba(255,255,255,0.25)] transition-all duration-300 hover:scale-110 group"
              aria-label="Restart demo"
            >
              <RotateCcw className="w-4 h-4 text-[#9fb3c9] group-hover:text-[#f2f5ff] group-hover:rotate-180 transition-all duration-500" />
            </button>
          </div>
          {/* Features Panel */}
          <div className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`
                  p-4 rounded-xl border transition-all duration-500 backdrop-blur-sm
                  ${currentFeature === index
                    ? 'bg-[rgba(124,231,198,0.12)] border-[rgba(124,231,198,0.4)] shadow-[0_0_20px_rgba(124,231,198,0.2)] scale-105'
                    : 'bg-[rgba(255,255,255,0.03)] border-[rgba(255,255,255,0.1)] scale-100'
                  }
                `}
              >
                <div className={`
                  flex items-center gap-2 mb-2 transition-colors duration-500
                  ${currentFeature === index ? 'text-[#7ce7c6]' : 'text-[#9fb3c9]'}
                `}>
                  {feature.icon}
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {feature.title}
                  </span>
                </div>
                <p className={`
                  text-[10px] leading-relaxed transition-colors duration-500
                  ${currentFeature === index ? 'text-[rgba(255,255,255,0.9)]' : 'text-[rgba(255,255,255,0.5)]'}
                `}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Progress Stepper */}
          <div className="mb-8 relative max-w-2xl mx-auto">
            <div className="absolute left-12 right-12 top-1/2 -translate-y-1/2 h-[1px] bg-[rgba(255,255,255,0.1)] -z-10"></div>
            <div
              className="absolute left-12 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-[#5ad1f5] via-[#7ce7c6] to-[#5ad1f5] -z-10 transition-all duration-700 ease-out"
              style={{ width: `calc(${((step - 1) / 2) * 100}% - 6rem)` }}
            ></div>

            <div className="flex items-center justify-between px-4 sm:px-12">
              {[
                { num: 1, label: "Upload" },
                { num: 2, label: "Processing" },
                { num: 3, label: "Results" },
              ].map((s) => {
                const isActive = step === s.num;
                const isCompleted = step > s.num;
                return (
                  <div key={s.num} className="flex flex-col items-center gap-4 relative z-10">
                    <div
                      className={`
                        w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-700 ease-out
                        font-bold text-base backdrop-blur-md
                        ${
                          isActive
                            ? "border-[#7ce7c6] bg-[#030510]/90 text-[#7ce7c6] shadow-[0_0_30px_rgba(124,231,198,0.5)] ring-4 ring-[#7ce7c6]/30 scale-110"
                            : isCompleted
                            ? "border-[#7ce7c6] bg-[#7ce7c6] text-[#030510] shadow-[0_0_20px_rgba(124,231,198,0.4)] scale-100"
                            : "border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.05)] text-[rgba(255,255,255,0.3)] scale-100"
                        }
                      `}
                    >
                      {isCompleted ? (
                        <Check className="w-6 h-6 transition-all duration-500 ease-out" />
                      ) : (
                        <span className="transition-all duration-500 ease-out">{s.num}</span>
                      )}
                    </div>
                    <span
                      className={`
                        text-xs font-bold uppercase tracking-widest transition-all duration-500 ease-out
                        ${
                          isActive
                            ? "text-[#7ce7c6] opacity-100 scale-105"
                            : isCompleted
                            ? "text-[rgba(255,255,255,0.6)] opacity-100 scale-100"
                            : "text-[rgba(255,255,255,0.3)] opacity-60 scale-100"
                        }
                      `}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 1: Upload */}
          {step === 1 && (
            <div className={`max-w-2xl mx-auto transition-all duration-700 ease-out ${
              isTransitioning ? 'opacity-0 translate-y-4 scale-95' : 'opacity-100 translate-y-0 scale-100'
            }`}>
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(124,231,198,0.1)] border border-[rgba(124,231,198,0.3)] text-[#7ce7c6] text-xs font-bold uppercase tracking-widest mb-6 backdrop-blur-sm">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  AI Design Engine Active
                </div>
                <h3 className="text-3xl font-bold mb-4 transition-all duration-500">Upload Your Design</h3>
                <p className="text-[#9fb3c9] transition-all duration-500">Drag and drop or click to upload</p>
              </div>

              <div className="relative aspect-video bg-[rgba(255,255,255,0.05)] border-2 border-dashed border-[rgba(124,231,198,0.3)] rounded-xl flex items-center justify-center overflow-hidden group transition-all duration-500 hover:border-[rgba(124,231,198,0.5)] hover:bg-[rgba(255,255,255,0.08)]">
                <div className="absolute inset-0 bg-gradient-to-br from-[rgba(90,209,245,0.1)] to-[rgba(124,231,198,0.1)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(124,231,198,0.1)_0%,_transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className="relative z-10 flex flex-col items-center gap-4 transform transition-all duration-500 group-hover:scale-105">
                  <div className="p-4 rounded-full bg-[rgba(124,231,198,0.1)] border border-[rgba(124,231,198,0.3)] backdrop-blur-sm transition-all duration-500 group-hover:bg-[rgba(124,231,198,0.2)] group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(124,231,198,0.3)]">
                    <Layers className="w-8 h-8 text-[#7ce7c6] transition-transform duration-500 group-hover:rotate-12" />
                  </div>
                  <div className="text-sm text-[#9fb3c9] transition-all duration-500">Demo: Auto-uploading...</div>
                </div>
              </div>

              <div className="mt-8 flex justify-center gap-8 opacity-60">
                <div className="flex flex-col items-center gap-2 text-[rgba(255,255,255,0.5)]">
                  <div className="p-3 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)]">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] uppercase tracking-widest font-bold">Smart Layering</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-[rgba(255,255,255,0.5)]">
                  <div className="p-3 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)]">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] uppercase tracking-widest font-bold">Neural Blend</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-[rgba(255,255,255,0.5)]">
                  <div className="p-3 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)]">
                    <Zap className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] uppercase tracking-widest font-bold">Instant Render</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Processing */}
          {step === 2 && (
            <div className={`max-w-2xl mx-auto transition-all duration-700 ease-out ${
              isTransitioning ? 'opacity-0 translate-y-4 scale-95' : 'opacity-100 translate-y-0 scale-100'
            }`}>
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4 transition-all duration-500">
                  {isGenerating ? (
                    <span className="text-[#7ce7c6] inline-block animate-pulse">Processing...</span>
                  ) : (
                    <span className="transition-all duration-500">Artifact Aligned</span>
                  )}
                </h3>
                <p className="text-[#9fb3c9] transition-all duration-500">
                  {isGenerating
                    ? "The neural network is calculating light, shadow, and geometry for dual variants."
                    : "Confirm your asset alignment before initiating the dual generation sequence."}
                </p>
              </div>

              <div className="relative aspect-video bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] rounded-xl overflow-hidden backdrop-blur-sm">
                {/* Preview Image */}
                <div
                  className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-1000 ease-out ${
                    isGenerating ? "opacity-30 blur-md scale-[0.96] grayscale-[0.3]" : "opacity-100 scale-100 blur-0 grayscale-0"
                  } ${overlayVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                >
                  <div className={`transition-all duration-1000 ease-out ${overlayVisible ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-90 rotate-3'}`}>
                    <img
                      src={demoOverlay}
                      alt="Demo overlay"
                      className="w-48 h-48 object-contain drop-shadow-2xl transition-all duration-700 hover:scale-105"
                    />
                  </div>
                </div>

                {/* Loading Overlay */}
                {isGenerating && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[rgba(3,5,16,0.85)] backdrop-blur-md transition-opacity duration-700">
                    <div className="relative w-28 h-28 flex items-center justify-center mb-8">
                      {/* Outer glow */}
                      <div className="absolute inset-0 bg-[#7ce7c6] rounded-full blur-2xl opacity-30 animate-pulse"></div>
                      {/* Middle glow */}
                      <div className="absolute w-16 h-16 bg-[#7ce7c6] rounded-full blur-lg opacity-40 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      {/* Inner core */}
                      <div className="absolute w-10 h-10 bg-white rounded-full blur-sm opacity-60 animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                      {/* Spinning ring */}
                      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#7ce7c6] border-r-[#5ad1f5] animate-spin" style={{ animationDuration: '2s' }}></div>
                      {/* Inner ring */}
                      <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-[#7ce7c6] border-l-[#5ad1f5] animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
                    </div>

                    <h4 className="text-xl font-bold text-[#7ce7c6] mb-6 tracking-widest transition-all duration-500 ease-out">
                      <span className="inline-block">{loadingMessage}</span>
                    </h4>

                    {/* Progress Bar */}
                    <div className="w-72 h-2.5 bg-[rgba(255,255,255,0.08)] rounded-full overflow-hidden border border-[rgba(255,255,255,0.1)] relative backdrop-blur-sm">
                      <div
                        className="h-full bg-gradient-to-r from-[#5ad1f5] via-[#7ce7c6] to-[#5ad1f5] transition-all duration-300 ease-out relative overflow-hidden"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
                        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-[#7ce7c6] blur-sm"></div>
                      </div>
                    </div>
                    <div className="flex justify-between w-72 mt-3">
                      <span className="text-[10px] font-mono text-[#7ce7c6] opacity-80">PROCESSING</span>
                      <span className="text-[10px] font-mono text-[#5ad1f5] font-bold">{Math.round(progress)}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Results */}
          {step === 3 && showResults && (
            <div className={`transition-all duration-700 ease-out ${
              isTransitioning ? 'opacity-0 translate-y-4 scale-95' : 'opacity-100 translate-y-0 scale-100'
            }`}>
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4 transition-all duration-500">
                  Fabrication <span className="text-[#7ce7c6] inline-block">Complete</span>
                </h3>
                <p className="text-[#9fb3c9] transition-all duration-500">Your dual card variants have been generated.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { img: mockResult1, name: "Variant Alpha", id: 1, colors: ["#0fffc7", "#5918df"] },
                  { img: mockResult2, name: "Variant Beta", id: 2, colors: ["#f093fb", "#ffa726"] }
                ].map((card, index) => (
                  <div
                    key={card.id}
                    className={`transition-all duration-700 ease-out ${
                      index === 0 ? 'delay-75' : 'delay-150'
                    } ${
                      isTransitioning
                        ? `opacity-0 ${index === 0 ? '-translate-x-8' : 'translate-x-8'} scale-95`
                        : 'opacity-100 translate-x-0 scale-100'
                    }`}
                  >
                    <div
                      onClick={() => setSelectedCard(selectedCard === card.id ? null : card.id)}
                      className={`
                        relative rounded-xl overflow-hidden border bg-[rgba(255,255,255,0.05)] aspect-video group cursor-pointer
                        transition-all duration-500
                        ${selectedCard === card.id
                          ? 'border-[rgba(124,231,198,0.6)] shadow-[0_0_50px_rgba(124,231,198,0.3)] scale-[1.02] ring-2 ring-[rgba(124,231,198,0.3)]'
                          : 'border-[rgba(255,255,255,0.12)] hover:border-[rgba(124,231,198,0.4)] hover:shadow-[0_0_40px_rgba(124,231,198,0.2)] hover:scale-[1.01]'
                        }
                      `}
                    >
                      <div className={`
                        absolute inset-0 bg-gradient-to-br transition-opacity duration-500
                        ${index === 0 ? 'from-[rgba(15,255,199,0.1)] to-[rgba(89,24,223,0.1)]' : 'from-[rgba(240,147,251,0.1)] to-[rgba(255,167,38,0.1)]'}
                        ${selectedCard === card.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
                      `}></div>
                      
                      <img
                        src={card.img}
                        alt={card.name}
                        className={`w-full h-full object-cover transition-all duration-700 ${
                          selectedCard === card.id ? 'scale-105' : 'group-hover:scale-105'
                        }`}
                      />
                      
                      {/* Action Buttons */}
                      <div className={`
                        absolute top-4 right-4 flex gap-2 transition-all duration-300
                        ${selectedCard === card.id ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0'}
                      `}>
                        <button
                          className="p-2 rounded-lg bg-[rgba(3,5,16,0.95)] backdrop-blur-md border border-[rgba(124,231,198,0.3)] hover:bg-[rgba(124,231,198,0.2)] hover:border-[rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-110"
                          aria-label="View card"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#7ce7c6]" />
                        </button>
                        <button
                          className="p-2 rounded-lg bg-[rgba(3,5,16,0.95)] backdrop-blur-md border border-[rgba(124,231,198,0.3)] hover:bg-[rgba(124,231,198,0.2)] hover:border-[rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-110"
                          aria-label="Download card"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Download className="w-3.5 h-3.5 text-[#7ce7c6]" />
                        </button>
                      </div>
                      
                      {/* Card Info */}
                      <div className={`
                        absolute bottom-4 left-4 right-4 transform transition-all duration-500
                        ${selectedCard === card.id ? 'translate-y-0' : 'group-hover:translate-y-[-4px]'}
                      `}>
                        <div className="bg-[rgba(3,5,16,0.95)] backdrop-blur-xl rounded-xl px-4 py-3 border border-[rgba(124,231,198,0.25)]">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-[#7ce7c6] animate-pulse" />
                              <span className="text-sm font-bold text-white">{card.name}</span>
                            </div>
                            {selectedCard === card.id && (
                              <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[rgba(124,231,198,0.15)] border border-[rgba(124,231,198,0.3)]">
                                <Check className="w-3 h-3 text-[#7ce7c6]" />
                                <span className="text-[10px] font-bold text-[#7ce7c6] uppercase tracking-wider">Selected</span>
                              </div>
                            )}
                          </div>
                          {selectedCard === card.id && (
                            <div className="mt-2 pt-2 border-t border-[rgba(255,255,255,0.1)] flex items-center justify-between text-[10px] text-[rgba(255,255,255,0.7)]">
                              <span>Resolution: 3000x1875px</span>
                              <span>Format: PNG</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Selection Indicator */}
                      {selectedCard === card.id && (
                        <div className="absolute inset-0 pointer-events-none">
                          <div className="absolute inset-0 bg-gradient-to-br from-[rgba(124,231,198,0.1)] to-transparent animate-pulse"></div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

