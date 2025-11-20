import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Coins,
  CreditCard,
  Store,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  History,
  Search,
  X,
  SlidersHorizontal,
  Grid3x3,
  List,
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
  fetchPopularTags,
  Tag,
} from '../services/marketplace';
import { DesignSet, getMyDesigns } from '../services/userDesigns';
import { CreditBalance } from '../components/CreditBalance';
import { CreditTransactionList } from '../components/CreditTransactionList';
import { ListingCard } from '../components/ListingCard';
import { ListingSkeleton } from '../components/ListingSkeleton';

interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

interface FilterState {
  search: string;
  selectedTags: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder: 'asc' | 'desc';
}

const Marketplace = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [designSets, setDesignSets] = useState<DesignSet[]>([]);
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [purchaseTarget, setPurchaseTarget] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    selectedTags: [],
    minPrice: null,
    maxPrice: null,
    sortBy: 'relevance',
    sortOrder: 'desc',
  });
  const [form, setForm] = useState({
    designSetId: '',
    title: '',
    description: '',
    priceCredits: 180,
    sellerHandle: '',
    stockLimit: null as number | null,
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');
  const [loadingListings, setLoadingListings] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const selectedSet = useMemo(
    () => designSets.find((set) => set.setId === form.designSetId),
    [designSets, form.designSetId]
  );

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadListings();
  }, [filters]);

  const loadData = async () => {
    try {
      const [walletData, listingData, myDesigns, popularTagsData] = await Promise.all([
        getWalletSummary(),
        fetchMarketplaceListings(),
        getMyDesigns(),
        fetchPopularTags(20),
      ]);

      setWallet(walletData);
      setListings(listingData);
      setDesignSets(myDesigns.sets || []);
      setPopularTags(popularTagsData);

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

  const loadListings = async () => {
    try {
      setLoadingListings(true);
      const listingData = await fetchMarketplaceListings({
        search: filters.search || undefined,
        tags: filters.selectedTags.length > 0 ? filters.selectedTags : undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });
      setListings(listingData);
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Unable to load listings' });
    } finally {
      setLoadingListings(false);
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
        tags: form.tags.length > 0 ? form.tags : undefined,
      };

      const listing = await createMarketplaceListing(payload);
      setListings((prev) => [listing, ...prev]);

      const walletData = await getWalletSummary();
      setWallet(walletData);
      setStatus({ type: 'success', text: 'Listing published to the credit marketplace' });
      setForm((prev) => ({ ...prev, title: payload.title, description: prev.description, tags: [] }));
      setTagInput('');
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
        fetchMarketplaceListings({
          search: filters.search || undefined,
          tags: filters.selectedTags.length > 0 ? filters.selectedTags : undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
        }),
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

  const handleAddTag = (tagName: string) => {
    const normalized = tagName.toLowerCase().trim().replace(/\s+/g, '-');
    if (normalized && normalized.length >= 2 && !form.tags.includes(normalized) && form.tags.length < 10) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, normalized] }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tagToRemove) }));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  const toggleTagFilter = (tagName: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tagName)
        ? prev.selectedTags.filter((t) => t !== tagName)
        : [...prev.selectedTags, tagName],
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      selectedTags: [],
      minPrice: null,
      maxPrice: null,
      sortBy: 'relevance',
      sortOrder: 'desc',
    });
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
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <ListingSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasActiveFilters = filters.search || filters.selectedTags.length > 0 || filters.minPrice || filters.maxPrice;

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
          <div id="create-listing" className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur scroll-mt-20">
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
                      <label className="text-sm text-slate-300">Tags (up to 10)</label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {form.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-400/40"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(tag)}
                              className="hover:text-indigo-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                        {form.tags.length < 10 && (
                          <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagInputKeyDown}
                            className="flex-1 min-w-[120px] rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-xs text-white focus:border-indigo-400 focus:outline-none"
                            placeholder="Add tag..."
                          />
                        )}
                      </div>
                      {popularTags.length > 0 && form.tags.length < 10 && (
                        <div className="mt-2">
                          <div className="mb-1 text-xs text-slate-400">Popular tags:</div>
                          <div className="flex flex-wrap gap-1.5">
                            {popularTags.slice(0, 8).map((tag) => (
                              <button
                                key={tag.id}
                                type="button"
                                onClick={() => handleAddTag(tag.name)}
                                disabled={form.tags.includes(tag.name)}
                                className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-slate-300 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {tag.displayName}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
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
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-xl bg-white/5 ring-1 ring-white/10 overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-indigo-500/20 text-indigo-200'
                      : 'text-slate-300 hover:text-white'
                  }`}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 transition-colors ${
                    viewMode === 'list'
                      ? 'bg-indigo-500/20 text-indigo-200'
                      : 'text-slate-300 hover:text-white'
                  }`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition ${
                  showFilters || hasActiveFilters
                    ? 'bg-indigo-500/20 text-indigo-200 ring-indigo-400/40'
                    : 'bg-white/5 text-slate-200 ring-white/10 hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 rounded-full bg-indigo-500 px-1.5 py-0.5 text-xs">
                    {filters.selectedTags.length + (filters.search ? 1 : 0) + (filters.minPrice || filters.maxPrice ? 1 : 0)}
                  </span>
                )}
              </button>
              <button
                onClick={loadListings}
                disabled={loadingListings}
                className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-slate-200 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`h-4 w-4 ${loadingListings ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="mt-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search listings by title, description, or tags..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 pl-12 pr-4 py-3 text-sm text-white placeholder-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
              />
            </div>

            {/* Popular Tags */}
            {popularTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-slate-400">Popular tags:</span>
                {popularTags.slice(0, 12).map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTagFilter(tag.name)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      filters.selectedTags.includes(tag.name)
                        ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
                        : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                    }`}
                  >
                    {tag.displayName}
                    {tag.usageCount > 0 && (
                      <span className="ml-1.5 text-slate-400">({tag.usageCount})</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Advanced Filters */}
            {showFilters && (
              <div className="rounded-xl border border-white/10 bg-slate-900/70 p-6 ring-1 ring-white/10 animate-fadeIn">
                <div className="grid gap-6 md:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">Price Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice || ''}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            minPrice: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice || ''}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            maxPrice: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">Sort By</label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, sortBy: e.target.value as any }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    >
                      <option value="relevance">Relevance</option>
                      <option value="price">Price</option>
                      <option value="sales">Sales</option>
                      <option value="created">Newest</option>
                      <option value="updated">Recently Updated</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">Order</label>
                    <select
                      value={filters.sortOrder}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, sortOrder: e.target.value as 'asc' | 'desc' }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                  </div>
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="mt-4 text-sm text-indigo-300 hover:text-indigo-200"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            )}

            {/* Active Filter Tags */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-slate-400">Active filters:</span>
                {filters.search && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40">
                    Search: "{filters.search}"
                    <button
                      onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                      className="hover:text-indigo-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {filters.selectedTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40"
                  >
                    {tag}
                    <button
                      onClick={() => toggleTagFilter(tag)}
                      className="hover:text-indigo-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {(filters.minPrice || filters.maxPrice) && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40">
                    Price: {filters.minPrice || 0}-{filters.maxPrice || '∞'}
                    <button
                      onClick={() => setFilters((prev) => ({ ...prev, minPrice: null, maxPrice: null }))}
                      className="hover:text-indigo-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {loadingListings ? (
            <div className={`mt-6 grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
              {[...Array(6)].map((_, i) => (
                <ListingSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className={`mt-6 grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
              {listings.map((listing) => {
                const isOwner = listing.seller_id === user?.id;
                const alreadyBought = listing.purchased;
                const isOutOfStock = listing.stock_available !== null && listing.stock_available !== undefined && listing.stock_available <= 0;
                const disabled = isOwner || !!alreadyBought || isOutOfStock || (wallet?.balance || 0) < listing.price_credits;
                return (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isOwner={isOwner}
                    alreadyBought={!!alreadyBought}
                    isOutOfStock={isOutOfStock}
                    disabled={disabled}
                    walletBalance={wallet?.balance || 0}
                    onPurchase={handlePurchase}
                    purchaseTarget={purchaseTarget}
                    onTagClick={toggleTagFilter}
                  />
                );
              })}
            </div>
          )}

          {listings.length === 0 && !loadingListings && (
            <div className="mt-12 rounded-2xl border border-dashed border-white/10 bg-slate-900/30 p-12 text-center backdrop-blur-sm">
              <div className="mx-auto max-w-md">
                <div className="relative mx-auto mb-6 h-24 w-24">
                  <div className="absolute inset-0 rounded-full bg-indigo-500/10 animate-pulse" />
                  <div className="absolute inset-2 rounded-full bg-indigo-500/20 animate-pulse" style={{ animationDelay: '0.5s' }} />
                  <Search className="absolute inset-0 m-auto h-12 w-12 text-slate-500" />
                </div>
                <h4 className="text-xl font-semibold text-white">No listings found</h4>
                <p className="mt-2 text-sm text-slate-400">
                  {hasActiveFilters
                    ? 'Try adjusting your filters to see more results.'
                    : 'No listings yet. Publish your first set to seed the marketplace.'}
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-200 ring-1 ring-indigo-400/40 hover:bg-indigo-500/30 transition-colors"
                  >
                    <X className="h-4 w-4" />
                    Clear all filters
                  </button>
                )}
                {!hasActiveFilters && user && (
                  <button
                    onClick={() => document.getElementById('create-listing')?.scrollIntoView({ behavior: 'smooth' })}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-600 hover:to-fuchsia-600 transition-all"
                  >
                    <Store className="h-4 w-4" />
                    Create your first listing
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Marketplace;
