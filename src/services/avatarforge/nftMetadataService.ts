/**
 * NFT Metadata API Service
 * Frontend service for interacting with NFT metadata endpoints
 * Supports ERC-721, EIP-1155, EIP-2981 standards
 */

import { apiGet, apiPost, ApiRequestOptions } from '../../utils/api';

/**
 * ERC-721 Metadata Interface
 */
export interface ERC721Metadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  animation_url?: string;
  background_color?: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
    display_type?: 'string' | 'number' | 'boost_number' | 'boost_percentage' | 'date';
    max_value?: number;
  }>;
  properties?: Record<string, any>;
  royalties?: Array<{
    account: string;
    value: number;
  }>;
  foundation?: {
    version: string;
    edition?: number;
    edition_total?: number;
  };
  superrare?: {
    edition?: number;
    edition_total?: number;
    creator?: string;
  };
  knownOrigin?: {
    edition?: number;
    edition_total?: number;
    artist?: string;
  };
  zora?: {
    version?: string;
    mimeType?: string;
  };
}

/**
 * Contract Metadata Interface
 */
export interface ContractMetadata {
  name: string;
  description: string;
  image: string;
  external_link?: string;
  seller_fee_basis_points?: number;
  fee_recipient?: string;
}

/**
 * Royalty Information (EIP-2981)
 */
export interface RoyaltyInfo {
  recipient: string;
  percentage: number;
  basisPoints: number;
}

/**
 * Marketplace Format Types
 */
export type MarketplaceFormat = 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora';

/**
 * Get ERC-721 metadata for an avatar (tokenURI endpoint)
 * 
 * @param avatarId - Avatar ID (token ID)
 * @param marketplace - Target marketplace format (default: 'opensea')
 * @param options - API request options
 * @returns Promise resolving to ERC-721 metadata
 */
export const getTokenMetadata = async (
  avatarId: string,
  marketplace: MarketplaceFormat = 'opensea',
  options?: ApiRequestOptions
): Promise<ERC721Metadata> => {
  const response = await apiGet<ERC721Metadata>(
    `/api/v1/gemini/metadata/${avatarId}`,
    {
      ...options,
      params: {
        marketplace,
        ...options?.params,
      },
    }
  );
  return response;
};

/**
 * Get contract metadata (contractURI endpoint)
 * 
 * @param options - API request options
 * @returns Promise resolving to contract metadata
 */
export const getContractMetadata = async (
  options?: ApiRequestOptions
): Promise<ContractMetadata> => {
  const response = await apiGet<ContractMetadata>(
    '/api/v1/gemini/contract-metadata',
    options
  );
  return response;
};

/**
 * Get token URI (ERC-721 standard)
 * 
 * @param avatarId - Avatar ID
 * @param format - URI format ('http', 'ipfs', or 'arweave')
 * @param options - API request options
 * @returns Promise resolving to token URI response
 */
export const getTokenURI = async (
  avatarId: string,
  format: 'http' | 'ipfs' | 'arweave' = 'http',
  options?: ApiRequestOptions
): Promise<{ tokenURI: string; format: string; avatarId: string }> => {
  const response = await apiGet<{ tokenURI: string; format: string; avatarId: string }>(
    `/api/v1/gemini/token-uri/${avatarId}`,
    {
      ...options,
      params: {
        format,
        ...options?.params,
      },
    }
  );
  return response;
};

/**
 * Get contract URI (EIP-1155 standard)
 * 
 * @param format - URI format ('http', 'ipfs', or 'arweave')
 * @param options - API request options
 * @returns Promise resolving to contract URI response
 */
export const getContractURI = async (
  format: 'http' | 'ipfs' | 'arweave' = 'http',
  options?: ApiRequestOptions
): Promise<{ contractURI: string; format: string }> => {
  const response = await apiGet<{ contractURI: string; format: string }>(
    '/api/v1/gemini/contract-uri',
    {
      ...options,
      params: {
        format,
        ...options?.params,
      },
    }
  );
  return response;
};

/**
 * Get royalty information (EIP-2981 standard)
 * 
 * @param avatarId - Avatar ID
 * @param options - API request options
 * @returns Promise resolving to royalty information
 */
export const getRoyaltyInfo = async (
  avatarId: string,
  options?: ApiRequestOptions
): Promise<RoyaltyInfo> => {
  const response = await apiGet<RoyaltyInfo>(
    `/api/v1/gemini/royalty/${avatarId}`,
    options
  );
  return response;
};

/**
 * Convert metadata to different marketplace format
 * 
 * @param avatarId - Avatar ID
 * @param marketplace - Target marketplace format
 * @param options - API request options
 * @returns Promise resolving to converted metadata
 */
export const convertMetadataFormat = async (
  avatarId: string,
  marketplace: MarketplaceFormat,
  options?: ApiRequestOptions
): Promise<{ metadata: ERC721Metadata; marketplace: string; avatarId: string }> => {
  const response = await apiPost<{ metadata: ERC721Metadata; marketplace: string; avatarId: string }>(
    `/api/v1/gemini/metadata/${avatarId}/convert`,
    { marketplace },
    options
  );
  return response;
};

/**
 * Verify avatar ownership
 * 
 * @param avatarId - Avatar ID
 * @param options - API request options
 * @returns Promise resolving to ownership verification result
 */
export const verifyOwnership = async (
  avatarId: string,
  options?: ApiRequestOptions
): Promise<{ avatarId: string; userId: string; isOwner: boolean; verified: boolean }> => {
  const response = await apiGet<{ avatarId: string; userId: string; isOwner: boolean; verified: boolean }>(
    `/api/v1/gemini/metadata/${avatarId}/verify`,
    options
  );
  return response;
};

