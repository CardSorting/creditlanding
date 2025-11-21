import React, { useState, useCallback } from 'react';
import { AppStep, GeneratedAvatar } from './avatarforge/types';
import { ART_STYLES } from './avatarforge/constants';
import { generateAvatarImage } from './avatarforge/services/geminiService';
import { UploadStep } from './avatarforge/components/UploadStep';
import { StyleStep } from './avatarforge/components/StyleStep';
import { ProcessingStep } from './avatarforge/components/ProcessingStep';
import { ResultStep } from './avatarforge/components/ResultStep';
import { LandingStep } from './avatarforge/components/LandingStep';
import { Check } from 'lucide-react';
import { Button } from './avatarforge/components/Button';

export default function AvatarForge() {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.LANDING);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedStyleIds, setSelectedStyleIds] = useState<string[]>([]);
  const [results, setResults] = useState<GeneratedAvatar[]>([]);
  const [completedCount, setCompletedCount] = useState(0);

  // Handler for Image Upload
  const handleImageUpload = (base64: string) => {
    setUploadedImage(base64);
    setCurrentStep(AppStep.STYLES);
  };

  // Handler for Toggling Styles
  const handleToggleStyle = (styleId: string) => {
    setSelectedStyleIds((prev) => {
      if (prev.includes(styleId)) {
        return prev.filter((id) => id !== styleId);
      }
      if (prev.length < 4) {
        return [...prev, styleId];
      }
      return prev;
    });
  };

  // The Heavy Lifting: Generate Avatars
  const startGeneration = useCallback(async () => {
    if (!uploadedImage || selectedStyleIds.length === 0) return;

    setCurrentStep(AppStep.PROCESSING);
    setResults([]);
    setCompletedCount(0);

    const tempResults: GeneratedAvatar[] = [];

    // Process styles individually using Gemini
    for (const styleId of selectedStyleIds) {
      const style = ART_STYLES.find((s) => s.id === styleId);
      if (!style) continue;

      try {
        const generatedImageBase64 = await generateAvatarImage(uploadedImage, style.promptModifier);
        
        tempResults.push({
            styleId,
            imageUrl: generatedImageBase64,
            status: 'success'
        });
      } catch (error) {
        console.error(`Failed to generate for style ${style.name}`, error);
        tempResults.push({
            styleId,
            imageUrl: '',
            status: 'error'
        });
      } finally {
        setCompletedCount(prev => prev + 1);
        setResults([...tempResults]);
      }
    }

    setCurrentStep(AppStep.RESULTS);
  }, [uploadedImage, selectedStyleIds]);

  const handleReset = () => {
    setUploadedImage(null);
    setSelectedStyleIds([]);
    setResults([]);
    setCompletedCount(0);
    setCurrentStep(AppStep.UPLOAD);
  };
  
  const handleStepClick = (step: AppStep) => {
    // Only allow going back to completed steps or staying on current
    const stepOrder = [AppStep.UPLOAD, AppStep.STYLES, AppStep.PROCESSING, AppStep.RESULTS];
    const currentIndex = stepOrder.indexOf(currentStep);
    const targetIndex = stepOrder.indexOf(step);
    
    // Prevent navigation during processing
    if (currentStep === AppStep.PROCESSING) return;

    // Allow going back if we have the data
    if (targetIndex < currentIndex) {
       if (step === AppStep.UPLOAD) setCurrentStep(AppStep.UPLOAD);
       if (step === AppStep.STYLES && uploadedImage) setCurrentStep(AppStep.STYLES);
    }
  };

  // Steps Configuration for the Stepper
  const steps = [
    { id: AppStep.UPLOAD, label: 'Upload' },
    { id: AppStep.STYLES, label: 'Styles' },
    { id: AppStep.PROCESSING, label: 'Create' },
    { id: AppStep.RESULTS, label: 'Done' },
  ];

  const getStepStatus = (stepId: AppStep) => {
    const stepOrder = [AppStep.UPLOAD, AppStep.STYLES, AppStep.PROCESSING, AppStep.RESULTS];
    const currentIndex = stepOrder.indexOf(currentStep);
    const stepIndex = stepOrder.indexOf(stepId);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 relative overflow-x-hidden">
      {/* Global Atmospheric Backgrounds */}
      <div className="fixed inset-0 bg-slate-50 -z-20"></div>
      <div className="fixed inset-0 bg-aurora opacity-50 -z-10"></div>
      <div className="bg-grain"></div>

      {/* Header */}
      <header className={`
        fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out
        ${currentStep === AppStep.LANDING ? 'bg-transparent py-6' : 'bg-white/70 backdrop-blur-lg border-b border-white/20 py-0 h-16 shadow-sm'}
      `}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <button 
             onClick={() => {
               if (currentStep !== AppStep.PROCESSING) setCurrentStep(AppStep.LANDING);
             }} 
             className="flex items-center gap-2 focus:outline-none hover:opacity-80 transition-opacity group"
             disabled={currentStep === AppStep.PROCESSING}
          >
            <div className="w-9 h-9 bg-gray-900 rounded-xl shadow-lg flex items-center justify-center text-white font-black text-xl shrink-0 group-hover:scale-110 transition-transform duration-300">
              <span className="bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400">A</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">
              Avatar<span className="text-gray-400">Forge</span>
            </h1>
          </button>
          
          {/* Desktop Stepper - Hide on Landing */}
          {currentStep !== AppStep.LANDING && (
            <div className="hidden md:flex items-center gap-2 animate-fade-in-up">
               {steps.map((step, index) => {
                  const status = getStepStatus(step.id);
                  const isClickable = status === 'completed' && currentStep !== AppStep.PROCESSING;
                  
                  return (
                     <div key={step.id} className="flex items-center">
                        <button 
                           onClick={() => handleStepClick(step.id)}
                           disabled={!isClickable}
                           className={`
                             flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300
                             ${status === 'current' ? 'bg-gray-900 text-white shadow-md transform scale-105' : ''}
                             ${isClickable ? 'hover:bg-gray-100 cursor-pointer' : 'cursor-default'}
                           `}
                        >
                           <div className={`
                              w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors shrink-0
                              ${status === 'completed' ? 'bg-green-500 border-green-500 text-white' : ''}
                              ${status === 'current' ? 'bg-white border-white text-gray-900' : ''}
                              ${status === 'upcoming' ? 'bg-transparent border-gray-300 text-gray-400' : ''}
                           `}>
                              {status === 'completed' ? <Check className="w-3 h-3"/> : index + 1}
                           </div>
                           <span className={`text-sm font-medium ${status === 'upcoming' ? 'text-gray-400' : status === 'current' ? 'text-white' : 'text-gray-900'}`}>
                              {step.label}
                           </span>
                        </button>
                        {index < steps.length - 1 && (
                           <div className={`w-8 h-0.5 mx-1 rounded-full transition-colors duration-500 ${status === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                        )}
                     </div>
                  );
               })}
            </div>
          )}
          
          {/* Mobile Step Count - Hide on Landing */}
          {currentStep !== AppStep.LANDING && (
             <div className="md:hidden text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                Step {steps.findIndex(s => s.id === currentStep) + 1}/{steps.length}
             </div>
          )}

          {/* CTA on Header for Landing Page */}
          {currentStep === AppStep.LANDING && (
             <Button size="sm" variant="primary" className="hidden sm:flex shadow-xl" onClick={() => setCurrentStep(AppStep.UPLOAD)}>
                Launch App
             </Button>
          )}
        </div>
      </header>

      {/* Main Content - Smooth Fade Transition between Steps */}
      <main className={`flex-grow flex flex-col items-center justify-center w-full max-w-full transition-all duration-700 ease-in-out ${currentStep === AppStep.LANDING ? 'pt-0' : 'pt-24 p-4 sm:p-6 lg:p-12'}`}>
        
        {/* Render steps conditionally but keep styling wrapper consistent */}
        <div className="w-full max-w-full animate-fade-in">
            {currentStep === AppStep.LANDING && (
              <LandingStep onStart={() => setCurrentStep(AppStep.UPLOAD)} />
            )}

            {currentStep === AppStep.UPLOAD && (
              <UploadStep onImageUpload={handleImageUpload} />
            )}

            {currentStep === AppStep.STYLES && uploadedImage && (
              <StyleStep 
                selectedStyles={selectedStyleIds} 
                onToggleStyle={handleToggleStyle}
                onNext={startGeneration}
                onBack={() => setCurrentStep(AppStep.UPLOAD)}
                previewImage={uploadedImage}
              />
            )}

            {currentStep === AppStep.PROCESSING && (
              <ProcessingStep 
                selectedStyleIds={selectedStyleIds} 
                completedCount={completedCount}
              />
            )}

            {currentStep === AppStep.RESULTS && (
              <ResultStep results={results} onReset={handleReset} />
            )}
        </div>
      </main>

      {/* Footer - Only show on app pages, Landing has its own */}
      {currentStep !== AppStep.LANDING && (
        <footer className="py-6 text-center text-gray-400 text-xs border-t border-white/20 bg-white/30 backdrop-blur-sm mt-auto w-full">
          <p>Powered by Google Gemini 2.5 Flash Image &bull; Secure Processing</p>
        </footer>
      )}
    </div>
  );
}

