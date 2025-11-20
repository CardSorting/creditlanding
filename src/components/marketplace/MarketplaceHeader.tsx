import { useNavigate } from 'react-router-dom';
import { Sparkles, ShieldCheck, Coins, History } from 'lucide-react';
import { CreditBalance } from '../CreditBalance';
import { WalletSummary } from '../../services/marketplace';

interface MarketplaceHeaderProps {
  wallet: WalletSummary | null;
  onClaimCredits: () => Promise<void>;
}

export function MarketplaceHeader({ wallet, onClaimCredits }: MarketplaceHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
      <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center rounded-full bg-white/5 px-4 py-2 text-sm text-indigo-200 ring-1 ring-white/10">
              <Sparkles className="mr-2 h-4 w-4 text-indigo-300" />
              Credit-only marketplace • Keep payments out of scope
            </div>
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
              Sell design sets for credits. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-fuchsia-300">
                No payment rails required.
              </span>
            </h1>
            <p className="max-w-2xl text-lg text-slate-300">
              List your alpha/beta sets, price them in credits, and move value instantly between
              creators. Buyers spend credits, sellers earn credits—without touching card checkout.
            </p>
            <div className="flex flex-wrap gap-3 text-sm text-slate-300">
              <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 ring-1 ring-white/10">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Ledgered credit transfers
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 ring-1 ring-white/10">
                <Coins className="h-4 w-4 text-amber-300" />
                No card processing
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 ring-1 ring-white/10">
                <History className="h-4 w-4 text-sky-300" />
                Transparent history
              </div>
            </div>
          </div>
          <div className="w-full max-w-sm">
            <div className="mb-4">
              <CreditBalance
                balance={wallet?.balance ?? 0}
                showClaimButton={true}
                onClaim={onClaimCredits}
                isClaiming={false}
                size="lg"
                showLabel={true}
              />
            </div>
            <button
              onClick={() => navigate('/credits')}
              className="w-full rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 flex items-center justify-center gap-2"
            >
              <History className="h-4 w-4" />
              View Full Wallet
            </button>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-slate-400">Listings</div>
                <div className="text-xl font-semibold text-white">{wallet?.myListings.length || 0}</div>
              </div>
              <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-slate-400">Purchases</div>
                <div className="text-xl font-semibold text-white">{wallet?.purchases.length || 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

