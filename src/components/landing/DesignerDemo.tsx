import { useState, useEffect, useRef } from "react";
import { Check, Sparkles, Zap, Layers, Cpu } from "lucide-react";

type Step = 1 | 2 | 3;

export function DesignerDemo() {
  const [step, setStep] = useState<Step>(1);
  const [progress, setProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Initializing...");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const phraseIntervalRef = useRef<number | null>(null);

  // Demo overlay image - using a gradient pattern
  const demoOverlay = "data:image/svg+xml," + encodeURIComponent(`
    <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#5ad1f5;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#7ce7c6;stop-opacity:1" />
        </linearGradient>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#grad)"/>
      <rect width="400" height="300" fill="url(#grid)"/>
      <circle cx="200" cy="150" r="80" fill="rgba(255,255,255,0.2)"/>
      <text x="200" y="160" font-family="Arial" font-size="48" font-weight="bold" fill="white" text-anchor="middle">GALX</text>
    </svg>
  `);

  // Mock result images - using gradients that match the design system
  const mockResult1 = "data:image/svg+xml," + encodeURIComponent(`
    <svg width="400" height="250" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="card1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0fffc7;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#5918df;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" rx="20" fill="url(#card1)"/>
      <rect x="20" y="20" width="60" height="40" rx="4" fill="rgba(255,255,255,0.3)"/>
      <text x="200" y="130" font-family="Arial" font-size="24" fill="white" text-anchor="middle">4920 •••• •••• 8291</text>
      <text x="200" y="180" font-family="Arial" font-size="16" fill="rgba(255,255,255,0.8)" text-anchor="middle">GALX</text>
    </svg>
  `);

  const mockResult2 = "data:image/svg+xml," + encodeURIComponent(`
    <svg width="400" height="250" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="card2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#67e8f9;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#a855f7;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" rx="20" fill="url(#card2)"/>
      <rect x="20" y="20" width="60" height="40" rx="4" fill="rgba(255,255,255,0.3)"/>
      <text x="200" y="130" font-family="Arial" font-size="24" fill="white" text-anchor="middle">4920 •••• •••• 8291</text>
      <text x="200" y="180" font-family="Arial" font-size="16" fill="rgba(255,255,255,0.8)" text-anchor="middle">GALX</text>
    </svg>
  `);

  useEffect(() => {
    // Auto-start the demo
    const startDemo = () => {
      // Step 1: Show upload (3 seconds with smooth transitions)
      setStep(1);
      setIsTransitioning(false);
      setOverlayVisible(false);
      setProgress(0);
      setShowResults(false);
      
      window.setTimeout(() => {
        // Smooth transition to step 2
        setIsTransitioning(true);
        window.setTimeout(() => {
          setStep(2);
          setIsTransitioning(false);
          setOverlayVisible(true);
          
          // Small delay before starting generation
          window.setTimeout(() => {
            setIsGenerating(true);
            setProgress(0);
            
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
              phraseIndex = (phraseIndex + 1) % phrases.length;
              setLoadingMessage(phrases[phraseIndex]);
            }, 1800);

            // Smoother progress bar animation with easing
            let currentProgress = 0;
            const targetProgress = 100;
            const duration = 6500; // 6.5 seconds
            const startTime = Date.now();
            
            const updateProgress = () => {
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
              if (intervalRef.current !== null) window.cancelAnimationFrame(intervalRef.current);
              if (phraseIntervalRef.current) window.clearInterval(phraseIntervalRef.current);
              setProgress(100);
              
              // Smooth transition to results
              window.setTimeout(() => {
                setIsGenerating(false);
                setIsTransitioning(true);
                window.setTimeout(() => {
                  setStep(3);
                  setIsTransitioning(false);
                  setShowResults(true);
                  
                  // Reset after showing results for 6 seconds
                  window.setTimeout(() => {
                    setIsTransitioning(true);
                    window.setTimeout(() => {
                      setShowResults(false);
                      setProgress(0);
                      setOverlayVisible(false);
                      setStep(1);
                      setIsTransitioning(false);
                      // Restart demo after a brief pause
                      window.setTimeout(startDemo, 800);
                    }, 300);
                  }, 6000);
                }, 300);
              }, 200);
            }, 6500);
          }, 400);
        }, 300);
      }, 3000);
    };

    // Initial delay before starting
    const initialTimeout = window.setTimeout(startDemo, 500);

    return () => {
      if (intervalRef.current !== null) window.cancelAnimationFrame(intervalRef.current);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      if (phraseIntervalRef.current) window.clearInterval(phraseIntervalRef.current);
      window.clearTimeout(initialTimeout);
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
        <div className="bg-[rgba(255,255,255,0.03)] backdrop-blur-sm border border-[rgba(255,255,255,0.12)] rounded-2xl p-6 md:p-8 overflow-hidden">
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
                <div className={`transition-all duration-700 ease-out delay-75 ${
                  isTransitioning ? 'opacity-0 -translate-x-8 scale-95' : 'opacity-100 translate-x-0 scale-100'
                }`}>
                  <div className="relative rounded-xl overflow-hidden border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.05)] aspect-video group hover:border-[rgba(124,231,198,0.4)] transition-all duration-500 hover:shadow-[0_0_40px_rgba(124,231,198,0.2)]">
                    <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,255,199,0.1)] to-[rgba(89,24,223,0.1)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <img src={mockResult1} alt="Variant Alpha" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute bottom-4 left-4 right-4 transform transition-all duration-500 group-hover:translate-y-[-4px]">
                      <div className="bg-[rgba(3,5,16,0.9)] backdrop-blur-md rounded-lg px-4 py-2.5 border border-[rgba(124,231,198,0.2)]">
                        <div className="text-sm font-bold text-white flex items-center gap-2">
                          <Sparkles className="w-3 h-3 text-[#7ce7c6]" />
                          Variant Alpha
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`transition-all duration-700 ease-out delay-150 ${
                  isTransitioning ? 'opacity-0 translate-x-8 scale-95' : 'opacity-100 translate-x-0 scale-100'
                }`}>
                  <div className="relative rounded-xl overflow-hidden border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.05)] aspect-video group hover:border-[rgba(124,231,198,0.4)] transition-all duration-500 hover:shadow-[0_0_40px_rgba(124,231,198,0.2)]">
                    <div className="absolute inset-0 bg-gradient-to-br from-[rgba(103,232,249,0.1)] to-[rgba(168,85,247,0.1)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <img src={mockResult2} alt="Variant Beta" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute bottom-4 left-4 right-4 transform transition-all duration-500 group-hover:translate-y-[-4px]">
                      <div className="bg-[rgba(3,5,16,0.9)] backdrop-blur-md rounded-lg px-4 py-2.5 border border-[rgba(124,231,198,0.2)]">
                        <div className="text-sm font-bold text-white flex items-center gap-2">
                          <Sparkles className="w-3 h-3 text-[#7ce7c6]" />
                          Variant Beta
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

