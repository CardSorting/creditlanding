/**
 * Frontend service for managing user designs
 */

import { apiPost, apiGet, apiDelete, ApiRequestOptions } from '../utils/api';

export interface UserDesign {
  id: string;
  user_id: string;
  name: string;
  image_data_url: string;
  image_file_id?: string | null;
  variant_type: 'alpha' | 'beta';
  design_set_id: string; // Required: Groups alpha/beta pairs created together
  base_template_url?: string;
  overlay_image_url?: string;
  prompt?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateUserDesignInput {
  name: string;
  imageDataUrl: string;
  variantType: 'alpha' | 'beta';
  designSetId: string; // Required set ID to group designs
  baseTemplateUrl?: string;
  overlayImageUrl?: string;
  prompt?: string;
}

export interface DesignSet {
  setId: string;
  designs: UserDesign[];
}

export interface UserDesignsResponse {
  designs: UserDesign[];
  total: number;
  sets: DesignSet[];
}

export interface UserDesignStats {
  totalDesigns: number;
  alphaCount: number;
  betaCount: number;
  latestDesignAt?: string;
}

/**
 * Create a new user design
 */
export const createUserDesign = async (
  input: CreateUserDesignInput,
  options?: ApiRequestOptions
): Promise<UserDesign> => {
  return apiPost<UserDesign>('/api/designs/my', input, options);
};

/**
 * Get current user's designs
 */
export const getMyDesigns = async (
  params?: {
    variantType?: 'alpha' | 'beta';
    limit?: number;
    offset?: number;
  },
  options?: ApiRequestOptions
): Promise<UserDesignsResponse> => {
  const queryParams = new URLSearchParams();
  if (params?.variantType) {
    queryParams.append('variantType', params.variantType);
  }
  if (params?.limit) {
    queryParams.append('limit', params.limit.toString());
  }
  if (params?.offset) {
    queryParams.append('offset', params.offset.toString());
  }

  const queryString = queryParams.toString();
  const endpoint = `/api/designs/my${queryString ? `?${queryString}` : ''}`;

  return apiGet<UserDesignsResponse>(endpoint, options);
};

/**
 * Get current user's design statistics
 */
export const getMyDesignStats = async (
  options?: ApiRequestOptions
): Promise<UserDesignStats> => {
  return apiGet<UserDesignStats>('/api/designs/my/stats', options);
};

/**
 * Get a specific design by ID
 */
export const getUserDesignById = async (
  designId: string,
  options?: ApiRequestOptions
): Promise<UserDesign> => {
  return apiGet<UserDesign>(`/api/designs/my/${designId}`, options);
};

/**
 * Delete a user design
 */
export const deleteUserDesign = async (
  designId: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiDelete(`/api/designs/my/${designId}`, options);
};

/**
 * Purchased design set with seller metadata
 */
export interface PurchasedDesignSet {
  setId: string;
  designs: UserDesign[];
  purchaseInfo: {
    purchaseId: string;
    listingId: string;
    sellerId: string;
    sellerHandle: string | null;
    listingTitle: string;
    creditsSpent: number;
    purchasedAt: string;
  };
}

/**
 * Get current user's purchased designs with seller metadata
 */
export const getPurchasedDesigns = async (
  params?: {
    variantType?: 'alpha' | 'beta';
  },
  options?: ApiRequestOptions
): Promise<PurchasedDesignSet[]> => {
  const queryParams = new URLSearchParams();
  if (params?.variantType) {
    queryParams.append('variantType', params.variantType);
  }

  const queryString = queryParams.toString();
  const endpoint = `/api/designs/my/purchased${queryString ? `?${queryString}` : ''}`;

  return apiGet<PurchasedDesignSet[]>(endpoint, options);
};
