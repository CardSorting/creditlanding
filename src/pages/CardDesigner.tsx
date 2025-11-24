'use client';

import React, { useState, useEffect, useRef, MouseEvent } from 'react';
import { Wand2, AlertCircle, Download, RefreshCw, ArrowLeft, Check, Sparkles, Zap, Layers, Cpu, Fingerprint, Terminal, Grid3x3 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FileUploader } from '../components/FileUploader';
import { queueImageGeneration, getJobStatus } from '../services/gemini';
import { createUserDesign } from '../services/userDesigns';
import { useAuth } from '../contexts/AuthContext';

const DEFAULT_PROMPT = "Place the second image on top of the first image. The second image must be completely opaque and cover the underlying area of the first image. It is crucial that the second image retains its own original colors and background exactly, without being affected, tinted, or blended by the color of the first image.";
const VARIANT_PROMPT = "Realistically apply the second image (the design) onto the main object or surface in the first image (the stock photo). The design must conform to the object's perspective, geometry, and lighting to appear as if it is physically printed on the item. Create a high-quality, photorealistic product mockup.";

const TEMPLATE_1_URL = "https://f005.backblazeb2.com/file/printeregg/Screenshot+2025-11-17+at+10.01.39%E2%80%AFPM.png";
const TEMPLATE_2_URL = "https://f005.backblazeb2.com/file/printeregg/unnamed.png";

// Meteors Component for Background
const Meteors = () => {
  const meteors = new Array(15).fill(true);
  return (
    <>
      {meteors.map((_, idx) => (
        <span
          key={"meteor" + idx}
          className="animate-meteor absolute top-1/2 left-1/2 h-0.5 w-0.5 rounded-[9999px] bg-slate-500 shadow-[0_0_0_1px_#ffffff10] rotate-[215deg] before:content-[''] before:absolute before:top-1/2 before:transform before:-translate-y-[50%] before:w-[50px] before:h-[1px] before:bg-gradient-to-r before:from-[#64748b] before:to-transparent"
          style={{
            top: 0,
            left: Math.floor(Math.random() * 100) + "%",
            animationDelay: Math.random() * 1 + 0.2 + "s",
            animationDuration: Math.floor(Math.random() * 8 + 2) + "s",
          }}
        ></span>
      ))}
    </>
  );
};

// Background Spotlight Following Mouse
const MouseSpotlight = () => {
  const divRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!divRef.current) return;
      divRef.current.style.setProperty('--x', `${e.clientX}px`);
      divRef.current.style.setProperty('--y', `${e.clientY}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div 
      ref={divRef}
      className="pointer-events-none fixed inset-0 z-[1] opacity-40 transition-opacity duration-300"
      style={{
        background: 'radial-gradient(800px circle at var(--x, 50%) var(--y, 50%), rgba(99, 102, 241, 0.15), transparent 40%)'
      }}
    />
  );
};

// Floating Particles behind result
const NanoParticles = () => {
  const particles = new Array(20).fill(true);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-indigo-400/50 rounded-full animate-rise"
          style={{
            left: `${Math.random() * 100}%`,
            bottom: '-10px',
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${3 + Math.random() * 4}s`
          }}
        />
      ))}
    </div>
  );
};

// Magnetic Button for tactile interaction
const MagneticButton = ({ children, onClick, className, disabled }: { children: React.ReactNode, onClick?: () => void, className?: string, disabled?: boolean }) => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!btnRef.current || disabled) return;
    const { left, top, width, height } = btnRef.current.getBoundingClientRect();
    const x = (e.clientX - (left + width / 2)) * 0.2;
    const y = (e.clientY - (top + height / 2)) * 0.2;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <button
      ref={btnRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      className={className}
    >
      {children}
    </button>
  );
};

// Confetti Burst for Success
const ConfettiBurst = ({ active }: { active: boolean }) => {
  if (!active) return null;
  const particles = new Array(50).fill(0);
  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center">
      {particles.map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-full animate-flash"
          style={{
            backgroundColor: ['#818cf8', '#c084fc', '#38bdf8', '#f472b6'][Math.floor(Math.random() * 4)],
            left: '50%',
            top: '50%',
            transform: `rotate(${Math.random() * 360}deg) translate(${100 + Math.random() * 300}px)`,
            animationDuration: `${0.5 + Math.random() * 1}s`,
            animationFillMode: 'forwards'
          }}
        />
      ))}
    </div>
  );
};

// Decoded Text Animation Component
const DecodedText = ({ text, isDecoding }: { text: string, isDecoding: boolean }) => {
  const [displayText, setDisplayText] = useState(text);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";

  useEffect(() => {
    if (!isDecoding) {
      setDisplayText(text);
      return;
    }

    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(() => 
        text
          .split("")
          .map((_letter, index) => {
            if (index < iteration) {
              return text[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      
      if (iteration >= text.length) { 
        clearInterval(interval);
      }
      
      iteration += 1 / 3;
    }, 30);

    return () => clearInterval(interval);
  }, [text, isDecoding]);

  return <span>{displayText}</span>;
};

// Quantum Loader (The Centerpiece)
const QuantumLoader = () => {
  return (
    <div className="relative w-32 h-32 flex items-center justify-center perspective-1000">
      {/* Inner Core */}
      <div className="absolute w-12 h-12 bg-indigo-500 rounded-full blur-md animate-pulse-fast"></div>
      <div className="absolute w-8 h-8 bg-white rounded-full blur-sm animate-pulse"></div>
      
      {/* Rings */}
      <div className="absolute inset-0 rounded-full border-2 border-indigo-500/30 border-t-indigo-400 animate-spin-slow shadow-[0_0_30px_rgba(99,102,241,0.2)]"></div>
      <div className="absolute inset-2 rounded-full border-2 border-fuchsia-500/30 border-b-fuchsia-400 animate-spin-reverse shadow-[0_0_30px_rgba(217,70,239,0.2)]"></div>
      
      {/* 3D Orbits */}
      <div className="absolute w-full h-full rounded-full border border-cyan-400/30 animate-orbit-x shadow-[0_0_10px_rgba(34,211,238,0.2)]"></div>
      <div className="absolute w-full h-full rounded-full border border-violet-400/30 animate-orbit-y shadow-[0_0_10px_rgba(167,139,250,0.2)]"></div>
    </div>
  );
};

// System Log Console
const SystemLog = ({ active }: { active: boolean }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  
  const logMessages = [
    "Initializing Neural Core...",
    "Allocating Tensor Buffers...",
    "Optimizing Latent Space Vectors...",
    "Analyzing Geometric Constraints...",
    "Fetching Texture Maps...",
    "Applying Specular Highlights...",
    "Refining Edge Detection...",
    "Synthesizing Alpha Channels...",
    "Calibrating Color Gamut...",
    "Finalizing Composite Render...",
    "Verification Complete."
  ];

  useEffect(() => {
    if (!active) {
      setLogs([]);
      return;
    }

    let i = 0;
    const interval = setInterval(() => {
      if (i < logMessages.length) {
        const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
        setLogs(prev => [...prev, `[${timestamp}] ${logMessages[i]}`]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [active]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!active) return null;

  return (
    <div className="hidden md:block absolute bottom-8 right-8 w-64 h-48 bg-slate-950/90 border border-indigo-500/20 rounded-lg p-3 font-mono text-[10px] text-indigo-300/80 overflow-hidden shadow-2xl z-40 animate-in slide-in-from-right-4 fade-in duration-700 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-indigo-500/20 pb-1 mb-2">
        <span className="flex items-center gap-1 font-bold text-indigo-400"><Terminal className="w-3 h-3"/> SYSTEM.LOG</span>
        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
      </div>
      <div className="space-y-1 h-[calc(100%-24px)] overflow-y-auto scrollbar-none">
        {logs.map((log, idx) => (
          <div key={idx} className="animate-in slide-in-from-left-2 fade-in duration-300 whitespace-nowrap overflow-hidden text-ellipsis">
            <span className="text-slate-500 mr-1">&gt;</span>{log}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

// Reusable Tilt Card Component for Result Grid
const TiltCard = ({ 
  imageSrc, 
  title, 
  index
}: { 
  imageSrc: string, 
  title: string, 
  index: number;
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate rotation values (max 15 degrees)
    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = `nano-variant-${index + 1}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col items-center gap-6 perspective-1000 group/card animate-materialize" style={{ animationDelay: `${index * 200}ms` }}>
        <div 
          ref={cardRef}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          className="relative w-full cursor-crosshair preserve-3d transition-transform duration-200 ease-out will-change-transform"
          style={{ 
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          {/* Ambient Glow Behind */}
          <div 
              className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-[2rem] blur-3xl opacity-20 transition-opacity duration-500 group-hover/card:opacity-40 translate-z-[-20px]"
          ></div>
          
          {/* The Card */}
          <div className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-black/80 border border-white/10 bg-slate-900 aspect-[4/3] sm:aspect-video w-full">
              {/* Glossy Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-20 pointer-events-none"></div>
              
              <img src={imageSrc} alt={title} className="w-full h-full object-cover relative z-10" />
              
              {/* Holographic Foil Layer */}
              <div 
                  className="absolute inset-0 pointer-events-none z-30 mix-blend-color-dodge opacity-30 transition-opacity duration-300"
                  style={{
                      background: `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.3) ${40 + tilt.y}%, rgba(165, 180, 252, 0.4) ${50 + tilt.y}%, transparent 80%)`,
                      transform: 'scale(1.2)'
                  }}
              ></div>

              {/* Specular Highlight */}
              <div 
                  className="absolute inset-0 pointer-events-none z-30 mix-blend-overlay opacity-0 group-hover/card:opacity-60 transition-opacity duration-300"
                  style={{
                      background: `radial-gradient(circle at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.8) 0%, transparent 50%)`
                  }}
              ></div>
          </div>
      </div>
      
      <div className="flex flex-col items-center gap-3 w-full">
        <h3 className="text-xl font-display font-bold text-white tracking-wide">{title}</h3>
        <MagneticButton
            onClick={handleDownload}
            className="w-full py-3 px-4 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 rounded-xl text-slate-300 hover:text-white font-medium transition-all flex items-center justify-center gap-2 group/btn active:scale-[0.98]"
        >
            <Download className="w-4 h-4 group-hover/btn:-translate-y-1 transition-transform" />
            Download Asset
        </MagneticButton>
      </div>
    </div>
  );
}

export default function CardDesigner() {
  const { user, isAuth } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<number>(1); // 1: Upload, 2: Generate, 3: Result
  const [baseTemplates, setBaseTemplates] = useState<{ t1: string | null, t2: string | null }>({ t1: null, t2: null });
  const [overlayImage, setOverlayImage] = useState<string | null>(null);
  const [generatedVariants, setGeneratedVariants] = useState<{ v1: string | null, v2: string | null }>({ v1: null, v2: null });
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isTemplateLoading, setIsTemplateLoading] = useState<boolean>(true);
  const [loadingMessage, setLoadingMessage] = useState<string>("Initializing...");
  const [showFlash, setShowFlash] = useState(false);
  
  // Refs to track polling state and prevent updates after unmount
  const pollingRefs = useRef<{ 
    timeouts: ReturnType<typeof setTimeout>[], 
    isActive: boolean,
    completed: { job1: boolean, job2: boolean },
    progress: { job1: number, job2: number },
    partialTimeout: ReturnType<typeof setTimeout> | null,
    globalTimeout: ReturnType<typeof setTimeout> | null,
    startTime: number | null,
    checkCompleteLock: boolean
  }>({ 
    timeouts: [], 
    isActive: false,
    completed: { job1: false, job2: false },
    progress: { job1: 0, job2: 0 },
    partialTimeout: null,
    globalTimeout: null,
    startTime: null,
    checkCompleteLock: false
  });

  
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setIsTemplateLoading(true);
        const [res1, res2] = await Promise.all([
            fetch(TEMPLATE_1_URL),
            fetch(TEMPLATE_2_URL)
        ]);

        if (!res1.ok || !res2.ok) throw new Error("Failed to load template images");
        
        const blob1 = await res1.blob();
        const blob2 = await res2.blob();
        
        const reader1 = new FileReader();
        const reader2 = new FileReader();

        const p1 = new Promise<string>((resolve) => {
            reader1.onloadend = () => resolve(reader1.result as string);
            reader1.readAsDataURL(blob1);
        });

        const p2 = new Promise<string>((resolve) => {
            reader2.onloadend = () => resolve(reader2.result as string);
            reader2.readAsDataURL(blob2);
        });

        const [base1, base2] = await Promise.all([p1, p2]);
        setBaseTemplates({ t1: base1, t2: base2 });
        setIsTemplateLoading(false);

      } catch (err) {
        console.error(err);
        setError("Failed to load the template images. Please refresh the page.");
        setIsTemplateLoading(false);
      }
    };

    loadTemplates();
  }, []);


  useEffect(() => {
    if (isGenerating) {
      const phrases = [
        "ANALYZING GEOMETRY",
        "INITIATING DUAL FABRICATION",
        "CALIBRATING VARIANT ALPHA",
        "SYNTHESIZING VARIANT BETA",
        "FINALIZING COMPOSITES"
      ];
      
      let i = 0;
      setLoadingMessage(phrases[0]);
      
      const interval = setInterval(() => {
        i = (i + 1) % phrases.length;
        setLoadingMessage(phrases[i]);
      }, 2500);

      // Simulate Progress
      setProgress(0);
      const progressInterval = setInterval(() => {
        setProgress(prev => {
            if (prev < 90) {
                // Random increment between 1 and 5 to feel organic
                return prev + Math.random() * 4;
            }
            return prev;
        });
      }, 200);

      return () => {
        clearInterval(interval);
        clearInterval(progressInterval);
      };
    }
  }, [isGenerating]);

  const handleOverlayImageUpload = (base64: string) => {
    setOverlayImage(base64);
    setError(null);
    setStep(2);
  };

  const pollJobStatus = async (
    jobId: string, 
    jobKey: 'job1' | 'job2',
    onComplete: (result: string) => void, 
    onError: (error: string) => void
  ) => {
    const pollInterval = 2000; // Poll every 2 seconds
    const maxAttempts = 60; // Max 2 minutes of polling
    let attempts = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      // Check if polling should continue
      if (!pollingRefs.current.isActive || pollingRefs.current.completed[jobKey]) {
        return;
      }

      try {
        const status = await getJobStatus(jobId);
        
        // Check again after async operation
        if (!pollingRefs.current.isActive || pollingRefs.current.completed[jobKey]) {
          return;
        }
        
        // Update progress based on job status (only if still active)
        if (pollingRefs.current.isActive) {
          let jobProgress = 0;
          if (status.progress !== undefined) {
            jobProgress = status.progress;
          } else if (status.status === 'processing') {
            jobProgress = 50; // Estimate 50% when processing
          } else if (status.status === 'pending') {
            jobProgress = 10; // Estimate 10% when pending
          }
          
          // Update individual job progress
          pollingRefs.current.progress[jobKey] = jobProgress;
          
          // Calculate weighted progress: each job contributes 50% to total
          // If one job is complete (100%), it contributes 50%, the other contributes its progress * 0.5
          const job1Weight = pollingRefs.current.completed.job1 ? 50 : pollingRefs.current.progress.job1 * 0.5;
          const job2Weight = pollingRefs.current.completed.job2 ? 50 : pollingRefs.current.progress.job2 * 0.5;
          const totalProgress = job1Weight + job2Weight;
          
          setProgress(Math.min(Math.round(totalProgress), 99)); // Cap at 99% until both complete
        }

        if (status.status === 'completed' && status.result?.imageDataUrl) {
          if (!pollingRefs.current.completed[jobKey] && pollingRefs.current.isActive) {
            pollingRefs.current.completed[jobKey] = true;
            pollingRefs.current.progress[jobKey] = 100; // Mark as complete
            
            // Update overall progress - completed job contributes 50%
            const job1Weight = pollingRefs.current.completed.job1 ? 50 : pollingRefs.current.progress.job1 * 0.5;
            const job2Weight = pollingRefs.current.completed.job2 ? 50 : pollingRefs.current.progress.job2 * 0.5;
            const totalProgress = job1Weight + job2Weight;
            setProgress(Math.min(Math.round(totalProgress), 99));
            
            onComplete(status.result.imageDataUrl);
          }
          return;
        }

        if (status.status === 'failed') {
          if (!pollingRefs.current.completed[jobKey] && pollingRefs.current.isActive) {
            pollingRefs.current.completed[jobKey] = true;
            onError(status.error || 'Job failed');
          }
          return;
        }

        attempts++;
        if (attempts >= maxAttempts) {
          if (!pollingRefs.current.completed[jobKey] && pollingRefs.current.isActive) {
            pollingRefs.current.completed[jobKey] = true;
            onError('Job timed out. Please try again.');
          }
          return;
        }

        // Continue polling only if still active
        if (pollingRefs.current.isActive && !pollingRefs.current.completed[jobKey]) {
          timeoutId = setTimeout(poll, pollInterval);
          if (timeoutId) {
            pollingRefs.current.timeouts.push(timeoutId);
          }
        }
      } catch (err: any) {
        console.error('Error polling job status:', err);
        
        // Check if should continue after error
        if (!pollingRefs.current.isActive || pollingRefs.current.completed[jobKey]) {
          return;
        }
        
        attempts++;
        if (attempts >= maxAttempts) {
          if (!pollingRefs.current.completed[jobKey] && pollingRefs.current.isActive) {
            pollingRefs.current.completed[jobKey] = true;
            onError('Failed to check job status. Please try again.');
          }
          return;
        }
        
        // Continue polling only if still active
        if (pollingRefs.current.isActive && !pollingRefs.current.completed[jobKey]) {
          timeoutId = setTimeout(poll, pollInterval);
          if (timeoutId) {
            pollingRefs.current.timeouts.push(timeoutId);
          }
        }
      }
    };

    // Start polling
    poll();
  };

  const handleGenerate = async () => {
    if (!baseTemplates.t1 || !baseTemplates.t2) {
      setError("Base templates are not loaded. Please refresh the page.");
      return;
    }
    
    // Clean up any existing polling
    pollingRefs.current.timeouts.forEach(timeout => clearTimeout(timeout));
    pollingRefs.current.timeouts = [];
    if (pollingRefs.current.partialTimeout) {
      clearTimeout(pollingRefs.current.partialTimeout);
      pollingRefs.current.partialTimeout = null;
    }
    if (pollingRefs.current.globalTimeout) {
      clearTimeout(pollingRefs.current.globalTimeout);
      pollingRefs.current.globalTimeout = null;
    }
    pollingRefs.current.isActive = true;
    pollingRefs.current.completed = { job1: false, job2: false };
    pollingRefs.current.progress = { job1: 0, job2: 0 };
    pollingRefs.current.startTime = Date.now();
    pollingRefs.current.checkCompleteLock = false;
    
    setIsGenerating(true);
    setError(null);
    setGeneratedVariants({ v1: null, v2: null });
    setProgress(0);

    try {
      // Queue both generations
      const [jobId1, jobId2] = await Promise.all([
        queueImageGeneration(baseTemplates.t1, overlayImage, DEFAULT_PROMPT),
        queueImageGeneration(baseTemplates.t2, overlayImage, VARIANT_PROMPT)
      ]);

      // Poll for both jobs - declare variables first
      let result1: string | null = null;
      let result2: string | null = null;
      let error1: string | null = null;
      let error2: string | null = null;
      let hasResolved = false; // Prevent multiple resolutions

      const resolveGeneration = (
        variant1: string | null,
        variant2: string | null,
        errorMessage: string | null = null
      ) => {
        if (hasResolved || !pollingRefs.current.isActive) {
          return;
        }

        hasResolved = true;
        pollingRefs.current.isActive = false;
        pollingRefs.current.checkCompleteLock = false;
        
        // Clear all timeouts
        pollingRefs.current.timeouts.forEach(timeout => clearTimeout(timeout));
        pollingRefs.current.timeouts = [];
        if (pollingRefs.current.partialTimeout) {
          clearTimeout(pollingRefs.current.partialTimeout);
          pollingRefs.current.partialTimeout = null;
        }
        if (pollingRefs.current.globalTimeout) {
          clearTimeout(pollingRefs.current.globalTimeout);
          pollingRefs.current.globalTimeout = null;
        }
        
        setGeneratedVariants({ 
          v1: variant1, 
          v2: variant2 
        });
        setProgress(100);
        
        if (errorMessage) {
          setError(errorMessage);
        }
        
        // Save designs if we have at least one result
        if (isAuth && user && (variant1 || variant2)) {
          saveDesigns(variant1 || '', variant2 || '').catch(err => {
            console.error('Failed to save designs:', err);
          });
        }
        
        // Trigger Flash Sequence and move to results
        setShowFlash(true);
        setTimeout(() => {
          setStep(3);
          setTimeout(() => setShowFlash(false), 1000);
        }, 200);
        setIsGenerating(false);
      };

      const checkComplete = () => {
        // Prevent concurrent execution and duplicate state updates
        if (hasResolved || !pollingRefs.current.isActive || pollingRefs.current.checkCompleteLock) {
          return;
        }

        pollingRefs.current.checkCompleteLock = true;

        try {
          // Both succeeded - resolve immediately
          if (result1 && result2) {
            resolveGeneration(result1, result2);
            return;
          }

          // Both failed - resolve with error
          if (error1 && error2) {
            resolveGeneration(null, null, "Both image generations failed. Please try again.");
            return;
          }

          // One succeeded and one failed - resolve with partial success
          if ((result1 && error2) || (result2 && error1)) {
            const message = "One variant failed to generate, but the other completed successfully.";
            resolveGeneration(result1, result2, message);
            return;
          }

          // One failed, waiting for the other - set a timeout if not already set
          if ((error1 || error2) && !result1 && !result2 && !pollingRefs.current.partialTimeout) {
            // Wait up to 30 seconds for the other job to complete
            const waitTime = 30000;
            pollingRefs.current.partialTimeout = setTimeout(() => {
              if (!hasResolved && pollingRefs.current.isActive) {
                // Re-check after timeout
                if (result1 || result2) {
                  // One succeeded, show partial success
                  const message = "One variant failed to generate, but the other completed successfully.";
                  resolveGeneration(result1, result2, message);
                } else {
                  // Both failed
                  resolveGeneration(null, null, error1 || error2 || "Failed to generate images. Please try again.");
                }
              }
              pollingRefs.current.partialTimeout = null;
            }, waitTime);
          }
        } finally {
          pollingRefs.current.checkCompleteLock = false;
        }
      };

      // Set global timeout to ensure operation always resolves (4 minutes max)
      const GLOBAL_TIMEOUT_MS = 240000; // 4 minutes
      pollingRefs.current.globalTimeout = setTimeout(() => {
        if (!hasResolved && pollingRefs.current.isActive) {
          // Force resolution after global timeout
          const elapsed = pollingRefs.current.startTime 
            ? Date.now() - pollingRefs.current.startTime 
            : 0;
          
          if (result1 || result2) {
            // At least one succeeded
            const message = elapsed > GLOBAL_TIMEOUT_MS - 30000
              ? "Generation timed out, but one variant completed successfully."
              : "One variant completed successfully.";
            resolveGeneration(result1, result2, message);
          } else if (error1 || error2) {
            // At least one failed
            resolveGeneration(null, null, error1 || error2 || "Image generation timed out. Please try again.");
          } else {
            // Both still pending - timeout
            resolveGeneration(null, null, "Image generation timed out. Please try again.");
          }
        }
        pollingRefs.current.globalTimeout = null;
      }, GLOBAL_TIMEOUT_MS);

      pollJobStatus(
        jobId1,
        'job1',
        (result) => {
          if (!hasResolved && pollingRefs.current.isActive) {
            result1 = result;
            checkComplete();
          }
        },
        (error) => {
          if (!hasResolved && pollingRefs.current.isActive) {
            error1 = error;
            checkComplete();
          }
        }
      );

      pollJobStatus(
        jobId2,
        'job2',
        (result) => {
          if (!hasResolved && pollingRefs.current.isActive) {
            result2 = result;
            checkComplete();
          }
        },
        (error) => {
          if (!hasResolved && pollingRefs.current.isActive) {
            error2 = error;
            checkComplete();
          }
        }
      );

    } catch (err: any) {
      console.error(err);
      pollingRefs.current.isActive = false;
      pollingRefs.current.checkCompleteLock = false;
      pollingRefs.current.timeouts.forEach(timeout => clearTimeout(timeout));
      pollingRefs.current.timeouts = [];
      if (pollingRefs.current.partialTimeout) {
        clearTimeout(pollingRefs.current.partialTimeout);
        pollingRefs.current.partialTimeout = null;
      }
      if (pollingRefs.current.globalTimeout) {
        clearTimeout(pollingRefs.current.globalTimeout);
        pollingRefs.current.globalTimeout = null;
      }
      setError(err.message || "Failed to queue image generation. Please try again.");
      setIsGenerating(false);
    }
  };

  const saveDesigns = async (variant1: string, variant2: string): Promise<string | null> => {
    if (!isAuth || !user) return null;

    const designName = `Nano Design ${new Date().toLocaleDateString()}`;
    
    // Generate a unique set ID to group these two variants together
    const designSetId = crypto.randomUUID();
    let savedCount = 0;

    // Save variant 1 (alpha)
    if (variant1) {
      try {
        await createUserDesign({
          name: `${designName} - Alpha`,
          imageDataUrl: variant1,
          variantType: 'alpha',
          designSetId,
          baseTemplateUrl: TEMPLATE_1_URL,
          overlayImageUrl: overlayImage || undefined,
          prompt: DEFAULT_PROMPT,
        });
        savedCount += 1;
      } catch (err) {
        console.error('Failed to save variant alpha:', err);
        // Don't show error to user - saving is automatic and silent
      }
    }

    // Save variant 2 (beta)
    if (variant2) {
      try {
        await createUserDesign({
          name: `${designName} - Beta`,
          imageDataUrl: variant2,
          variantType: 'beta',
          designSetId,
          baseTemplateUrl: TEMPLATE_2_URL,
          overlayImageUrl: overlayImage || undefined,
          prompt: VARIANT_PROMPT,
        });
        savedCount += 1;
      } catch (err) {
        console.error('Failed to save variant beta:', err);
        // Don't show error to user - saving is automatic and silent
      }
    }

    return savedCount > 0 ? designSetId : null;
  };

  // Cleanup polling on unmount or reset
  useEffect(() => {
    return () => {
      // Cleanup on unmount
      pollingRefs.current.isActive = false;
      pollingRefs.current.checkCompleteLock = false;
      pollingRefs.current.timeouts.forEach(timeout => clearTimeout(timeout));
      pollingRefs.current.timeouts = [];
      if (pollingRefs.current.partialTimeout) {
        clearTimeout(pollingRefs.current.partialTimeout);
        pollingRefs.current.partialTimeout = null;
      }
      if (pollingRefs.current.globalTimeout) {
        clearTimeout(pollingRefs.current.globalTimeout);
        pollingRefs.current.globalTimeout = null;
      }
    };
  }, []);

  const handleReset = () => {
    // Stop all polling
    pollingRefs.current.isActive = false;
    pollingRefs.current.checkCompleteLock = false;
    pollingRefs.current.timeouts.forEach(timeout => clearTimeout(timeout));
    pollingRefs.current.timeouts = [];
    if (pollingRefs.current.partialTimeout) {
      clearTimeout(pollingRefs.current.partialTimeout);
      pollingRefs.current.partialTimeout = null;
    }
    if (pollingRefs.current.globalTimeout) {
      clearTimeout(pollingRefs.current.globalTimeout);
      pollingRefs.current.globalTimeout = null;
    }
    pollingRefs.current.completed = { job1: false, job2: false };
    pollingRefs.current.progress = { job1: 0, job2: 0 };
    pollingRefs.current.startTime = null;
    
    setStep(1);
    setOverlayImage(null);
    setGeneratedVariants({ v1: null, v2: null });
    setError(null);
    setProgress(0);
    setIsGenerating(false);
  };

  const steps = [
    { num: 1, label: "Upload Asset" },
    { num: 2, label: "Processing" },
    { num: 3, label: "Dual Output" }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col relative overflow-hidden selection:bg-indigo-500/30 selection:text-white">
      
      {/* Energy Flash Transition */}
      {showFlash && (
        <div className="fixed inset-0 bg-white z-[100] animate-flash pointer-events-none mix-blend-overlay"></div>
      )}

      {/* Confetti Celebration */}
      <ConfettiBurst active={showFlash} />

      {/* Interactive Mouse Spotlight */}
      <MouseSpotlight />

      {/* Ambient Noise Texture */}
      <div className="fixed inset-0 pointer-events-none z-[2] bg-noise mix-blend-overlay opacity-20"></div>

      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-slate-950">
        <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
        <Meteors />
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] bg-fuchsia-600/10 rounded-full blur-[120px] animate-float-delayed mix-blend-screen" />
        <div className="absolute top-[30%] left-[50%] -translate-x-1/2 w-[50vw] h-[50vw] bg-cyan-600/5 rounded-full blur-[100px] animate-pulse-slow mix-blend-screen" />
      </div>

      {/* Header */}
      <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={handleReset}>
            <div className="relative p-2.5 rounded-xl bg-slate-900/50 shadow-lg overflow-hidden group-hover:scale-105 transition-transform duration-300 border border-white/10 group-hover:border-indigo-500/50">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <Fingerprint className="w-5 h-5 text-indigo-400 relative z-10" />
            </div>
            <h1 className="text-xl font-display font-bold tracking-tight text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-400 group-hover:to-fuchsia-400 transition-all duration-300 group-hover:animate-glitch">
              Nano <span className="text-indigo-400 group-hover:text-fuchsia-400 transition-colors">Designer</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {isAuth && (
              <button
                onClick={() => router.push('/gallery')}
                className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/50 border border-white/10 hover:border-indigo-500/50 text-slate-300 hover:text-indigo-300 text-xs font-medium transition-all backdrop-blur-sm"
              >
                <Grid3x3 className="w-4 h-4" />
                My Gallery
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-medium px-3 py-1.5 rounded-full bg-slate-900/50 border border-white/5 backdrop-blur-sm shadow-sm hover:border-white/10 transition-colors">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
              <span className="font-mono tracking-wider">SYSTEM ONLINE</span>
              <span className="text-slate-700 mx-1">|</span>
              <span className="text-indigo-400 font-mono tracking-wider">v2.5 FLASH</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-start py-8 sm:py-12 px-4 sm:px-6 relative z-10">
        <div className="w-full max-w-5xl mx-auto">
          
          {/* Progress Stepper */}
          <div className="mb-16 relative max-w-3xl mx-auto">
             {/* Connecting Lines */}
             <div className="absolute left-12 right-12 top-1/2 -translate-y-1/2 h-[1px] bg-slate-800/60 -z-10"></div>
             <div 
               className="absolute left-12 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 -z-10 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
               style={{ width: `calc(${((step - 1) / 2) * 100}% - 6rem)` }}
             ></div>

             <div className="flex items-center justify-between px-4 sm:px-12">
              {steps.map((s) => {
                const isActive = step === s.num;
                const isCompleted = step > s.num;
                return (
                  <div key={s.num} className="flex flex-col items-center gap-4 relative z-10 group">
                    <div 
                      className={`
                        w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border transition-all duration-500
                        font-display font-bold text-sm sm:text-base backdrop-blur-md
                        ${isActive 
                          ? 'border-indigo-500 bg-slate-950/80 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.4)] ring-2 ring-indigo-500/20 scale-110' 
                          : isCompleted 
                            ? 'border-indigo-500 bg-indigo-600 text-white shadow-lg scale-100' 
                            : 'border-slate-800 bg-slate-900/60 text-slate-600 scale-100'
                        }
                      `}
                    >
                      {isCompleted ? <Check className="w-5 h-5 sm:w-6 sm:h-6" /> : s.num}
                    </div>
                    <span className={`
                      absolute -bottom-8 whitespace-nowrap text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all duration-300 font-display
                      ${isActive ? 'text-indigo-300 opacity-100 translate-y-0 drop-shadow-[0_0_10px_rgba(165,180,252,0.5)]' : isCompleted ? 'text-slate-500 opacity-100' : 'text-slate-700 opacity-60'}
                    `}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-8 p-4 bg-red-500/5 border border-red-500/20 backdrop-blur-xl rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-2 duration-300 ring-1 ring-red-500/10 shadow-[0_0_30px_rgba(239,68,68,0.1)] max-w-3xl mx-auto">
              <div className="p-2 bg-red-500/10 rounded-lg shrink-0 border border-red-500/20">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h4 className="text-red-300 font-bold font-display text-sm uppercase tracking-wide mb-1">System Failure</h4>
                <p className="text-red-400/80 text-sm leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-3xl mx-auto">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/5 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-6 shadow-[0_0_20px_rgba(99,102,241,0.1)] hover:bg-indigo-500/10 transition-colors">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  AI Design Engine Active
                </div>
                <h2 className="text-5xl sm:text-7xl font-bold text-white mb-6 tracking-tight font-display leading-[0.9]">
                  Design Your <br className="sm:hidden"/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-fuchsia-300 to-indigo-400 animate-text-shimmer bg-[length:200%_auto]">
                    Legacy
                  </span>
                </h2>
                <p className="text-slate-400 text-lg sm:text-xl max-w-lg mx-auto leading-relaxed font-light">
                  Upload a digital artifact. Our neural core will assimilate it into the Nano architecture.
                </p>
              </div>
              
              <div className="transform transition-all duration-500 hover:translate-y-[-4px] hover:shadow-2xl shadow-indigo-500/10 rounded-[2rem]">
                <FileUploader 
                  onFileSelect={handleOverlayImageUpload} 
                  label="Initialize Upload" 
                  subLabel="Supports PNG, JPG, GIF"
                />
              </div>
              
              <div className="mt-16 flex justify-center gap-6 sm:gap-12 opacity-60 hover:opacity-90 transition-opacity duration-500">
                <div className="flex flex-col items-center gap-3 text-slate-500 group hover:text-indigo-300 transition-colors cursor-default">
                   <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800 group-hover:border-indigo-500/30 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all duration-300 group-hover:scale-110">
                      <Layers className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] uppercase tracking-widest font-bold">Smart Layering</span>
                </div>
                <div className="flex flex-col items-center gap-3 text-slate-500 group hover:text-fuchsia-300 transition-colors cursor-default">
                   <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800 group-hover:border-fuchsia-500/30 group-hover:shadow-[0_0_20px_rgba(217,70,239,0.15)] transition-all duration-300 group-hover:scale-110">
                      <Cpu className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] uppercase tracking-widest font-bold">Neural Blend</span>
                </div>
                <div className="flex flex-col items-center gap-3 text-slate-500 group hover:text-cyan-300 transition-colors cursor-default">
                   <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800 group-hover:border-cyan-500/30 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] transition-all duration-300 group-hover:scale-110">
                      <Zap className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] uppercase tracking-widest font-bold">Instant Render</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Preview & Generate */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight font-display">
                  {isGenerating ? (
                     <span className="animate-pulse text-indigo-300">System Processing...</span>
                  ) : (
                     "Artifact Aligned"
                  )}
                </h2>
                <p className="text-slate-400 text-base leading-relaxed max-w-lg mx-auto">
                  {isGenerating 
                    ? "The neural network is calculating light, shadow, and geometry for dual variants." 
                    : "Confirm your asset alignment before initiating the dual generation sequence."}
                </p>
              </div>

              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-[2rem] p-2 sm:p-3 shadow-2xl shadow-black/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none"></div>
                
                <div className="relative w-full aspect-video bg-slate-950 rounded-[1.5rem] border border-white/5 overflow-hidden group mb-2 sm:mb-3">
                   {/* Holographic Grid Background */}
                   <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 opacity-60"></div>
                   <div className="absolute inset-0 opacity-20 bg-grid-white bg-[size:40px_40px] [mask-image:linear-gradient(to_bottom,transparent,black,transparent)]"></div>
                   
                   {/* System Log Overlay */}
                   <SystemLog active={isGenerating} />

                   {/* Content */}
                   <div className={`relative z-10 w-full h-full flex flex-col items-center justify-center gap-6 transition-all duration-700 ${isGenerating ? 'opacity-40 blur-sm scale-95 grayscale' : 'opacity-100 scale-100'}`}>
                      <div className="w-32 h-32 sm:w-48 sm:h-48 relative transition-transform duration-500">
                         <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
                         <img src={overlayImage || ''} alt="Overlay Preview" className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]" />
                         
                         {/* Corner brackets for tech feel */}
                         {!isGenerating && (
                             <>
                                <div className="absolute -top-4 -left-4 w-4 h-4 border-t-2 border-l-2 border-indigo-500/30 rounded-tl-md"></div>
                                <div className="absolute -top-4 -right-4 w-4 h-4 border-t-2 border-r-2 border-indigo-500/30 rounded-tr-md"></div>
                                <div className="absolute -bottom-4 -left-4 w-4 h-4 border-b-2 border-l-2 border-indigo-500/30 rounded-bl-md"></div>
                                <div className="absolute -bottom-4 -right-4 w-4 h-4 border-b-2 border-r-2 border-indigo-500/30 rounded-br-md"></div>
                             </>
                         )}
                      </div>
                   </div>

                   {/* Sci-Fi Loading Overlay */}
                   {isGenerating && (
                     <div className="absolute inset-0 z-20 overflow-hidden flex items-center justify-center">
                        {/* Scanning Beam */}
                        <div className="absolute left-0 right-0 top-0 bottom-0 z-0 bg-slate-950/80 backdrop-blur-sm"></div>
                        <div className="absolute left-0 right-0 animate-scan z-10 h-[50%] -translate-y-full pointer-events-none opacity-30">
                           <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-400 shadow-[0_0_50px_rgba(99,102,241,1)]"></div>
                           <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-indigo-500/20 to-transparent"></div>
                        </div>

                        {/* Center HUD */}
                        <div className="z-20 flex flex-col items-center">
                            {/* Quantum Loader */}
                            <div className="mb-8">
                                <QuantumLoader />
                            </div>

                            {/* Status Text */}
                            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-fuchsia-300 mb-2 text-center tracking-widest font-display animate-pulse">
                                <DecodedText text={loadingMessage} isDecoding={true} />
                            </h3>
                            
                            {/* Progress Bar */}
                            <div className="w-64 sm:w-80 h-2 bg-slate-800/50 rounded-full overflow-hidden border border-white/5 relative mt-4">
                                <div 
                                    className="h-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 transition-all duration-200 ease-out"
                                    style={{ width: `${Math.min(progress, 100)}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/20 animate-shimmer w-full"></div>
                                </div>
                            </div>
                            <div className="flex justify-between w-64 sm:w-80 mt-1">
                                <span className="text-[10px] font-mono text-indigo-400">PROCESSING_UNIT_01</span>
                                <span className="text-[10px] font-mono text-fuchsia-400">{Math.round(progress)}%</span>
                            </div>
                        </div>
                     </div>
                   )}
                </div>

                 {/* Action Buttons */}
                 {!isGenerating && (
                  <div className="flex flex-col sm:flex-row gap-3 p-2">
                    <MagneticButton
                      onClick={() => setStep(1)}
                      disabled={isGenerating}
                      className="flex-1 py-4 px-6 rounded-xl border border-white/5 bg-white/5 text-slate-300 font-medium hover:bg-white/10 hover:text-white hover:border-white/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 backdrop-blur-sm font-display tracking-wide group"
                    >
                      <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                      Back
                    </MagneticButton>
                    <MagneticButton
                      onClick={handleGenerate}
                      disabled={isGenerating || isTemplateLoading}
                      className={`flex-[2] py-4 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-lg transition-all active:scale-[0.98] duration-300 relative overflow-hidden group font-display tracking-wide ${
                        isGenerating || isTemplateLoading
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-white text-slate-950 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:scale-[1.01]'
                      }`}
                    >
                      <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-slate-200/50 to-transparent z-10"></div>
                      
                      <div className="relative z-20 flex items-center gap-2">
                        {isTemplateLoading ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            <span>Initializing Engines...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-5 h-5" />
                            <span>Generate Variants</span>
                          </>
                        )}
                      </div>
                    </MagneticButton>
                  </div>
                 )}
              </div>
            </div>
          )}

          {/* Step 3: Results (Grid of Variants) */}
          {step === 3 && (generatedVariants.v1 || generatedVariants.v2) && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 w-full">
               <div className="text-center mb-12">
                <h2 className="text-4xl sm:text-6xl font-bold text-white mb-4 tracking-tight font-display">
                  Fabrication <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-fuchsia-400">Complete</span>
                </h2>
                <p className="text-slate-400 text-lg">Your dual Nano Card variants have been forged from the void.</p>
              </div>

              {/* Results Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-16">
                  {generatedVariants.v1 && (
                      <div className="animate-in slide-in-from-left-4 duration-700 delay-100">
                         <TiltCard 
                           imageSrc={generatedVariants.v1} 
                           title="Variant Alpha" 
                           index={0}
                         />
                      </div>
                  )}
                  {generatedVariants.v2 && (
                      <div className="animate-in slide-in-from-right-4 duration-700 delay-200">
                          <TiltCard 
                            imageSrc={generatedVariants.v2} 
                            title="Variant Beta" 
                            index={1}
                          />
                      </div>
                  )}
              </div>

              <div className="flex justify-center max-w-lg mx-auto">
                <MagneticButton
                  onClick={handleReset}
                  className="flex-1 py-4 px-6 rounded-xl border border-white/10 bg-white/5 text-slate-300 font-medium hover:bg-white/10 hover:text-white hover:border-white/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 backdrop-blur-sm font-display tracking-wide"
                >
                  <RefreshCw className="w-5 h-5" />
                  Start New Design
                </MagneticButton>
              </div>
              
              <div className="mt-8 relative h-px w-full max-w-sm mx-auto bg-gradient-to-r from-transparent via-slate-800 to-transparent"></div>
              
              {/* Nano Particles floating up global */}
              <NanoParticles />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

