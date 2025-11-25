'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Upload, AlertCircle, User, Sun, EyeOff, ShieldCheck, FileUp, Sparkles, ScanLine } from 'lucide-react';

interface UploadStepProps {
  onImageUpload: (base64: string) => void;
}

export const UploadStep: React.FC<UploadStepProps> = ({ onImageUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [scanLines, setScanLines] = useState<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Generate scan lines for scanning effect
  useEffect(() => {
    if (isScanning) {
      const lines = Array.from({ length: 5 }, (_, i) => i);
      setScanLines(lines);
      const interval = setInterval(() => {
        setScanLines(prev => prev.map((_, i) => (i + 1) % 5));
      }, 400);
      return () => clearInterval(interval);
    } else {
      setScanLines([]);
    }
  }, [isScanning]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError("Please upload an image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size is too large. Please upload an image under 5MB.");
      return;
    }

    setError(null);
    setIsScanning(true);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 150);

    // Simulate scanning delay for effect
    setTimeout(() => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadProgress(100);
        setTimeout(() => {
          if (typeof reader.result === 'string') {
            onImageUpload(reader.result);
          }
        }, 300);
      };
      reader.readAsDataURL(file);
    }, 1500);
  };

  // Window-level drag events
  useEffect(() => {
    const handleWindowDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(true);
    };

    const handleWindowDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.clientX === 0 || e.clientY === 0) {
        setDragActive(false);
      }
    };

    const handleWindowDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer?.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    };

    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('dragleave', handleWindowDragLeave);
    window.addEventListener('drop', handleWindowDrop);

    return () => {
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('dragleave', handleWindowDragLeave);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in-up relative perspective-1000">
      
      {/* Enhanced Full Screen Portal Overlay for Drag */}
      <div className={`fixed inset-0 z-50 bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-gray-900/95 backdrop-blur-xl flex flex-col items-center justify-center text-white transition-all duration-700 ease-out ${dragActive ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
         {/* Animated Grid Background */}
         <div className="absolute inset-0 bg-grid-white opacity-10"></div>
         
         {/* Enhanced Pulsing Rings with glow */}
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[300px] h-[300px] rounded-full border-2 border-primary-500/40 animate-pulse-ring shadow-[0_0_60px_rgba(14,165,233,0.3)]"></div>
            <div className="w-[400px] h-[400px] rounded-full border-2 border-primary-500/30 animate-pulse-ring animation-delay-200 shadow-[0_0_80px_rgba(14,165,233,0.2)]"></div>
            <div className="w-[500px] h-[500px] rounded-full border-2 border-primary-500/20 animate-pulse-ring animation-delay-500 shadow-[0_0_100px_rgba(14,165,233,0.1)]"></div>
         </div>
         
         {/* Floating particles */}
         {Array.from({ length: 12 }).map((_, i) => (
           <div
             key={i}
             className="absolute w-1 h-1 bg-primary-400 rounded-full animate-float opacity-60"
             style={{
               left: `${20 + (i * 7)}%`,
               top: `${30 + (i * 5)}%`,
               animationDelay: `${i * 0.2}s`,
               animationDuration: `${3 + Math.random() * 2}s`,
             }}
           />
         ))}
         
         <div className="relative z-10 flex flex-col items-center transform transition-all duration-700" style={{ transform: dragActive ? 'scale(1.05)' : 'scale(1)' }}>
            <div className="relative w-32 h-32 mb-8">
               <div className="absolute inset-0 bg-primary-500 rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(14,165,233,0.6)] animate-pulse"></div>
               <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center animate-bounce">
                  <FileUp className="w-16 h-16 text-white relative z-10 animate-pulse" />
               </div>
               <div className="absolute inset-0 rounded-full border-4 border-primary-400/50 animate-ping"></div>
            </div>
            <h2 className="text-5xl font-black tracking-tight mb-2 bg-gradient-to-r from-white via-primary-200 to-white bg-clip-text text-transparent animate-text-shimmer bg-[length:200%_auto]">
               Drop to Upload
            </h2>
            <p className="text-xl text-primary-200 font-medium">Initiating secure transfer...</p>
            <div className="mt-6 w-64 h-1 bg-gray-700/50 rounded-full overflow-hidden">
               <div className="h-full bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 rounded-full animate-shimmer" style={{ width: '60%' }}></div>
            </div>
         </div>
      </div>

      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Upload Source</h2>
        <p className="mt-3 text-gray-600">Choose a clear, well-lit photo of your face.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Portal Upload Area */}
        <div className="flex flex-col order-2 lg:order-1 lg:col-span-7">
          <div
            className={`group relative flex flex-col items-center justify-center w-full h-96 rounded-[2.5rem] transition-all duration-500 cursor-pointer overflow-hidden
              ${isScanning ? 'bg-gray-900' : 'bg-white border-2 border-dashed border-gray-200 hover:border-primary-400 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)]'}
            `}
            onClick={() => !isScanning && inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={handleChange}
              accept="image/*"
            />
            
            {/* Enhanced Scanning Effect */}
            {isScanning && (
               <>
                 {/* Progress bar */}
                 <div className="absolute top-0 left-0 w-full h-1 bg-gray-800 z-30">
                   <div 
                     className="h-full bg-gradient-to-r from-green-400 via-emerald-500 to-green-400 shadow-[0_0_20px_rgba(74,222,128,0.8)] transition-all duration-300 ease-out"
                     style={{ width: `${uploadProgress}%` }}
                   ></div>
                 </div>
                 
                 {/* Animated scan lines */}
                 {scanLines.map((line, idx) => (
                   <div
                     key={idx}
                     className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-400/80 to-transparent z-20 animate-scan"
                     style={{
                       top: `${(idx * 20) + (line * 20)}%`,
                       animationDelay: `${idx * 0.1}s`,
                     }}
                   />
                 ))}
                 
                 <div className="absolute inset-0 flex items-center justify-center flex-col z-10 bg-gray-900/50 backdrop-blur-sm">
                    <div className="relative w-20 h-20 mb-6">
                       <div className="absolute inset-0 border-4 border-green-500/30 rounded-full"></div>
                       <div className="absolute inset-0 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                       <div className="absolute inset-0 flex items-center justify-center">
                          <ScanLine className="w-8 h-8 text-green-400 animate-pulse" />
                       </div>
                    </div>
                    <p className="text-green-400 font-mono text-sm tracking-widest uppercase mb-2 animate-pulse">
                       Analyzing Geometry...
                    </p>
                    <p className="text-gray-400 text-xs font-mono">{uploadProgress}%</p>
                 </div>
                 
                 {/* Grid overlay effect */}
                 <div className="absolute inset-0 bg-grid-white opacity-10 pointer-events-none"></div>
               </>
            )}
            
            {!isScanning && (
              <>
                <div className="absolute inset-0 bg-grid-slate-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                
                {/* Animated border glow on hover */}
                <div className="absolute inset-0 rounded-[2.5rem] border-2 border-transparent group-hover:border-primary-300/50 transition-all duration-500 pointer-events-none"></div>
                <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-r from-primary-500/0 via-primary-500/10 to-primary-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-xl"></div>
                
                <div className="flex flex-col items-center justify-center text-center px-4 relative z-10">
                  <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-primary-50 rounded-3xl flex items-center justify-center text-primary-500 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                      <Upload className="w-10 h-10 relative z-10 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <div className="absolute inset-0 bg-primary-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  <h3 className="mb-2 text-2xl text-gray-900 font-bold group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary-600 group-hover:to-purple-600 transition-all duration-300">
                    Click or Drag & Drop
                  </h3>
                  <p className="text-sm text-gray-400 mb-8 font-medium group-hover:text-gray-500 transition-colors">
                    JPG, PNG, WEBP up to 5MB
                  </p>
                  <button className="relative px-8 py-3 bg-gray-900 text-white rounded-xl text-sm font-bold shadow-lg shadow-gray-900/20 group-hover:shadow-primary-500/30 group-hover:shadow-xl group-hover:translate-y-[-2px] transition-all duration-300 overflow-hidden">
                    <span className="absolute inset-0 bg-gradient-to-r from-primary-500/0 via-white/10 to-primary-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></span>
                    <span className="relative z-10">Select from Device</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-600 text-sm animate-pulse">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Enhanced Privacy Pill */}
          <div className="mt-8 flex justify-center">
             <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/80 backdrop-blur-xl rounded-full border border-green-200/50 shadow-lg shadow-green-500/10 hover:shadow-green-500/20 transition-all duration-300 group">
                 <ShieldCheck className="w-4 h-4 text-green-500 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300" />
                 <span className="text-xs font-medium text-gray-700 group-hover:text-gray-900 transition-colors">Local-first processing. No persistent storage.</span>
                 <div className="absolute inset-0 rounded-full bg-gradient-to-r from-green-500/0 via-green-500/10 to-green-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
             </div>
          </div>
        </div>

        {/* Right Column: Floating Guidelines Cards */}
        <div className="order-1 lg:order-2 lg:col-span-5">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-primary-100 to-transparent blur-3xl opacity-30 rounded-full pointer-events-none"></div>
            
            <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 shadow-xl border border-white/50 relative overflow-hidden">
               <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                 <Sparkles className="w-5 h-5 text-amber-400" />
                 Optimization Guide
               </h3>
               
               <div className="space-y-4">
                 <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-gray-100 hover:border-green-200 hover:shadow-md transition-all group">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0 group-hover:scale-110 transition-transform">
                       <Sun className="w-5 h-5" />
                    </div>
                    <div>
                       <h4 className="font-bold text-gray-900 text-sm">Lightning Matters</h4>
                       <p className="text-xs text-gray-500 mt-1">Ensure your face is evenly lit. Shadows can distort the AI's interpretation of your features.</p>
                    </div>
                 </div>

                 <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 group-hover:scale-110 transition-transform">
                       <User className="w-5 h-5" />
                    </div>
                    <div>
                       <h4 className="font-bold text-gray-900 text-sm">Solo Subject</h4>
                       <p className="text-xs text-gray-500 mt-1">The model is tuned for single portraits. Group photos may yield unpredictable results.</p>
                    </div>
                 </div>

                 <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100 opacity-70 hover:opacity-100 transition-all group">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                       <EyeOff className="w-5 h-5" />
                    </div>
                    <div>
                       <h4 className="font-bold text-gray-900 text-sm">Avoid Obstructions</h4>
                       <p className="text-xs text-gray-500 mt-1">Sunglasses, masks, or hands covering the face will reduce fidelity.</p>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

