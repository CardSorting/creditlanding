/**
 * Avatar Marketplace Store - Centralized State Management
 * 
 * Single source of truth for avatar marketplace state across the application.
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

import { AvatarMarketplaceError } from './errors';
import type {
  AvatarMarketplaceStatus,
  AvatarMarketplaceOperation,
  AvatarListing,
  CreatorStats,
  MarketStats,
  MarketInsights,
  AvatarRequest,
  AvatarMarketplaceFilters,
} from './types';

// ============================================
// Store State Interface
// ============================================

export interface AvatarMarketplaceStoreState {
  // Core data
  listings: AvatarListing[];
  listingsById: Record<string, AvatarListing>; // Normalized for O(1) lookups
  topCreators: CreatorStats[];
  creatorsById: Record<string, CreatorStats>; // Normalized for O(1) lookups
  myAvatars: AvatarRequest[];
  avatarsById: Record<string, AvatarRequest>; // Normalized for O(1) lookups
  marketStats: MarketStats | null;
  marketInsights: MarketInsights | null;
  floorPrice: number | undefined;
  
  // Filters and search
  filters: AvatarMarketplaceFilters;
  
  // Status
  status: AvatarMarketplaceStatus;
  error: AvatarMarketplaceError | null;
  
  // Operation tracking
  lastOperation: AvatarMarketplaceOperation | null;
  lastUpdated: Date | null;
  
  // Loading states
  loading: boolean;
  loadingListings: boolean;
  loadingCreators: boolean;
  loadingMarketData: boolean;
  creating: boolean;
  purchasing: boolean;
  purchaseTarget: string | null;
  
  // Optimistic updates
  optimisticUpdates: Record<string, {
    type: 'create' | 'update' | 'delete' | 'purchase';
    data: Partial<AvatarListing>;
    timestamp: Date;
  }>;
}

// ============================================
// Store Actions
// ============================================

export interface AvatarMarketplaceStoreActions {
  // State setters
  setListings: (listings: AvatarListing[]) => void;
  addListing: (listing: AvatarListing) => void;
  updateListing: (listingId: string, updates: Partial<AvatarListing>) => void;
  removeListing: (listingId: string) => void;
  setTopCreators: (creators: CreatorStats[]) => void;
  setMyAvatars: (avatars: AvatarRequest[]) => void;
  setMarketStats: (stats: MarketStats | null) => void;
  setMarketInsights: (insights: MarketInsights | null) => void;
  setFloorPrice: (price: number | undefined) => void;
  setFilters: (filters: AvatarMarketplaceFilters) => void;
  updateFilters: (updates: Partial<AvatarMarketplaceFilters>) => void;
  setStatus: (status: AvatarMarketplaceStatus) => void;
  setError: (error: AvatarMarketplaceError | null) => void;
  setLastOperation: (operation: AvatarMarketplaceOperation | null) => void;
  setLastUpdated: (date: Date | null) => void;
  
  // Loading state setters
  setLoading: (loading: boolean) => void;
  setLoadingListings: (loading: boolean) => void;
  setLoadingCreators: (loading: boolean) => void;
  setLoadingMarketData: (loading: boolean) => void;
  setCreating: (creating: boolean) => void;
  setPurchasing: (purchasing: boolean) => void;
  setPurchaseTarget: (listingId: string | null) => void;
  
  // Optimistic updates
  addOptimisticUpdate: (key: string, type: 'create' | 'update' | 'delete' | 'purchase', data: Partial<AvatarListing>) => void;
  removeOptimisticUpdate: (key: string) => void;
  clearOptimisticUpdates: () => void;
  
  // Combined actions
  reset: () => void;
  setLoadingOperation: (operation: AvatarMarketplaceOperation) => void;
  setSuccess: () => void;
  setFailure: (error: AvatarMarketplaceError, operation: AvatarMarketplaceOperation | null) => void;
}

// ============================================
// Store Type
// ============================================

export type AvatarMarketplaceStore = AvatarMarketplaceStoreState & AvatarMarketplaceStoreActions;

// ============================================
// Store Subscriber
// ============================================

export type AvatarMarketplaceStoreSubscriber = (state: AvatarMarketplaceStoreState) => void;

// ============================================
// Store Middleware
// ============================================

export interface StoreMiddlewareContext {
  action: string;
  previousState: AvatarMarketplaceStoreState;
  nextState: AvatarMarketplaceStoreState;
  timestamp: Date;
}

export type StoreMiddleware = (
  context: StoreMiddlewareContext
) => void | Promise<void>;

/**
 * Middleware for store state changes
 * Can be used for logging, analytics, persistence, etc.
 */
class AvatarMarketplaceStoreMiddlewareManager {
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
    previousState: AvatarMarketplaceStoreState,
    nextState: AvatarMarketplaceStoreState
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
        console.error('Avatar marketplace store middleware error:', error);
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
// Avatar Marketplace Store Implementation
// ============================================

class AvatarMarketplaceStoreImpl {
  private state: AvatarMarketplaceStoreState;
  private subscribers: Set<AvatarMarketplaceStoreSubscriber> = new Set();
  private middlewareManager: AvatarMarketplaceStoreMiddlewareManager;

  constructor() {
    this.state = this.createInitialState();
    this.middlewareManager = new AvatarMarketplaceStoreMiddlewareManager();
  }

  /**
   * Create initial state
   */
  private createInitialState(): AvatarMarketplaceStoreState {
    return {
      listings: [],
      listingsById: {},
      topCreators: [],
      creatorsById: {},
      myAvatars: [],
      avatarsById: {},
      marketStats: null,
      marketInsights: null,
      floorPrice: undefined,
      filters: {
        status: 'active',
        search: '',
        minPrice: undefined,
        maxPrice: undefined,
        sortBy: 'created',
        sortOrder: 'desc',
        limit: 20,
        offset: 0,
        attributionType: undefined,
        originalCreatorOnly: false,
      },
      status: 'idle',
      error: null,
      lastOperation: null,
      lastUpdated: null,
      loading: false,
      loadingListings: false,
      loadingCreators: false,
      loadingMarketData: false,
      creating: false,
      purchasing: false,
      purchaseTarget: null,
      optimisticUpdates: {},
    };
  }
  
  /**
   * Normalize listings array to Record (object)
   */
  private normalizeListings(listings: AvatarListing[]): Record<string, AvatarListing> {
    const record: Record<string, AvatarListing> = {};
    listings.forEach(listing => {
      record[listing.id] = listing;
    });
    return record;
  }
  
  /**
   * Normalize creators array to Record (object)
   */
  private normalizeCreators(creators: CreatorStats[]): Record<string, CreatorStats> {
    const record: Record<string, CreatorStats> = {};
    creators.forEach(creator => {
      record[creator.userId] = creator;
    });
    return record;
  }
  
  /**
   * Normalize avatars array to Record (object)
   */
  private normalizeAvatars(avatars: AvatarRequest[]): Record<string, AvatarRequest> {
    const record: Record<string, AvatarRequest> = {};
    avatars.forEach(avatar => {
      record[avatar.id] = avatar;
    });
    return record;
  }

  /**
   * Get current state (immutable)
   */
  getState(): Readonly<AvatarMarketplaceStoreState> {
    return { ...this.state };
  }

  /**
   * Helper to update state and notify subscribers
   */
  private async updateState(
    action: string,
    updater: (state: AvatarMarketplaceStoreState) => AvatarMarketplaceStoreState
  ): Promise<void> {
    const previousState = this.getState();
    this.state = updater(this.state);
    await this.middlewareManager.execute(action, previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set listings (replaces all listings)
   */
  async setListings(listings: AvatarListing[]): Promise<void> {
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
  async addListing(listing: AvatarListing): Promise<void> {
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
  async updateListing(listingId: string, updates: Partial<AvatarListing>): Promise<void> {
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
   * Set top creators
   */
  async setTopCreators(creators: CreatorStats[]): Promise<void> {
    await this.updateState('setTopCreators', (state) => ({
      ...state,
      topCreators: creators,
      creatorsById: this.normalizeCreators(creators),
    }));
  }

  /**
   * Set my avatars
   */
  async setMyAvatars(avatars: AvatarRequest[]): Promise<void> {
    await this.updateState('setMyAvatars', (state) => ({
      ...state,
      myAvatars: avatars,
      avatarsById: this.normalizeAvatars(avatars),
    }));
  }

  /**
   * Set market stats
   */
  async setMarketStats(stats: MarketStats | null): Promise<void> {
    await this.updateState('setMarketStats', (state) => ({
      ...state,
      marketStats: stats,
    }));
  }

  /**
   * Set market insights
   */
  async setMarketInsights(insights: MarketInsights | null): Promise<void> {
    await this.updateState('setMarketInsights', (state) => ({
      ...state,
      marketInsights: insights,
    }));
  }

  /**
   * Set floor price
   */
  async setFloorPrice(price: number | undefined): Promise<void> {
    await this.updateState('setFloorPrice', (state) => ({
      ...state,
      floorPrice: price,
    }));
  }

  /**
   * Set filters
   */
  async setFilters(filters: AvatarMarketplaceFilters): Promise<void> {
    await this.updateState('setFilters', (state) => ({
      ...state,
      filters,
    }));
  }

  /**
   * Update filters partially
   */
  async updateFilters(updates: Partial<AvatarMarketplaceFilters>): Promise<void> {
    await this.updateState('updateFilters', (state) => ({
      ...state,
      filters: {
        ...state.filters,
        ...updates,
      },
    }));
  }

  /**
   * Set status
   */
  async setStatus(status: AvatarMarketplaceStatus): Promise<void> {
    await this.updateState('setStatus', (state) => ({
      ...state,
      status,
    }));
  }

  /**
   * Set error
   */
  async setError(error: AvatarMarketplaceError | null): Promise<void> {
    await this.updateState('setError', (state) => ({
      ...state,
      error,
    }));
  }

  /**
   * Set last operation
   */
  async setLastOperation(operation: AvatarMarketplaceOperation | null): Promise<void> {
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
   * Set loading
   */
  async setLoading(loading: boolean): Promise<void> {
    await this.updateState('setLoading', (state) => ({
      ...state,
      loading,
      status: loading ? 'loading' : state.status === 'loading' ? 'idle' : state.status,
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
   * Set loading creators
   */
  async setLoadingCreators(loading: boolean): Promise<void> {
    await this.updateState('setLoadingCreators', (state) => ({
      ...state,
      loadingCreators: loading,
    }));
  }

  /**
   * Set loading market data
   */
  async setLoadingMarketData(loading: boolean): Promise<void> {
    await this.updateState('setLoadingMarketData', (state) => ({
      ...state,
      loadingMarketData: loading,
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
    data: Partial<AvatarListing>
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
        const tempListing = data as AvatarListing;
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
    state: AvatarMarketplaceStoreState,
    optimisticUpdates: Record<string, any>,
    listingId: string,
    updates: Partial<AvatarListing>
  ): AvatarMarketplaceStoreState {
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
  async setLoadingOperation(operation: AvatarMarketplaceOperation): Promise<void> {
    await this.updateState('setLoadingOperation', (state) => ({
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
  async setFailure(error: AvatarMarketplaceError, operation: AvatarMarketplaceOperation | null): Promise<void> {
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
  private mapOperationToStatus(operation: AvatarMarketplaceOperation): AvatarMarketplaceStatus {
    switch (operation) {
      case 'load_listings':
      case 'refresh_listings':
        return 'loading_listings';
      case 'create_listing':
        return 'creating';
      case 'purchase_listing':
        return 'purchasing';
      case 'load_creators':
      case 'load_market_data':
        return 'loading';
      default:
        return 'loading';
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(subscriber: AvatarMarketplaceStoreSubscriber): () => void {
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
        console.error('Error in avatar marketplace store subscriber:', error);
      }
    });
  }

  /**
   * Get actions interface
   */
  getActions(): AvatarMarketplaceStoreActions {
    // Wrap async actions to maintain synchronous interface
    return {
      setListings: (listings: AvatarListing[]) => {
        this.setListings(listings).catch(err => console.error('setListings error:', err));
      },
      addListing: (listing: AvatarListing) => {
        this.addListing(listing).catch(err => console.error('addListing error:', err));
      },
      updateListing: (listingId: string, updates: Partial<AvatarListing>) => {
        this.updateListing(listingId, updates).catch(err => console.error('updateListing error:', err));
      },
      removeListing: (listingId: string) => {
        this.removeListing(listingId).catch(err => console.error('removeListing error:', err));
      },
      setTopCreators: (creators: CreatorStats[]) => {
        this.setTopCreators(creators).catch(err => console.error('setTopCreators error:', err));
      },
      setMyAvatars: (avatars: AvatarRequest[]) => {
        this.setMyAvatars(avatars).catch(err => console.error('setMyAvatars error:', err));
      },
      setMarketStats: (stats: MarketStats | null) => {
        this.setMarketStats(stats).catch(err => console.error('setMarketStats error:', err));
      },
      setMarketInsights: (insights: MarketInsights | null) => {
        this.setMarketInsights(insights).catch(err => console.error('setMarketInsights error:', err));
      },
      setFloorPrice: (price: number | undefined) => {
        this.setFloorPrice(price).catch(err => console.error('setFloorPrice error:', err));
      },
      setFilters: (filters: AvatarMarketplaceFilters) => {
        this.setFilters(filters).catch(err => console.error('setFilters error:', err));
      },
      updateFilters: (updates: Partial<AvatarMarketplaceFilters>) => {
        this.updateFilters(updates).catch(err => console.error('updateFilters error:', err));
      },
      setStatus: (status: AvatarMarketplaceStatus) => {
        this.setStatus(status).catch(err => console.error('setStatus error:', err));
      },
      setError: (error: AvatarMarketplaceError | null) => {
        this.setError(error).catch(err => console.error('setError error:', err));
      },
      setLastOperation: (operation: AvatarMarketplaceOperation | null) => {
        this.setLastOperation(operation).catch(err => console.error('setLastOperation error:', err));
      },
      setLastUpdated: (date: Date | null) => {
        this.setLastUpdated(date).catch(err => console.error('setLastUpdated error:', err));
      },
      setLoading: (loading: boolean) => {
        this.setLoading(loading).catch(err => console.error('setLoading error:', err));
      },
      setLoadingListings: (loading: boolean) => {
        this.setLoadingListings(loading).catch(err => console.error('setLoadingListings error:', err));
      },
      setLoadingCreators: (loading: boolean) => {
        this.setLoadingCreators(loading).catch(err => console.error('setLoadingCreators error:', err));
      },
      setLoadingMarketData: (loading: boolean) => {
        this.setLoadingMarketData(loading).catch(err => console.error('setLoadingMarketData error:', err));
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
      addOptimisticUpdate: (key: string, type: 'create' | 'update' | 'delete' | 'purchase', data: Partial<AvatarListing>) => {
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
      setLoadingOperation: (operation: AvatarMarketplaceOperation) => {
        this.setLoadingOperation(operation).catch(err => console.error('setLoadingOperation error:', err));
      },
      setSuccess: () => {
        this.setSuccess().catch(err => console.error('setSuccess error:', err));
      },
      setFailure: (error: AvatarMarketplaceError, operation: AvatarMarketplaceOperation | null) => {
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
  getStore(): AvatarMarketplaceStore {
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
 * Global avatar marketplace store instance
 * Single source of truth for avatar marketplace state
 */
export const avatarMarketplaceStore = new AvatarMarketplaceStoreImpl();

// ============================================
// Store Helper Functions
// ============================================

/**
 * Get current avatar marketplace store state
 */
export const getAvatarMarketplaceStoreState = (): Readonly<AvatarMarketplaceStoreState> => {
  return avatarMarketplaceStore.getState();
};

/**
 * Get avatar marketplace store actions
 */
export const getAvatarMarketplaceStoreActions = (): AvatarMarketplaceStoreActions => {
  return avatarMarketplaceStore.getActions();
};

/**
 * Get full avatar marketplace store
 */
export const getAvatarMarketplaceStore = (): AvatarMarketplaceStore => {
  return avatarMarketplaceStore.getStore();
};

/**
 * Subscribe to avatar marketplace store changes
 */
export const subscribeToAvatarMarketplaceStore = (
  subscriber: AvatarMarketplaceStoreSubscriber
): (() => void) => {
  return avatarMarketplaceStore.subscribe(subscriber);
};

