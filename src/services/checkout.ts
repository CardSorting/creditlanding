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

