import { CreditCard, History } from 'lucide-react';
import { CardMarketplaceWalletSummary } from '../../services/cardMarketplace';
import { CreditTransactionList } from '../CreditTransactionList';

interface MarketplaceSidebarProps {
  wallet: CardMarketplaceWalletSummary | null;
}

export function MarketplaceSidebar({ wallet }: MarketplaceSidebarProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-6 ring-1 ring-white/10">
        <div className="flex items-center gap-4 mb-6">
          <div className="rounded-xl bg-amber-500/10 p-3 ring-1 ring-amber-400/30">
            <CreditCard className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Recent transactions</div>
            <h3 className="text-xl font-bold text-white">Credit ledger</h3>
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

      <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-6 ring-1 ring-white/10">
        <div className="flex items-center gap-4 mb-6">
          <div className="rounded-xl bg-sky-500/10 p-3 ring-1 ring-sky-400/30">
            <History className="h-5 w-5 text-sky-300" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Your listings</div>
            <h3 className="text-xl font-bold text-white">Active inventory</h3>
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

