import React, { useCallback, useState, useEffect, useRef } from 'react';
import { Upload, Image as ImageIcon, AlertCircle, CheckCircle2, XCircle, User, Users, Sun, EyeOff, ShieldCheck, FileUp, Sparkles, ScanLine } from 'lucide-react';

interface UploadStepProps {
  onImageUpload: (base64: string) => void;
}

export const UploadStep: React.FC<UploadStepProps> = ({ onImageUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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

    // Simulate scanning delay for effect
    setTimeout(() => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageUpload(reader.result);
        }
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
      
      {/* Full Screen Portal Overlay for Drag */}
      <div className={`fixed inset-0 z-50 bg-gray-900/90 backdrop-blur-md flex flex-col items-center justify-center text-white transition-all duration-500 ${dragActive ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
         {/* Pulsing Rings */}
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[300px] h-[300px] rounded-full border-2 border-primary-500/30 animate-pulse-ring"></div>
            <div className="w-[400px] h-[400px] rounded-full border-2 border-primary-500/20 animate-pulse-ring animation-delay-200"></div>
            <div className="w-[500px] h-[500px] rounded-full border-2 border-primary-500/10 animate-pulse-ring animation-delay-500"></div>
         </div>
         
         <div className="relative z-10 flex flex-col items-center transform scale-110">
            <div className="w-32 h-32 bg-primary-500 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(14,165,233,0.5)] animate-bounce">
               <FileUp className="w-16 h-16 text-white" />
            </div>
            <h2 className="text-5xl font-black tracking-tight mb-2">Drop to Upload</h2>
            <p className="text-xl text-primary-200">Initiating secure transfer...</p>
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
            
            {/* Scanning Effect */}
            {isScanning && (
               <>
                 <div className="absolute top-0 left-0 w-full h-1 bg-green-400 shadow-[0_0_20px_rgba(74,222,128,0.8)] animate-scan z-20"></div>
                 <div className="absolute inset-0 flex items-center justify-center flex-col z-10">
                    <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-green-400 font-mono text-sm tracking-widest uppercase">Analyzing Geometry...</p>
                 </div>
                 <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/3o7aD2e1E06Gehj0nm/giphy.gif')] opacity-5 mix-blend-overlay pointer-events-none"></div>
               </>
            )}
            
            {!isScanning && (
              <>
                <div className="absolute inset-0 bg-grid-slate-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                
                <div className="flex flex-col items-center justify-center text-center px-4 relative z-10">
                  <div className="w-20 h-20 bg-primary-50 rounded-3xl flex items-center justify-center mb-6 text-primary-500 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <Upload className="w-10 h-10" />
                  </div>
                  <h3 className="mb-2 text-2xl text-gray-900 font-bold group-hover:text-primary-600 transition-colors">
                    Click or Drag & Drop
                  </h3>
                  <p className="text-sm text-gray-400 mb-8 font-medium">
                    JPG, PNG, WEBP up to 5MB
                  </p>
                  <button className="px-8 py-3 bg-gray-900 text-white rounded-xl text-sm font-bold shadow-lg shadow-gray-900/20 group-hover:shadow-primary-500/30 group-hover:translate-y-[-2px] transition-all">
                    Select from Device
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

          {/* Privacy Pill */}
          <div className="mt-8 flex justify-center">
             <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/60 backdrop-blur-sm rounded-full border border-gray-200 shadow-sm">
                 <ShieldCheck className="w-4 h-4 text-green-500" />
                 <span className="text-xs font-medium text-gray-600">Local-first processing. No persistent storage.</span>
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

