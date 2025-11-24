'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCardMarketplaceData } from '../hooks/useCardMarketplaceData';
import { useCardMarketplaceFilters } from '../hooks/useCardMarketplaceFilters';
import { useCreateCardListing } from '../hooks/useCreateCardListing';
import { usePurchaseCardListing } from '../hooks/usePurchaseCardListing';
import { MarketplaceHeader } from '../components/marketplace/MarketplaceHeader';
import { CreateListingForm } from '../components/marketplace/CreateListingForm';
import { MarketplaceFilters } from '../components/marketplace/MarketplaceFilters';
import { MarketplaceListings } from '../components/marketplace/MarketplaceListings';
import { MarketplaceSidebar } from '../components/marketplace/MarketplaceSidebar';
import { RecommendationsSection } from '../components/marketplace/RecommendationsSection';
import { StatusMessage } from '../components/common/StatusMessage';
import { ListingSkeleton } from '../components/common/ListingSkeleton';

interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

const Marketplace = () => {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Custom hooks for data management
  const filters = useCardMarketplaceFilters();
  const marketplaceData = useCardMarketplaceData(filters.filters);

  // Load filters from URL on mount
  useEffect(() => {
    const search = searchParams.get('search') || '';
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sortBy = searchParams.get('sortBy') as any || 'relevance';
    const sortOrder = searchParams.get('sortOrder') as 'asc' | 'desc' || 'desc';

    filters.updateFilters({
      search,
      selectedTags: tags,
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      sortBy,
      sortOrder,
    });
  }, []); // Only on mount

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.filters.search) params.set('search', filters.filters.search);
    if (filters.filters.selectedTags.length > 0) {
      params.set('tags', filters.filters.selectedTags.join(','));
    }
    if (filters.filters.minPrice !== null) {
      params.set('minPrice', filters.filters.minPrice.toString());
    }
    if (filters.filters.maxPrice !== null) {
      params.set('maxPrice', filters.filters.maxPrice.toString());
    }
    if (filters.filters.sortBy !== 'relevance') {
      params.set('sortBy', filters.filters.sortBy);
    }
    if (filters.filters.sortOrder !== 'desc') {
      params.set('sortOrder', filters.filters.sortOrder);
    }
    const queryString = params.toString();
    router.push(queryString ? `/marketplace?${queryString}` : '/marketplace', { scroll: false });
  }, [filters.filters, router]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleListingCreated = useCallback(() => {
    marketplaceData.refreshListings();
    marketplaceData.refreshWallet();
    setStatus({ type: 'success', text: 'Listing published to the credit marketplace' });
  }, [marketplaceData]);

  const handlePurchaseSuccess = useCallback(async () => {
    await Promise.all([
      marketplaceData.refreshWallet(),
      marketplaceData.refreshListings(),
    ]);
    setStatus({ type: 'success', text: 'Purchase complete. Credits moved, design unlocked.' });
  }, [marketplaceData]);

  const createListing = useCreateCardListing(marketplaceData.designSets, handleListingCreated);
  const purchaseListing = usePurchaseCardListing(handlePurchaseSuccess);

  // Initialize form with first design set
  useEffect(() => {
    if (marketplaceData.designSets.length > 0 && !createListing.form.designSetId) {
      const firstSet = marketplaceData.designSets[0];
      createListing.updateForm({
        designSetId: firstSet.setId,
        title: `${firstSet.designs[0]?.name || 'My design'} set`,
      });
    }
  }, [marketplaceData.designSets.length, createListing.form.designSetId, createListing.updateForm]);

  const handleCreateListing = useCallback(
    async (e: React.FormEvent) => {
      try {
        setStatus(null);
        await createListing.handleSubmit(e, user?.username);
        createListing.resetForm();
      } catch (error: any) {
        setStatus({
          type: 'error',
          text: error?.message || 'Could not create listing',
        });
      }
    },
    [createListing, user?.username]
  );

  const handlePurchase = useCallback(
    async (listingId: string) => {
      try {
        setStatus(null);
        await purchaseListing.purchaseListing(listingId);
      } catch (error: any) {
        setStatus({ type: 'error', text: error?.message || 'Purchase failed' });
      }
    },
    [purchaseListing]
  );

  const handleClaimCredits = useCallback(async () => {
    try {
      setStatus(null);
      await marketplaceData.claimCredits();
      setStatus({
        type: 'success',
        text: 'Daily claim added to your balance. Come back tomorrow.',
      });
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Unable to claim credits' });
    }
  }, [marketplaceData]);

  const handleTagInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && createListing.tagInput.trim()) {
        e.preventDefault();
        createListing.addTag(createListing.tagInput);
      }
    },
    [createListing]
  );

  const handleCreateListingClick = useCallback(() => {
    document.getElementById('create-listing')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const activeFilterCount =
    (filters.filters.search ? 1 : 0) +
    filters.filters.selectedTags.length +
    (filters.filters.minPrice || filters.filters.maxPrice ? 1 : 0);

  if (marketplaceData.loading) {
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

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <MarketplaceHeader wallet={marketplaceData.wallet} onClaimCredits={handleClaimCredits} />

      <div className="mx-auto max-w-6xl px-6 pb-16">
        {status && (
          <div className="mt-8">
            <StatusMessage
              type={status.type}
              text={status.text}
              onDismiss={() => setStatus(null)}
            />
          </div>
        )}

        <section className="mt-12">
          {/* Marketplace Listing Creation Only - Drops moved to separate page */}
          <div className="grid gap-8 lg:grid-cols-[1.2fr,0.8fr]">
          <CreateListingForm
            form={createListing.form}
            designSets={marketplaceData.designSets}
            selectedSet={createListing.selectedSet}
            popularTags={marketplaceData.popularTags}
            tagInput={createListing.tagInput}
            creating={createListing.creating}
            onFormChange={createListing.updateForm}
            onTagInputChange={createListing.setTagInput}
            onAddTag={createListing.addTag}
            onRemoveTag={createListing.removeTag}
            onTagInputKeyDown={handleTagInputKeyDown}
            onSubmit={handleCreateListing}
          />

          <MarketplaceSidebar wallet={marketplaceData.wallet} />
          </div>
          
          {/* Link to Drops Creation */}
          <div className="mt-6 rounded-xl bg-gradient-to-r from-amber-500/10 to-fuchsia-500/10 border border-amber-400/20 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="h-5 w-5 text-amber-300" />
                  <h4 className="text-sm font-bold text-white">Want to create a Drop?</h4>
                </div>
                <p className="text-xs text-slate-300">
                  Create NFT-style limited releases with scheduled drops, rarity tiers, and traits.
                </p>
              </div>
              <a
                href="/drops/create"
                className="rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-4 py-2 text-sm font-bold text-white hover:from-amber-600 hover:to-fuchsia-600 transition-all"
              >
                Create Drop
              </a>
            </div>
          </div>
        </section>

        <MarketplaceFilters
          filters={filters.filters}
          popularTags={marketplaceData.popularTags}
          listings={marketplaceData.listings}
          showFilters={filters.showFilters}
          hasActiveFilters={filters.hasActiveFilters}
          searchInputRef={searchInputRef}
          onSearchChange={(search) => filters.updateFilters({ search })}
          onToggleTagFilter={filters.toggleTagFilter}
          onToggleFilters={() => filters.setShowFilters(!filters.showFilters)}
          onClearFilters={filters.clearFilters}
          onFilterChange={filters.updateFilters}
        />

        {/* Recommendations Section - Show before listings if user is logged in */}
        {user?.id && !filters.hasActiveFilters && (
          <RecommendationsSection
            userId={user.id}
            walletBalance={marketplaceData.wallet?.balance || 0}
            onPurchase={handlePurchase}
            purchaseTarget={purchaseListing.purchaseTarget}
            onTagClick={filters.toggleTagFilter}
            limit={6}
            type="hybrid"
          />
        )}

        {/* Trending Section - Show for all users when no filters */}
        {!filters.hasActiveFilters && (
          <RecommendationsSection
            userId={user?.id}
            walletBalance={marketplaceData.wallet?.balance || 0}
            onPurchase={handlePurchase}
            purchaseTarget={purchaseListing.purchaseTarget}
            onTagClick={filters.toggleTagFilter}
            limit={6}
            type="trending"
          />
        )}

        <MarketplaceListings
          listings={marketplaceData.listings}
          loading={marketplaceData.loadingListings}
          viewMode={viewMode}
          hasActiveFilters={filters.hasActiveFilters}
          activeFilterCount={activeFilterCount}
          currentUserId={user?.id}
          walletBalance={marketplaceData.wallet?.balance || 0}
          purchaseTarget={purchaseListing.purchaseTarget}
          searchQuery={filters.filters.search}
          searchMetadata={marketplaceData.searchMetadata}
          onViewModeChange={setViewMode}
          onToggleFilters={() => filters.setShowFilters(!filters.showFilters)}
          onRefresh={marketplaceData.refreshListings}
          onPurchase={handlePurchase}
          onTagClick={filters.toggleTagFilter}
          onClearFilters={filters.clearFilters}
          onCreateListing={handleCreateListingClick}
        />
      </div>
    </div>
  );
};

export default Marketplace;
