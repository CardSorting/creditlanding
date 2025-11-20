import { useState, useEffect, useRef } from "react";
import { Check, Sparkles, Zap, Layers, Cpu } from "lucide-react";

type Step = 1 | 2 | 3;

export function DesignerDemo() {
  const [step, setStep] = useState<Step>(1);
  const [progress, setProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Initializing...");
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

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
      // Step 1: Show upload (2 seconds)
      setStep(1);
      setTimeout(() => {
        setStep(2);
        setIsGenerating(true);
        setProgress(0);
        
        // Simulate generation progress
        const phrases = [
          "Analyzing Geometry",
          "Initiating Dual Fabrication",
          "Calibrating Variant Alpha",
          "Synthesizing Variant Beta",
          "Finalizing Composites"
        ];
        
        let phraseIndex = 0;
        setLoadingMessage(phrases[0]);
        
        const phraseInterval = setInterval(() => {
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setLoadingMessage(phrases[phraseIndex]);
        }, 2000);

        // Progress bar animation
        intervalRef.current = window.setInterval(() => {
          setProgress((prev) => {
            if (prev >= 95) {
              return 95;
            }
            return prev + Math.random() * 5 + 2;
          });
        }, 200);

        // Complete after 6 seconds
        timeoutRef.current = window.setTimeout(() => {
          if (intervalRef.current) window.clearInterval(intervalRef.current);
          window.clearInterval(phraseInterval);
          setProgress(100);
          setIsGenerating(false);
          setStep(3);
          setShowResults(true);
          
          // Reset after showing results for 5 seconds
          window.setTimeout(() => {
            setShowResults(false);
            setProgress(0);
            setStep(1);
            // Restart demo after a brief pause
            window.setTimeout(startDemo, 1000);
          }, 5000);
        }, 6000);
      }, 2000);
    };

    startDemo();

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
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
                        w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-500
                        font-bold text-base backdrop-blur-md
                        ${
                          isActive
                            ? "border-[#7ce7c6] bg-[#030510]/80 text-[#7ce7c6] shadow-[0_0_20px_rgba(124,231,198,0.4)] ring-2 ring-[#7ce7c6]/20 scale-110"
                            : isCompleted
                            ? "border-[#7ce7c6] bg-[#7ce7c6] text-[#030510] shadow-lg scale-100"
                            : "border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.05)] text-[rgba(255,255,255,0.3)] scale-100"
                        }
                      `}
                    >
                      {isCompleted ? <Check className="w-6 h-6" /> : s.num}
                    </div>
                    <span
                      className={`
                        text-xs font-bold uppercase tracking-widest transition-all duration-300
                        ${
                          isActive
                            ? "text-[#7ce7c6] opacity-100"
                            : isCompleted
                            ? "text-[rgba(255,255,255,0.5)] opacity-100"
                            : "text-[rgba(255,255,255,0.3)] opacity-60"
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
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(124,231,198,0.1)] border border-[rgba(124,231,198,0.3)] text-[#7ce7c6] text-xs font-bold uppercase tracking-widest mb-6">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  AI Design Engine Active
                </div>
                <h3 className="text-3xl font-bold mb-4">Upload Your Design</h3>
                <p className="text-[#9fb3c9]">Drag and drop or click to upload</p>
              </div>

              <div className="relative aspect-video bg-[rgba(255,255,255,0.05)] border-2 border-dashed border-[rgba(124,231,198,0.3)] rounded-xl flex items-center justify-center overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-[rgba(90,209,245,0.1)] to-[rgba(124,231,198,0.1)] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10 flex flex-col items-center gap-4">
                  <div className="p-4 rounded-full bg-[rgba(124,231,198,0.1)] border border-[rgba(124,231,198,0.3)]">
                    <Layers className="w-8 h-8 text-[#7ce7c6]" />
                  </div>
                  <div className="text-sm text-[#9fb3c9]">Demo: Auto-uploading...</div>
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
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4">
                  {isGenerating ? (
                    <span className="animate-pulse text-[#7ce7c6]">Processing...</span>
                  ) : (
                    "Artifact Aligned"
                  )}
                </h3>
                <p className="text-[#9fb3c9]">
                  {isGenerating
                    ? "The neural network is calculating light, shadow, and geometry for dual variants."
                    : "Confirm your asset alignment before initiating the dual generation sequence."}
                </p>
              </div>

              <div className="relative aspect-video bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] rounded-xl overflow-hidden">
                {/* Preview Image */}
                <div
                  className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-700 ${
                    isGenerating ? "opacity-40 blur-sm scale-95 grayscale" : "opacity-100 scale-100"
                  }`}
                >
                  <img
                    src={demoOverlay}
                    alt="Demo overlay"
                    className="w-48 h-48 object-contain drop-shadow-lg"
                  />
                </div>

                {/* Loading Overlay */}
                {isGenerating && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[rgba(3,5,16,0.8)] backdrop-blur-sm">
                    <div className="relative w-24 h-24 flex items-center justify-center mb-6">
                      <div className="absolute w-12 h-12 bg-[#7ce7c6] rounded-full blur-md animate-pulse"></div>
                      <div className="absolute w-8 h-8 bg-white rounded-full blur-sm animate-pulse"></div>
                      <div className="absolute inset-0 rounded-full border-2 border-[#7ce7c6]/30 border-t-[#7ce7c6] animate-spin"></div>
                    </div>

                    <h4 className="text-xl font-bold text-[#7ce7c6] mb-4 tracking-widest">
                      {loadingMessage}
                    </h4>

                    {/* Progress Bar */}
                    <div className="w-64 h-2 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden border border-[rgba(255,255,255,0.05)] relative mt-4">
                      <div
                        className="h-full bg-gradient-to-r from-[#5ad1f5] via-[#7ce7c6] to-[#5ad1f5] transition-all duration-200 ease-out"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-shimmer w-full"></div>
                      </div>
                    </div>
                    <div className="flex justify-between w-64 mt-2">
                      <span className="text-[10px] font-mono text-[#7ce7c6]">PROCESSING</span>
                      <span className="text-[10px] font-mono text-[#5ad1f5]">{Math.round(progress)}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Results */}
          {step === 3 && showResults && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4">
                  Fabrication <span className="text-[#7ce7c6]">Complete</span>
                </h3>
                <p className="text-[#9fb3c9]">Your dual card variants have been generated.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="animate-in slide-in-from-left-4 duration-700 delay-100">
                  <div className="relative rounded-xl overflow-hidden border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.05)] aspect-video">
                    <img src={mockResult1} alt="Variant Alpha" className="w-full h-full object-cover" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-[rgba(3,5,16,0.8)] backdrop-blur-sm rounded-lg px-4 py-2">
                        <div className="text-sm font-bold text-white">Variant Alpha</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="animate-in slide-in-from-right-4 duration-700 delay-200">
                  <div className="relative rounded-xl overflow-hidden border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.05)] aspect-video">
                    <img src={mockResult2} alt="Variant Beta" className="w-full h-full object-cover" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-[rgba(3,5,16,0.8)] backdrop-blur-sm rounded-lg px-4 py-2">
                        <div className="text-sm font-bold text-white">Variant Beta</div>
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

