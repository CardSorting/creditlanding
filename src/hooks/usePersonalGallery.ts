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

type FilterType = 'all' | 'alpha' | 'beta';
type ActiveTab = 'my-designs' | 'purchased';

interface UsePersonalGalleryOptions {
  isAuth: boolean;
  filter: FilterType;
  activeTab: ActiveTab;
}

interface UsePersonalGalleryReturn {
  // Data
  sets: DesignSet[];
  purchasedSets: PurchasedDesignSet[];
  stats: UserDesignStats | null;
  
  // Loading states
  loading: boolean;
  filterLoading: boolean;
  error: string | null;
  deletingIds: Set<string>;
  
  // Actions
  loadDesigns: () => Promise<void>;
  loadPurchasedDesigns: () => Promise<void>;
  loadStats: () => Promise<void>;
  handleDelete: (designId: string) => Promise<void>;
  
  // Computed
  filteredSets: DesignSet[];
  filteredPurchasedSets: PurchasedDesignSet[];
  hasAnyDesigns: boolean;
}

export const usePersonalGallery = ({
  isAuth,
  filter,
  activeTab
}: UsePersonalGalleryOptions): UsePersonalGalleryReturn => {
  const [sets, setSets] = useState<DesignSet[]>([]);
  const [purchasedSets, setPurchasedSets] = useState<PurchasedDesignSet[]>([]);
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
    } else {
      loadPurchasedDesigns(!isInitialLoad);
    }
    
    if (isInitialLoad) {
      loadStats();
      setIsInitialLoad(false);
    }
  }, [isAuth, filter, activeTab, loadDesigns, loadPurchasedDesigns, loadStats, isInitialLoad]);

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
  
  const hasAnyDesigns = activeTab === 'my-designs' 
    ? filteredSets.length > 0 
    : filteredPurchasedSets.length > 0;

  return {
    sets,
    purchasedSets,
    stats,
    loading,
    filterLoading,
    error,
    deletingIds,
    loadDesigns,
    loadPurchasedDesigns,
    loadStats,
    handleDelete,
    filteredSets,
    filteredPurchasedSets,
    hasAnyDesigns
  };
};

