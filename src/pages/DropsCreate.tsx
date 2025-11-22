import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCardMarketplaceData } from '../hooks/useCardMarketplaceData';
import { DropCreationWizard, DropFormData } from '../components/drops/DropCreationWizard';
import { createDrop } from '../services/drops';
import { StatusMessage } from '../components/marketplace/StatusMessage';
import { Sparkles, ArrowLeft } from 'lucide-react';

/**
 * Dedicated page for creating drops
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 */
export default function DropsCreate() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const marketplaceData = useCardMarketplaceData({ search: '', selectedTags: [], minPrice: null, maxPrice: null, sortBy: 'relevance', sortOrder: 'desc' });
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [dropFormData, setDropFormData] = useState<DropFormData | null>(null);
  const [creating, setCreating] = useState(false);

  // Filter out design sets with alpha/beta variants (carddesigner output)
  const validDesignSets = marketplaceData.designSets.filter(set => {
    return !set.designs.some(design => 
      design.variant_type === 'alpha' || design.variant_type === 'beta'
    );
  });

  // Initialize drop form data
  useEffect(() => {
    if (validDesignSets.length > 0 && !dropFormData) {
      const firstSet = validDesignSets[0];
      setDropFormData({
        designSetId: firstSet.setId,
        title: `${firstSet.designs[0]?.name || 'My design'} Drop`,
        description: '',
        dropTeaser: '',
        priceCredits: 180,
        stockLimit: 100,
        dropStartTime: '',
        dropEndTime: null,
        collectionName: '',
        rarity: 'common',
        traits: [],
        tags: [],
        sellerHandle: user?.username || '',
      });
    }
  }, [validDesignSets, dropFormData, user?.username]);

  const handleDropComplete = useCallback(
    async (dropData: DropFormData) => {
      try {
        setStatus(null);
        setCreating(true);

        // Create drop using drops service
        await createDrop({
          designSetId: dropData.designSetId,
          title: dropData.title,
          description: dropData.description,
          priceCredits: dropData.priceCredits,
          stockLimit: dropData.stockLimit,
          tags: dropData.tags,
          sellerHandle: dropData.sellerHandle || user?.username,
          dropStartTime: dropData.dropStartTime,
          dropEndTime: dropData.dropEndTime,
          dropTeaser: dropData.dropTeaser,
          collectionName: dropData.collectionName,
          rarity: dropData.rarity,
          traits: dropData.traits,
          primaryVariantType: dropData.primaryVariantType,
        });

        setStatus({
          type: 'success',
          text: 'Drop created successfully! Share your drops page to promote it.',
        });

        // Redirect to seller drops page after a delay
        setTimeout(() => {
          navigate(`/drops/seller/${user?.id}`);
        }, 2000);
      } catch (error: any) {
        setStatus({
          type: 'error',
          text: error?.message || 'Could not create drop',
        });
      } finally {
        setCreating(false);
      }
    },
    [user, navigate]
  );

  const handleDropCancel = useCallback(() => {
    navigate('/drops');
  }, [navigate]);

  if (marketplaceData.loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-14 w-1/3 rounded-xl bg-slate-800/60" />
            <div className="h-96 rounded-2xl bg-slate-900/60" />
          </div>
        </div>
      </div>
    );
  }

  if (validDesignSets.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-6 py-16">
          <button
            onClick={() => navigate('/drops')}
            className="mb-6 inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Drops
          </button>

          <div className="rounded-2xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 p-16 text-center backdrop-blur-xl">
            <div className="mx-auto max-w-md">
              <div className="relative mx-auto mb-8 h-32 w-32">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20 animate-pulse blur-xl" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="h-16 w-16 text-slate-500/50" />
                </div>
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">No Design Sets Available</h4>
              <p className="text-lg text-slate-400 leading-relaxed mb-8">
                {marketplaceData.designSets.length > 0
                  ? 'You cannot create drops with carddesigner output (alpha/beta variants). Please use designs from other sources.'
                  : 'You need to create a design set first before creating a drop.'}
              </p>
              <a
                href="/designer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white hover:from-amber-600 hover:to-fuchsia-600 transition-all"
              >
                Create Design Set
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="mx-auto max-w-4xl px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/drops')}
            className="mb-6 inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Drops
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="rounded-xl bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20 p-3 ring-1 ring-amber-400/30">
              <Sparkles className="h-6 w-6 text-amber-300" />
            </div>
            <div>
              <div className="text-sm font-semibold text-amber-200 uppercase tracking-wide">Create a Drop</div>
              <h1 className="text-3xl font-bold text-white">NFT-Style Limited Release</h1>
            </div>
          </div>
          <p className="text-slate-300 max-w-2xl">
            Create exclusive limited-edition drops with scheduled releases, rarity tiers, and NFT-style metadata.
            Each drop is unique - like NFT mints, only one release per design set.
          </p>
        </div>

        {/* Status Message */}
        {status && (
          <div className="mb-6">
            <StatusMessage
              type={status.type}
              text={status.text}
              onDismiss={() => setStatus(null)}
            />
          </div>
        )}

        {/* Drop Creation Wizard */}
        {dropFormData && (
          <DropCreationWizard
            designSets={validDesignSets}
            selectedSet={validDesignSets.find(s => s.setId === dropFormData.designSetId)}
            formData={dropFormData}
            onFormDataChange={(updates) => setDropFormData({ ...dropFormData, ...updates })}
            onComplete={handleDropComplete}
            onCancel={handleDropCancel}
          />
        )}
      </div>
    </div>
  );
}

