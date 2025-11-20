import { useEffect, useState } from 'react';

interface ReadingProgressProps {
  articleId: string;
  contentLength: number;
  className?: string;
}

export function ReadingProgress({ articleId, contentLength, className = '' }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const calculateProgress = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      
      const scrollableHeight = documentHeight - windowHeight;
      const currentProgress = scrollableHeight > 0 
        ? Math.min(100, Math.round((scrollTop / scrollableHeight) * 100))
        : 0;
      
      setProgress(currentProgress);
      
      // Save progress every 5%
      if (currentProgress % 5 === 0) {
        const { saveReadingProgress } = require('../utils/knowledgeBase');
        saveReadingProgress(articleId, currentProgress);
      }
    };

    // Calculate initial progress
    calculateProgress();

    // Update on scroll
    window.addEventListener('scroll', calculateProgress, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', calculateProgress);
    };
  }, [articleId]);

  if (progress === 0) return null;

  return (
    <div className={`fixed top-0 left-0 right-0 h-1 bg-slate-900/80 z-50 ${className}`}>
      <div
        className="h-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

