'use client';

import { useState, useEffect } from 'react';
import { Clock, Zap } from 'lucide-react';

interface DropCountdownProps {
  dropStartTime?: string | null;
  dropEndTime?: string | null;
  dropStatus?: 'upcoming' | 'live' | 'ended' | null;
  timeUntilStart?: number | null;
  timeUntilEnd?: number | null;
  className?: string;
}

export function DropCountdown({
  dropStartTime,
  dropEndTime: _dropEndTime,
  dropStatus,
  timeUntilStart,
  timeUntilEnd,
  className = '',
}: DropCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState<number | null>(
    dropStatus === 'upcoming' ? timeUntilStart || null : dropStatus === 'live' ? timeUntilEnd || null : null
  );

  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1000) {
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining]);

  if (!dropStartTime || dropStatus === 'ended') {
    return null;
  }

  const formatTime = (ms: number | null): string => {
    if (ms === null || ms <= 0) {
      return '00:00:00';
    }

    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const isUpcoming = dropStatus === 'upcoming';
  const isLive = dropStatus === 'live';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {isLive ? (
        <>
          <Zap className="h-4 w-4 text-amber-400 animate-pulse" />
          <span className="text-sm font-bold text-amber-400">LIVE NOW</span>
          {timeUntilEnd !== null && timeUntilEnd !== undefined && timeUntilEnd > 0 && (
            <span className="text-xs text-slate-400">
              Ends in {formatTime(timeUntilEnd)}
            </span>
          )}
        </>
      ) : isUpcoming ? (
        <>
          <Clock className="h-4 w-4 text-indigo-400" />
          <span className="text-sm font-semibold text-indigo-300">Drops in</span>
          <span className="text-sm font-bold text-indigo-200 font-mono">
            {formatTime(timeRemaining ?? null)}
          </span>
        </>
      ) : null}
    </div>
  );
}

