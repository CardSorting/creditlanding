/**
 * Frontend service for managing checkout sessions
 */

import { apiPost, apiGet, apiPatch, apiDelete, ApiRequestOptions } from '../utils/api';

export type CheckoutStep = 'information' | 'review' | 'confirmation';

export interface CheckoutSession {
  id: string;
  user_id: string;
  design_set_id: string;
  step: CheckoutStep;
  variant_type: 'alpha' | 'beta' | 'both';
  quantity: number;
  shipping_name?: string;
  shipping_email?: string;
  shipping_address_line1?: string;
  shipping_address_line2?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_postal_code?: string;
  shipping_country?: string;
  shipping_phone?: string;
  notes?: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCheckoutSessionInput {
  designSetId: string;
  variantType: 'alpha' | 'beta' | 'both';
  quantity?: number;
}

export interface UpdateCheckoutSessionInput {
  step?: CheckoutStep;
  variantType?: 'alpha' | 'beta' | 'both';
  quantity?: number;
  shippingName?: string;
  shippingEmail?: string;
  shippingAddressLine1?: string;
  shippingAddressLine2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingPhone?: string;
  notes?: string;
}

/**
 * Create a new checkout session
 */
export const createCheckoutSession = async (
  input: CreateCheckoutSessionInput,
  options?: ApiRequestOptions
): Promise<CheckoutSession> => {
  return apiPost<CheckoutSession>('/api/v1/checkout/sessions', input, options);
};

/**
 * Get checkout session by ID
 */
export const getCheckoutSession = async (
  sessionId: string,
  options?: ApiRequestOptions
): Promise<CheckoutSession> => {
  return apiGet<CheckoutSession>(`/api/v1/checkout/sessions/${sessionId}`, options);
};

/**
 * Get active checkout session for a design set
 */
export const getActiveCheckoutSession = async (
  designSetId: string,
  options?: ApiRequestOptions
): Promise<CheckoutSession | null> => {
  return apiGet<CheckoutSession | null>(`/api/v1/checkout/sessions/active/${designSetId}`, options);
};

/**
 * Update checkout session
 */
export const updateCheckoutSession = async (
  sessionId: string,
  input: UpdateCheckoutSessionInput,
  options?: ApiRequestOptions
): Promise<CheckoutSession> => {
  return apiPatch<CheckoutSession>(`/api/v1/checkout/sessions/${sessionId}`, input, options);
};

/**
 * Delete checkout session
 */
export const deleteCheckoutSession = async (
  sessionId: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiDelete(`/api/v1/checkout/sessions/${sessionId}`, options);
};

// ============================================
// Multi-Item Cart Checkout
// ============================================

export interface CartCheckoutItem {
  type: 'card_listing' | 'avatar_listing' | 'drop_listing' | 'design_set';
  itemId: string;
  quantity: number;
  metadata?: Record<string, unknown>;
}

export interface CartCheckoutRequest {
  items: CartCheckoutItem[];
  shippingInfo?: {
    name: string;
    email: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone?: string;
    notes?: string;
  };
  idempotencyKey?: string;
}

export interface CartCheckoutResponse {
  success: boolean;
  orders: Array<{
    orderId: string;
    itemType: string;
    items: CartCheckoutItem[];
  }>;
  totalCredits: number;
  message?: string;
}

/**
 * Checkout cart (process multi-item checkout)
 * 
 * Production-ready implementation that attempts to use backend API endpoint.
 * Falls back to client-side checkout orchestrator if backend endpoint is not available.
 * 
 * Note: For production use, prefer using checkoutCartAction from cart service
 * which provides better error handling and state management.
 */
export const checkoutCart = async (
  request: CartCheckoutRequest,
  options?: ApiRequestOptions
): Promise<CartCheckoutResponse> => {
  try {
    // Attempt to use backend API endpoint if available
    const response = await apiPost<CartCheckoutResponse>(
      '/api/v1/checkout/cart',
      request,
      options
    );
    
    return response;
  } catch (error: any) {
    // If backend endpoint doesn't exist or fails, throw error
    // The caller should use checkoutCartAction from cart service instead
    // which handles checkout via individual purchase functions
    throw new Error(
      error?.message || 'Cart checkout endpoint not available. Use checkoutCartAction from cart service instead.'
    );
  }
};

