/**
 * Cart Utilities
 * 
 * Shared utility functions for cart operations.
 * Includes validation, sanitization, and helper functions.
 */

import type { CartItem } from './types';

// ============================================
// Input Sanitization
// ============================================

/**
 * Sanitize string input to prevent XSS
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return String(input || '');
  }
  
  // Remove potentially dangerous characters
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
    .slice(0, 1000); // Limit length
}

/**
 * Sanitize cart item metadata
 */
export function sanitizeCartItemMetadata(metadata: any): any {
  if (!metadata || typeof metadata !== 'object') {
    return {};
  }
  
  const sanitized: any = {};
  
  if (metadata.title !== undefined) {
    sanitized.title = sanitizeString(metadata.title);
  }
  
  if (metadata.name !== undefined) {
    sanitized.name = sanitizeString(metadata.name);
  }
  
  if (metadata.imageUrl !== undefined && typeof metadata.imageUrl === 'string') {
    // Validate URL format
    try {
      const url = new URL(metadata.imageUrl);
      sanitized.imageUrl = url.toString();
    } catch {
      // Invalid URL, remove it
      sanitized.imageUrl = undefined;
    }
  }
  
  if (metadata.sellerHandle !== undefined) {
    sanitized.sellerHandle = sanitizeString(metadata.sellerHandle);
  }
  
  // Preserve numeric values (priceCredits, etc.)
  if (typeof metadata.priceCredits === 'number') {
    sanitized.priceCredits = Math.max(0, metadata.priceCredits);
  }
  
  if (metadata.avatarId !== undefined) {
    sanitized.avatarId = sanitizeString(metadata.avatarId);
  }
  
  if (metadata.designSetId !== undefined) {
    sanitized.designSetId = sanitizeString(metadata.designSetId);
  }
  
  if (metadata.variantType !== undefined && ['alpha', 'beta', 'both'].includes(metadata.variantType)) {
    sanitized.variantType = metadata.variantType;
  }
  
  if (metadata.dropStatus !== undefined && ['upcoming', 'live', 'ended'].includes(metadata.dropStatus)) {
    sanitized.dropStatus = metadata.dropStatus;
  }
  
  if (typeof metadata.stockAvailable === 'number') {
    sanitized.stockAvailable = Math.max(0, metadata.stockAvailable);
  } else if (metadata.stockAvailable === null) {
    sanitized.stockAvailable = null;
  }
  
  return sanitized;
}

/**
 * Validate and sanitize cart item
 */
export function validateAndSanitizeCartItem(item: Partial<CartItem>): Partial<CartItem> {
  const sanitized: Partial<CartItem> = { ...item };
  
  // Sanitize metadata
  if (item.metadata) {
    sanitized.metadata = sanitizeCartItemMetadata(item.metadata);
  }
  
  // Validate quantity
  if (typeof item.quantity === 'number') {
    sanitized.quantity = Math.max(1, Math.min(1000, Math.floor(item.quantity))); // Clamp between 1 and 1000
  }
  
  // Sanitize IDs
  if (item.id && typeof item.id === 'string') {
    sanitized.id = sanitizeString(item.id);
  }
  
  if (item.itemId && typeof item.itemId === 'string') {
    sanitized.itemId = sanitizeString(item.itemId);
  }
  
  return sanitized;
}

// ============================================
// Price Calculation Helpers
// ============================================

/**
 * Safely get price from cart item metadata
 */
export function getItemPrice(item: CartItem): number {
  if (item.type === 'design_set') {
    return 0; // Design sets don't have price in credits
  }
  
  const priceCredits = item.metadata?.priceCredits;
  if (typeof priceCredits === 'number' && !isNaN(priceCredits) && priceCredits >= 0) {
    return priceCredits;
  }
  
  return 0; // Default to 0 if invalid
}

/**
 * Calculate item total with validation
 */
export function calculateItemTotal(item: CartItem): number {
  const price = getItemPrice(item);
  const quantity = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 0;
  const total = price * quantity;
  
  // Validate result
  if (isNaN(total) || !isFinite(total) || total < 0) {
    return 0;
  }
  
  return total;
}

// ============================================
// Date Validation
// ============================================

/**
 * Validate and normalize date
 */
export function validateDate(date: Date | string | null | undefined): Date {
  if (!date) {
    return new Date();
  }
  
  const dateObj = date instanceof Date ? date : new Date(date);
  
  if (isNaN(dateObj.getTime())) {
    return new Date(); // Return current date if invalid
  }
  
  return dateObj;
}

/**
 * Check if date is valid
 */
export function isValidDate(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  
  const dateObj = date instanceof Date ? date : new Date(date);
  return !isNaN(dateObj.getTime());
}

// ============================================
// Cart Size Limits
// ============================================

const MAX_CART_ITEMS = 100;
const MAX_CART_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

/**
 * Check if cart exceeds size limits
 */
export function checkCartSizeLimits(items: CartItem[]): { 
  valid: boolean; 
  reason?: string;
  itemCount?: number;
  sizeBytes?: number;
} {
  if (items.length > MAX_CART_ITEMS) {
    return {
      valid: false,
      reason: `Cart exceeds maximum item limit of ${MAX_CART_ITEMS}`,
      itemCount: items.length,
    };
  }
  
  try {
    const serialized = JSON.stringify(items);
    const sizeBytes = new Blob([serialized]).size;
    
    if (sizeBytes > MAX_CART_SIZE_BYTES) {
      return {
        valid: false,
        reason: `Cart exceeds maximum size of ${(MAX_CART_SIZE_BYTES / 1024 / 1024).toFixed(2)}MB`,
        sizeBytes,
      };
    }
    
    return { valid: true, itemCount: items.length, sizeBytes };
  } catch (error) {
    return {
      valid: false,
      reason: 'Failed to calculate cart size',
    };
  }
}

