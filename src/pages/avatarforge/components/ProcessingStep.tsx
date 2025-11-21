import React, { useEffect, useState } from 'react';
import { ArtStyle } from '../types';
import { ART_STYLES } from '../constants';
import { Sparkles } from 'lucide-react';

interface ProcessingStepProps {
  selectedStyleIds: string[];
  completedCount: number;
}

export const ProcessingStep: React.FC<ProcessingStepProps> = ({ selectedStyleIds, completedCount }) => {
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);

  const messages = [
    "Analyzing facial features...",
    "Applying artistic textures...",
    "Mixing colors...",
    "Rendering final details...",
    "Polishing pixels..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [messages.length]);

  const stylesToProcess = ART_STYLES.filter(s => selectedStyleIds.includes(s.id));
  const progress = (completedCount / selectedStyleIds.length) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto text-center py-12 animate-fade-in">
      <div className="relative w-24 h-24 mx-auto mb-8">
        <div className="absolute inset-0 rounded-full border-4 border-gray-100"></div>
        <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-primary-500 animate-pulse" />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-gray-900 mb-4">Crafting your avatars</h2>
      
      <div className="h-6 overflow-hidden relative mb-2">
        <p key={currentMsgIndex} className="text-gray-600 animate-fade-in-up">
          {messages[currentMsgIndex]}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-8 max-w-md mx-auto">
        <div 
          className="h-full bg-primary-500 transition-all duration-500 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
        {stylesToProcess.map((style, idx) => {
          const isCompleted = idx < completedCount;
          const isProcessing = idx === completedCount;
          
          return (
            <div key={style.id} className="flex flex-col items-center">
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center mb-2 border-2 transition-colors duration-300
                ${isCompleted 
                  ? 'bg-green-100 border-green-500 text-green-600' 
                  : isProcessing 
                    ? 'bg-primary-50 border-primary-500 text-primary-600 animate-pulse'
                    : 'bg-gray-50 border-gray-200 text-gray-300'
                }
              `}>
                {isCompleted ? (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                   <span className="text-xs font-bold">{idx + 1}</span>
                )}
              </div>
              <span className={`text-xs font-medium ${isProcessing ? 'text-primary-600' : 'text-gray-500'}`}>
                {style.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

