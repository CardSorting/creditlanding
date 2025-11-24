'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AppStep, GeneratedAvatar } from '../types/avatarforge';
import { ART_STYLES } from '../constants/artStyles';
import { queueAvatarGeneration, getAvatarJobStatus } from '../services/avatarforge/avatarApiService';
import { UploadStep } from '../components/avatarforge/UploadStep';
import { StyleStep } from '../components/avatarforge/StyleStep';
import { ProcessingStep } from '../components/avatarforge/ProcessingStep';
import { ResultStep } from '../components/avatarforge/ResultStep';
import { Check } from 'lucide-react';

export default function AvatarForge() {
  const navigate = useNavigate();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const mainContentRef = useRef<HTMLDivElement>(null);

  // Initialize page styling and prevent flickering on load
  useEffect(() => {
    // Store original background color for proper cleanup
    const originalBgColor = document.documentElement.style.backgroundColor || '';
    const targetBgColor = '#f8fafc';
    
    // Use requestAnimationFrame to ensure DOM is ready
    const rafId = requestAnimationFrame(() => {
      // Add loaded class to body if not already present
      if (document.body && !document.body.classList.contains('loaded')) {
        document.body.classList.add('loaded');
      }
      
      // Set light background for this page
      if (document.documentElement) {
        document.documentElement.style.backgroundColor = targetBgColor;
      }
    });
    
    return () => {
      // Cancel animation frame if component unmounts before it executes
      cancelAnimationFrame(rafId);
      
      // Cleanup: restore original background color
      if (document.documentElement) {
        document.documentElement.style.backgroundColor = originalBgColor;
      }
      
      // Remove loaded class on unmount (optional, depending on app behavior)
      if (document.body && document.body.classList.contains('loaded')) {
        document.body.classList.remove('loaded');
      }
    };
  }, []);

  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.UPLOAD);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedStyleIds, setSelectedStyleIds] = useState<string[]>([]);
  const [results, setResults] = useState<GeneratedAvatar[]>([]);
  const [completedCount, setCompletedCount] = useState(0);

  // Enhanced step transition with animation
  const transitionToStep = useCallback((newStep: AppStep) => {
    if (currentStep === newStep || isTransitioning) return;
    
    setIsTransitioning(true);
    
    // Trigger exit animation
    if (mainContentRef.current) {
      mainContentRef.current.style.opacity = '0';
      mainContentRef.current.style.transform = 'translateY(20px) scale(0.98)';
    }
    
    setTimeout(() => {
      setCurrentStep(newStep);
      setTimeout(() => {
        if (mainContentRef.current) {
          mainContentRef.current.style.opacity = '1';
          mainContentRef.current.style.transform = 'translateY(0) scale(1)';
        }
        setIsTransitioning(false);
      }, 50);
    }, 300);
  }, [currentStep, isTransitioning]);

  // Handler for Image Upload with celebration
  const handleImageUpload = useCallback((base64: string) => {
    setUploadedImage(base64);
    // Small delay for visual feedback before transition
    setTimeout(() => {
      transitionToStep(AppStep.STYLES);
    }, 200);
  }, [transitionToStep]);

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

  // Poll job status helper - improved with better error handling and resolution
  const pollAvatarJobStatus = useCallback((
    jobId: string,
    styleId: string,
    onComplete: (imageUrl: string) => void,
    onError: () => void
  ): (() => void) => {
    const pollInterval = 2000; // Poll every 2 seconds
    const maxAttempts = 90; // Max 3 minutes of polling (90 * 2s = 180s)
    const initialDelay = 1000; // Wait 1 second before first poll to give job time to start
    let attempts = 0;
    let consecutiveErrors = 0;
    let pollTimeoutId: number | null = null;

    const cleanup = () => {
      if (pollTimeoutId) {
        clearTimeout(pollTimeoutId);
        pollTimeoutId = null;
      }
    };

    const validateResult = (result: any): boolean => {
      // Validate that result has valid imageUrl
      return (
        result &&
        typeof result === 'object' &&
        result.imageUrl &&
        typeof result.imageUrl === 'string' &&
        result.imageUrl.trim().length > 0
      );
    };

    const poll = async () => {
      try {
        const status = await getAvatarJobStatus(jobId);
        
        // Reset consecutive errors on successful request
        consecutiveErrors = 0;

        // Success case: job completed and has valid imageUrl
        if (status.status === 'completed') {
          const result = status.result;
          
          if (validateResult(result) && result && result.imageUrl) {
            // Valid result - complete successfully
            cleanup();
            onComplete(result.imageUrl.trim());
            return;
          } else {
            // Job marked as completed but result is invalid
            // Retry a few times in case result is still being written
            if (attempts < 5) {
              attempts++;
              console.warn(`Job ${jobId} completed but result not yet available, retrying...`, {
                attempts,
                hasResult: Boolean(result),
                resultKeys: result ? Object.keys(result) : [],
              });
              pollTimeoutId = window.setTimeout(() => poll(), 500); // Quick retry
              return;
            } else {
              // After retries, treat as error
              console.error(`Job ${jobId} completed but no valid imageUrl after retries`, {
                status,
                result,
              });
              cleanup();
              onError();
              return;
            }
          }
        }

        // Failure case: job explicitly failed
        if (status.status === 'failed') {
          cleanup();
          console.error(`Job ${jobId} failed`, {
            error: status.error,
            styleId,
            attempts,
          });
          onError();
          return;
        }

        // Still processing or pending - continue polling
        attempts++;
        
        if (attempts >= maxAttempts) {
          cleanup();
          console.error(`Job ${jobId} timed out after ${maxAttempts} attempts (${maxAttempts * pollInterval / 1000}s)`, {
            styleId,
            lastStatus: status.status,
          });
          onError();
          return;
        }

        // Continue polling with exponential backoff for later attempts
        const backoffMultiplier = attempts > 30 ? 1.5 : 1; // Slow down after 1 minute
        const nextPollDelay = Math.floor(pollInterval * backoffMultiplier);
        pollTimeoutId = window.setTimeout(() => poll(), nextPollDelay);
      } catch (err: any) {
        consecutiveErrors++;
        console.error(`Error polling job status for ${styleId}:`, err);
        attempts++;
        
        // If we get too many consecutive errors, fail early
        if (consecutiveErrors >= 10) {
          cleanup();
          console.error(`Too many consecutive errors (${consecutiveErrors}) for job ${jobId}, giving up`, {
            styleId,
            lastError: err?.message || String(err),
          });
          onError();
          return;
        }
        
        if (attempts >= maxAttempts) {
          cleanup();
          onError();
          return;
        }
        
        // Exponential backoff on errors, with max cap
        const backoffMultiplier = Math.min(attempts > 10 ? 2 : 1, 4); // Cap at 4x
        const nextPollDelay = Math.floor(pollInterval * backoffMultiplier);
        pollTimeoutId = window.setTimeout(() => poll(), nextPollDelay);
      }
    };

    // Start polling after initial delay (gives job time to start)
    pollTimeoutId = window.setTimeout(() => poll(), initialDelay);

    // Return cleanup function for component unmount
    return cleanup;
  }, []);

  // The Heavy Lifting: Generate Avatars - improved with better completion tracking
  const startGeneration = useCallback(async () => {
    if (!uploadedImage || selectedStyleIds.length === 0) return;

    transitionToStep(AppStep.PROCESSING);
    setResults([]);
    setCompletedCount(0);

    const tempResults: GeneratedAvatar[] = [];
    const jobIds: string[] = [];
    const cleanupFunctions: Array<() => void> = [];

    // Queue all avatar generation jobs
    for (const styleId of selectedStyleIds) {
      const style = ART_STYLES.find((s) => s.id === styleId);
      if (!style) continue;

      try {
        const jobId = await queueAvatarGeneration(uploadedImage, style.promptModifier);
        jobIds.push(jobId);
        
        // Initialize result as loading
        tempResults.push({
          styleId,
          imageUrl: '',
          status: 'loading'
        });
      } catch (error) {
        console.error(`Failed to queue generation for style ${style.name}`, error);
        tempResults.push({
          styleId,
          imageUrl: '',
          status: 'error'
        });
        setCompletedCount(prev => prev + 1);
      }
    }

    setResults([...tempResults]);

    // Helper function to check if all jobs are complete and transition if needed
    const checkAllComplete = () => {
      setResults(current => {
        const allComplete = current.every(r => r.status === 'success' || r.status === 'error');
        const allExpectedJobs = current.length === selectedStyleIds.length;
        
        if (allComplete && allExpectedJobs) {
          // Small delay for UI smoothness
          setTimeout(() => {
            transitionToStep(AppStep.RESULTS);
          }, 500);
        }
        
        return current;
      });
    };

    // Poll for each job
    jobIds.forEach((jobId, index) => {
      const styleId = selectedStyleIds[index];
      const style = ART_STYLES.find((s) => s.id === styleId);
      if (!style) return;

      // Start polling - cleanup is returned synchronously
      const cleanup = pollAvatarJobStatus(
        jobId,
        styleId,
        (imageUrl) => {
          // Update result on success
          setResults(prev => {
            const updated = [...prev];
            const resultIndex = updated.findIndex(r => r.styleId === styleId);
            if (resultIndex >= 0) {
              updated[resultIndex] = {
                styleId,
                imageUrl,
                status: 'success'
              };
            }
            return updated;
          });
          setCompletedCount(prev => prev + 1);
          checkAllComplete();
        },
        () => {
          // Update result on error
          setResults(prev => {
            const updated = [...prev];
            const resultIndex = updated.findIndex(r => r.styleId === styleId);
            if (resultIndex >= 0) {
              updated[resultIndex] = {
                styleId,
                imageUrl: '',
                status: 'error'
              };
            }
            return updated;
          });
          setCompletedCount(prev => prev + 1);
          checkAllComplete();
        }
      );
      
      // Store cleanup function (returned synchronously)
      cleanupFunctions.push(cleanup);
    });

    // Store cleanup functions for component unmount
    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
    };
  }, [uploadedImage, selectedStyleIds, transitionToStep, pollAvatarJobStatus]);

  const handleReset = useCallback(() => {
    setUploadedImage(null);
    setSelectedStyleIds([]);
    setResults([]);
    setCompletedCount(0);
    transitionToStep(AppStep.UPLOAD);
  }, [transitionToStep]);
  
  const handleStepClick = useCallback((step: AppStep) => {
    // Only allow going back to completed steps or staying on current
    const stepOrder = [AppStep.UPLOAD, AppStep.STYLES, AppStep.PROCESSING, AppStep.RESULTS];
    const currentIndex = stepOrder.indexOf(currentStep);
    const targetIndex = stepOrder.indexOf(step);
    
    // Prevent navigation during processing
    if (currentStep === AppStep.PROCESSING) return;

    // Allow going back if we have the data
    if (targetIndex < currentIndex) {
       if (step === AppStep.UPLOAD) transitionToStep(AppStep.UPLOAD);
       if (step === AppStep.STYLES && uploadedImage) transitionToStep(AppStep.STYLES);
    }
  }, [currentStep, uploadedImage, transitionToStep]);

  // Handler to go back to landing
  const handleBackToLanding = useCallback(() => {
    if (currentStep !== AppStep.PROCESSING) {
      router.push('/');
    }
  }, [currentStep, navigate]);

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
    <div className="min-h-screen flex flex-col font-sans text-gray-900 relative overflow-x-hidden bg-slate-50" style={{ backgroundColor: '#f8fafc' }}>
      {/* Global Atmospheric Backgrounds */}
      <div className="fixed inset-0 bg-slate-50 -z-20" style={{ backgroundColor: '#f8fafc' }}></div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-out bg-white/80 backdrop-blur-xl border-b border-gray-100/50 py-0 h-16 shadow-lg shadow-gray-900/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <button 
             onClick={handleBackToLanding} 
               className="flex items-center gap-2 focus:outline-none hover:opacity-80 transition-all duration-300 group relative"
               disabled={currentStep === AppStep.PROCESSING}
            >
              <div className="w-9 h-9 bg-gradient-to-br from-[#5ad1f5] via-[#66d9f0] to-[#7ce7c6] rounded-xl shadow-lg shadow-primary-500/30 flex items-center justify-center text-[#030510] font-black text-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span className="relative z-10 text-[#030510]">G</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">
                <span className="bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent">GALX</span>
              </h1>
            </button>
            
            {/* Desktop Stepper */}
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
            
            {/* Mobile Step Count */}
            <div className="md:hidden text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              Step {steps.findIndex(s => s.id === currentStep) + 1}/{steps.length}
            </div>
          </div>
        </header>

      {/* Main Content - Smooth Fade Transition between Steps */}
      <main className="flex-grow flex flex-col items-center justify-center w-full max-w-full transition-all duration-700 ease-in-out pt-24 p-4 sm:p-6 lg:p-12">
        
        {/* Render steps conditionally but keep styling wrapper consistent */}
        <div 
          ref={mainContentRef}
          className="w-full max-w-full transition-all duration-500 ease-out"
          style={{
            opacity: isTransitioning ? 0 : 1,
            transform: isTransitioning ? 'translateY(20px) scale(0.98)' : 'translateY(0) scale(1)'
          }}
        >
            {currentStep === AppStep.UPLOAD && (
              <UploadStep onImageUpload={handleImageUpload} />
            )}

            {currentStep === AppStep.STYLES && uploadedImage && (
              <StyleStep 
                selectedStyles={selectedStyleIds} 
                onToggleStyle={handleToggleStyle}
                onNext={startGeneration}
                onBack={() => transitionToStep(AppStep.UPLOAD)}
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

      {/* Footer */}
      <footer className="py-6 text-center text-gray-400 text-xs border-t border-white/20 bg-white/30 backdrop-blur-sm mt-auto w-full">
        <p>Powered by GALX &bull; Google Gemini 2.5 Flash Image &bull; Secure Processing</p>
      </footer>
    </div>
  );
}

