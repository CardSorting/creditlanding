import React from 'react';
import { GeneratedAvatar } from '../types';
import { ART_STYLES } from '../constants';
import { Button } from './Button';
import { Download, RefreshCw, Home } from 'lucide-react';

interface ResultStepProps {
  results: GeneratedAvatar[];
  onReset: () => void;
}

export const ResultStep: React.FC<ResultStepProps> = ({ results, onReset }) => {
  
  const handleDownload = (imageUrl: string, styleName: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `avatar-${styleName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    results.forEach((result, index) => {
      if (result.status === 'success') {
         setTimeout(() => {
            const style = ART_STYLES.find(s => s.id === result.styleId);
            if (style) handleDownload(result.imageUrl, style.name);
         }, index * 500);
      }
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-900">Your Avatars are Ready!</h2>
        <p className="mt-2 text-gray-600">Here are your generated profile pictures.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {results.map((result) => {
          const style = ART_STYLES.find(s => s.id === result.styleId);
          if (!style) return null;

          return (
            <div key={result.styleId} className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 group hover:shadow-xl transition-all duration-300">
              <div className="relative aspect-square bg-gray-100">
                {result.status === 'success' ? (
                  <img 
                    src={result.imageUrl} 
                    alt={`Avatar in ${style.name} style`} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                   <div className="flex items-center justify-center h-full text-red-500">Failed</div>
                )}
                
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Button 
                        variant="secondary" 
                        className="shadow-lg bg-white/90 backdrop-blur-sm border-none"
                        onClick={() => handleDownload(result.imageUrl, style.name)}
                        icon={<Download className="w-4 h-4"/>}
                    >
                        Download
                    </Button>
                </div>
              </div>
              
              <div className="p-4 border-t border-gray-50">
                <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{style.name}</span>
                    <div className={`w-3 h-3 rounded-full ${style.previewColor}`}></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <Button onClick={onReset} variant="outline" icon={<Home className="w-4 h-4"/>}>
          Start Over
        </Button>
        <Button onClick={handleDownloadAll} variant="primary" icon={<Download className="w-4 h-4"/>}>
          Download All
        </Button>
      </div>
    </div>
  );
};

