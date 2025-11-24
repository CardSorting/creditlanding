'use client';

import { useRouter } from 'next/navigation';
import { Sparkles, ShieldCheck, Coins, History, Zap } from 'lucide-react';
import { CreditBalance } from '../CreditBalance';
import { CardMarketplaceWalletSummary } from '../../services/cardMarketplace';
import { CartIcon } from '../cart/CartIcon';
import { CartSidebar } from '../cart/CartSidebar';
import { useState } from 'react';

interface MarketplaceHeaderProps {
  wallet: CardMarketplaceWalletSummary | null;
  onClaimCredits: () => Promise<void>;
}

export function MarketplaceHeader({ wallet, onClaimCredits }: MarketplaceHeaderProps) {
  const router = useRouter();
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <>
      <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
      <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          <div className="space-y-6 flex-1">
            <div className="inline-flex items-center rounded-full bg-indigo-500/10 px-5 py-2.5 text-sm font-medium text-indigo-200 ring-1 ring-indigo-400/30">
              <Sparkles className="mr-2 h-4 w-4 text-indigo-300" />
              Credit-only marketplace • Keep payments out of scope
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                Sell design sets for credits. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-indigo-300">
                  No payment rails required.
                </span>
              </h1>
              <p className="max-w-2xl text-xl text-slate-300 leading-relaxed">
                List your alpha/beta sets, price them in credits, and move value instantly between
                creators. Buyers spend credits, sellers earn credits—without touching card checkout.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => router.push('/drops')}
                className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-4 py-2.5 ring-2 ring-amber-400/30 hover:from-amber-500/30 hover:to-fuchsia-500/30 transition-all"
              >
                <Zap className="h-5 w-5 text-amber-300 flex-shrink-0" />
                <span className="text-sm font-semibold text-white">Limited Drops</span>
              </button>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-4 py-2.5 ring-1 ring-white/10 hover:bg-white/10 transition-colors">
                <ShieldCheck className="h-5 w-5 text-emerald-300 flex-shrink-0" />
                <span className="text-sm font-medium text-slate-200">Ledgered credit transfers</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-4 py-2.5 ring-1 ring-white/10 hover:bg-white/10 transition-colors">
                <Coins className="h-5 w-5 text-amber-300 flex-shrink-0" />
                <span className="text-sm font-medium text-slate-200">No card processing</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-4 py-2.5 ring-1 ring-white/10 hover:bg-white/10 transition-colors">
                <History className="h-5 w-5 text-sky-300 flex-shrink-0" />
                <span className="text-sm font-medium text-slate-200">Transparent history</span>
              </div>
            </div>
          </div>
          <div className="w-full max-w-sm lg:sticky lg:top-6">
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl p-6 ring-1 ring-white/10 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <CreditBalance
                    balance={wallet?.balance ?? 0}
                    showClaimButton={true}
                    onClaim={onClaimCredits}
                    isClaiming={false}
                    size="lg"
                    showLabel={true}
                  />
                </div>
                <div className="ml-4">
                  <CartIcon onClick={() => setIsCartOpen(true)} />
                </div>
              </div>
              <button
                onClick={() => router.push('/credits')}
                className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 flex items-center justify-center gap-2"
              >
                <History className="h-4 w-4" />
                View Full Wallet
              </button>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Listings</div>
                  <div className="text-2xl font-bold text-white">{wallet?.myListings.length || 0}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Purchases</div>
                  <div className="text-2xl font-bold text-white">{wallet?.purchases.length || 0}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

