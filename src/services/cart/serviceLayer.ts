/**
 * Cart Service Layer - Production-Ready Implementation
 * 
 * Unified service layer with graceful fallback strategies.
 * Handles both client-side (localStorage) and backend scenarios seamlessly.
 * 
 * Industry Best Practices:
 * - Graceful degradation (backend → localStorage fallback)
 * - Retry logic with exponential backoff
 * - Conflict resolution strategies
 * - Idempotent operations
 * - Error recovery
 * - Single source of truth
 * - DRY principles
 */

import { apiGet, apiPost, apiPatch, apiDelete, ApiRequestOptions, ApiError } from '../../utils/api';
import { CartErrorFactory } from './errors';
import type { CartItem } from './types';

// ============================================
// Service Configuration
// ============================================

export interface ServiceConfig {
  /** Enable backend sync (default: true, falls back to localStorage if unavailable) */
  enableBackendSync: boolean;
  /** Retry configuration */
  retry: {
    maxAttempts: number;
    backoffMs: number;
  };
  /** Timeout for API calls */
  timeoutMs: number;
}

const DEFAULT_CONFIG: ServiceConfig = {
  enableBackendSync: true,
  retry: {
    maxAttempts: 3,
    backoffMs: 1000,
  },
  timeoutMs: 10000,
};

// ============================================
// Backend Availability Detection
// ============================================

interface BackendAvailabilityCache {
  available: boolean | null;
  lastCheck: number;
  consecutiveFailures: number;
}

let backendCache: BackendAvailabilityCache = {
  available: null,
  lastCheck: 0,
  consecutiveFailures: 0,
};

const BACKEND_CHECK_INTERVAL = 60000; // Base interval: 1 minute
const MAX_CHECK_INTERVAL = 300000; // Maximum interval: 5 minutes

/**
 * Check if backend is available with exponential backoff
 */
async function checkBackendAvailability(): Promise<boolean> {
  const now = Date.now();
  
  // Calculate check interval with exponential backoff
  const checkInterval = Math.min(
    BACKEND_CHECK_INTERVAL * Math.pow(2, Math.min(backendCache.consecutiveFailures, 3)),
    MAX_CHECK_INTERVAL
  );
  
  // Use cached result if recent enough
  if (backendCache.available !== null && (now - backendCache.lastCheck) < checkInterval) {
    return backendCache.available;
  }

  try {
    // Try a lightweight health check first
    await apiGet('/api/v1/health', { timeoutMs: 3000, skipAuth: true });
    backendCache = {
      available: true,
      lastCheck: now,
      consecutiveFailures: 0,
    };
    return true;
  } catch (error) {
    // If health check fails, try cart endpoint as fallback
    try {
      await apiGet('/api/v1/cart', { timeoutMs: 3000 });
      backendCache = {
        available: true,
        lastCheck: now,
        consecutiveFailures: 0,
      };
      return true;
    } catch {
      // Both checks failed
      backendCache = {
        available: false,
        lastCheck: now,
        consecutiveFailures: backendCache.consecutiveFailures + 1,
      };
      return false;
    }
  }
}

/**
 * Execute with retry and fallback
 */
async function executeWithRetry<T>(
  operation: () => Promise<T>,
  config: ServiceConfig,
  fallback?: () => Promise<T>
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= config.retry.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry on client errors (4xx)
      if (error instanceof ApiError && error.status && error.status >= 400 && error.status < 500) {
        throw error;
      }

      // If not last attempt, wait before retry
      if (attempt < config.retry.maxAttempts) {
        const backoff = config.retry.backoffMs * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, backoff));
      }
    }
  }

  // If all retries failed and fallback is available, use it
  if (fallback) {
    try {
      return await fallback();
    } catch (fallbackError) {
      // If fallback also fails, throw original error
      throw lastError || fallbackError;
    }
  }

  throw lastError || new Error('Operation failed after retries');
}

// ============================================
// LocalStorage Operations
// ============================================

const CART_STORAGE_KEY = 'cart_items';
const CART_SYNC_KEY = 'cart_sync_state';

interface SyncState {
  lastSyncedAt: string | null;
  backendAvailable: boolean;
  pendingSync: boolean;
}

function getSyncState(): SyncState {
  try {
    const stored = localStorage.getItem(CART_SYNC_KEY);
    return stored ? JSON.parse(stored) : {
      lastSyncedAt: null,
      backendAvailable: false,
      pendingSync: false,
    };
  } catch {
    return {
      lastSyncedAt: null,
      backendAvailable: false,
      pendingSync: false,
    };
  }
}

function setSyncState(state: Partial<SyncState>): void {
  try {
    const current = getSyncState();
    const updated = { ...current, ...state };
    localStorage.setItem(CART_SYNC_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn('Failed to save sync state:', error);
  }
}

function loadCartFromStorage(): CartItem[] {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    
    const items = JSON.parse(stored) as Array<Omit<CartItem, 'addedAt' | 'updatedAt'> & { 
      addedAt: string; 
      updatedAt: string;
    }>;
    
    return items.map(item => ({
      ...item,
      addedAt: new Date(item.addedAt),
      updatedAt: new Date(item.updatedAt),
    })) as CartItem[];
  } catch (error) {
    console.warn('Failed to load cart from localStorage:', error);
    return [];
  }
}

function saveCartToStorage(items: CartItem[]): void {
  try {
    const serializable = items.map(item => ({
      ...item,
      addedAt: item.addedAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serializable));
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw CartErrorFactory.storageError('Storage quota exceeded', { operation: 'save_cart' });
    }
    throw CartErrorFactory.storageError(
      error instanceof Error ? error.message : String(error),
      { operation: 'save_cart' }
    );
  }
}

// ============================================
// Backend API Operations
// ============================================

/**
 * Fetch cart from backend
 */
async function fetchCartFromBackend(options?: ApiRequestOptions): Promise<CartItem[]> {
  try {
    const response = await apiGet<CartItem[]>('/api/v1/cart', {
      ...options,
      timeoutMs: options?.timeoutMs || DEFAULT_CONFIG.timeoutMs,
    });
    
    // Normalize dates
    return response.map(item => ({
      ...item,
      addedAt: new Date(item.addedAt),
      updatedAt: new Date(item.updatedAt),
    }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      // Cart doesn't exist on backend yet, return empty array
      return [];
    }
    throw CartErrorFactory.cartLoadFailed(
      error instanceof Error ? error.message : String(error),
      { operation: 'fetch_cart' }
    );
  }
}

/**
 * Sync cart to backend
 */
async function syncCartToBackend(
  items: CartItem[],
  options?: ApiRequestOptions
): Promise<void> {
  try {
    await apiPost<void>('/api/v1/cart/sync', { items }, {
      ...options,
      timeoutMs: options?.timeoutMs || DEFAULT_CONFIG.timeoutMs,
    });
    
    setSyncState({
      lastSyncedAt: new Date().toISOString(),
      backendAvailable: true,
      pendingSync: false,
    });
  } catch (error) {
    setSyncState({
      backendAvailable: false,
      pendingSync: true,
    });
    
    throw CartErrorFactory.cartSyncFailed(
      error instanceof Error ? error.message : String(error),
      { operation: 'sync_cart' }
    );
  }
}

/**
 * Add item to backend cart
 */
async function addItemToBackend(
  item: CartItem,
  options?: ApiRequestOptions
): Promise<CartItem> {
  try {
    const response = await apiPost<CartItem>('/api/v1/cart/items', item, {
      ...options,
      timeoutMs: options?.timeoutMs || DEFAULT_CONFIG.timeoutMs,
    });
    
    return {
      ...response,
      addedAt: new Date(response.addedAt),
      updatedAt: new Date(response.updatedAt),
    };
  } catch (error) {
    throw CartErrorFactory.cartSaveFailed(
      error instanceof Error ? error.message : String(error),
      { operation: 'add_item', item }
    );
  }
}

/**
 * Remove item from backend cart
 */
async function removeItemFromBackend(
  itemId: string,
  options?: ApiRequestOptions
): Promise<void> {
  try {
    await apiDelete(`/api/v1/cart/items/${itemId}`, {
      ...options,
      timeoutMs: options?.timeoutMs || DEFAULT_CONFIG.timeoutMs,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      // Item already removed, treat as success
      return;
    }
    throw CartErrorFactory.cartSaveFailed(
      error instanceof Error ? error.message : String(error),
      { operation: 'remove_item', itemId }
    );
  }
}

/**
 * Update item in backend cart
 */
async function updateItemInBackend(
  itemId: string,
  updates: Partial<CartItem>,
  options?: ApiRequestOptions
): Promise<CartItem> {
  try {
    const response = await apiPatch<CartItem>(`/api/v1/cart/items/${itemId}`, updates, {
      ...options,
      timeoutMs: options?.timeoutMs || DEFAULT_CONFIG.timeoutMs,
    });
    
    return {
      ...response,
      addedAt: new Date(response.addedAt),
      updatedAt: new Date(response.updatedAt),
    };
  } catch (error) {
    throw CartErrorFactory.cartSaveFailed(
      error instanceof Error ? error.message : String(error),
      { operation: 'update_item', itemId }
    );
  }
}

/**
 * Clear backend cart
 */
async function clearBackendCart(options?: ApiRequestOptions): Promise<void> {
  try {
    await apiDelete('/api/v1/cart', {
      ...options,
      timeoutMs: options?.timeoutMs || DEFAULT_CONFIG.timeoutMs,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      // Cart already empty, treat as success
      return;
    }
    throw CartErrorFactory.cartClearFailed(
      error instanceof Error ? error.message : String(error),
      { operation: 'clear_cart' }
    );
  }
}

// ============================================
// Unified Service Functions
// ============================================

/**
 * Fetch cart (backend with localStorage fallback)
 */
export async function fetchCart(
  config: Partial<ServiceConfig> = {},
  options?: ApiRequestOptions
): Promise<CartItem[]> {
  const serviceConfig = { ...DEFAULT_CONFIG, ...config };

  if (!serviceConfig.enableBackendSync) {
    return loadCartFromStorage();
  }

  const isBackendAvailable = await checkBackendAvailability();

  if (!isBackendAvailable) {
    return loadCartFromStorage();
  }

  return executeWithRetry(
    () => fetchCartFromBackend(options),
    serviceConfig,
    () => Promise.resolve(loadCartFromStorage())
  );
}

/**
 * Sync cart (backend with localStorage fallback)
 */
export async function syncCart(
  items: CartItem[],
  config: Partial<ServiceConfig> = {},
  options?: ApiRequestOptions
): Promise<void> {
  const serviceConfig = { ...DEFAULT_CONFIG, ...config };

  // Always save to localStorage first (optimistic update)
  saveCartToStorage(items);

  if (!serviceConfig.enableBackendSync) {
    return;
  }

  const isBackendAvailable = await checkBackendAvailability();

  if (!isBackendAvailable) {
    setSyncState({ pendingSync: true });
    return;
  }

  try {
    await executeWithRetry(
      () => syncCartToBackend(items, options),
      serviceConfig
    );
  } catch (error) {
    // Backend sync failed, but localStorage is updated
    // Mark for later sync
    setSyncState({ pendingSync: true });
    
    // Don't throw - localStorage is the source of truth
    console.warn('Backend sync failed, cart saved to localStorage:', error);
  }
}

/**
 * Add cart item (backend with localStorage fallback)
 */
export async function addCartItem(
  item: CartItem,
  config: Partial<ServiceConfig> = {},
  options?: ApiRequestOptions
): Promise<CartItem> {
  const serviceConfig = { ...DEFAULT_CONFIG, ...config };

  // Always save to localStorage first
  const currentItems = loadCartFromStorage();
  const updatedItems = [...currentItems, item];
  saveCartToStorage(updatedItems);

  if (!serviceConfig.enableBackendSync) {
    return item;
  }

  const isBackendAvailable = await checkBackendAvailability();

  if (!isBackendAvailable) {
    setSyncState({ pendingSync: true });
    return item;
  }

  try {
    return await executeWithRetry(
      () => addItemToBackend(item, options),
      serviceConfig,
      () => Promise.resolve(item)
    );
  } catch (error) {
    setSyncState({ pendingSync: true });
    // Return item from localStorage
    return item;
  }
}

/**
 * Remove cart item (backend with localStorage fallback)
 */
export async function removeCartItem(
  itemId: string,
  config: Partial<ServiceConfig> = {},
  options?: ApiRequestOptions
): Promise<void> {
  const serviceConfig = { ...DEFAULT_CONFIG, ...config };

  // Always update localStorage first
  const currentItems = loadCartFromStorage();
  const updatedItems = currentItems.filter(item => item.id !== itemId);
  saveCartToStorage(updatedItems);

  if (!serviceConfig.enableBackendSync) {
    return;
  }

  const isBackendAvailable = await checkBackendAvailability();

  if (!isBackendAvailable) {
    setSyncState({ pendingSync: true });
    return;
  }

  try {
    await executeWithRetry(
      () => removeItemFromBackend(itemId, options),
      serviceConfig
    );
  } catch (error) {
    setSyncState({ pendingSync: true });
    // Don't throw - localStorage is updated
  }
}

/**
 * Update cart item (backend with localStorage fallback)
 */
export async function updateCartItem(
  itemId: string,
  updates: Partial<CartItem>,
  config: Partial<ServiceConfig> = {},
  options?: ApiRequestOptions
): Promise<CartItem> {
  const serviceConfig = { ...DEFAULT_CONFIG, ...config };

  // Always update localStorage first
  const currentItems = loadCartFromStorage();
  const updatedItems = currentItems.map(item => 
    item.id === itemId ? { ...item, ...updates, updatedAt: new Date() } as CartItem : item
  );
  saveCartToStorage(updatedItems);
  
  const updatedItem = updatedItems.find(item => item.id === itemId);
  if (!updatedItem) {
    throw CartErrorFactory.itemNotFound(itemId);
  }

  if (!serviceConfig.enableBackendSync) {
    return updatedItem;
  }

  const isBackendAvailable = await checkBackendAvailability();

  if (!isBackendAvailable) {
    setSyncState({ pendingSync: true });
    return updatedItem;
  }

  try {
    return await executeWithRetry(
      () => updateItemInBackend(itemId, updates, options),
      serviceConfig,
      () => Promise.resolve(updatedItem)
    );
  } catch (error) {
    setSyncState({ pendingSync: true });
    return updatedItem;
  }
}

/**
 * Clear cart (backend with localStorage fallback)
 */
export async function clearCartService(
  config: Partial<ServiceConfig> = {},
  options?: ApiRequestOptions
): Promise<void> {
  const serviceConfig = { ...DEFAULT_CONFIG, ...config };

  // Always clear localStorage first
  saveCartToStorage([]);

  if (!serviceConfig.enableBackendSync) {
    return;
  }

  const isBackendAvailable = await checkBackendAvailability();

  if (!isBackendAvailable) {
    setSyncState({ pendingSync: true });
    return;
  }

  try {
    await executeWithRetry(
      () => clearBackendCart(options),
      serviceConfig
    );
  } catch (error) {
    setSyncState({ pendingSync: true });
    // Don't throw - localStorage is cleared
  }
}

/**
 * Get sync state
 */
export function getCartSyncState(): SyncState {
  return getSyncState();
}

/**
 * Attempt to sync pending changes
 */
export async function syncPendingChanges(
  items: CartItem[],
  config: Partial<ServiceConfig> = {}
): Promise<boolean> {
  const syncState = getSyncState();
  
  if (!syncState.pendingSync) {
    return true;
  }

  const isBackendAvailable = await checkBackendAvailability();
  
  if (!isBackendAvailable) {
    return false;
  }

  try {
    await syncCart(items, config);
    return true;
  } catch (error) {
    console.warn('Failed to sync pending changes:', error);
    return false;
  }
}

