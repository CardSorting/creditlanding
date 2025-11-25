/**
 * Cart Store - Centralized State Management
 * 
 * Single source of truth for cart state across the application.
 * Implements a centralized store pattern with immutable updates.
 * 
 * Industry Best Practices:
 * - Single source of truth
 * - Immutable state updates
 * - Type-safe state management
 * - Subscriber pattern for reactivity
 * - Clear state transitions
 * - Centralized action dispatchers
 * - LocalStorage persistence
 */

import { CartError } from './errors';
import type {
  CartItem,
  CartStatus,
  CartOperation,
  CartState,
} from './types';

// ============================================
// Store State Interface
// ============================================

export type CartStoreState = CartState;

// ============================================
// Store Actions
// ============================================

export interface CartStoreActions {
  // State setters
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  updateItem: (itemId: string, updates: Partial<CartItem>) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  
  // Status setters
  setStatus: (status: CartStatus) => void;
  setError: (error: CartError | null) => void;
  setLastOperation: (operation: CartOperation | null) => void;
  setLastUpdated: (date: Date | null) => void;
  setSyncing: (syncing: boolean) => void;
  setSyncedAt: (date: Date | null) => void;
  
  // Combined actions
  reset: () => void;
  setLoading: (operation: CartOperation) => void;
  setSuccess: () => void;
  setFailure: (error: CartError, operation: CartOperation | null) => void;
}

// ============================================
// Store Type
// ============================================

export type CartStore = CartStoreState & CartStoreActions;

// ============================================
// Store Subscriber
// ============================================

export type CartStoreSubscriber = (state: CartStoreState) => void;

// ============================================
// Store Middleware
// ============================================

export interface CartStoreMiddlewareContext {
  action: string;
  previousState: CartStoreState;
  nextState: CartStoreState;
  timestamp: Date;
}

export type CartStoreMiddleware = (
  context: CartStoreMiddlewareContext
) => void | Promise<void>;

/**
 * Middleware for store state changes
 * Can be used for logging, analytics, persistence, etc.
 */
class CartStoreMiddlewareManager {
  private middlewares: CartStoreMiddleware[] = [];

  /**
   * Add middleware to the store
   */
  use(middleware: CartStoreMiddleware): () => void {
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
    previousState: CartStoreState,
    nextState: CartStoreState
  ): Promise<void> {
    const context: CartStoreMiddlewareContext = {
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
        console.error('Cart store middleware error:', error);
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
// LocalStorage Persistence Middleware
// ============================================

const CART_STORAGE_KEY = 'cart_items';

/**
 * Check localStorage size before saving
 */
function checkLocalStorageSize(data: string): { canSave: boolean; size: number; error?: string } {
  const size = new Blob([data]).size;
  const maxSize = 5 * 1024 * 1024; // 5MB limit (conservative)
  
  if (size > maxSize) {
    return {
      canSave: false,
      size,
      error: `Cart data too large: ${(size / 1024 / 1024).toFixed(2)}MB exceeds ${(maxSize / 1024 / 1024).toFixed(2)}MB limit`,
    };
  }
  
  return { canSave: true, size };
}

/**
 * LocalStorage persistence middleware
 * Saves cart items to localStorage on every state change
 */
const localStorageMiddleware: CartStoreMiddleware = async (context) => {
  // Only persist if items changed and we're in a browser environment
  if ((context.action === 'setItems' || 
      context.action === 'addItem' || 
      context.action === 'updateItem' || 
      context.action === 'removeItem' || 
      context.action === 'clearCart') &&
      typeof window !== 'undefined' && window.localStorage) {
    try {
      const items = context.nextState.items;
      
      // Convert Date objects to ISO strings for serialization
      const serializableItems = items.map(item => ({
        ...item,
        addedAt: item.addedAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      }));
      
      const serialized = JSON.stringify(serializableItems);
      
      // Check size before saving
      const sizeCheck = checkLocalStorageSize(serialized);
      if (!sizeCheck.canSave) {
        console.error('Cart too large to save:', sizeCheck.error);
        // Try to save a truncated version or clear old items
        throw new Error(sizeCheck.error);
      }
      
      localStorage.setItem(CART_STORAGE_KEY, serialized);
    } catch (error) {
      // Handle localStorage errors gracefully (quota exceeded, etc.)
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.error('localStorage quota exceeded, cart may not be saved:', error);
        // Could implement cart compression or item limit here
      } else {
        console.warn('Failed to save cart to localStorage:', error);
      }
    }
  }
};

/**
 * Type for cart item from storage (with string dates)
 */
type CartItemFromStorage = Omit<CartItem, 'addedAt' | 'updatedAt'> & { addedAt: string; updatedAt: string };

/**
 * Validate cart item structure
 */
function validateCartItem(item: unknown): item is CartItemFromStorage {
  if (!item || typeof item !== 'object') return false;
  
  const obj = item as Record<string, unknown>;
  
  if (!obj.id || typeof obj.id !== 'string') return false;
  if (!obj.type || typeof obj.type !== 'string' || !['card_listing', 'avatar_listing', 'drop_listing', 'design_set'].includes(obj.type)) return false;
  if (!obj.itemId || typeof obj.itemId !== 'string') return false;
  if (typeof obj.quantity !== 'number' || obj.quantity < 1) return false;
  if (!obj.metadata || typeof obj.metadata !== 'object') return false;
  if (!obj.addedAt || typeof obj.addedAt !== 'string') return false;
  if (!obj.updatedAt || typeof obj.updatedAt !== 'string') return false;
  
  // Validate date strings
  const addedDate = new Date(obj.addedAt);
  const updatedDate = new Date(obj.updatedAt);
  if (isNaN(addedDate.getTime()) || isNaN(updatedDate.getTime())) return false;
  
  return true;
}

/**
 * Load cart from localStorage with validation and recovery
 */
function loadCartFromStorage(): CartItem[] {
  // Check if we're in a browser environment before accessing localStorage
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) {
      return [];
    }
    
    let parsed: unknown;
    try {
      parsed = JSON.parse(stored);
    } catch (parseError) {
      console.error('Failed to parse cart from localStorage, clearing corrupted data:', parseError);
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // Ignore errors when clearing in SSR
      }
      return [];
    }
    
    if (!Array.isArray(parsed)) {
      console.error('Cart data is not an array, clearing:', parsed);
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // Ignore errors when clearing in SSR
      }
      return [];
    }
    
    // Validate and filter valid items
    const validItems: CartItemFromStorage[] = [];
    const invalidItems: unknown[] = [];
    
    for (const item of parsed) {
      if (validateCartItem(item)) {
        validItems.push(item);
      } else {
        invalidItems.push(item);
      }
    }
    
    if (invalidItems.length > 0) {
      console.warn(`Filtered out ${invalidItems.length} invalid cart items:`, invalidItems);
    }
    
    // Convert ISO strings back to Date objects with validation
    const items: CartItem[] = [];
    for (const item of validItems) {
      try {
        const addedAt = new Date(item.addedAt);
        const updatedAt = new Date(item.updatedAt);
        
        if (isNaN(addedAt.getTime()) || isNaN(updatedAt.getTime())) {
          console.warn('Invalid date in cart item, using current date:', item.id);
          items.push({
            ...item,
            addedAt: new Date(),
            updatedAt: new Date(),
          } as CartItem);
        } else {
          items.push({
            ...item,
            addedAt,
            updatedAt,
          } as CartItem);
        }
      } catch (dateError) {
        console.warn('Error parsing dates for cart item:', item.id, dateError);
        // Use current date as fallback
        items.push({
          ...item,
          addedAt: new Date(),
          updatedAt: new Date(),
        } as CartItem);
      }
    }
    
    return items;
  } catch (error) {
    console.error('Failed to load cart from localStorage:', error);
    // Attempt to clear corrupted data (only in browser)
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch (clearError) {
        console.error('Failed to clear corrupted cart data:', clearError);
      }
    }
    return [];
  }
}

// ============================================
// Cart Store Implementation
// ============================================

class CartStoreImpl {
  private state: CartStoreState;
  private subscribers: Set<CartStoreSubscriber> = new Set();
  private middlewareManager: CartStoreMiddlewareManager;
  private updateQueue: Promise<void> = Promise.resolve();
  private isUpdating: boolean = false;

  constructor() {
    this.state = this.createInitialState();
    this.middlewareManager = new CartStoreMiddlewareManager();
    
    // Add localStorage persistence middleware
    this.middlewareManager.use(localStorageMiddleware);
    
    // Load cart from localStorage on initialization
    this.loadFromStorage();
  }

  /**
   * Create initial state
   */
  private createInitialState(): CartStoreState {
    return {
      items: [],
      itemsById: {},
      status: 'idle',
      error: null,
      lastOperation: null,
      lastUpdated: null,
      syncing: false,
      syncedAt: null,
    };
  }
  
  /**
   * Normalize items array to Record (object)
   */
  private normalizeItems(items: CartItem[]): Record<string, CartItem> {
    const record: Record<string, CartItem> = {};
    items.forEach(item => {
      record[item.id] = item;
    });
    return record;
  }

  /**
   * Load cart from localStorage
   */
  private loadFromStorage(): void {
    const items = loadCartFromStorage();
    if (items.length > 0) {
      this.state = {
        ...this.state,
        items,
        itemsById: this.normalizeItems(items),
        lastUpdated: new Date(),
      };
    }
  }

  /**
   * Get current state (immutable)
   */
  getState(): Readonly<CartStoreState> {
    return { ...this.state };
  }

  /**
   * Helper to update state and notify subscribers
   * Uses operation queue to prevent race conditions
   */
  private async updateState(
    action: string,
    updater: (state: CartStoreState) => CartStoreState
  ): Promise<void> {
    // Queue operations to prevent race conditions
    this.updateQueue = this.updateQueue.then(async () => {
      if (this.isUpdating) {
        // Wait for current update to complete
        await new Promise(resolve => setTimeout(resolve, 0));
      }
      
      this.isUpdating = true;
      try {
        const previousState = this.getState();
        this.state = updater(this.state);
        await this.middlewareManager.execute(action, previousState, this.getState());
        this.notifySubscribers();
      } finally {
        this.isUpdating = false;
      }
    });
    
    return this.updateQueue;
  }

  /**
   * Set items (replaces all items)
   */
  async setItems(items: CartItem[]): Promise<void> {
    await this.updateState('setItems', (state: CartStoreState): CartStoreState => ({
      ...state,
      items,
      itemsById: this.normalizeItems(items),
      lastUpdated: new Date(),
    }));
  }
  
  /**
   * Add a single item (adds to existing items)
   */
  async addItem(item: CartItem): Promise<void> {
    await this.updateState('addItem', (state: CartStoreState): CartStoreState => {
      // Check if item with same type and itemId already exists
      const existingIndex = state.items.findIndex(
        i => i.type === item.type && i.itemId === item.itemId
      );
      
      if (existingIndex >= 0) {
        // Update quantity of existing item
        const existing = state.items[existingIndex];
        const updated = {
          ...existing,
          quantity: existing.quantity + item.quantity,
          updatedAt: new Date(),
        };
        const updatedItems = [...state.items];
        updatedItems[existingIndex] = updated;
        return {
          ...state,
          items: updatedItems,
          itemsById: { ...state.itemsById, [updated.id]: updated },
          lastUpdated: new Date(),
        };
      }
      
      // Add new item
      const updatedItems = [...state.items, item];
      const updatedRecord = { ...state.itemsById, [item.id]: item };
      return {
        ...state,
        items: updatedItems,
        itemsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }
  
  /**
   * Update an existing item
   */
  async updateItem(itemId: string, updates: Partial<CartItem>): Promise<void> {
    await this.updateState('updateItem', (state: CartStoreState): CartStoreState => {
      const existing = state.itemsById[itemId];
      if (!existing) {
        return state; // No-op if item doesn't exist
      }
      
      const updated: CartItem = { 
        ...existing, 
        ...updates,
        updatedAt: new Date(),
      } as CartItem;
      const updatedItems = state.items.map(i => i.id === itemId ? updated : i);
      const updatedRecord = { ...state.itemsById, [itemId]: updated };
      
      return {
        ...state,
        items: updatedItems,
        itemsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }
  
  /**
   * Remove an item
   */
  async removeItem(itemId: string): Promise<void> {
    await this.updateState('removeItem', (state: CartStoreState): CartStoreState => {
      const updatedItems = state.items.filter(i => i.id !== itemId);
      const { [itemId]: _removed, ...updatedRecord } = state.itemsById;
      
      return {
        ...state,
        items: updatedItems,
        itemsById: updatedRecord,
        lastUpdated: new Date(),
      };
    });
  }

  /**
   * Clear all items
   */
  async clearCart(): Promise<void> {
    await this.updateState('clearCart', (state: CartStoreState): CartStoreState => ({
      ...state,
      items: [],
      itemsById: {},
      lastUpdated: new Date(),
    }));
  }

  /**
   * Set status
   */
  async setStatus(status: CartStatus): Promise<void> {
    await this.updateState('setStatus', (state: CartStoreState): CartStoreState => ({
      ...state,
      status,
    }));
  }

  /**
   * Set error
   */
  async setError(error: CartError | null): Promise<void> {
    await this.updateState('setError', (state: CartStoreState): CartStoreState => ({
      ...state,
      error,
    }));
  }

  /**
   * Set last operation
   */
  async setLastOperation(operation: CartOperation | null): Promise<void> {
    await this.updateState('setLastOperation', (state: CartStoreState): CartStoreState => ({
      ...state,
      lastOperation: operation,
    }));
  }

  /**
   * Set last updated timestamp
   */
  async setLastUpdated(date: Date | null): Promise<void> {
    await this.updateState('setLastUpdated', (state: CartStoreState): CartStoreState => ({
      ...state,
      lastUpdated: date,
    }));
  }

  /**
   * Set syncing state
   */
  async setSyncing(syncing: boolean): Promise<void> {
    await this.updateState('setSyncing', (state: CartStoreState): CartStoreState => ({
      ...state,
      syncing,
    }));
  }

  /**
   * Set synced at timestamp
   */
  async setSyncedAt(date: Date | null): Promise<void> {
    await this.updateState('setSyncedAt', (state: CartStoreState): CartStoreState => ({
      ...state,
      syncedAt: date,
    }));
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
  async setLoading(operation: CartOperation): Promise<void> {
    await this.updateState('setLoading', (state: CartStoreState): CartStoreState => ({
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
    await this.updateState('setSuccess', (state: CartStoreState): CartStoreState => ({
      ...state,
      status: 'success',
      error: null,
      lastUpdated: new Date(),
    }));
  }

  /**
   * Set failure state with error
   */
  async setFailure(error: CartError, operation: CartOperation | null): Promise<void> {
    await this.updateState('setFailure', (state: CartStoreState): CartStoreState => ({
      ...state,
      status: 'error',
      error,
      lastOperation: operation,
    }));
  }

  /**
   * Map operation to status
   */
  private mapOperationToStatus(operation: CartOperation): CartStatus {
    switch (operation) {
      case 'add_item':
        return 'adding';
      case 'remove_item':
        return 'removing';
      case 'update_item':
        return 'updating';
      case 'load_cart':
        return 'loading';
      case 'sync_cart':
        return 'syncing';
      case 'checkout_cart':
        return 'checking_out';
      default:
        return 'loading';
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(subscriber: CartStoreSubscriber): () => void {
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
        console.error('Error in cart store subscriber:', error);
      }
    });
  }

  /**
   * Get actions interface
   */
  getActions(): CartStoreActions {
    // Wrap async actions to maintain synchronous interface
    return {
      setItems: (items: CartItem[]) => {
        this.setItems(items).catch(err => console.error('setItems error:', err));
      },
      addItem: (item: CartItem) => {
        this.addItem(item).catch(err => console.error('addItem error:', err));
      },
      updateItem: (itemId: string, updates: Partial<CartItem>) => {
        this.updateItem(itemId, updates).catch(err => console.error('updateItem error:', err));
      },
      removeItem: (itemId: string) => {
        this.removeItem(itemId).catch(err => console.error('removeItem error:', err));
      },
      clearCart: () => {
        this.clearCart().catch(err => console.error('clearCart error:', err));
      },
      setStatus: (status: CartStatus) => {
        this.setStatus(status).catch(err => console.error('setStatus error:', err));
      },
      setError: (error: CartError | null) => {
        this.setError(error).catch(err => console.error('setError error:', err));
      },
      setLastOperation: (operation: CartOperation | null) => {
        this.setLastOperation(operation).catch(err => console.error('setLastOperation error:', err));
      },
      setLastUpdated: (date: Date | null) => {
        this.setLastUpdated(date).catch(err => console.error('setLastUpdated error:', err));
      },
      setSyncing: (syncing: boolean) => {
        this.setSyncing(syncing).catch(err => console.error('setSyncing error:', err));
      },
      setSyncedAt: (date: Date | null) => {
        this.setSyncedAt(date).catch(err => console.error('setSyncedAt error:', err));
      },
      reset: () => {
        this.reset().catch(err => console.error('reset error:', err));
      },
      setLoading: (operation: CartOperation) => {
        this.setLoading(operation).catch(err => console.error('setLoading error:', err));
      },
      setSuccess: () => {
        this.setSuccess().catch(err => console.error('setSuccess error:', err));
      },
      setFailure: (error: CartError, operation: CartOperation | null) => {
        this.setFailure(error, operation).catch(err => console.error('setFailure error:', err));
      },
    };
  }

  /**
   * Add middleware to the store
   */
  useMiddleware(middleware: CartStoreMiddleware): () => void {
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
  getStore(): CartStore {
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
 * Global cart store instance
 * Single source of truth for cart state
 */
export const cartStore = new CartStoreImpl();

// ============================================
// Store Helper Functions
// ============================================

/**
 * Get current cart store state
 */
export const getCartStoreState = (): Readonly<CartStoreState> => {
  return cartStore.getState();
};

/**
 * Get cart store actions
 */
export const getCartStoreActions = (): CartStoreActions => {
  return cartStore.getActions();
};

/**
 * Get full cart store
 */
export const getCartStore = (): CartStore => {
  return cartStore.getStore();
};

/**
 * Subscribe to cart store changes
 */
export const subscribeToCartStore = (
  subscriber: CartStoreSubscriber
): (() => void) => {
  return cartStore.subscribe(subscriber);
};
