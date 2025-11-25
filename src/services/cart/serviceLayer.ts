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
import { CartErrorFactory, CartError } from './errors';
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
  } catch (_error) {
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
  // Check if we're in a browser environment before accessing localStorage
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      lastSyncedAt: null,
      backendAvailable: false,
      pendingSync: false,
    };
  }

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
  // Check if we're in a browser environment before accessing localStorage
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    const current = getSyncState();
    const updated = { ...current, ...state };
    localStorage.setItem(CART_SYNC_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn('Failed to save sync state:', error);
  }
}

/**
 * Type for cart item from storage (with string dates)
 */
type CartItemFromStorage = Omit<CartItem, 'addedAt' | 'updatedAt'> & { addedAt: string; updatedAt: string };

/**
 * Validate cart item structure (shared with store.ts logic)
 */
function validateCartItemFromStorage(item: unknown): item is CartItemFromStorage {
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

function loadCartFromStorage(): CartItem[] {
  // Check if we're in a browser environment before accessing localStorage
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    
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
      if (validateCartItemFromStorage(item)) {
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

/**
 * Check localStorage size before saving
 */
function checkLocalStorageSizeForService(data: string): { canSave: boolean; size: number; error?: string } {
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

function saveCartToStorage(items: CartItem[]): void {
  // Check if we're in a browser environment before accessing localStorage
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    const serializable = items.map(item => ({
      ...item,
      addedAt: item.addedAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
    
    const serialized = JSON.stringify(serializable);
    
    // Check size before saving
    const sizeCheck = checkLocalStorageSizeForService(serialized);
    if (!sizeCheck.canSave) {
      throw CartErrorFactory.storageError(sizeCheck.error || 'Cart too large to save', {
        operation: 'save_cart',
        size: sizeCheck.size,
      });
    }
    
    localStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw CartErrorFactory.storageError('Storage quota exceeded', { operation: 'save_cart' });
    }
    if (error instanceof CartError) {
      throw error;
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
  } catch (_error) {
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
  } catch (_error) {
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
  } catch (_error) {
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
  } catch (_error) {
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

