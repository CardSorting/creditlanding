/**
 * Frontend service for managing saved shipping addresses
 */

import { apiPost, apiGet, apiPatch, apiDelete, ApiRequestOptions } from '../utils/api';

export interface SavedAddress {
  id: string;
  user_id: string;
  label?: string | null;
  name: string;
  email: string;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone?: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSavedAddressInput {
  label?: string;
  name: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
}

export interface UpdateSavedAddressInput {
  label?: string;
  name?: string;
  email?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
}

/**
 * Get all saved addresses for the current user
 */
export const getSavedAddresses = async (
  options?: ApiRequestOptions
): Promise<SavedAddress[]> => {
  return apiGet<SavedAddress[]>('/api/v1/addresses', options);
};

/**
 * Get a saved address by ID
 */
export const getSavedAddress = async (
  addressId: string,
  options?: ApiRequestOptions
): Promise<SavedAddress> => {
  return apiGet<SavedAddress>(`/api/v1/addresses/${addressId}`, options);
};

/**
 * Get default address for the current user
 */
export const getDefaultAddress = async (
  options?: ApiRequestOptions
): Promise<SavedAddress | null> => {
  return apiGet<SavedAddress | null>('/api/v1/addresses/default', options);
};

/**
 * Create a new saved address
 */
export const createSavedAddress = async (
  input: CreateSavedAddressInput,
  options?: ApiRequestOptions
): Promise<SavedAddress> => {
  return apiPost<SavedAddress>('/api/v1/addresses', input, options);
};

/**
 * Update a saved address
 */
export const updateSavedAddress = async (
  addressId: string,
  input: UpdateSavedAddressInput,
  options?: ApiRequestOptions
): Promise<SavedAddress> => {
  return apiPatch<SavedAddress>(`/api/v1/addresses/${addressId}`, input, options);
};

/**
 * Delete a saved address
 */
export const deleteSavedAddress = async (
  addressId: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiDelete(`/api/v1/addresses/${addressId}`, options);
};

