/**
 * Drops Store - Centralized State Management
 * 
 * Single source of truth for drops state across the application.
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

import { DropsError } from './errors';
import type {
  DropsStatus,
  DropsOperation,
  DropListing,
  DropOwnershipToken,
  CollectionStats,
  TransferRecord,
  ActivityRecord,
  CollectionAnalytics,
  RarityScore,
  SecondaryListing,
  DropERC721Metadata,
  DropsFilters,
} from './types';

// ============================================
// Store State Interface
// ============================================

export interface DropsStoreState {
  // Core data
  drops: DropListing[];
  dropsById: Record<string, DropListing>; // Normalized for O(1) lookups
  upcomingDrops: DropListing[];
  liveDrops: DropListing[];
  sellerDrops: Record<string, DropListing[]>; // Keyed by sellerId
  collection: DropOwnershipToken[];
  collectionById: Record<string, DropOwnershipToken>; // Normalized for O(1) lookups
  collectionStats: CollectionStats | null;
  ownershipTokens: Record<string, DropOwnershipToken>; // Keyed by tokenId
  transferHistory: Record<string, TransferRecord[]>; // Keyed by tokenId
  activity: ActivityRecord[];
  analytics: Record<string, CollectionAnalytics>; // Keyed by listingId
  rarityRankings: Record<string, RarityScore[]>; // Keyed by listingId
  floorPrices: Record<string, number | null>; // Keyed by listingId
  metadata: Record<string, DropERC721Metadata>; // Keyed by tokenId
  secondaryListings: SecondaryListing[];
  secondaryListingsById: Record<string, SecondaryListing>; // Normalized for O(1) lookups
  
  // Filters and search
  filters: DropsFilters;
  
  // Status
  status: DropsStatus;
  error: DropsError | null;
  
  // Operation tracking
  lastOperation: DropsOperation | null;
  lastUpdated: Date | null;
  
  // Loading states
  loading: boolean;
  loadingDrops: boolean;
  loadingCollection: boolean;
  loadingAnalytics: boolean;
  creating: boolean;
  purchasing: boolean;
  transferring: boolean;
  purchaseTarget: string | null;
  
  // Optimistic updates
  optimisticUpdates: Record<string, {
    type: 'create' | 'update' | 'delete' | 'purchase' | 'transfer';
    data: Partial<DropListing | DropOwnershipToken>;
    timestamp: Date;
  }>;
}

// ============================================
// Store Actions
// ============================================

export interface DropsStoreActions {
  // State setters
  setDrops: (drops: DropListing[]) => void;
  setUpcomingDrops: (drops: DropListing[]) => void;
  setLiveDrops: (drops: DropListing[]) => void;
  setSellerDrops: (sellerId: string, drops: DropListing[]) => void;
  addDrop: (drop: DropListing) => void;
  updateDrop: (dropId: string, updates: Partial<DropListing>) => void;
  removeDrop: (dropId: string) => void;
  setCollection: (tokens: DropOwnershipToken[]) => void;
  addToCollection: (token: DropOwnershipToken) => void;
  updateCollectionToken: (tokenId: string, updates: Partial<DropOwnershipToken>) => void;
  removeFromCollection: (tokenId: string) => void;
  setCollectionStats: (stats: CollectionStats | null) => void;
  setOwnershipToken: (tokenId: string, token: DropOwnershipToken) => void;
  setTransferHistory: (tokenId: string, transfers: TransferRecord[]) => void;
  setActivity: (activities: ActivityRecord[]) => void;
  addActivity: (activity: ActivityRecord) => void;
  setAnalytics: (listingId: string, analytics: CollectionAnalytics) => void;
  setRarityRankings: (listingId: string, rankings: RarityScore[]) => void;
  setFloorPrice: (listingId: string, price: number | null) => void;
  setMetadata: (tokenId: string, metadata: DropERC721Metadata) => void;
  setSecondaryListings: (listings: SecondaryListing[]) => void;
  addSecondaryListing: (listing: SecondaryListing) => void;
  updateSecondaryListing: (listingId: string, updates: Partial<SecondaryListing>) => void;
  removeSecondaryListing: (listingId: string) => void;
  setFilters: (filters: DropsFilters) => void;
  updateFilters: (updates: Partial<DropsFilters>) => void;
  setStatus: (status: DropsStatus) => void;
  setError: (error: DropsError | null) => void;
  setLastOperation: (operation: DropsOperation | null) => void;
  setLastUpdated: (date: Date | null) => void;
  
  // Loading state setters
  setLoading: (loading: boolean) => void;
  setLoadingDrops: (loading: boolean) => void;
  setLoadingCollection: (loading: boolean) => void;
  setLoadingAnalytics: (loading: boolean) => void;
  setCreating: (creating: boolean) => void;
  setPurchasing: (purchasing: boolean) => void;
  setTransferring: (transferring: boolean) => void;
  setPurchaseTarget: (listingId: string | null) => void;
  
  // Optimistic updates
  addOptimisticUpdate: (key: string, type: 'create' | 'update' | 'delete' | 'purchase' | 'transfer', data: Partial<DropListing | DropOwnershipToken>) => void;
  removeOptimisticUpdate: (key: string) => void;
  clearOptimisticUpdates: () => void;
  
  // Combined actions
  reset: () => void;
  setLoadingOperation: (operation: DropsOperation) => void;
  setSuccess: () => void;
  setFailure: (error: DropsError, operation: DropsOperation | null) => void;
}

// ============================================
// Store Type
// ============================================

export type DropsStore = DropsStoreState & DropsStoreActions;

// ============================================
// Store Subscriber
// ============================================

export type DropsStoreSubscriber = (state: DropsStoreState) => void;

// ============================================
// Store Middleware
// ============================================

export interface StoreMiddlewareContext {
  action: string;
  previousState: DropsStoreState;
  nextState: DropsStoreState;
  timestamp: Date;
}

export type StoreMiddleware = (
  context: StoreMiddlewareContext
) => void | Promise<void>;

/**
 * Middleware for store state changes
 * Can be used for logging, analytics, persistence, etc.
 */
class DropsStoreMiddlewareManager {
  private middlewares: StoreMiddleware[] = [];

  use(middleware: StoreMiddleware): () => void {
    this.middlewares.push(middleware);
    return () => {
      const index = this.middlewares.indexOf(middleware);
      if (index > -1) {
        this.middlewares.splice(index, 1);
      }
    };
  }

  async execute(
    action: string,
    previousState: DropsStoreState,
    nextState: DropsStoreState
  ): Promise<void> {
    const context: StoreMiddlewareContext = {
      action,
      previousState,
      nextState,
      timestamp: new Date(),
    };

    for (const middleware of this.middlewares) {
      try {
        await middleware(context);
      } catch (error) {
        console.error('Drops store middleware error:', error);
      }
    }
  }

  clear(): void {
    this.middlewares = [];
  }
}

// ============================================
// Drops Store Implementation
// ============================================

class DropsStoreImpl {
  private state: DropsStoreState;
  private subscribers: Set<DropsStoreSubscriber> = new Set();
  private middlewareManager: DropsStoreMiddlewareManager;

  constructor() {
    this.state = this.createInitialState();
    this.middlewareManager = new DropsStoreMiddlewareManager();
  }

  private createInitialState(): DropsStoreState {
    return {
      drops: [],
      dropsById: {},
      upcomingDrops: [],
      liveDrops: [],
      sellerDrops: {},
      collection: [],
      collectionById: {},
      collectionStats: null,
      ownershipTokens: {},
      transferHistory: {},
      activity: [],
      analytics: {},
      rarityRankings: {},
      floorPrices: {},
      metadata: {},
      secondaryListings: [],
      secondaryListingsById: {},
      filters: {
        status: 'all',
        limit: 20,
        offset: 0,
      },
      status: 'idle',
      error: null,
      lastOperation: null,
      lastUpdated: null,
      loading: false,
      loadingDrops: false,
      loadingCollection: false,
      loadingAnalytics: false,
      creating: false,
      purchasing: false,
      transferring: false,
      purchaseTarget: null,
      optimisticUpdates: {},
    };
  }
  
  private normalizeDrops(drops: DropListing[]): Record<string, DropListing> {
    const record: Record<string, DropListing> = {};
    drops.forEach(drop => {
      record[drop.id] = drop;
    });
    return record;
  }
  
  private normalizeCollection(tokens: DropOwnershipToken[]): Record<string, DropOwnershipToken> {
    const record: Record<string, DropOwnershipToken> = {};
    tokens.forEach(token => {
      record[token.id] = token;
    });
    return record;
  }

  getState(): Readonly<DropsStoreState> {
    return { ...this.state };
  }

  private async updateState(
    action: string,
    updater: (state: DropsStoreState) => DropsStoreState
  ): Promise<void> {
    const previousState = this.getState();
    this.state = updater(this.state);
    await this.middlewareManager.execute(action, previousState, this.getState());
    this.notifySubscribers();
  }

  async setDrops(drops: DropListing[]): Promise<void> {
    await this.updateState('setDrops', (state) => ({
      ...state,
      drops,
      dropsById: this.normalizeDrops(drops),
      lastUpdated: new Date(),
    }));
  }
  
  async setUpcomingDrops(drops: DropListing[]): Promise<void> {
    await this.updateState('setUpcomingDrops', (state) => ({
      ...state,
      upcomingDrops: drops,
      lastUpdated: new Date(),
    }));
  }

  async setLiveDrops(drops: DropListing[]): Promise<void> {
    await this.updateState('setLiveDrops', (state) => ({
      ...state,
      liveDrops: drops,
      lastUpdated: new Date(),
    }));
  }

  async setSellerDrops(sellerId: string, drops: DropListing[]): Promise<void> {
    await this.updateState('setSellerDrops', (state) => ({
      ...state,
      sellerDrops: {
        ...state.sellerDrops,
        [sellerId]: drops,
      },
      lastUpdated: new Date(),
    }));
  }

  async addDrop(drop: DropListing): Promise<void> {
    await this.updateState('addDrop', (state) => {
      const updatedDrops = [...state.drops, drop];
      const updatedRecord = { ...state.dropsById, [drop.id]: drop };
      return {
        ...state,
        drops: updatedDrops,
        dropsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }
  
  async updateDrop(dropId: string, updates: Partial<DropListing>): Promise<void> {
    await this.updateState('updateDrop', (state) => {
      const existing = state.dropsById[dropId];
      if (!existing) {
        return state;
      }
      
      const updated = { ...existing, ...updates };
      const updatedDrops = state.drops.map(d => d.id === dropId ? updated : d);
      const updatedRecord = { ...state.dropsById, [dropId]: updated };
      
      return {
        ...state,
        drops: updatedDrops,
        dropsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }
  
  async removeDrop(dropId: string): Promise<void> {
    await this.updateState('removeDrop', (state) => {
      const updatedDrops = state.drops.filter(d => d.id !== dropId);
      const { [dropId]: _removed, ...updatedRecord } = state.dropsById;
      
      return {
        ...state,
        drops: updatedDrops,
        dropsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }

  async setCollection(tokens: DropOwnershipToken[]): Promise<void> {
    await this.updateState('setCollection', (state) => ({
      ...state,
      collection: tokens,
      collectionById: this.normalizeCollection(tokens),
      lastUpdated: new Date(),
    }));
  }

  async addToCollection(token: DropOwnershipToken): Promise<void> {
    await this.updateState('addToCollection', (state) => {
      const updatedCollection = [...state.collection, token];
      const updatedRecord = { ...state.collectionById, [token.id]: token };
      return {
        ...state,
        collection: updatedCollection,
        collectionById: updatedRecord,
        ownershipTokens: { ...state.ownershipTokens, [token.id]: token },
        lastUpdated: new Date(),
      };
    });
  }

  async updateCollectionToken(tokenId: string, updates: Partial<DropOwnershipToken>): Promise<void> {
    await this.updateState('updateCollectionToken', (state) => {
      const existing = state.collectionById[tokenId];
      if (!existing) {
        return state;
      }
      
      const updated = { ...existing, ...updates };
      const updatedCollection = state.collection.map(t => t.id === tokenId ? updated : t);
      const updatedRecord = { ...state.collectionById, [tokenId]: updated };
      const updatedOwnership = { ...state.ownershipTokens, [tokenId]: updated };
      
      return {
        ...state,
        collection: updatedCollection,
        collectionById: updatedRecord,
        ownershipTokens: updatedOwnership,
        lastUpdated: new Date(),
      };
    });
  }

  async removeFromCollection(tokenId: string): Promise<void> {
    await this.updateState('removeFromCollection', (state) => {
      const updatedCollection = state.collection.filter(t => t.id !== tokenId);
      const { [tokenId]: _removed, ...updatedRecord } = state.collectionById;
      const { [tokenId]: _removedOwnership, ...updatedOwnership } = state.ownershipTokens;
      
      return {
        ...state,
        collection: updatedCollection,
        collectionById: updatedRecord,
        ownershipTokens: updatedOwnership,
        lastUpdated: new Date(),
      };
    });
  }

  async setCollectionStats(stats: CollectionStats | null): Promise<void> {
    await this.updateState('setCollectionStats', (state) => ({
      ...state,
      collectionStats: stats,
    }));
  }

  async setOwnershipToken(tokenId: string, token: DropOwnershipToken): Promise<void> {
    await this.updateState('setOwnershipToken', (state) => ({
      ...state,
      ownershipTokens: {
        ...state.ownershipTokens,
        [tokenId]: token,
      },
    }));
  }

  async setTransferHistory(tokenId: string, transfers: TransferRecord[]): Promise<void> {
    await this.updateState('setTransferHistory', (state) => ({
      ...state,
      transferHistory: {
        ...state.transferHistory,
        [tokenId]: transfers,
      },
    }));
  }

  async setActivity(activities: ActivityRecord[]): Promise<void> {
    await this.updateState('setActivity', (state) => ({
      ...state,
      activity: activities,
    }));
  }

  async addActivity(activity: ActivityRecord): Promise<void> {
    await this.updateState('addActivity', (state) => ({
      ...state,
      activity: [activity, ...state.activity],
    }));
  }

  async setAnalytics(listingId: string, analytics: CollectionAnalytics): Promise<void> {
    await this.updateState('setAnalytics', (state) => ({
      ...state,
      analytics: {
        ...state.analytics,
        [listingId]: analytics,
      },
    }));
  }

  async setRarityRankings(listingId: string, rankings: RarityScore[]): Promise<void> {
    await this.updateState('setRarityRankings', (state) => ({
      ...state,
      rarityRankings: {
        ...state.rarityRankings,
        [listingId]: rankings,
      },
    }));
  }

  async setFloorPrice(listingId: string, price: number | null): Promise<void> {
    await this.updateState('setFloorPrice', (state) => ({
      ...state,
      floorPrices: {
        ...state.floorPrices,
        [listingId]: price,
      },
    }));
  }

  async setMetadata(tokenId: string, metadata: DropERC721Metadata): Promise<void> {
    await this.updateState('setMetadata', (state) => ({
      ...state,
      metadata: {
        ...state.metadata,
        [tokenId]: metadata,
      },
    }));
  }

  async setSecondaryListings(listings: SecondaryListing[]): Promise<void> {
    await this.updateState('setSecondaryListings', (state) => {
      const record: Record<string, SecondaryListing> = {};
      listings.forEach(listing => {
        record[listing.id] = listing;
      });
      return {
        ...state,
        secondaryListings: listings,
        secondaryListingsById: record,
      };
    });
  }

  async addSecondaryListing(listing: SecondaryListing): Promise<void> {
    await this.updateState('addSecondaryListing', (state) => {
      const updatedListings = [...state.secondaryListings, listing];
      const updatedRecord = { ...state.secondaryListingsById, [listing.id]: listing };
      return {
        ...state,
        secondaryListings: updatedListings,
        secondaryListingsById: updatedRecord,
      };
    });
  }

  async updateSecondaryListing(listingId: string, updates: Partial<SecondaryListing>): Promise<void> {
    await this.updateState('updateSecondaryListing', (state) => {
      const existing = state.secondaryListingsById[listingId];
      if (!existing) {
        return state;
      }
      
      const updated = { ...existing, ...updates };
      const updatedListings = state.secondaryListings.map(l => l.id === listingId ? updated : l);
      const updatedRecord = { ...state.secondaryListingsById, [listingId]: updated };
      
      return {
        ...state,
        secondaryListings: updatedListings,
        secondaryListingsById: updatedRecord,
      };
    });
  }

  async removeSecondaryListing(listingId: string): Promise<void> {
    await this.updateState('removeSecondaryListing', (state) => {
      const updatedListings = state.secondaryListings.filter(l => l.id !== listingId);
      const { [listingId]: _removed, ...updatedRecord } = state.secondaryListingsById;
      
      return {
        ...state,
        secondaryListings: updatedListings,
        secondaryListingsById: updatedRecord,
      };
    });
  }

  async setFilters(filters: DropsFilters): Promise<void> {
    await this.updateState('setFilters', (state) => ({
      ...state,
      filters,
    }));
  }

  async updateFilters(updates: Partial<DropsFilters>): Promise<void> {
    await this.updateState('updateFilters', (state) => ({
      ...state,
      filters: {
        ...state.filters,
        ...updates,
      },
    }));
  }

  async setStatus(status: DropsStatus): Promise<void> {
    await this.updateState('setStatus', (state) => ({
      ...state,
      status,
    }));
  }

  async setError(error: DropsError | null): Promise<void> {
    await this.updateState('setError', (state) => ({
      ...state,
      error,
    }));
  }

  async setLastOperation(operation: DropsOperation | null): Promise<void> {
    await this.updateState('setLastOperation', (state) => ({
      ...state,
      lastOperation: operation,
    }));
  }

  async setLastUpdated(date: Date | null): Promise<void> {
    await this.updateState('setLastUpdated', (state) => ({
      ...state,
      lastUpdated: date,
    }));
  }

  async setLoading(loading: boolean): Promise<void> {
    await this.updateState('setLoading', (state) => ({
      ...state,
      loading,
      status: loading ? 'loading' : state.status === 'loading' ? 'idle' : state.status,
    }));
  }

  async setLoadingDrops(loading: boolean): Promise<void> {
    await this.updateState('setLoadingDrops', (state) => ({
      ...state,
      loadingDrops: loading,
      status: loading ? 'loading_drops' : state.status === 'loading_drops' ? 'idle' : state.status,
    }));
  }

  async setLoadingCollection(loading: boolean): Promise<void> {
    await this.updateState('setLoadingCollection', (state) => ({
      ...state,
      loadingCollection: loading,
      status: loading ? 'loading_collection' : state.status === 'loading_collection' ? 'idle' : state.status,
    }));
  }

  async setLoadingAnalytics(loading: boolean): Promise<void> {
    await this.updateState('setLoadingAnalytics', (state) => ({
      ...state,
      loadingAnalytics: loading,
      status: loading ? 'loading_analytics' : state.status === 'loading_analytics' ? 'idle' : state.status,
    }));
  }

  async setCreating(creating: boolean): Promise<void> {
    await this.updateState('setCreating', (state) => ({
      ...state,
      creating,
      status: creating ? 'creating' : state.status === 'creating' ? 'idle' : state.status,
    }));
  }

  async setPurchasing(purchasing: boolean): Promise<void> {
    await this.updateState('setPurchasing', (state) => ({
      ...state,
      purchasing,
      status: purchasing ? 'purchasing' : state.status === 'purchasing' ? 'idle' : state.status,
    }));
  }

  async setTransferring(transferring: boolean): Promise<void> {
    await this.updateState('setTransferring', (state) => ({
      ...state,
      transferring,
      status: transferring ? 'transferring' : state.status === 'transferring' ? 'idle' : state.status,
    }));
  }

  async setPurchaseTarget(listingId: string | null): Promise<void> {
    await this.updateState('setPurchaseTarget', (state) => ({
      ...state,
      purchaseTarget: listingId,
    }));
  }
  
  async addOptimisticUpdate(
    key: string,
    type: 'create' | 'update' | 'delete' | 'purchase' | 'transfer',
    data: Partial<DropListing | DropOwnershipToken>
  ): Promise<void> {
    await this.updateState('addOptimisticUpdate', (state) => ({
      ...state,
      optimisticUpdates: {
        ...state.optimisticUpdates,
        [key]: {
          type,
          data,
          timestamp: new Date(),
        },
      },
    }));
  }
  
  async removeOptimisticUpdate(key: string): Promise<void> {
    await this.updateState('removeOptimisticUpdate', (state) => {
      const { [key]: _removed, ...updatedOptimistic } = state.optimisticUpdates;
      return {
        ...state,
        optimisticUpdates: updatedOptimistic,
      };
    });
  }
  
  async clearOptimisticUpdates(): Promise<void> {
    await this.updateState('clearOptimisticUpdates', (state) => ({
      ...state,
      optimisticUpdates: {},
    }));
  }

  async reset(): Promise<void> {
    const previousState = this.getState();
    this.state = this.createInitialState();
    await this.middlewareManager.execute('reset', previousState, this.getState());
    this.notifySubscribers();
  }

  async setLoadingOperation(operation: DropsOperation): Promise<void> {
    await this.updateState('setLoadingOperation', (state) => ({
      ...state,
      status: this.mapOperationToStatus(operation),
      error: null,
      lastOperation: operation,
    }));
  }

  async setSuccess(): Promise<void> {
    await this.updateState('setSuccess', (state) => ({
      ...state,
      status: 'success',
      error: null,
      lastUpdated: new Date(),
    }));
  }

  async setFailure(error: DropsError, operation: DropsOperation | null): Promise<void> {
    await this.updateState('setFailure', (state) => ({
      ...state,
      status: 'error',
      error,
      lastOperation: operation,
    }));
  }

  private mapOperationToStatus(operation: DropsOperation): DropsStatus {
    switch (operation) {
      case 'load_drops':
      case 'load_upcoming_drops':
      case 'load_live_drops':
      case 'load_seller_drops':
        return 'loading_drops';
      case 'load_collection':
      case 'load_ownership_token':
      case 'load_drop_tokens':
        return 'loading_collection';
      case 'load_analytics':
      case 'load_rarity_rankings':
      case 'load_floor_price':
        return 'loading_analytics';
      case 'create_drop':
        return 'creating';
      case 'purchase_drop':
      case 'purchase_secondary_listing':
        return 'purchasing';
      case 'transfer_token':
        return 'transferring';
      default:
        return 'loading';
    }
  }

  subscribe(subscriber: DropsStoreSubscriber): () => void {
    this.subscribers.add(subscriber);
    subscriber(this.getState());
    return () => {
      this.subscribers.delete(subscriber);
    };
  }

  private notifySubscribers(): void {
    const state = this.getState();
    this.subscribers.forEach(subscriber => {
      try {
        subscriber(state);
      } catch (error) {
        console.error('Error in drops store subscriber:', error);
      }
    });
  }

  getActions(): DropsStoreActions {
    return {
      setDrops: (drops) => { this.setDrops(drops).catch(err => console.error('setDrops error:', err)); },
      setUpcomingDrops: (drops) => { this.setUpcomingDrops(drops).catch(err => console.error('setUpcomingDrops error:', err)); },
      setLiveDrops: (drops) => { this.setLiveDrops(drops).catch(err => console.error('setLiveDrops error:', err)); },
      setSellerDrops: (sellerId, drops) => { this.setSellerDrops(sellerId, drops).catch(err => console.error('setSellerDrops error:', err)); },
      addDrop: (drop) => { this.addDrop(drop).catch(err => console.error('addDrop error:', err)); },
      updateDrop: (dropId, updates) => { this.updateDrop(dropId, updates).catch(err => console.error('updateDrop error:', err)); },
      removeDrop: (dropId) => { this.removeDrop(dropId).catch(err => console.error('removeDrop error:', err)); },
      setCollection: (tokens) => { this.setCollection(tokens).catch(err => console.error('setCollection error:', err)); },
      addToCollection: (token) => { this.addToCollection(token).catch(err => console.error('addToCollection error:', err)); },
      updateCollectionToken: (tokenId, updates) => { this.updateCollectionToken(tokenId, updates).catch(err => console.error('updateCollectionToken error:', err)); },
      removeFromCollection: (tokenId) => { this.removeFromCollection(tokenId).catch(err => console.error('removeFromCollection error:', err)); },
      setCollectionStats: (stats) => { this.setCollectionStats(stats).catch(err => console.error('setCollectionStats error:', err)); },
      setOwnershipToken: (tokenId, token) => { this.setOwnershipToken(tokenId, token).catch(err => console.error('setOwnershipToken error:', err)); },
      setTransferHistory: (tokenId, transfers) => { this.setTransferHistory(tokenId, transfers).catch(err => console.error('setTransferHistory error:', err)); },
      setActivity: (activities) => { this.setActivity(activities).catch(err => console.error('setActivity error:', err)); },
      addActivity: (activity) => { this.addActivity(activity).catch(err => console.error('addActivity error:', err)); },
      setAnalytics: (listingId, analytics) => { this.setAnalytics(listingId, analytics).catch(err => console.error('setAnalytics error:', err)); },
      setRarityRankings: (listingId, rankings) => { this.setRarityRankings(listingId, rankings).catch(err => console.error('setRarityRankings error:', err)); },
      setFloorPrice: (listingId, price) => { this.setFloorPrice(listingId, price).catch(err => console.error('setFloorPrice error:', err)); },
      setMetadata: (tokenId, metadata) => { this.setMetadata(tokenId, metadata).catch(err => console.error('setMetadata error:', err)); },
      setSecondaryListings: (listings) => { this.setSecondaryListings(listings).catch(err => console.error('setSecondaryListings error:', err)); },
      addSecondaryListing: (listing) => { this.addSecondaryListing(listing).catch(err => console.error('addSecondaryListing error:', err)); },
      updateSecondaryListing: (listingId, updates) => { this.updateSecondaryListing(listingId, updates).catch(err => console.error('updateSecondaryListing error:', err)); },
      removeSecondaryListing: (listingId) => { this.removeSecondaryListing(listingId).catch(err => console.error('removeSecondaryListing error:', err)); },
      setFilters: (filters) => { this.setFilters(filters).catch(err => console.error('setFilters error:', err)); },
      updateFilters: (updates) => { this.updateFilters(updates).catch(err => console.error('updateFilters error:', err)); },
      setStatus: (status) => { this.setStatus(status).catch(err => console.error('setStatus error:', err)); },
      setError: (error) => { this.setError(error).catch(err => console.error('setError error:', err)); },
      setLastOperation: (operation) => { this.setLastOperation(operation).catch(err => console.error('setLastOperation error:', err)); },
      setLastUpdated: (date) => { this.setLastUpdated(date).catch(err => console.error('setLastUpdated error:', err)); },
      setLoading: (loading) => { this.setLoading(loading).catch(err => console.error('setLoading error:', err)); },
      setLoadingDrops: (loading) => { this.setLoadingDrops(loading).catch(err => console.error('setLoadingDrops error:', err)); },
      setLoadingCollection: (loading) => { this.setLoadingCollection(loading).catch(err => console.error('setLoadingCollection error:', err)); },
      setLoadingAnalytics: (loading) => { this.setLoadingAnalytics(loading).catch(err => console.error('setLoadingAnalytics error:', err)); },
      setCreating: (creating) => { this.setCreating(creating).catch(err => console.error('setCreating error:', err)); },
      setPurchasing: (purchasing) => { this.setPurchasing(purchasing).catch(err => console.error('setPurchasing error:', err)); },
      setTransferring: (transferring) => { this.setTransferring(transferring).catch(err => console.error('setTransferring error:', err)); },
      setPurchaseTarget: (listingId) => { this.setPurchaseTarget(listingId).catch(err => console.error('setPurchaseTarget error:', err)); },
      addOptimisticUpdate: (key, type, data) => { this.addOptimisticUpdate(key, type, data).catch(err => console.error('addOptimisticUpdate error:', err)); },
      removeOptimisticUpdate: (key) => { this.removeOptimisticUpdate(key).catch(err => console.error('removeOptimisticUpdate error:', err)); },
      clearOptimisticUpdates: () => { this.clearOptimisticUpdates().catch(err => console.error('clearOptimisticUpdates error:', err)); },
      reset: () => { this.reset().catch(err => console.error('reset error:', err)); },
      setLoadingOperation: (operation) => { this.setLoadingOperation(operation).catch(err => console.error('setLoadingOperation error:', err)); },
      setSuccess: () => { this.setSuccess().catch(err => console.error('setSuccess error:', err)); },
      setFailure: (error, operation) => { this.setFailure(error, operation).catch(err => console.error('setFailure error:', err)); },
    };
  }

  useMiddleware(middleware: StoreMiddleware): () => void {
    return this.middlewareManager.use(middleware);
  }

  clearMiddlewares(): void {
    this.middlewareManager.clear();
  }

  getStore(): DropsStore {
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
 * Global drops store instance
 * Single source of truth for drops state
 */
export const dropsStore = new DropsStoreImpl();

// ============================================
// Store Helper Functions
// ============================================

export const getDropsStoreState = (): Readonly<DropsStoreState> => {
  return dropsStore.getState();
};

export const getDropsStoreActions = (): DropsStoreActions => {
  return dropsStore.getActions();
};

export const getDropsStore = (): DropsStore => {
  return dropsStore.getStore();
};

export const subscribeToDropsStore = (
  subscriber: DropsStoreSubscriber
): (() => void) => {
  return dropsStore.subscribe(subscriber);
};

