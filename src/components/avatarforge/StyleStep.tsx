'use client';

import React, { useState } from 'react';
import { ART_STYLES } from '../../constants/artStyles';
import { Button } from './Button';
import { Check, Zap, Palette, Grid, Sparkles, Brush, Box, PenTool, Star, ArrowRight } from 'lucide-react';

interface StyleStepProps {
  selectedStyles: string[];
  onToggleStyle: (styleId: string) => void;
  onNext: () => void;
  onBack: () => void;
  previewImage: string;
}

const Icons: Record<string, React.FC<any>> = {
  Zap, Palette, Grid, Sparkles, Brush, Box, PenTool, Star
};

export const StyleStep: React.FC<StyleStepProps> = ({ 
  selectedStyles, 
  onToggleStyle, 
  onNext,
  onBack,
  previewImage 
}) => {
  const maxSelection = 4;
  const isMaxSelected = selectedStyles.length >= maxSelection;
  const [hoveredStyle, setHoveredStyle] = useState<string | null>(null);

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row gap-8 mb-10 items-center bg-white/90 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-gray-900/5 border border-gray-100/50 hover:shadow-2xl transition-all duration-500 group/preview">
        <div className="shrink-0 text-center relative">
           <div className="relative w-24 h-24 md:w-32 md:h-32 mx-auto">
             <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-400 via-purple-500 to-pink-500 opacity-20 blur-xl group-hover/preview:opacity-30 transition-opacity duration-500"></div>
             <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden shadow-xl shadow-primary-500/20 border-4 border-primary-100 group-hover/preview:border-primary-300 group-hover/preview:scale-105 transition-all duration-500">
               <img src={previewImage} alt="Upload preview" className="w-full h-full object-cover group-hover/preview:scale-110 transition-transform duration-500" />
             </div>
             <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
           </div>
           <p className="text-xs text-gray-500 mt-2 font-medium group-hover/preview:text-primary-600 transition-colors">Your Reference</p>
        </div>
        
        <div className="text-center md:text-left flex-grow">
          <h2 className="text-2xl font-bold text-gray-900">Choose Art Styles</h2>
          <p className="mt-2 text-gray-600 max-w-lg">
            Select up to <span className="font-bold text-primary-600">{maxSelection}</span> different styles to generate your avatar pack.
            We will generate one unique profile picture for each selected style.
          </p>
        </div>

        <div className="shrink-0">
            <div className={`px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2 transition-all duration-300 ${
              selectedStyles.length === maxSelection 
                ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-300 shadow-lg shadow-green-500/20' 
                : 'bg-gradient-to-r from-primary-50 to-purple-50 text-primary-700 border border-primary-200 shadow-md'
            }`}>
              <span className={`text-lg font-bold transition-all duration-300 ${selectedStyles.length === maxSelection ? 'scale-110' : ''}`}>
                {selectedStyles.length}
              </span>
              <span className="opacity-70">/ {maxSelection} Selected</span>
              {selectedStyles.length === maxSelection && (
                <div className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              )}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {ART_STYLES.map((style, index) => {
          const Icon = Icons[style.iconName] || Sparkles;
          const isSelected = selectedStyles.includes(style.id);
          const isDisabled = !isSelected && isMaxSelected;
          const isHovered = hoveredStyle === style.id;

          return (
            <button
              key={style.id}
              onClick={() => onToggleStyle(style.id)}
              onMouseEnter={() => setHoveredStyle(style.id)}
              onMouseLeave={() => setHoveredStyle(null)}
              disabled={isDisabled}
              className={`
                relative group p-5 rounded-2xl border-2 text-left transition-all duration-500 ease-out h-full flex flex-col overflow-hidden
                ${isSelected 
                  ? 'border-primary-500 bg-gradient-to-br from-primary-50 to-primary-100/50 shadow-xl shadow-primary-500/20 scale-[1.02] z-10' 
                  : 'border-gray-100 bg-white hover:border-primary-300 hover:shadow-lg hover:scale-[1.01]'
                }
                ${isDisabled ? 'opacity-50 cursor-not-allowed grayscale' : 'cursor-pointer'}
              `}
              style={{
                animationDelay: `${index * 50}ms`,
                animation: 'fadeInUp 0.6s ease-out forwards',
                opacity: 0,
              }}
            >
              {/* Animated background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br from-primary-500/0 via-purple-500/0 to-pink-500/0 transition-all duration-500 ${
                isSelected ? 'from-primary-500/10 via-purple-500/5 to-pink-500/10' : ''
              } ${isHovered ? 'from-primary-500/5 via-purple-500/5 to-pink-500/5' : ''}`}></div>
              
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
              
              <div className={`
                relative w-12 h-12 rounded-xl mb-4 flex items-center justify-center text-white shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-6
                ${style.previewColor}
                ${isSelected ? 'ring-2 ring-primary-400 ring-offset-2' : ''}
              `}>
                <Icon className="w-6 h-6 relative z-10 group-hover:scale-110 transition-transform duration-300" />
                {isSelected && (
                  <div className="absolute inset-0 bg-white/20 rounded-xl animate-pulse"></div>
                )}
              </div>
              
              <h3 className={`relative font-bold text-lg mb-1 transition-all duration-300 ${
                isSelected 
                  ? 'text-transparent bg-clip-text bg-gradient-to-r from-primary-700 to-purple-700' 
                  : 'text-gray-900 group-hover:text-primary-600'
              }`}>
                {style.name}
              </h3>
              <p className={`text-xs leading-relaxed font-medium transition-colors duration-300 ${
                isSelected ? 'text-primary-700' : 'text-gray-500 group-hover:text-gray-600'
              }`}>
                {style.description}
              </p>

              {/* Selection indicator with animation */}
              {isSelected && (
                <>
                  <div className="absolute top-4 right-4 bg-gradient-to-br from-primary-500 to-primary-600 text-white p-1.5 rounded-full shadow-lg shadow-primary-500/50 animate-scale-in">
                    <Check className="w-3 h-3" />
                  </div>
                  <div className="absolute top-3 right-3 w-6 h-6 bg-primary-500/30 rounded-full animate-ping"></div>
                </>
              )}
              
              {/* Disabled overlay */}
              {isDisabled && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] rounded-2xl flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-400">Max Selected</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <Button 
          variant="secondary" 
          onClick={onBack} 
          className="px-8 hover:scale-105 transition-transform duration-300"
        >
          Back
        </Button>
        <Button 
          disabled={selectedStyles.length === 0} 
          onClick={onNext}
          icon={<ArrowRight className="w-4 h-4" />}
          className={`px-8 relative overflow-hidden transition-all duration-300 ${
            selectedStyles.length > 0 
              ? 'hover:scale-105 shadow-xl shadow-primary-500/30' 
              : ''
          }`}
        >
          {selectedStyles.length > 0 && (
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500/0 via-white/20 to-primary-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
          )}
          <span className="relative z-10 flex items-center">
            Create {selectedStyles.length > 0 ? selectedStyles.length : ''} {selectedStyles.length === 1 ? 'Avatar' : 'Avatars'}
            {selectedStyles.length > 0 && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
          </span>
        </Button>
      </div>
    </div>
  );
};

