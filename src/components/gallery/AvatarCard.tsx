/**
 * Avatar card component for displaying generated avatars
 * Enhanced with lazy loading, better animations, and accessibility
 */

'use client';

import { useState, useRef, MouseEvent, useMemo, useCallback, memo } from 'react';
import { useRouter } from 'next/navigation';
import { Download, CheckCircle, Clock, XCircle, Loader, ExternalLink, Copy, Zap, Palette, Grid, Sparkles, Brush, Box, PenTool, Star } from 'lucide-react';
import { AvatarRequest } from '../../services/avatarforge/avatarApiService';
import { formatDate } from '../../utils/dateUtils';
import { OptimizedImage } from '../../lib/image';
import { getAvatarStyleMetadata } from '../../utils/avatarStyleMatcher';

interface AvatarCardProps {
  avatar: AvatarRequest;
  index: number;
  onImageClick?: (avatar: AvatarRequest) => void;
}

const statusConfig = {
  completed: {
    icon: CheckCircle,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/20',
    borderColor: 'border-emerald-500/50',
    label: 'Completed',
  },
  processing: {
    icon: Loader,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/50',
    label: 'Processing',
  },
  pending: {
    icon: Clock,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/50',
    label: 'Pending',
  },
  failed: {
    icon: XCircle,
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/50',
    label: 'Failed',
  },
};

export const AvatarCard = memo(({ avatar, index, onImageClick }: AvatarCardProps) => {
  const router = useRouter();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Memoize status config to avoid recalculation
  const statusConfigData = useMemo(() => statusConfig[avatar.status], [avatar.status]);
  const StatusIcon = statusConfigData.icon;
  const hasOutput = avatar.status === 'completed' && !!avatar.outputImageUrl;

  // Get style metadata from NFT style function
  const styleMetadata = useMemo(() => getAvatarStyleMetadata(avatar.stylePrompt), [avatar.stylePrompt]);
  
  // Icon mapping for style icons
  const iconMap: Record<string, React.ComponentType<any>> = {
    Zap,
    Palette,
    Grid,
    Sparkles,
    Brush,
    Box,
    PenTool,
    Star,
  };
  
  const StyleIcon = styleMetadata.style?.iconName 
    ? (iconMap[styleMetadata.style.iconName] || Sparkles)
    : Sparkles;

  // Optimized mouse move handler with throttling
  const handleCardMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !hasOutput) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Reduced tilt intensity for smoother effect
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    
    setTilt({ x: rotateX, y: rotateY });
  }, [hasOutput]);

  const handleCardMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  }, []);

  const handleCardMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleDownload = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!avatar.outputImageUrl) return;
    
    const link = document.createElement('a');
    link.href = avatar.outputImageUrl;
    link.download = `avatar-${avatar.id}-${Date.now()}.png`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [avatar.outputImageUrl, avatar.id]);

  const handleCopyUrl = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!avatar.outputImageUrl) return;
    
    navigator.clipboard.writeText(avatar.outputImageUrl).then(() => {
      // Visual feedback could be added here
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = avatar.outputImageUrl!;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    });
  }, [avatar.outputImageUrl]);

  const handleCardClick = useCallback(() => {
    // Navigate to detail page for completed avatars
    if (hasOutput) {
      router.push(`/gallery/avatar/${avatar.id}`);
    } else if (onImageClick) {
      // Fallback to onImageClick for non-completed avatars
      onImageClick(avatar);
    }
  }, [hasOutput, avatar, router, onImageClick]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick();
    }
  }, [handleCardClick]);


  return (
    <article
      className="group/card animate-materialize h-full flex flex-col focus-within:outline-none"
      style={{ animationDelay: `${index * 50}ms` }}
      role="article"
      aria-label={styleMetadata.hasMetadata && styleMetadata.style 
        ? `Avatar: ${styleMetadata.displayName}` 
        : 'Custom Avatar'}
    >
      <div 
        ref={cardRef}
        onMouseMove={handleCardMouseMove}
        onMouseLeave={handleCardMouseLeave}
        onMouseEnter={handleCardMouseEnter}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
        tabIndex={hasOutput ? 0 : -1}
        className={`relative preserve-3d transition-all duration-300 ease-out will-change-transform flex-1 ${
          hasOutput ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-2 focus:ring-offset-slate-950' : ''
        }`}
        style={{ 
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${isHovered && hasOutput ? 1.02 : 1})`,
        }}
      >
        {/* Enhanced Ambient Glow - Style-themed */}
        <div 
          className={`absolute inset-0 rounded-2xl blur-2xl transition-all duration-500 translate-z-[-20px] ${
            isHovered && hasOutput ? 'opacity-30 scale-110' : 'opacity-0'
          }`}
          style={{
            background: styleMetadata.hasMetadata && styleMetadata.style
              ? `linear-gradient(135deg, var(--tw-gradient-stops))`
              : 'linear-gradient(135deg, rgb(168, 85, 247), rgb(236, 72, 153), rgb(168, 85, 247))',
          }}
        >
          {styleMetadata.hasMetadata && styleMetadata.style && (
            <div className={`absolute inset-0 ${styleMetadata.displayColor} opacity-60`} />
          )}
        </div>
        
        {/* Card Container - Style-themed border */}
        <div 
          className={`relative rounded-2xl overflow-hidden shadow-2xl border bg-slate-900 aspect-square w-full transition-all duration-300 ${
            isHovered && hasOutput 
              ? 'shadow-2xl' 
              : 'shadow-black/80'
          }`}
          style={{
            borderColor: isHovered && hasOutput && styleMetadata.hasMetadata
              ? `${styleMetadata.displayColorHex}80`
              : 'rgba(255, 255, 255, 0.1)',
            boxShadow: isHovered && hasOutput && styleMetadata.hasMetadata
              ? `0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px ${styleMetadata.displayColorHex}50`
              : undefined,
          }}
        >
          {/* Glassmorphism Overlay */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-20 pointer-events-none transition-opacity duration-500 ${
            isHovered && hasOutput ? 'opacity-100' : 'opacity-0'
          }`}></div>
          
          {hasOutput && avatar.outputImageUrl ? (
            <OptimizedImage
              src={avatar.outputImageUrl}
              alt={styleMetadata.hasMetadata && styleMetadata.style 
                ? `${styleMetadata.displayName} avatar` 
                : 'Generated avatar'}
              fill={true}
              className="object-cover relative z-10"
              onLoad={() => setIsImageLoaded(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800/50 via-slate-900/50 to-slate-800/50 relative z-10">
              <div className="text-center p-4 sm:p-6">
                <StatusIcon className={`w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 ${statusConfigData.color} ${
                  avatar.status === 'processing' ? 'animate-spin' : ''
                } transition-transform duration-300 ${isHovered ? 'scale-110' : ''}`} />
                <p className={`text-sm sm:text-base font-medium ${statusConfigData.color} mb-1`}>
                  {statusConfigData.label}
                </p>
                {avatar.status === 'failed' && avatar.errorMessage && (
                  <p className="text-xs text-red-400/80 mt-2 max-w-[200px] mx-auto line-clamp-2">
                    {avatar.errorMessage}
                  </p>
                )}
                {avatar.status === 'processing' && (
                  <div className="mt-3 flex justify-center gap-1">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Enhanced Holographic Foil Layer */}
          {hasOutput && isImageLoaded && (
            <div 
              className="absolute inset-0 pointer-events-none z-30 mix-blend-color-dodge transition-opacity duration-300"
              style={{
                opacity: isHovered ? 0.25 : 0.15,
                background: `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.4) ${40 + tilt.y}%, rgba(192, 132, 252, 0.5) ${50 + tilt.y}%, transparent 80%)`,
              }}
            ></div>
          )}

          {/* Enhanced Actions Overlay */}
          {hasOutput && (
            <div className={`absolute inset-0 z-40 backdrop-blur-sm flex items-center justify-center gap-2 sm:gap-3 transition-all duration-300 ${
              isHovered || isHovered 
                ? 'opacity-100 bg-black/50' 
                : 'opacity-0 bg-black/40 sm:opacity-0'
            }`}>
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={handleDownload}
                  className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 border border-white/20 rounded-lg sm:rounded-xl text-white transition-all hover:scale-110 active:scale-95 backdrop-blur-md touch-manipulation focus:outline-none focus:ring-2 focus:ring-white/50"
                  title="Download avatar"
                  aria-label="Download avatar"
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={handleCopyUrl}
                  className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 border border-white/20 rounded-lg sm:rounded-xl text-white transition-all hover:scale-110 active:scale-95 backdrop-blur-md touch-manipulation focus:outline-none focus:ring-2 focus:ring-white/50"
                  title="Copy image URL"
                  aria-label="Copy image URL to clipboard"
                >
                  <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                {avatar.outputImageUrl && (
                  <a
                    href={avatar.outputImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 border border-white/20 rounded-lg sm:rounded-xl text-white transition-all hover:scale-110 active:scale-95 backdrop-blur-md touch-manipulation focus:outline-none focus:ring-2 focus:ring-white/50"
                    title="Open in new tab"
                    aria-label="Open avatar in new tab"
                  >
                    <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Style Badge - Top Left */}
          {styleMetadata.hasMetadata && styleMetadata.style && (
            <div className={`absolute top-2 left-2 sm:top-3 sm:left-3 z-50 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold backdrop-blur-md flex items-center gap-1.5 transition-all duration-300 ${styleMetadata.displayColor} border border-white/20 shadow-lg ${
              isHovered ? 'scale-105 shadow-xl' : ''
            }`}>
              <StyleIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
              <span className="text-white">{styleMetadata.displayName}</span>
            </div>
          )}

          {/* Provenance Indicator - Bottom Left */}
          {hasOutput && (
            <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 z-50 px-2 py-1 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-1.5 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-slate-300 font-medium">Verified</span>
            </div>
          )}

          {/* Status Badge - Top Right */}
          <div className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-50 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold backdrop-blur-md flex items-center gap-1.5 transition-all duration-300 ${
            statusConfigData.bgColor
          } ${statusConfigData.borderColor} border ${
            isHovered ? 'scale-105 shadow-lg' : ''
          }`}>
            <StatusIcon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${statusConfigData.color} ${
              avatar.status === 'processing' ? 'animate-spin' : ''
            }`} />
            <span className={statusConfigData.color}>{statusConfigData.label}</span>
          </div>

          {/* Processing Progress Indicator */}
          {avatar.status === 'processing' && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800/50 z-50">
              <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-pulse" style={{ width: '60%' }} />
            </div>
          )}

          {/* NFT-style Rarity Glow */}
          {hasOutput && isImageLoaded && (
            <div className={`absolute inset-0 rounded-2xl pointer-events-none z-0 transition-opacity duration-500 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`} style={{
              boxShadow: styleMetadata.hasMetadata && styleMetadata.style
                ? `inset 0 0 60px ${styleMetadata.displayColorHex}20`
                : 'inset 0 0 60px rgba(168, 85, 247, 0.1)',
            }} />
          )}
        </div>
      </div>
      
      {/* Enhanced Card Info - Style-focused, no prompt */}
      <div className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2 min-h-[50px] sm:min-h-[60px] flex flex-col justify-between">
        <div className="space-y-1">
          {/* Style Name Display */}
          {styleMetadata.hasMetadata && styleMetadata.style ? (
            <>
              <div className="flex items-center gap-1.5 mb-1">
                <div className={`w-2 h-2 rounded-full ${styleMetadata.displayColor} animate-pulse`} />
                <span className="text-[10px] sm:text-xs font-semibold text-slate-300 uppercase tracking-wide">
                  {styleMetadata.displayName}
                </span>
              </div>
              <h3 className="font-display font-bold text-white leading-tight text-sm sm:text-base md:text-lg line-clamp-2 group-hover/card:text-purple-300 transition-colors duration-300">
                {styleMetadata.style.description}
              </h3>
            </>
          ) : (
            <h3 className="font-display font-bold text-white leading-tight text-sm sm:text-base md:text-lg line-clamp-2 group-hover/card:text-purple-300 transition-colors duration-300">
              Custom Avatar
            </h3>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <time 
            dateTime={avatar.createdAt}
            className="text-slate-400 truncate text-[10px] sm:text-xs"
          >
            {formatDate(avatar.createdAt)}
          </time>
          <div className="flex items-center gap-2">
            {styleMetadata.hasMetadata && styleMetadata.style && (
              <div className={`px-1.5 py-0.5 rounded ${styleMetadata.displayColor} opacity-60`}>
                <StyleIcon className="w-2.5 h-2.5 text-white" />
              </div>
            )}
            {avatar.processingTimeMs && (
              <span className="text-[10px] sm:text-xs text-slate-500 shrink-0 font-mono">
                {avatar.processingTimeMs < 1000 
                  ? `${avatar.processingTimeMs}ms` 
                  : `${(avatar.processingTimeMs / 1000).toFixed(1)}s`}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  return (
    prevProps.avatar.id === nextProps.avatar.id &&
    prevProps.avatar.status === nextProps.avatar.status &&
    prevProps.avatar.outputImageUrl === nextProps.avatar.outputImageUrl &&
    prevProps.index === nextProps.index
  );
});

AvatarCard.displayName = 'AvatarCard';

