import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Coins,
  CreditCard,
  Store,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  History,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  createMarketplaceListing,
  fetchMarketplaceListings,
  getWalletSummary,
  claimDailyCredits,
  MarketplaceListing,
  purchaseMarketplaceListing,
  WalletSummary,
} from '../services/marketplace';
import { DesignSet, getMyDesigns } from '../services/userDesigns';
import { CreditBalance } from '../components/CreditBalance';
import { CreditTransactionList } from '../components/CreditTransactionList';
import { CreditDisplayInline } from '../components/CreditDisplay';

interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

const Marketplace = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [designSets, setDesignSets] = useState<DesignSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [purchaseTarget, setPurchaseTarget] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [form, setForm] = useState({
    designSetId: '',
    title: '',
    description: '',
    priceCredits: 180,
    sellerHandle: '',
    stockLimit: null as number | null,
  });

  const selectedSet = useMemo(
    () => designSets.find((set) => set.setId === form.designSetId),
    [designSets, form.designSetId]
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [walletData, listingData, myDesigns] = await Promise.all([
        getWalletSummary(),
        fetchMarketplaceListings(),
        getMyDesigns(),
      ]);

      setWallet(walletData);
      setListings(listingData);
      setDesignSets(myDesigns.sets || []);

      // Seed defaults for the listing form
      const firstSet = myDesigns.sets?.[0];
      setForm((prev) => ({
        ...prev,
        designSetId: prev.designSetId || firstSet?.setId || '',
        title: prev.title || (firstSet ? `${firstSet.designs[0]?.name || 'My design'} set` : ''),
      }));
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Unable to load marketplace' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.designSetId) {
      setStatus({ type: 'error', text: 'Pick a design set to list' });
      return;
    }

    try {
      setCreating(true);
      setStatus(null);
      const payload = {
        designSetId: form.designSetId,
        title: form.title || 'New design set',
        description: form.description,
        priceCredits: form.priceCredits,
        sellerHandle: form.sellerHandle || user?.username,
        stockLimit: form.stockLimit || null,
      };

      const listing = await createMarketplaceListing(payload);
      setListings((prev) => [listing, ...prev]);

      const walletData = await getWalletSummary();
      setWallet(walletData);
      setStatus({ type: 'success', text: 'Listing published to the credit marketplace' });
      setForm((prev) => ({ ...prev, title: payload.title, description: prev.description }));
    } catch (error: any) {
      setStatus({
        type: 'error',
        text: error?.message || 'Could not create listing',
      });
    } finally {
      setCreating(false);
    }
  };

  const handlePurchase = async (listingId: string) => {
    try {
      setPurchaseTarget(listingId);
      setStatus(null);
      await purchaseMarketplaceListing(listingId);
      const [walletData, listingData] = await Promise.all([
        getWalletSummary(),
        fetchMarketplaceListings(),
      ]);
      setWallet(walletData);
      setListings(listingData);
      setStatus({ type: 'success', text: 'Purchase complete. Credits moved, design unlocked.' });
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Purchase failed' });
    } finally {
      setPurchaseTarget(null);
    }
  };

  const handleClaimCredits = async () => {
    try {
      setStatus(null);
      await claimDailyCredits();
      const walletData = await getWalletSummary();
      setWallet(walletData);
      setStatus({ type: 'success', text: 'Daily claim added to your balance. Come back tomorrow.' });
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Unable to claim credits' });
    }
  };

  const renderDesignPreview = (designSet: DesignSet | undefined) => {
    if (!designSet) return null;
    return (
      <div className="grid grid-cols-2 gap-3">
        {designSet.designs.slice(0, 2).map((design) => (
          <div
            key={design.id}
            className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/60"
          >
            <img
              src={design.image_data_url}
              alt={design.name}
              className="h-28 w-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-2 text-xs text-white">
              {design.variant_type.toUpperCase()} • {design.name}
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-14 w-1/2 rounded-xl bg-slate-800/60" />
            <div className="h-32 rounded-2xl bg-slate-900/60" />
            <div className="h-64 rounded-2xl bg-slate-900/60" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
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
                  onClaim={handleClaimCredits}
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

          {status && (
            <div
              className={`mt-8 flex items-center justify-between rounded-xl px-4 py-3 text-sm ring-1 ${
                status.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-100 ring-emerald-500/30'
                  : 'bg-red-500/10 text-red-100 ring-red-500/30'
              }`}
            >
              <span>{status.text}</span>
              <button onClick={() => setStatus(null)} aria-label="Dismiss">
                ✕
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-16">
        <section className="mt-8 grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
          <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
            <div className="flex items-center gap-3">
              <Store className="h-5 w-5 text-indigo-300" />
              <div>
                <div className="text-sm text-slate-400">Create a listing</div>
                <h3 className="text-xl font-semibold">Sell a design set for credits</h3>
              </div>
            </div>

            {designSets.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-slate-300">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="font-semibold text-white">You need a design set first</div>
                    <p className="text-sm text-slate-400">
                      Create an alpha/beta pair in the designer, then return to list it.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/designer')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30"
                  >
                    Open Designer
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <form className="mt-6 space-y-5" onSubmit={handleCreateListing}>
                <div className="grid gap-3 md:grid-cols-[260px,1fr] md:items-start">
                  <div className="space-y-3">
                    <label className="text-sm text-slate-300">Design set</label>
                    <select
                      value={form.designSetId}
                      onChange={(e) => setForm((prev) => ({ ...prev, designSetId: e.target.value }))}
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    >
                      {designSets.map((set) => (
                        <option key={set.setId} value={set.setId}>
                          {set.designs[0]?.name || 'Untitled'} • {set.designs.length} variants
                        </option>
                      ))}
                    </select>
                    {renderDesignPreview(selectedSet)}
                  </div>
                  <div className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <label className="text-sm text-slate-300">Title</label>
                        <input
                          value={form.title}
                          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                          placeholder="Holographic duo set"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-sm text-slate-300">Price (credits)</label>
                        <input
                          type="number"
                          min={1}
                          value={form.priceCredits}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, priceCredits: Number(e.target.value) }))
                          }
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-slate-300">Description</label>
                      <textarea
                        value={form.description}
                        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                        placeholder="Tell buyers what makes this set special…"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-300">Public handle (optional)</label>
                      <input
                        value={form.sellerHandle}
                        onChange={(e) => setForm((prev) => ({ ...prev, sellerHandle: e.target.value }))}
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                        placeholder="your-handle"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-300">
                        Stock limit (optional - leave empty for unlimited)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={form.stockLimit || ''}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            stockLimit: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                        placeholder="Unlimited"
                      />
                      <p className="mt-1 text-xs text-slate-400">
                        Leave empty for unlimited stock. Set a number to limit how many can be sold.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300 ring-1 ring-white/10">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-emerald-300" />
                        Credit-only listing. No payout processing enabled.
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Coins className="h-4 w-4" />
                        Credits move between wallets instantly.
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={creating}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {creating ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Publishing…
                        </>
                      ) : (
                        <>
                          <Store className="h-4 w-4" />
                          Publish listing
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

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
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm text-slate-400">Marketplace</div>
              <h3 className="text-2xl font-semibold">Browse credit-priced listings</h3>
            </div>
            <button
              onClick={loadData}
              className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-slate-200 ring-1 ring-white/10 hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => {
              const isOwner = listing.seller_id === user?.id;
              const alreadyBought = listing.purchased;
              const isOutOfStock = listing.stock_available !== null && listing.stock_available !== undefined && listing.stock_available <= 0;
              const disabled = isOwner || !!alreadyBought || isOutOfStock || (wallet?.balance || 0) < listing.price_credits;
              const hasStockLimit = listing.stock_limit !== null && listing.stock_limit !== undefined;
              return (
                <div
                  key={listing.id}
                  className="group relative overflow-hidden rounded-2xl bg-slate-900/70 ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-indigo-400/50"
                >
                  <div className="flex h-40 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                    {listing.designs?.[0] ? (
                      <img
                        src={listing.designs[0].image_data_url}
                        alt={listing.designs[0].name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center gap-2 text-slate-500">
                        <CreditCard className="h-5 w-5" />
                        No preview
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/40 flex items-center gap-1.5">
                        <Coins className="h-3.5 w-3.5" />
                        {listing.price_credits} credits
                      </span>
                      {isOwner && (
                        <span className="text-xs text-emerald-200">Your listing</span>
                      )}
                      {alreadyBought && !isOwner && (
                        <span className="text-xs text-emerald-200">Purchased</span>
                      )}
                    </div>
                    <h4 className="text-lg font-semibold text-white">{listing.title}</h4>
                    <p className="text-sm text-slate-400">
                      {listing.description || 'No description provided.'}
                    </p>
                    <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4" />
                        {listing.total_sales} sales
                      </div>
                      <div className="flex items-center gap-2">
                        {hasStockLimit && (
                          <span className={`${isOutOfStock ? 'text-red-400' : 'text-amber-300'}`}>
                            {isOutOfStock ? 'Out of stock' : `${listing.stock_available || 0} left`}
                          </span>
                        )}
                        {!hasStockLimit && (
                          <span className="text-emerald-300">Unlimited</span>
                        )}
                      </div>
                    </div>
                    {hasStockLimit && listing.stock_available !== null && listing.stock_available !== undefined && (
                      <div className="text-xs text-slate-500">
                        Stock: {listing.stock_available} / {listing.stock_limit}
                      </div>
                    )}
                    <button
                      disabled={disabled || purchaseTarget === listing.id}
                      onClick={() => handlePurchase(listing.id)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {purchaseTarget === listing.id ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Processing
                        </>
                      ) : (
                        <>
                          <Coins className="h-4 w-4" />
                          {isOwner
                            ? 'Listed by you'
                            : alreadyBought
                            ? 'Already purchased'
                            : isOutOfStock
                            ? 'Out of stock'
                            : (
                              <>
                                Buy for <CreditDisplayInline amount={listing.price_credits} showIcon={false} />
                              </>
                            )}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {listings.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-6 text-center text-slate-400">
              No listings yet. Publish your first set to seed the marketplace.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Marketplace;

