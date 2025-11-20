import { CreditTransaction } from '../services/marketplace';
import { Coins, ShoppingBag, Store, Gift, ArrowDownRight, ArrowUpRight, RefreshCw } from 'lucide-react';
import { CreditChange } from './CreditDisplay';

interface CreditTransactionListProps {
  transactions: CreditTransaction[];
  maxItems?: number;
  showEmptyState?: boolean;
  className?: string;
}

function getTransactionIcon(type: CreditTransaction['type']) {
  switch (type) {
    case 'purchase_debit':
      return <ShoppingBag className="h-4 w-4" />;
    case 'sale_credit':
      return <Store className="h-4 w-4" />;
    case 'credit_grant':
      return <Gift className="h-4 w-4" />;
    case 'refund':
      return <RefreshCw className="h-4 w-4" />;
    default:
      return <Coins className="h-4 w-4" />;
  }
}

function getTransactionLabel(type: CreditTransaction['type']) {
  switch (type) {
    case 'purchase_debit':
      return 'Purchase';
    case 'sale_credit':
      return 'Sale';
    case 'credit_grant':
      return 'Grant';
    case 'refund':
      return 'Refund';
    default:
      return 'Transaction';
  }
}

function formatTransactionDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function CreditTransactionList({
  transactions,
  maxItems = 10,
  showEmptyState = true,
  className = '',
}: CreditTransactionListProps) {
  const displayTransactions = transactions.slice(0, maxItems);

  if (transactions.length === 0 && showEmptyState) {
    return (
      <div className={`rounded-lg bg-white/5 p-6 text-center ring-1 ring-white/10 ${className}`}>
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-full bg-slate-800/50 p-3 ring-1 ring-white/10">
            <Coins className="h-6 w-6 text-slate-500" />
          </div>
          <div>
            <div className="text-sm font-medium text-slate-300">No transactions yet</div>
            <div className="mt-1 text-xs text-slate-500">
              Your credit history will appear here
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {displayTransactions.map((tx) => {
        const isPositive = tx.amount >= 0;
        const isDebit = tx.type === 'purchase_debit';

        return (
          <div
            key={tx.id}
            className="group relative overflow-hidden rounded-lg bg-white/5 px-3 py-3 ring-1 ring-white/10 transition-all hover:bg-white/10 hover:ring-indigo-400/30"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div
                  className={`flex-shrink-0 rounded-lg p-2 ${
                    isPositive
                      ? 'bg-emerald-500/20 ring-1 ring-emerald-400/30'
                      : 'bg-red-500/20 ring-1 ring-red-400/30'
                  }`}
                >
                  <div
                    className={
                      isPositive ? 'text-emerald-300' : 'text-red-300'
                    }
                  >
                    {getTransactionIcon(tx.type)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-white truncate">
                      {tx.description || getTransactionLabel(tx.type)}
                    </div>
                    {tx.related_listing_id && (
                      <span className="flex-shrink-0 text-xs text-slate-500">#{tx.related_listing_id.slice(0, 8)}</span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                    <span>{formatTransactionDate(tx.created_at)}</span>
                    {tx.counterparty_id && (
                      <>
                        <span>•</span>
                        <span className="truncate">User {tx.counterparty_id.slice(0, 8)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex-shrink-0 flex items-center gap-2">
                {isDebit ? (
                  <ArrowDownRight className="h-4 w-4 text-red-400" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-emerald-400" />
                )}
                <div
                  className={`text-sm font-bold ${
                    isPositive ? 'text-emerald-300' : 'text-red-300'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {tx.amount.toLocaleString()}
                </div>
                <span className="text-xs text-slate-500">cr</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

