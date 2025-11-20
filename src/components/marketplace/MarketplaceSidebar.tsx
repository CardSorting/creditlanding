import { CreditCard, History } from 'lucide-react';
import { WalletSummary } from '../../services/marketplace';
import { CreditTransactionList } from '../CreditTransactionList';

interface MarketplaceSidebarProps {
  wallet: WalletSummary | null;
}

export function MarketplaceSidebar({ wallet }: MarketplaceSidebarProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
        <div className="flex items-center gap-3">
          <CreditCard className="h-5 w-5 text-amber-300" />
          <div>
            <div className="text-sm text-slate-400">Recent transactions</div>
            <h3 className="text-xl font-semibold">Credit ledger</h3>
          </div>
        </div>
        <div className="mt-4">
          <CreditTransactionList
            transactions={wallet?.transactions || []}
            maxItems={6}
            showEmptyState={true}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
        <div className="flex items-center gap-3">
          <History className="h-5 w-5 text-sky-300" />
          <div>
            <div className="text-sm text-slate-400">Your listings</div>
            <h3 className="text-xl font-semibold">Active inventory</h3>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {(wallet?.myListings || []).map((listing) => {
            const hasStockLimit = listing.stock_limit !== null && listing.stock_limit !== undefined;
            const stockInfo = hasStockLimit
              ? `${listing.stock_available || 0} / ${listing.stock_limit}`
              : 'Unlimited';
            return (
              <div
                key={listing.id}
                className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-3 text-sm ring-1 ring-white/10"
              >
                <div>
                  <div className="font-semibold text-white">{listing.title}</div>
                  <div className="text-xs text-slate-400">
                    {listing.price_credits} credits • {listing.total_sales} sales
                    {hasStockLimit && ` • Stock: ${stockInfo}`}
                  </div>
                </div>
                <div className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40">
                  {listing.status}
                </div>
              </div>
            );
          })}
          {wallet?.myListings?.length === 0 && (
            <div className="rounded-lg bg-white/5 p-4 text-sm text-slate-400 ring-1 ring-white/10">
              List a set to see it here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

