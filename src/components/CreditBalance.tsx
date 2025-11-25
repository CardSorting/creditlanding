'use client';

import { useEffect, useState, useRef } from 'react';
import { Coins, Plus, Sparkles } from 'lucide-react';

interface CreditBalanceProps {
  balance: number;
  showClaimButton?: boolean;
  onClaim?: () => void;
  isClaiming?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
  onClick?: () => void;
  clickable?: boolean;
}

// Animated number component for smooth transitions
function AnimatedBalance({ value, previousValue }: { value: number; previousValue: number }) {
  const [displayValue, setDisplayValue] = useState(previousValue);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (value === previousValue) {
      setDisplayValue(value);
      return;
    }

    setIsAnimating(true);
    const startValue = previousValue;
    const endValue = value;
    const duration = 800;
    const startTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * easeOutCubic);

      setDisplayValue(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
        setIsAnimating(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, previousValue]);

  const formattedValue = displayValue.toLocaleString('en-US');

  return (
    <span className={isAnimating ? 'credit-animating' : ''}>
      {formattedValue}
    </span>
  );
}

export function CreditBalance({
  balance,
  showClaimButton = false,
  onClaim,
  isClaiming = false,
  size = 'md',
  showLabel = true,
  className = '',
  onClick,
  clickable = false,
}: CreditBalanceProps) {
  const [previousBalance, setPreviousBalance] = useState(balance);
  const [pulseEffect, setPulseEffect] = useState(false);

  useEffect(() => {
    if (balance !== previousBalance) {
      // Trigger pulse effect when balance changes
      setPulseEffect(true);
      const timer = setTimeout(() => setPulseEffect(false), 600);
      
      // Update previous balance after a short delay
      const updateTimer = setTimeout(() => {
        setPreviousBalance(balance);
      }, 100);

      return () => {
        clearTimeout(timer);
        clearTimeout(updateTimer);
      };
    }
  }, [balance, previousBalance]);

  const sizeClasses = {
    sm: {
      container: 'p-3',
      value: 'text-xl',
      label: 'text-xs',
      icon: 'h-4 w-4',
    },
    md: {
      container: 'p-4',
      value: 'text-2xl',
      label: 'text-sm',
      icon: 'h-5 w-5',
    },
    lg: {
      container: 'p-6',
      value: 'text-3xl',
      label: 'text-base',
      icon: 'h-6 w-6',
    },
  };

  const sizeConfig = sizeClasses[size];

  const handleClick = () => {
    if (onClick && !showClaimButton) {
      onClick();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && onClick && !showClaimButton) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div 
      className={`credit-balance-container ${className} ${(clickable || onClick) ? 'cursor-pointer' : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={(clickable || onClick) ? 'button' : undefined}
      tabIndex={(clickable || onClick) ? 0 : undefined}
    >
      <div
        className={`relative rounded-xl bg-gradient-to-br from-indigo-500/20 via-fuchsia-500/20 to-indigo-500/20 p-1 ring-1 ring-white/10 backdrop-blur-sm transition-all ${
          pulseEffect ? 'credit-pulse' : ''
        } ${clickable || onClick ? 'cursor-pointer hover:ring-indigo-400/40' : ''} ${className}`}
      >
        <div className={`rounded-lg bg-slate-900/80 ${sizeConfig.container}`}>
          {showLabel && (
            <div className={`flex items-center justify-between mb-2 ${sizeConfig.label} text-slate-400`}>
              <span className="flex items-center gap-1.5">
                <Coins className={sizeConfig.icon} />
                Credits
              </span>
              {showClaimButton && onClaim && (
                <button
                  onClick={onClaim}
                  disabled={isClaiming}
                  className="group flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/40 transition-all hover:bg-indigo-500/30 hover:ring-indigo-400/60 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Claim daily credits"
                >
                  {isClaiming ? (
                    <>
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-300 border-t-transparent" />
                      Claiming...
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3 transition-transform group-hover:scale-110" />
                      Claim
                    </>
                  )}
                </button>
              )}
            </div>
          )}
          <div className="flex items-baseline gap-2">
            <div
              className={`${sizeConfig.value} font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-indigo-300 transition-all ${
                pulseEffect ? 'scale-110' : ''
              }`}
            >
              <AnimatedBalance value={balance} previousValue={previousBalance} />
            </div>
            {pulseEffect && (
              <Sparkles className="h-4 w-4 text-fuchsia-400 animate-pulse" />
            )}
          </div>
          {showLabel && (
            <div className={`mt-1 ${sizeConfig.label} text-slate-500`}>
              Available to spend
            </div>
          )}
        </div>
        
        {/* Animated glow effect */}
        <div
          className={`absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/0 via-fuchsia-500/20 to-indigo-500/0 opacity-0 transition-opacity ${
            pulseEffect ? 'opacity-100 credit-glow' : ''
          }`}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

