'use client';

import React, { useState, useEffect } from 'react';
import { GeneratedAvatar } from '../../types/avatarforge';
import { ART_STYLES } from '../../constants/artStyles';
import { Button } from './Button';
import { Download, Home } from 'lucide-react';

interface ResultStepProps {
  results: GeneratedAvatar[];
  onReset: () => void;
}

export const ResultStep: React.FC<ResultStepProps> = ({ results, onReset }) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(true);
  
  useEffect(() => {
    // Hide celebration after animation
    const timer = setTimeout(() => setShowCelebration(false), 2000);
    return () => clearTimeout(timer);
  }, []);
  
  const handleDownload = (imageUrl: string, styleName: string, styleId: string) => {
    setDownloadingId(styleId);
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `avatar-${styleName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloadingId(null), 1000);
  };

  const handleDownloadAll = () => {
    results.forEach((result, index) => {
      if (result.status === 'success') {
         setTimeout(() => {
            const style = ART_STYLES.find(s => s.id === result.styleId);
            if (style) handleDownload(result.imageUrl, style.name, result.styleId);
         }, index * 500);
      }
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in relative overflow-hidden">
      {/* Celebration confetti effect */}
      {showCelebration && (
        <div className="absolute inset-0 pointer-events-none z-50">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-rise"
              style={{
                left: `${Math.random() * 100}%`,
                bottom: '0',
                backgroundColor: ['#5ad1f5', '#7ce7c6', '#8fa7ff', '#f6c27b', '#ff6b9d'][Math.floor(Math.random() * 5)],
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}
      
      <div className="text-center mb-12 relative z-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full mb-6 shadow-xl shadow-green-500/30 animate-scale-in">
          <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-3 bg-gradient-to-r from-gray-900 via-primary-600 to-purple-600 bg-clip-text text-transparent bg-[length:200%_auto] animate-text-shimmer">
          Your Avatars are Ready!
        </h2>
        <p className="mt-2 text-lg text-gray-600 font-medium">Here are your generated profile pictures.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {results.map((result, index) => {
          const style = ART_STYLES.find(s => s.id === result.styleId);
          if (!style) return null;
          const isDownloading = downloadingId === result.styleId;

          return (
            <div 
              key={result.styleId} 
              className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100/50 group hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 relative overflow-hidden"
              style={{
                animationDelay: `${index * 100}ms`,
                animation: 'fadeInUp 0.6s ease-out forwards',
                opacity: 0,
              }}
            >
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-primary-500/5 group-hover:via-purple-500/5 group-hover:to-pink-500/5 transition-all duration-500 z-10 pointer-events-none"></div>
              
              <div className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
                {result.status === 'success' ? (
                  <>
                    <img 
                      src={result.imageUrl} 
                      alt={`Avatar in ${style.name} style`} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                  </>
                ) : (
                   <div className="flex items-center justify-center h-full text-red-500 font-bold">
                     <div className="text-center">
                       <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                       Failed
                     </div>
                   </div>
                )}
                
                {/* Download overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100 backdrop-blur-[2px]">
                    <Button 
                        variant="secondary" 
                        className={`shadow-xl bg-white/95 backdrop-blur-md border-none hover:scale-110 transition-all duration-300 ${
                          isDownloading ? 'animate-pulse' : ''
                        }`}
                        onClick={() => handleDownload(result.imageUrl, style.name, result.styleId)}
                        icon={<Download className={`w-4 h-4 ${isDownloading ? 'animate-bounce' : ''}`}/>}
                    >
                        {isDownloading ? 'Downloading...' : 'Download'}
                    </Button>
                </div>
              </div>
              
              <div className="p-4 border-t border-gray-50 relative z-10 bg-white">
                <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary-600 group-hover:to-purple-600 transition-all duration-300">
                      {style.name}
                    </span>
                    <div className={`w-4 h-4 rounded-full ${style.previewColor} shadow-md group-hover:scale-125 transition-transform duration-300`}></div>
                </div>
              </div>
              
              {/* Success indicator */}
              {result.status === 'success' && (
                <div className="absolute top-3 right-3 w-6 h-6 bg-green-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center z-20">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
        <Button 
          onClick={onReset} 
          variant="outline" 
          icon={<Home className="w-4 h-4"/>}
          className="hover:scale-105 transition-transform duration-300 shadow-md hover:shadow-lg"
        >
          Start Over
        </Button>
        <Button 
          onClick={handleDownloadAll} 
          variant="primary" 
          icon={<Download className="w-4 h-4"/>}
          className="hover:scale-105 transition-all duration-300 shadow-xl shadow-primary-500/30 hover:shadow-2xl hover:shadow-primary-500/50 relative overflow-hidden group"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-primary-500/0 via-white/20 to-primary-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></span>
          <span className="relative z-10 flex items-center">
            Download All <Download className="w-4 h-4 ml-2 group-hover:translate-y-[-2px] transition-transform" />
          </span>
        </Button>
      </div>
    </div>
  );
};


