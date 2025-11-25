/**
 * Individual design card component with tilt effect
 */

'use client';

import { useState, useRef, MouseEvent } from 'react';
import { Download, Trash2, RefreshCw, Sparkles } from 'lucide-react';
import { UserDesign } from '../../services/userDesigns';
import { formatDate } from '../../utils/dateUtils';

interface DesignCardProps {
  design: UserDesign;
  index: number;
  onDelete: () => void;
  isDeleting: boolean;
  isFeatured?: boolean;
  isInSet?: boolean;
  isPurchased?: boolean;
}

export const DesignCard = ({ 
  design, 
  index,
  onDelete,
  isDeleting,
  isFeatured = false,
  isInSet = false,
  isPurchased = false
}: DesignCardProps) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = design.image_data_url;
    link.download = `${design.name}-${design.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div 
      className={`group/card ${isInSet ? '' : 'animate-materialize'} h-full flex flex-col ${isFeatured ? 'sm:col-span-2' : ''}`}
      style={isInSet ? {} : { animationDelay: `${index * 50}ms` }}
    >
      <div 
        ref={cardRef}
        onMouseMove={handleCardMouseMove}
        onMouseLeave={handleCardMouseLeave}
        className="relative preserve-3d transition-transform duration-200 ease-out will-change-transform flex-1"
        style={{ 
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Ambient Glow */}
        <div className={`absolute inset-0 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-2xl blur-2xl opacity-0 group-hover/card:opacity-20 transition-opacity duration-500 translate-z-[-20px] ${isFeatured ? 'blur-3xl' : ''}`}></div>
        
        {/* Featured Badge */}
        {isFeatured && (
          <div className="absolute top-3 right-3 z-50 px-3 py-1 rounded-lg bg-gradient-to-r from-indigo-500/30 to-fuchsia-500/30 border border-indigo-400/50 backdrop-blur-md">
            <Sparkles className="w-3 h-3 text-indigo-300 inline-block mr-1" />
            <span className="text-xs font-bold text-white">Featured</span>
          </div>
        )}
        
        {/* Card */}
        <div className={`relative rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10 bg-slate-900 aspect-[4/3] w-full ${isFeatured ? 'sm:aspect-[8/3]' : ''}`}>
          {/* Glossy Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-20 pointer-events-none"></div>
          
          <img 
            src={design.image_data_url} 
            alt={design.name} 
            className="w-full h-full object-cover relative z-10" 
          />
          
          {/* Holographic Foil Layer */}
          <div 
            className="absolute inset-0 pointer-events-none z-30 mix-blend-color-dodge opacity-20 transition-opacity duration-300"
            style={{
              background: `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.3) ${40 + tilt.y}%, rgba(165, 180, 252, 0.4) ${50 + tilt.y}%, transparent 80%)`,
            }}
          ></div>

          {/* Actions Overlay - Always visible on mobile, hover on desktop */}
          <div className="absolute inset-0 z-40 opacity-100 sm:opacity-0 sm:group-hover/card:opacity-100 transition-opacity duration-300 bg-black/40 sm:bg-black/40 backdrop-blur-sm flex items-center justify-center gap-2 sm:gap-3">
            <button
              onClick={handleDownload}
              className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 border border-white/20 rounded-lg sm:rounded-xl text-white transition-all hover:scale-110 active:scale-95 backdrop-blur-md touch-manipulation"
              title="Download"
              aria-label="Download design"
            >
              <Download className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            {!isPurchased && (
              <button
                onClick={onDelete}
                disabled={isDeleting}
                className="p-2.5 sm:p-3 bg-red-500/20 hover:bg-red-500/30 active:bg-red-500/40 border border-red-500/30 rounded-lg sm:rounded-xl text-red-300 transition-all hover:scale-110 active:scale-95 backdrop-blur-md disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                title="Delete"
                aria-label="Delete design"
              >
                {isDeleting ? (
                  <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
            )}
          </div>

          {/* Variant Badge */}
          <div className={`absolute top-2 left-2 sm:top-3 sm:left-3 z-50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold backdrop-blur-md ${
            design.variant_type === 'alpha' 
              ? 'bg-indigo-500/30 border border-indigo-400/50 text-indigo-200' 
              : 'bg-fuchsia-500/30 border border-fuchsia-400/50 text-fuchsia-200'
          }`}>
            {design.variant_type.toUpperCase()}
          </div>
        </div>
      </div>
      
      {/* Card Info - Hidden when in a set */}
      {!isInSet && (
        <div className={`mt-3 sm:mt-4 space-y-1.5 sm:space-y-2 min-h-[50px] sm:min-h-[60px] flex flex-col justify-between ${isFeatured ? 'sm:min-h-[80px]' : ''}`}>
          <h3 className={`font-display font-bold text-white truncate leading-tight ${
            isFeatured 
              ? 'text-base sm:text-xl md:text-2xl' 
              : 'text-sm sm:text-base md:text-lg'
          }`}>
            {design.name}
          </h3>
          <div className="flex items-center justify-between gap-2">
            <p className={`text-slate-400 truncate ${
              isFeatured 
                ? 'text-xs sm:text-sm' 
                : 'text-[10px] sm:text-xs'
            }`}>
              {formatDate(design.created_at)}
            </p>
            {isFeatured && (
              <span className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-medium shrink-0 ${
                design.variant_type === 'alpha' 
                  ? 'bg-indigo-500/20 text-indigo-300' 
                  : 'bg-fuchsia-500/20 text-fuchsia-300'
              }`}>
                {design.variant_type.toUpperCase()}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

