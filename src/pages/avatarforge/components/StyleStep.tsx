import React from 'react';
import { ART_STYLES } from '../constants';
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

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row gap-8 mb-10 items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="shrink-0 text-center">
           <div className="w-24 h-24 md:w-32 md:h-32 relative rounded-full overflow-hidden shadow-lg border-4 border-primary-100 mx-auto">
             <img src={previewImage} alt="Upload preview" className="w-full h-full object-cover" />
           </div>
           <p className="text-xs text-gray-400 mt-2">Your Reference</p>
        </div>
        
        <div className="text-center md:text-left flex-grow">
          <h2 className="text-2xl font-bold text-gray-900">Choose Art Styles</h2>
          <p className="mt-2 text-gray-600 max-w-lg">
            Select up to <span className="font-bold text-primary-600">{maxSelection}</span> different styles to generate your avatar pack.
            We will generate one unique profile picture for each selected style.
          </p>
        </div>

        <div className="shrink-0">
            <div className={`px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2 ${selectedStyles.length === maxSelection ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-primary-50 text-primary-700 border border-primary-100'}`}>
              <span className="text-lg font-bold">{selectedStyles.length}</span>
              <span className="opacity-70">/ {maxSelection} Selected</span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {ART_STYLES.map((style) => {
          const Icon = Icons[style.iconName] || Sparkles;
          const isSelected = selectedStyles.includes(style.id);
          const isDisabled = !isSelected && isMaxSelected;

          return (
            <button
              key={style.id}
              onClick={() => onToggleStyle(style.id)}
              disabled={isDisabled}
              className={`
                relative group p-5 rounded-2xl border-2 text-left transition-all duration-200 h-full flex flex-col
                ${isSelected 
                  ? 'border-primary-500 bg-primary-50 shadow-lg scale-[1.02] z-10' 
                  : 'border-gray-100 bg-white hover:border-primary-200 hover:shadow-md'
                }
                ${isDisabled ? 'opacity-50 cursor-not-allowed grayscale' : 'cursor-pointer'}
              `}
            >
              <div className={`
                w-12 h-12 rounded-xl mb-4 flex items-center justify-center text-white shadow-sm transition-transform duration-300 group-hover:scale-110
                ${style.previewColor}
              `}>
                <Icon className="w-6 h-6" />
              </div>
              
              <h3 className={`font-bold text-lg mb-1 ${isSelected ? 'text-primary-900' : 'text-gray-900'}`}>
                {style.name}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {style.description}
              </p>

              {isSelected && (
                <div className="absolute top-4 right-4 bg-primary-500 text-white p-1.5 rounded-full shadow-md animate-in fade-in zoom-in duration-200">
                  <Check className="w-3 h-3" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <Button variant="secondary" onClick={onBack} className="px-8">
          Back
        </Button>
        <Button 
          disabled={selectedStyles.length === 0} 
          onClick={onNext}
          icon={<ArrowRight className="w-4 h-4" />}
          className="px-8"
        >
          Create {selectedStyles.length} Avatars
        </Button>
      </div>
    </div>
  );
};

