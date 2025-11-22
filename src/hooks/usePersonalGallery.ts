/**
 * Custom hook for managing personal gallery data and state
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  getMyDesigns, 
  getMyDesignStats, 
  deleteUserDesign, 
  getPurchasedDesigns,
  DesignSet,
  PurchasedDesignSet,
  UserDesignStats
} from '../services/userDesigns';
import { getMyAvatars, AvatarRequest } from '../services/avatarforge/avatarApiService';

type FilterType = 'all' | 'alpha' | 'beta';
type AvatarStatusFilter = 'all' | 'pending' | 'processing' | 'completed' | 'failed';
type ActiveTab = 'my-designs' | 'purchased' | 'avatars';

interface UsePersonalGalleryOptions {
  isAuth: boolean;
  filter: FilterType;
  avatarStatusFilter: AvatarStatusFilter;
  activeTab: ActiveTab;
}

interface UsePersonalGalleryReturn {
  // Data
  sets: DesignSet[];
  purchasedSets: PurchasedDesignSet[];
  avatars: AvatarRequest[];
  stats: UserDesignStats | null;
  
  // Loading states
  loading: boolean;
  filterLoading: boolean;
  error: string | null;
  deletingIds: Set<string>;
  
  // Actions
  loadDesigns: () => Promise<void>;
  loadPurchasedDesigns: () => Promise<void>;
  loadAvatars: () => Promise<void>;
  loadStats: () => Promise<void>;
  handleDelete: (designId: string) => Promise<void>;
  
  // Computed
  filteredSets: DesignSet[];
  filteredPurchasedSets: PurchasedDesignSet[];
  filteredAvatars: AvatarRequest[];
  hasAnyDesigns: boolean;
}

export const usePersonalGallery = ({
  isAuth,
  filter,
  avatarStatusFilter,
  activeTab
}: UsePersonalGalleryOptions): UsePersonalGalleryReturn => {
  const [sets, setSets] = useState<DesignSet[]>([]);
  const [purchasedSets, setPurchasedSets] = useState<PurchasedDesignSet[]>([]);
  const [avatars, setAvatars] = useState<AvatarRequest[]>([]);
  const [stats, setStats] = useState<UserDesignStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [filterLoading, setFilterLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const loadDesigns = useCallback(async (isFilterChange = false) => {
    try {
      if (isFilterChange) {
        setFilterLoading(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const result = await getMyDesigns({
        variantType: filter === 'all' ? undefined : filter,
        limit: 100,
      });
      setSets(result.sets || []);
    } catch (err: any) {
      console.error('Failed to load designs:', err);
      setError(err.message || 'Failed to load your designs');
    } finally {
      if (isFilterChange) {
        setFilterLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, [filter]);

  const loadStats = useCallback(async () => {
    try {
      const statsData = await getMyDesignStats();
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  }, []);

  const loadPurchasedDesigns = useCallback(async (isFilterChange = false) => {
    try {
      if (isFilterChange) {
        setFilterLoading(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const result = await getPurchasedDesigns({
        variantType: filter === 'all' ? undefined : filter,
      });
      setPurchasedSets(result || []);
    } catch (err: any) {
      console.error('Failed to load purchased designs:', err);
      setError(err.message || 'Failed to load purchased designs');
    } finally {
      if (isFilterChange) {
        setFilterLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, [filter]);

  const loadAvatars = useCallback(async (isFilterChange = false) => {
    try {
      if (isFilterChange) {
        setFilterLoading(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const result = await getMyAvatars({
        status: avatarStatusFilter === 'all' ? undefined : avatarStatusFilter,
        limit: 100,
      });
      setAvatars(result.avatars || []);
    } catch (err: any) {
      console.error('Failed to load avatars:', err);
      setError(err.message || 'Failed to load avatars');
    } finally {
      if (isFilterChange) {
        setFilterLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, [avatarStatusFilter]);

  const handleDelete = useCallback(async (designId: string) => {
    if (!confirm('Are you sure you want to delete this design?')) {
      return;
    }

    setDeletingIds(prev => new Set(prev).add(designId));
    try {
      await deleteUserDesign(designId);
      // Remove from sets and filter out empty sets
      setSets(prev => prev.map(set => ({
        ...set,
        designs: set.designs.filter(d => d.id !== designId)
      })).filter(set => set.designs.length > 0));
      await loadStats(); // Refresh stats
    } catch (err: any) {
      console.error('Failed to delete design:', err);
      setError(err.message || 'Failed to delete design');
    } finally {
      setDeletingIds(prev => {
        const next = new Set(prev);
        next.delete(designId);
        return next;
      });
    }
  }, [loadStats]);

  // Load data when dependencies change
  useEffect(() => {
    if (!isAuth) return;
    
    if (activeTab === 'my-designs') {
      loadDesigns(!isInitialLoad);
    } else if (activeTab === 'purchased') {
      loadPurchasedDesigns(!isInitialLoad);
    } else if (activeTab === 'avatars') {
      loadAvatars(!isInitialLoad);
    }
    
    if (isInitialLoad) {
      loadStats();
      setIsInitialLoad(false);
    }
  }, [isAuth, filter, avatarStatusFilter, activeTab, loadDesigns, loadPurchasedDesigns, loadAvatars, loadStats, isInitialLoad]);

  // Filter sets based on current filter
  const filteredSets: DesignSet[] = sets.filter(set => {
    if (filter === 'all') return true;
    return set.designs.some(d => d.variant_type === filter);
  }).map(set => ({
    ...set,
    designs: filter === 'all' 
      ? set.designs 
      : set.designs.filter(d => d.variant_type === filter)
  }));

  // Filter purchased sets
  const filteredPurchasedSets: PurchasedDesignSet[] = purchasedSets.filter(set => {
    if (filter === 'all') return true;
    return set.designs.some(d => d.variant_type === filter);
  }).map(set => ({
    ...set,
    designs: filter === 'all' 
      ? set.designs 
      : set.designs.filter(d => d.variant_type === filter)
  }));

  // Filter avatars by status
  const filteredAvatars: AvatarRequest[] = avatars.filter(avatar => {
    if (avatarStatusFilter === 'all') return true;
    return avatar.status === avatarStatusFilter;
  });
  
  const hasAnyDesigns = activeTab === 'my-designs' 
    ? filteredSets.length > 0 
    : activeTab === 'purchased'
    ? filteredPurchasedSets.length > 0
    : filteredAvatars.length > 0;

  return {
    sets,
    purchasedSets,
    avatars,
    stats,
    loading,
    filterLoading,
    error,
    deletingIds,
    loadDesigns,
    loadPurchasedDesigns,
    loadAvatars,
    loadStats,
    handleDelete,
    filteredSets,
    filteredPurchasedSets,
    filteredAvatars,
    hasAnyDesigns
  };
};

