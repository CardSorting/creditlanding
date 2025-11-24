/**
 * Marketplace Store - Centralized State Management
 * 
 * Single source of truth for marketplace state across the application.
 * Implements a centralized store pattern with immutable updates.
 * 
 * Industry Best Practices:
 * - Single source of truth
 * - Immutable state updates
 * - Type-safe state management
 * - Subscriber pattern for reactivity
 * - Clear state transitions
 * - Centralized action dispatchers
 */

import { MarketplaceError } from './errors';
import type {
  MarketplaceStatus,
  MarketplaceOperation,
  CardMarketplaceListing,
  CardMarketplaceWalletSummary,
  DesignSet,
  Tag,
  MarketplaceFilters,
  SearchMetadata,
} from './types';

// ============================================
// Store State Interface
// ============================================

export interface MarketplaceStoreState {
  // Core data
  listings: CardMarketplaceListing[];
  listingsById: Record<string, CardMarketplaceListing>; // Normalized for O(1) lookups
  wallet: CardMarketplaceWalletSummary | null;
  designSets: DesignSet[];
  designSetsById: Record<string, DesignSet>; // Normalized for O(1) lookups
  popularTags: Tag[];
  
  // Filters and search
  filters: MarketplaceFilters;
  searchMetadata: SearchMetadata | null;
  
  // Status
  status: MarketplaceStatus;
  error: MarketplaceError | null;
  
  // Operation tracking
  lastOperation: MarketplaceOperation | null;
  lastUpdated: Date | null;
  
  // Loading states
  loadingListings: boolean;
  creating: boolean;
  purchasing: boolean;
  purchaseTarget: string | null;
  
  // Optimistic updates
  optimisticUpdates: Record<string, {
    type: 'create' | 'update' | 'delete' | 'purchase';
    data: Partial<CardMarketplaceListing>;
    timestamp: Date;
  }>;
}

// ============================================
// Store Actions
// ============================================

export interface MarketplaceStoreActions {
  // State setters
  setListings: (listings: CardMarketplaceListing[]) => void;
  addListing: (listing: CardMarketplaceListing) => void;
  updateListing: (listingId: string, updates: Partial<CardMarketplaceListing>) => void;
  removeListing: (listingId: string) => void;
  setWallet: (wallet: CardMarketplaceWalletSummary | null) => void;
  setDesignSets: (designSets: DesignSet[]) => void;
  addDesignSet: (designSet: DesignSet) => void;
  setPopularTags: (tags: Tag[]) => void;
  setFilters: (filters: MarketplaceFilters) => void;
  updateFilters: (updates: Partial<MarketplaceFilters>) => void;
  setSearchMetadata: (metadata: SearchMetadata | null) => void;
  setStatus: (status: MarketplaceStatus) => void;
  setError: (error: MarketplaceError | null) => void;
  setLastOperation: (operation: MarketplaceOperation | null) => void;
  setLastUpdated: (date: Date | null) => void;
  
  // Loading state setters
  setLoadingListings: (loading: boolean) => void;
  setCreating: (creating: boolean) => void;
  setPurchasing: (purchasing: boolean) => void;
  setPurchaseTarget: (listingId: string | null) => void;
  
  // Optimistic updates
  addOptimisticUpdate: (key: string, type: 'create' | 'update' | 'delete' | 'purchase', data: Partial<CardMarketplaceListing>) => void;
  removeOptimisticUpdate: (key: string) => void;
  clearOptimisticUpdates: () => void;
  
  // Combined actions
  reset: () => void;
  setLoading: (operation: MarketplaceOperation) => void;
  setSuccess: () => void;
  setFailure: (error: MarketplaceError, operation: MarketplaceOperation | null) => void;
}

// ============================================
// Store Type
// ============================================

export type MarketplaceStore = MarketplaceStoreState & MarketplaceStoreActions;

// ============================================
// Store Subscriber
// ============================================

export type MarketplaceStoreSubscriber = (state: MarketplaceStoreState) => void;

// ============================================
// Store Middleware
// ============================================

export interface StoreMiddlewareContext {
  action: string;
  previousState: MarketplaceStoreState;
  nextState: MarketplaceStoreState;
  timestamp: Date;
}

export type StoreMiddleware = (
  context: StoreMiddlewareContext
) => void | Promise<void>;

/**
 * Middleware for store state changes
 * Can be used for logging, analytics, persistence, etc.
 */
class MarketplaceStoreMiddlewareManager {
  private middlewares: StoreMiddleware[] = [];

  /**
   * Add middleware to the store
   */
  use(middleware: StoreMiddleware): () => void {
    this.middlewares.push(middleware);
    
    // Return unsubscribe function
    return () => {
      const index = this.middlewares.indexOf(middleware);
      if (index > -1) {
        this.middlewares.splice(index, 1);
      }
    };
  }

  /**
   * Execute all middlewares
   */
  async execute(
    action: string,
    previousState: MarketplaceStoreState,
    nextState: MarketplaceStoreState
  ): Promise<void> {
    const context: StoreMiddlewareContext = {
      action,
      previousState,
      nextState,
      timestamp: new Date(),
    };

    // Execute middlewares sequentially
    for (const middleware of this.middlewares) {
      try {
        await middleware(context);
      } catch (error) {
        console.error('Marketplace store middleware error:', error);
        // Continue executing other middlewares even if one fails
      }
    }
  }

  /**
   * Clear all middlewares
   */
  clear(): void {
    this.middlewares = [];
  }
}

// ============================================
// Marketplace Store Implementation
// ============================================

class MarketplaceStoreImpl {
  private state: MarketplaceStoreState;
  private subscribers: Set<MarketplaceStoreSubscriber> = new Set();
  private middlewareManager: MarketplaceStoreMiddlewareManager;

  constructor() {
    this.state = this.createInitialState();
    this.middlewareManager = new MarketplaceStoreMiddlewareManager();
  }

  /**
   * Create initial state
   */
  private createInitialState(): MarketplaceStoreState {
    return {
      listings: [],
      listingsById: {},
      wallet: null,
      designSets: [],
      designSetsById: {},
      popularTags: [],
      filters: {
        search: '',
        selectedTags: [],
        minPrice: null,
        maxPrice: null,
        sortBy: 'relevance',
        sortOrder: 'desc',
      },
      searchMetadata: null,
      status: 'idle',
      error: null,
      lastOperation: null,
      lastUpdated: null,
      loadingListings: false,
      creating: false,
      purchasing: false,
      purchaseTarget: null,
      optimisticUpdates: {},
    };
  }
  
  /**
   * Normalize listings array to Record (object)
   */
  private normalizeListings(listings: CardMarketplaceListing[]): Record<string, CardMarketplaceListing> {
    const record: Record<string, CardMarketplaceListing> = {};
    listings.forEach(listing => {
      record[listing.id] = listing;
    });
    return record;
  }
  
  /**
   * Normalize design sets array to Record (object)
   */
  private normalizeDesignSets(designSets: DesignSet[]): Record<string, DesignSet> {
    const record: Record<string, DesignSet> = {};
    designSets.forEach(set => {
      record[set.setId] = set;
    });
    return record;
  }

  /**
   * Get current state (immutable)
   */
  getState(): Readonly<MarketplaceStoreState> {
    return { ...this.state };
  }

  /**
   * Helper to update state and notify subscribers
   */
  private async updateState(
    action: string,
    updater: (state: MarketplaceStoreState) => MarketplaceStoreState
  ): Promise<void> {
    const previousState = this.getState();
    this.state = updater(this.state);
    await this.middlewareManager.execute(action, previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set listings (replaces all listings)
   */
  async setListings(listings: CardMarketplaceListing[]): Promise<void> {
    await this.updateState('setListings', (state) => ({
      ...state,
      listings,
      listingsById: this.normalizeListings(listings),
      lastUpdated: new Date(),
    }));
  }
  
  /**
   * Add a single listing (adds to existing listings)
   */
  async addListing(listing: CardMarketplaceListing): Promise<void> {
    await this.updateState('addListing', (state) => {
      const updatedListings = [...state.listings, listing];
      const updatedRecord = { ...state.listingsById, [listing.id]: listing };
      return {
        ...state,
        listings: updatedListings,
        listingsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }
  
  /**
   * Update an existing listing
   */
  async updateListing(listingId: string, updates: Partial<CardMarketplaceListing>): Promise<void> {
    await this.updateState('updateListing', (state) => {
      const existing = state.listingsById[listingId];
      if (!existing) {
        return state; // No-op if listing doesn't exist
      }
      
      const updated = { ...existing, ...updates };
      const updatedListings = state.listings.map(l => l.id === listingId ? updated : l);
      const updatedRecord = { ...state.listingsById, [listingId]: updated };
      
      return {
        ...state,
        listings: updatedListings,
        listingsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }
  
  /**
   * Remove a listing
   */
  async removeListing(listingId: string): Promise<void> {
    await this.updateState('removeListing', (state) => {
      const updatedListings = state.listings.filter(l => l.id !== listingId);
      const { [listingId]: _removed, ...updatedRecord } = state.listingsById;
      
      return {
        ...state,
        listings: updatedListings,
        listingsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }

  /**
   * Set wallet
   */
  async setWallet(wallet: CardMarketplaceWalletSummary | null): Promise<void> {
    await this.updateState('setWallet', (state) => ({
      ...state,
      wallet,
      lastUpdated: new Date(),
    }));
  }

  /**
   * Set design sets (replaces all design sets)
   */
  async setDesignSets(designSets: DesignSet[]): Promise<void> {
    await this.updateState('setDesignSets', (state) => ({
      ...state,
      designSets,
      designSetsById: this.normalizeDesignSets(designSets),
    }));
  }
  
  /**
   * Add a single design set
   */
  async addDesignSet(designSet: DesignSet): Promise<void> {
    await this.updateState('addDesignSet', (state) => {
      const updatedSets = [...state.designSets, designSet];
      const updatedRecord = { ...state.designSetsById, [designSet.setId]: designSet };
      return {
        ...state,
        designSets: updatedSets,
        designSetsById: updatedRecord,
      };
    });
  }

  /**
   * Set popular tags
   */
  async setPopularTags(popularTags: Tag[]): Promise<void> {
    await this.updateState('setPopularTags', (state) => ({
      ...state,
      popularTags,
    }));
  }

  /**
   * Set filters
   */
  async setFilters(filters: MarketplaceFilters): Promise<void> {
    await this.updateState('setFilters', (state) => ({
      ...state,
      filters,
    }));
  }

  /**
   * Update filters partially
   */
  async updateFilters(updates: Partial<MarketplaceFilters>): Promise<void> {
    await this.updateState('updateFilters', (state) => ({
      ...state,
      filters: {
        ...state.filters,
        ...updates,
      },
    }));
  }

  /**
   * Set search metadata
   */
  async setSearchMetadata(metadata: SearchMetadata | null): Promise<void> {
    await this.updateState('setSearchMetadata', (state) => ({
      ...state,
      searchMetadata: metadata,
    }));
  }

  /**
   * Set status
   */
  async setStatus(status: MarketplaceStatus): Promise<void> {
    await this.updateState('setStatus', (state) => ({
      ...state,
      status,
    }));
  }

  /**
   * Set error
   */
  async setError(error: MarketplaceError | null): Promise<void> {
    await this.updateState('setError', (state) => ({
      ...state,
      error,
    }));
  }

  /**
   * Set last operation
   */
  async setLastOperation(operation: MarketplaceOperation | null): Promise<void> {
    await this.updateState('setLastOperation', (state) => ({
      ...state,
      lastOperation: operation,
    }));
  }

  /**
   * Set last updated timestamp
   */
  async setLastUpdated(date: Date | null): Promise<void> {
    await this.updateState('setLastUpdated', (state) => ({
      ...state,
      lastUpdated: date,
    }));
  }

  /**
   * Set loading listings
   */
  async setLoadingListings(loading: boolean): Promise<void> {
    await this.updateState('setLoadingListings', (state) => ({
      ...state,
      loadingListings: loading,
      status: loading ? 'loading_listings' : state.status === 'loading_listings' ? 'idle' : state.status,
    }));
  }

  /**
   * Set creating
   */
  async setCreating(creating: boolean): Promise<void> {
    await this.updateState('setCreating', (state) => ({
      ...state,
      creating,
      status: creating ? 'creating' : state.status === 'creating' ? 'idle' : state.status,
    }));
  }

  /**
   * Set purchasing
   */
  async setPurchasing(purchasing: boolean): Promise<void> {
    await this.updateState('setPurchasing', (state) => ({
      ...state,
      purchasing,
      status: purchasing ? 'purchasing' : state.status === 'purchasing' ? 'idle' : state.status,
    }));
  }

  /**
   * Set purchase target
   */
  async setPurchaseTarget(listingId: string | null): Promise<void> {
    await this.updateState('setPurchaseTarget', (state) => ({
      ...state,
      purchaseTarget: listingId,
    }));
  }
  
  /**
   * Add optimistic update
   */
  async addOptimisticUpdate(
    key: string,
    type: 'create' | 'update' | 'delete' | 'purchase',
    data: Partial<CardMarketplaceListing>
  ): Promise<void> {
    await this.updateState('addOptimisticUpdate', (state) => {
      const updatedOptimistic = {
        ...state.optimisticUpdates,
        [key]: {
          type,
          data,
          timestamp: new Date(),
        },
      };
      
      // Apply optimistic update to listings if applicable
      if (type === 'update' && data.id) {
        return this.applyOptimisticUpdateToState(state, updatedOptimistic, data.id, data);
      } else if (type === 'create' && data.id) {
        // Add temporary listing
        const tempListing = data as CardMarketplaceListing;
        const updatedListings = [...state.listings, tempListing];
        const updatedRecord = { ...state.listingsById, [tempListing.id]: tempListing };
        return {
          ...state,
          listings: updatedListings,
          listingsById: updatedRecord,
          optimisticUpdates: updatedOptimistic,
        };
      } else if (type === 'delete' && data.id) {
        // Remove listing optimistically
        const updatedListings = state.listings.filter(l => l.id !== data.id);
        const { [data.id!]: _removed, ...updatedRecord } = state.listingsById;
        return {
          ...state,
          listings: updatedListings,
          listingsById: updatedRecord,
          optimisticUpdates: updatedOptimistic,
        };
      }
      
      return {
        ...state,
        optimisticUpdates: updatedOptimistic,
      };
    });
  }
  
  /**
   * Remove optimistic update (rollback)
   */
  async removeOptimisticUpdate(key: string): Promise<void> {
    await this.updateState('removeOptimisticUpdate', (state) => {
      const optimistic = state.optimisticUpdates[key];
      if (!optimistic) {
        return state;
      }
      
      const { [key]: _removed, ...updatedOptimistic } = state.optimisticUpdates;
      
      // Rollback optimistic changes if needed
      // This is a simplified version - in production, you'd want to restore previous state
      return {
        ...state,
        optimisticUpdates: updatedOptimistic,
      };
    });
  }
  
  /**
   * Clear all optimistic updates
   */
  async clearOptimisticUpdates(): Promise<void> {
    await this.updateState('clearOptimisticUpdates', (state) => ({
      ...state,
      optimisticUpdates: {},
    }));
  }
  
  /**
   * Helper to apply optimistic update to state
   */
  private applyOptimisticUpdateToState(
    state: MarketplaceStoreState,
    optimisticUpdates: Record<string, any>,
    listingId: string,
    updates: Partial<CardMarketplaceListing>
  ): MarketplaceStoreState {
    const existing = state.listingsById[listingId];
    if (!existing) {
      return { ...state, optimisticUpdates };
    }
    
    const updated = { ...existing, ...updates };
    const updatedListings = state.listings.map(l => l.id === listingId ? updated : l);
    const updatedRecord = { ...state.listingsById, [listingId]: updated };
    
    return {
      ...state,
      listings: updatedListings,
      listingsById: updatedRecord,
      optimisticUpdates,
    };
  }

  /**
   * Reset store to initial state
   */
  async reset(): Promise<void> {
    const previousState = this.getState();
    this.state = this.createInitialState();
    await this.middlewareManager.execute('reset', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set loading state for an operation
   */
  async setLoading(operation: MarketplaceOperation): Promise<void> {
    await this.updateState('setLoading', (state) => ({
      ...state,
      status: this.mapOperationToStatus(operation),
      error: null,
      lastOperation: operation,
    }));
  }

  /**
   * Set success state
   */
  async setSuccess(): Promise<void> {
    await this.updateState('setSuccess', (state) => ({
      ...state,
      status: 'success',
      error: null,
      lastUpdated: new Date(),
    }));
  }

  /**
   * Set failure state with error
   */
  async setFailure(error: MarketplaceError, operation: MarketplaceOperation | null): Promise<void> {
    await this.updateState('setFailure', (state) => ({
      ...state,
      status: 'error',
      error,
      lastOperation: operation,
    }));
  }

  /**
   * Map operation to status
   */
  private mapOperationToStatus(operation: MarketplaceOperation): MarketplaceStatus {
    switch (operation) {
      case 'load_listings':
      case 'refresh_listings':
        return 'loading_listings';
      case 'create_listing':
        return 'creating';
      case 'purchase_listing':
        return 'purchasing';
      case 'load_wallet':
      case 'refresh_wallet':
        return 'loading';
      default:
        return 'loading';
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(subscriber: MarketplaceStoreSubscriber): () => void {
    this.subscribers.add(subscriber);
    
    // Immediately call subscriber with current state
    subscriber(this.getState());
    
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(subscriber);
    };
  }

  /**
   * Notify all subscribers
   */
  private notifySubscribers(): void {
    const state = this.getState();
    this.subscribers.forEach(subscriber => {
      try {
        subscriber(state);
      } catch (error) {
        console.error('Error in marketplace store subscriber:', error);
      }
    });
  }

  /**
   * Get actions interface
   */
  getActions(): MarketplaceStoreActions {
    // Wrap async actions to maintain synchronous interface
    return {
      setListings: (listings: CardMarketplaceListing[]) => {
        this.setListings(listings).catch(err => console.error('setListings error:', err));
      },
      addListing: (listing: CardMarketplaceListing) => {
        this.addListing(listing).catch(err => console.error('addListing error:', err));
      },
      updateListing: (listingId: string, updates: Partial<CardMarketplaceListing>) => {
        this.updateListing(listingId, updates).catch(err => console.error('updateListing error:', err));
      },
      removeListing: (listingId: string) => {
        this.removeListing(listingId).catch(err => console.error('removeListing error:', err));
      },
      setWallet: (wallet: CardMarketplaceWalletSummary | null) => {
        this.setWallet(wallet).catch(err => console.error('setWallet error:', err));
      },
      setDesignSets: (designSets: DesignSet[]) => {
        this.setDesignSets(designSets).catch(err => console.error('setDesignSets error:', err));
      },
      addDesignSet: (designSet: DesignSet) => {
        this.addDesignSet(designSet).catch(err => console.error('addDesignSet error:', err));
      },
      setPopularTags: (popularTags: Tag[]) => {
        this.setPopularTags(popularTags).catch(err => console.error('setPopularTags error:', err));
      },
      setFilters: (filters: MarketplaceFilters) => {
        this.setFilters(filters).catch(err => console.error('setFilters error:', err));
      },
      updateFilters: (updates: Partial<MarketplaceFilters>) => {
        this.updateFilters(updates).catch(err => console.error('updateFilters error:', err));
      },
      setSearchMetadata: (metadata: SearchMetadata | null) => {
        this.setSearchMetadata(metadata).catch(err => console.error('setSearchMetadata error:', err));
      },
      setStatus: (status: MarketplaceStatus) => {
        this.setStatus(status).catch(err => console.error('setStatus error:', err));
      },
      setError: (error: MarketplaceError | null) => {
        this.setError(error).catch(err => console.error('setError error:', err));
      },
      setLastOperation: (operation: MarketplaceOperation | null) => {
        this.setLastOperation(operation).catch(err => console.error('setLastOperation error:', err));
      },
      setLastUpdated: (date: Date | null) => {
        this.setLastUpdated(date).catch(err => console.error('setLastUpdated error:', err));
      },
      setLoadingListings: (loading: boolean) => {
        this.setLoadingListings(loading).catch(err => console.error('setLoadingListings error:', err));
      },
      setCreating: (creating: boolean) => {
        this.setCreating(creating).catch(err => console.error('setCreating error:', err));
      },
      setPurchasing: (purchasing: boolean) => {
        this.setPurchasing(purchasing).catch(err => console.error('setPurchasing error:', err));
      },
      setPurchaseTarget: (listingId: string | null) => {
        this.setPurchaseTarget(listingId).catch(err => console.error('setPurchaseTarget error:', err));
      },
      addOptimisticUpdate: (key: string, type: 'create' | 'update' | 'delete' | 'purchase', data: Partial<CardMarketplaceListing>) => {
        this.addOptimisticUpdate(key, type, data).catch(err => console.error('addOptimisticUpdate error:', err));
      },
      removeOptimisticUpdate: (key: string) => {
        this.removeOptimisticUpdate(key).catch(err => console.error('removeOptimisticUpdate error:', err));
      },
      clearOptimisticUpdates: () => {
        this.clearOptimisticUpdates().catch(err => console.error('clearOptimisticUpdates error:', err));
      },
      reset: () => {
        this.reset().catch(err => console.error('reset error:', err));
      },
      setLoading: (operation: MarketplaceOperation) => {
        this.setLoading(operation).catch(err => console.error('setLoading error:', err));
      },
      setSuccess: () => {
        this.setSuccess().catch(err => console.error('setSuccess error:', err));
      },
      setFailure: (error: MarketplaceError, operation: MarketplaceOperation | null) => {
        this.setFailure(error, operation).catch(err => console.error('setFailure error:', err));
      },
    };
  }

  /**
   * Add middleware to the store
   */
  useMiddleware(middleware: StoreMiddleware): () => void {
    return this.middlewareManager.use(middleware);
  }

  /**
   * Clear all middlewares
   */
  clearMiddlewares(): void {
    this.middlewareManager.clear();
  }

  /**
   * Get full store interface
   */
  getStore(): MarketplaceStore {
    return {
      ...this.getState(),
      ...this.getActions(),
    };
  }
}

// ============================================
// Singleton Store Instance
// ============================================

/**
 * Global marketplace store instance
 * Single source of truth for marketplace state
 */
export const marketplaceStore = new MarketplaceStoreImpl();

// ============================================
// Store Helper Functions
// ============================================

/**
 * Get current marketplace store state
 */
export const getMarketplaceStoreState = (): Readonly<MarketplaceStoreState> => {
  return marketplaceStore.getState();
};

/**
 * Get marketplace store actions
 */
export const getMarketplaceStoreActions = (): MarketplaceStoreActions => {
  return marketplaceStore.getActions();
};

/**
 * Get full marketplace store
 */
export const getMarketplaceStore = (): MarketplaceStore => {
  return marketplaceStore.getStore();
};

/**
 * Subscribe to marketplace store changes
 */
export const subscribeToMarketplaceStore = (
  subscriber: MarketplaceStoreSubscriber
): (() => void) => {
  return marketplaceStore.subscribe(subscriber);
};

