/**
 * Personal Gallery Page - Displays user's designs and purchased designs
 * Refactored with separation of concerns
 */

import { useState, useEffect } from 'react';
import { Grid3x3, Sparkles, ArrowLeft, RefreshCw, XCircle } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usePersonalGallery } from '../hooks/usePersonalGallery';
import { SkeletonCard } from '../components/gallery/SkeletonCard';
import { EmptyState } from '../components/gallery/EmptyState';
import { PurchasedEmptyState } from '../components/gallery/PurchasedEmptyState';
import { DesignSetCard } from '../components/gallery/DesignSetCard';
import { PurchasedDesignSetCard } from '../components/gallery/PurchasedDesignSetCard';
import { AvatarCard } from '../components/gallery/AvatarCard';
import { AvatarCardSkeleton } from '../components/gallery/AvatarCardSkeleton';
import { GalleryStats } from '../components/gallery/GalleryStats';
import { GalleryTabs } from '../components/gallery/GalleryTabs';
import { GalleryFilters } from '../components/gallery/GalleryFilters';

export default function PersonalGallery() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get initial state from URL params
  const tabFromUrl = searchParams.get('tab') as 'my-designs' | 'purchased' | 'avatars' | null;
  const filterFromUrl = searchParams.get('filter') as 'all' | 'alpha' | 'beta' | null;
  const avatarStatusFromUrl = searchParams.get('avatarStatus') as 'all' | 'pending' | 'processing' | 'completed' | 'failed' | null;
  
  const [filter, setFilter] = useState<'all' | 'alpha' | 'beta'>(filterFromUrl || 'all');
  const [avatarStatusFilter, setAvatarStatusFilter] = useState<'all' | 'pending' | 'processing' | 'completed' | 'failed'>(avatarStatusFromUrl || 'all');
  const [activeTab, setActiveTab] = useState<'my-designs' | 'purchased' | 'avatars'>(tabFromUrl || 'my-designs');

  const {
    stats,
    loading,
    filterLoading,
    error,
    deletingIds,
    handleDelete,
    filteredSets,
    filteredPurchasedSets,
    filteredAvatars,
    hasAnyDesigns,
    loadDesigns,
    loadAvatars
  } = usePersonalGallery({
    isAuth,
    filter,
    avatarStatusFilter,
    activeTab
  });

  // Update URL params when filters/tabs change
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeTab !== 'my-designs') {
      params.set('tab', activeTab);
    }
    if (activeTab === 'avatars') {
      if (avatarStatusFilter !== 'all') {
        params.set('avatarStatus', avatarStatusFilter);
      }
    } else {
      if (filter !== 'all') {
        params.set('filter', filter);
      }
    }
    setSearchParams(params, { replace: true });
  }, [activeTab, filter, avatarStatusFilter, setSearchParams]);

  useEffect(() => {
    if (!isAuth) {
      navigate('/signin');
    }
  }, [isAuth, navigate]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] bg-fuchsia-600/10 rounded-full blur-[120px] animate-float-delayed mix-blend-screen" />
      </div>

      {/* Header */}
      <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 flex-1">
            <button
              onClick={() => navigate('/')}
              className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-900/50 hover:bg-slate-800/50 active:bg-slate-700/50 border border-white/10 hover:border-indigo-500/50 transition-all group touch-manipulation"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            </button>
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              <div className="relative p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl bg-slate-900/50 shadow-lg overflow-hidden border border-white/10 shrink-0">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20"></div>
                <Grid3x3 className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 relative z-10" />
              </div>
              <h1 className="text-base sm:text-lg md:text-xl font-display font-bold tracking-tight text-white truncate">
                My <span className="text-indigo-400">Gallery</span>
              </h1>
            </div>
          </div>
          <button
            onClick={() => navigate(activeTab === 'avatars' ? '/avatarforge/create' : '/designer')}
            className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 shrink-0 touch-manipulation"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Create New</span>
            <span className="xs:hidden">New</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
        {/* Stats Section */}
        <GalleryStats stats={stats} loading={loading} />

        {/* Tabs and Filters */}
        <div className="mb-4 sm:mb-6 md:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <GalleryTabs activeTab={activeTab} onTabChange={setActiveTab} />
          <GalleryFilters 
            activeTab={activeTab}
            filter={filter} 
            avatarStatusFilter={avatarStatusFilter}
            onFilterChange={setFilter}
            onAvatarStatusFilterChange={setAvatarStatusFilter}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 sm:mb-6 md:mb-8 p-4 sm:p-5 md:p-6 bg-red-500/5 border border-red-500/20 backdrop-blur-xl rounded-xl sm:rounded-2xl flex items-start gap-3 sm:gap-4 animate-in slide-in-from-top-2 fade-in duration-300 shadow-lg shadow-red-500/10">
            <div className="p-1.5 sm:p-2 bg-red-500/10 rounded-lg shrink-0 border border-red-500/20">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-red-300 font-bold mb-1.5 sm:mb-2 font-display text-sm sm:text-base">Something went wrong</h4>
              <p className="text-red-400/80 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3 break-words">{error}</p>
              <button
                onClick={() => {
                  if (activeTab === 'avatars') {
                    loadAvatars();
                  } else {
                    loadDesigns();
                  }
                }}
                className="text-xs text-red-300 hover:text-red-200 active:text-red-100 font-medium flex items-center gap-1.5 transition-colors touch-manipulation"
              >
                <RefreshCw className="w-3 h-3" />
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-6">
            {/* Loading header */}
            <div className="flex items-center justify-between mb-4">
              <div className="h-6 w-32 rounded bg-slate-800/50 animate-pulse"></div>
              <div className="h-10 w-24 rounded-xl bg-slate-800/50 animate-pulse"></div>
            </div>
            
            {/* Skeleton grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <SkeletonCard key={index} index={index} />
              ))}
            </div>
          </div>
        ) : !hasAnyDesigns ? (
          activeTab === 'my-designs' ? (
            <EmptyState 
              filter={filter} 
              onCreateClick={() => navigate('/designer')}
              onViewAllClick={filter !== 'all' ? () => setFilter('all') : undefined}
            />
          ) : activeTab === 'purchased' ? (
            <PurchasedEmptyState onBrowseMarketplace={() => navigate('/marketplace')} />
          ) : (
            <div className="text-center py-12 sm:py-16 md:py-20">
              <div className="max-w-md mx-auto px-4">
                <div className="p-4 sm:p-5 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl mb-4 sm:mb-6">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400" />
                  </div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-display font-bold text-white mb-2 sm:mb-3">
                    No Avatars Yet
                  </h3>
                  <p className="text-slate-400 text-sm sm:text-base mb-4 sm:mb-6">
                    {avatarStatusFilter !== 'all' 
                      ? `No avatars found with status "${avatarStatusFilter}".`
                      : "Create your first avatar to get started!"}
                  </p>
                  {avatarStatusFilter !== 'all' ? (
                    <button
                      onClick={() => setAvatarStatusFilter('all')}
                      className="px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-medium text-sm transition-all"
                    >
                      View All Avatars
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/avatarforge/create')}
                      className="px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-medium text-sm transition-all flex items-center gap-2 mx-auto"
                    >
                      <Sparkles className="w-4 h-4" />
                      Create Avatar
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        ) : filterLoading ? (
          activeTab === 'avatars' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
              {Array.from({ length: Math.min(filteredAvatars.length || 12, 14) }).map((_, index) => (
                <AvatarCardSkeleton key={`avatar-skeleton-${index}`} index={index} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-6">
              {Array.from({ length: Math.min(filteredSets.length || 4, 8) }).map((_, index) => (
                <SkeletonCard key={`skeleton-${index}`} index={index} />
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {activeTab === 'my-designs' ? (
              <>
                {/* Design Sets */}
                {filteredSets.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    {filteredSets.map((set, index) => (
                      <DesignSetCard
                        key={set.setId}
                        set={set}
                        index={index}
                        onDelete={handleDelete}
                        deletingIds={deletingIds}
                      />
                    ))}
                  </div>
                )}

                {/* Show message if no designs at all */}
                {filteredSets.length === 0 && (
                  <EmptyState 
                    filter={filter} 
                    onCreateClick={() => navigate('/designer')}
                    onViewAllClick={filter !== 'all' ? () => setFilter('all') : undefined}
                  />
                )}
              </>
            ) : activeTab === 'purchased' ? (
              <>
                {/* Purchased Design Sets */}
                {filteredPurchasedSets.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    {filteredPurchasedSets.map((set, index) => (
                      <PurchasedDesignSetCard
                        key={set.setId}
                        set={set}
                        index={index}
                      />
                    ))}
                  </div>
                )}

                {/* Show message if no purchased designs */}
                {filteredPurchasedSets.length === 0 && (
                  <PurchasedEmptyState onBrowseMarketplace={() => navigate('/marketplace')} />
                )}
              </>
            ) : (
              <>
                {/* Avatars - Enhanced Grid Layout */}
                {filteredAvatars.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 lg:gap-6 auto-rows-fr">
                    {filteredAvatars.map((avatar, index) => (
                      <AvatarCard
                        key={avatar.id}
                        avatar={avatar}
                        index={index}
                        onImageClick={(avatar) => {
                          if (avatar.outputImageUrl) {
                            window.open(avatar.outputImageUrl, '_blank', 'noopener,noreferrer');
                          }
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Show message if no avatars */}
                {filteredAvatars.length === 0 && (
                  <div className="text-center py-12 sm:py-16 md:py-20">
                    <div className="max-w-md mx-auto px-4">
                      <div className="p-4 sm:p-5 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl mb-4 sm:mb-6">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-purple-500/10 flex items-center justify-center">
                          <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400" />
                        </div>
                        <h3 className="text-lg sm:text-xl md:text-2xl font-display font-bold text-white mb-2 sm:mb-3">
                          No Avatars Found
                        </h3>
                        <p className="text-slate-400 text-sm sm:text-base mb-4 sm:mb-6">
                          {avatarStatusFilter !== 'all' 
                            ? `No avatars found with status "${avatarStatusFilter}".`
                            : "Create your first avatar to get started!"}
                        </p>
                        {avatarStatusFilter !== 'all' ? (
                          <button
                            onClick={() => setAvatarStatusFilter('all')}
                            className="px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-medium text-sm transition-all"
                          >
                            View All Avatars
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate('/avatarforge/create')}
                            className="px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-medium text-sm transition-all flex items-center gap-2 mx-auto"
                          >
                            <Sparkles className="w-4 h-4" />
                            Create Avatar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
