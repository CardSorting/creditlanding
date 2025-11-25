'use client';

import { Coins, TrendingUp, TrendingDown, Minus, Plus } from 'lucide-react';
import { CreditBalance } from './CreditBalance';

interface CreditDisplayProps {
  balance: number;
  showClaimButton?: boolean;
  onClaim?: () => void;
  isClaiming?: boolean;
  variant?: 'compact' | 'full' | 'inline';
  className?: string;
}

// Compact inline credit display for navbars and small spaces
export function CreditDisplayCompact({ balance, className = '' }: { balance: number; className?: string }) {
  return (
    <div className={`inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1.5 ring-1 ring-indigo-400/20 ${className}`}>
      <Coins className="h-3.5 w-3.5 text-indigo-300" />
      <span className="text-sm font-semibold text-indigo-200">{balance.toLocaleString()}</span>
    </div>
  );
}

// Full credit display with balance and claim button
export function CreditDisplayFull({
  balance,
  showClaimButton = false,
  onClaim,
  isClaiming = false,
  className = '',
}: CreditDisplayProps) {
  return (
    <div className={className}>
      <CreditBalance
        balance={balance}
        showClaimButton={showClaimButton}
        onClaim={onClaim}
        isClaiming={isClaiming}
        size="md"
        showLabel={true}
      />
    </div>
  );
}

// Inline credit display for buttons and small UI elements
export function CreditDisplayInline({ 
  amount, 
  showIcon = true,
  variant = 'default',
  className = '' 
}: { 
  amount: number; 
  showIcon?: boolean;
  variant?: 'default' | 'positive' | 'negative';
  className?: string;
}) {
  const variantClasses = {
    default: 'text-slate-300',
    positive: 'text-emerald-300',
    negative: 'text-red-300',
  };

  const Icon = variant === 'positive' ? TrendingUp : variant === 'negative' ? TrendingDown : Coins;

  return (
    <span className={`inline-flex items-center gap-1 ${variantClasses[variant]} ${className}`}>
      {showIcon && <Icon className="h-3.5 w-3.5" />}
      <span className="font-semibold">{amount.toLocaleString()}</span>
      <span className="text-xs opacity-70">cr</span>
    </span>
  );
}

// Credit change indicator (for showing +X or -X)
export function CreditChange({ 
  amount, 
  className = '' 
}: { 
  amount: number; 
  className?: string;
}) {
  const isPositive = amount >= 0;
  const Icon = isPositive ? Plus : Minus;

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
        isPositive
          ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
          : 'bg-red-500/20 text-red-300 ring-1 ring-red-400/30'
      } ${className}`}
    >
      <Icon className="h-3 w-3" />
      <span>{Math.abs(amount).toLocaleString()}</span>
    </div>
  );
}

// Main export - default to full display
export default function CreditDisplay(props: CreditDisplayProps) {
  return <CreditDisplayFull {...props} />;
}

