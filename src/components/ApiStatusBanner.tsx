import { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

/**
 * Shows a banner when API is unavailable and fallback data is being used
 */
export function ApiStatusBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
        const response = await fetch(`${apiUrl}/api/health`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        
        if (!response.ok) {
          setIsOffline(true);
        } else {
          setIsOffline(false);
        }
      } catch (error) {
        setIsOffline(true);
      }
    };

    checkApiStatus();
    // Check every 30 seconds
    const interval = setInterval(checkApiStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (!isOffline || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-md">
      <div className="rounded-xl border-2 border-amber-400/50 bg-gradient-to-br from-amber-500/20 to-amber-600/10 p-4 ring-1 ring-amber-400/30 shadow-lg backdrop-blur">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-amber-500/20 p-2 border border-amber-400/30">
            <AlertTriangle className="h-5 w-5 text-amber-300" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white mb-1">Using Offline Mode</h4>
            <p className="text-xs text-amber-100/90 leading-relaxed">
              Backend API is unavailable. Showing cached content. Some features may be limited.
            </p>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="text-amber-200 hover:text-white transition p-1"
            aria-label="Dismiss banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

