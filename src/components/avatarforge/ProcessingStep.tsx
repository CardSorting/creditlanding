'use client';

import React, { useEffect, useState } from 'react';
import { ART_STYLES } from '../../constants/artStyles';
import { Sparkles } from 'lucide-react';

interface ProcessingStepProps {
  selectedStyleIds: string[];
  completedCount: number;
}

export const ProcessingStep: React.FC<ProcessingStepProps> = ({ selectedStyleIds, completedCount }) => {
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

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
    }, 2200);
    return () => clearInterval(interval);
  }, [messages.length]);

  // Generate floating particles
  useEffect(() => {
    const newParticles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 3,
    }));
    setParticles(newParticles);
  }, []);

  const stylesToProcess = ART_STYLES.filter(s => selectedStyleIds.includes(s.id));
  const progress = (completedCount / selectedStyleIds.length) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto text-center py-12 animate-fade-in relative overflow-hidden">
      {/* Background particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 rounded-full bg-primary-400/20 blur-sm animate-float"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${6 + Math.random() * 4}s`,
          }}
        />
      ))}
      
      {/* Enhanced loading spinner */}
      <div className="relative w-32 h-32 mx-auto mb-8">
        {/* Outer rings */}
        <div className="absolute inset-0 rounded-full border-4 border-gray-100"></div>
        <div className="absolute inset-0 rounded-full border-4 border-primary-500/30 border-t-transparent animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-4 border-purple-500/30 border-r-transparent animate-spin-reverse" style={{ animationDuration: '1.5s' }}></div>
        
        {/* Center sparkle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <Sparkles className="w-10 h-10 text-primary-500 animate-pulse" />
            <div className="absolute inset-0 bg-primary-500/20 rounded-full blur-xl animate-pulse"></div>
          </div>
        </div>
        
        {/* Glow effect */}
        <div className="absolute inset-0 bg-primary-500/10 rounded-full blur-2xl animate-pulse"></div>
      </div>

      <h2 className="text-4xl font-black text-gray-900 mb-6 bg-gradient-to-r from-gray-900 via-primary-600 to-gray-900 bg-clip-text text-transparent bg-[length:200%_auto] animate-text-shimmer">
        Crafting your avatars
      </h2>
      
      <div className="h-8 overflow-hidden relative mb-6">
        <p 
          key={currentMsgIndex} 
          className="text-gray-600 font-medium text-lg animate-fade-in-up"
          style={{
            animation: 'fadeInUp 0.6s ease-out forwards',
          }}
        >
          {messages[currentMsgIndex]}
        </p>
      </div>

      {/* Enhanced Progress Bar */}
      <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden mb-10 max-w-md mx-auto shadow-inner relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/20 via-purple-500/20 to-pink-500/20 rounded-full"></div>
        <div 
          className="h-full bg-gradient-to-r from-primary-500 via-purple-500 to-pink-500 transition-all duration-700 ease-out rounded-full relative overflow-hidden shadow-lg"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/20 to-transparent"></div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-gray-600">{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-xl mx-auto">
        {stylesToProcess.map((style, idx) => {
          const isCompleted = idx < completedCount;
          const isProcessing = idx === completedCount;
          
          return (
            <div 
              key={style.id} 
              className="flex flex-col items-center group relative"
              style={{
                animationDelay: `${idx * 100}ms`,
                animation: 'fadeInUp 0.6s ease-out forwards',
                opacity: 0,
              }}
            >
              <div className={`
                relative w-16 h-16 rounded-full flex items-center justify-center mb-3 border-2 transition-all duration-500 shadow-lg
                ${isCompleted 
                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 border-green-500 text-white scale-110 shadow-green-500/30' 
                  : isProcessing 
                    ? 'bg-gradient-to-br from-primary-400 to-purple-500 border-primary-500 text-white animate-pulse scale-105 shadow-primary-500/30'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                }
              `}>
                {/* Glow effect for processing */}
                {isProcessing && (
                  <div className="absolute inset-0 bg-primary-500/50 rounded-full blur-xl animate-pulse"></div>
                )}
                
                {/* Completed checkmark */}
                {isCompleted ? (
                  <div className="relative z-10">
                    <svg className="w-7 h-7 animate-scale-in" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <div className="absolute inset-0 bg-white/30 rounded-full animate-ping"></div>
                  </div>
                ) : isProcessing ? (
                  <div className="relative z-10">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <span className="text-sm font-bold">{idx + 1}</span>
                )}
              </div>
              
              <span className={`text-xs font-bold transition-all duration-300 ${
                isCompleted 
                  ? 'text-green-600 scale-105' 
                  : isProcessing 
                    ? 'text-primary-600 scale-105 font-black'
                    : 'text-gray-400'
              }`}>
                {style.name}
              </span>
              
              {/* Progress indicator line */}
              {idx < stylesToProcess.length - 1 && (
                <div className={`hidden sm:block absolute top-8 left-full w-6 h-0.5 transition-all duration-500 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-200'
                }`} style={{ transform: 'translateX(50%)' }}></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

