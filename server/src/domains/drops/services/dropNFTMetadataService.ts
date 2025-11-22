/**
 * Drop NFT Metadata Service
 * Industry-standard NFT metadata generation for drops following ERC-721/ERC-1155 standards
 * Supports multiple marketplaces: OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, Zora
 */

import { getDatabasePool } from '../utils/database';
import { NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropOwnershipService } from './dropOwnershipService';
import type { DropOwnershipWithListing } from '../types';

/**
 * ERC-721 Metadata Interface
 * Compatible with OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, Zora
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
 * Contract Metadata (contractURI)
 * EIP-1155 compatible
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
 * Marketplace format types
 */
export type MarketplaceFormat = 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora';

/**
 * Drop NFT Metadata Service
 */
export class DropNFTMetadataService {
  /**
   * Generate ERC-721 metadata for a drop token
   */
  static async generateERC721Metadata(
    tokenId: string,
    marketplace: MarketplaceFormat = 'opensea',
    baseUrl: string
  ): Promise<ERC721Metadata> {
    // Fetch token with listing details
    const token = await DropOwnershipService.getOwnershipToken(tokenId);

    if (!token) {
      throw new NotFoundError(`Drop token with ID ${tokenId} not found`);
    }

    const { listing } = token;
    const collectionName = listing.dropCollectionName || 'Drop Collection';
    const rarity = listing.dropRarity || 'common';
    const traits = listing.dropTraits || [];
    
    // Get primary design image (first design)
    const primaryImage = listing.designs && listing.designs.length > 0
      ? listing.designs[0].image_data_url
      : '';

    // Generate token name
    const tokenName = `${collectionName} #${token.tokenNumber}`;

    // Build description
    const description = listing.description || 
      `Token #${token.tokenNumber} from the ${collectionName} collection. ${rarity.charAt(0).toUpperCase() + rarity.slice(1)} rarity.`;

    // Base metadata
    const baseMetadata: ERC721Metadata = {
      name: tokenName,
      description,
      image: primaryImage,
      external_url: `${baseUrl}/drops/collection/${tokenId}`,
      background_color: this.getRarityColor(rarity),
      attributes: [
        {
          trait_type: 'Token Number',
          value: token.tokenNumber,
          display_type: 'number',
        },
        {
          trait_type: 'Rarity',
          value: rarity.charAt(0).toUpperCase() + rarity.slice(1),
          display_type: 'string',
        },
        {
          trait_type: 'Collection',
          value: collectionName,
          display_type: 'string',
        },
        {
          trait_type: 'Acquired Date',
          value: token.acquiredAt.getTime(),
          display_type: 'date',
        },
        ...traits.map(trait => ({
          trait_type: trait.trait_type,
          value: trait.value,
          display_type: 'string' as const,
        })),
      ],
      properties: {
        token_id: tokenId,
        token_number: token.tokenNumber,
        listing_id: token.listingId,
        collection_name: collectionName,
        rarity,
        acquired_at: token.acquiredAt.toISOString(),
        purchase_price: token.purchasePrice,
      },
    };

    // Apply marketplace-specific formatting
    return this.formatForMarketplace(baseMetadata, marketplace, listing.sellerId, token.tokenNumber);
  }

  /**
   * Format metadata for specific marketplace
   */
  private static formatForMarketplace(
    metadata: ERC721Metadata,
    marketplace: MarketplaceFormat,
    sellerId: string,
    tokenNumber: number
  ): ERC721Metadata {
    const formatted = { ...metadata };

    switch (marketplace) {
      case 'opensea':
        // OpenSea prefers properties over attributes for some fields
        formatted.properties = {
          ...formatted.properties,
          ...formatted.attributes.reduce((acc, attr) => {
            acc[attr.trait_type] = attr.value;
            return acc;
          }, {} as Record<string, any>),
        };
        break;

      case 'rarible':
        // Rarible uses royalties array (EIP-2981 compatible)
        formatted.royalties = [
          {
            account: sellerId,
            value: 500, // 5% royalty (500 basis points)
          },
        ];
        break;

      case 'foundation':
        formatted.foundation = {
          version: '1.0',
          edition: tokenNumber,
          edition_total: 1, // Each token is unique
        };
        break;

      case 'superrare':
        formatted.superrare = {
          edition: tokenNumber,
          edition_total: 1,
          creator: sellerId,
        };
        break;

      case 'knownorigin':
        formatted.knownOrigin = {
          edition: tokenNumber,
          edition_total: 1,
          artist: sellerId,
        };
        break;

      case 'zora':
        formatted.zora = {
          version: '1.0',
          mimeType: 'image/png',
        };
        break;
    }

    return formatted;
  }

  /**
   * Generate contract metadata for a drop collection
   */
  static async generateContractMetadata(
    listingId: string,
    baseUrl: string
  ): Promise<ContractMetadata> {
    const pool = getDatabasePool();

    // Fetch listing details
    const result = await pool.query<{
      drop_collection_name: string | null;
      description: string | null;
      seller_id: string;
    }>(
      `
        SELECT 
          drop_collection_name,
          description,
          seller_id
        FROM marketplace_listings
        WHERE id = $1 AND is_drop = true
      `,
      [listingId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError(`Drop listing with ID ${listingId} not found`);
    }

    const listing = result.rows[0];
    const collectionName = listing.drop_collection_name || 'Drop Collection';

    return {
      name: collectionName,
      description: listing.description || `A collection of limited-edition digital drops: ${collectionName}`,
      image: `${baseUrl}/images/collection-logo.png`, // Placeholder
      external_link: `${baseUrl}/drops/${listingId}`,
      seller_fee_basis_points: 500, // 5% royalty
      fee_recipient: listing.seller_id,
    };
  }

  /**
   * Generate token URI (ERC-721 standard)
   */
  static generateTokenURI(baseUrl: string, tokenId: string, format: 'http' | 'ipfs' | 'arweave' = 'http'): string {
    const path = `/api/v1/drops/metadata/${tokenId}`;

    switch (format) {
      case 'ipfs':
        return `ipfs://${path}`;
      case 'arweave':
        return `ar://${path}`;
      default:
        return `${baseUrl}${path}`;
    }
  }

  /**
   * Generate contract URI (EIP-1155 standard)
   */
  static generateContractURI(baseUrl: string, listingId: string, format: 'http' | 'ipfs' | 'arweave' = 'http'): string {
    const path = `/api/v1/drops/contract-metadata/${listingId}`;

    switch (format) {
      case 'ipfs':
        return `ipfs://${path}`;
      case 'arweave':
        return `ar://${path}`;
      default:
        return `${baseUrl}${path}`;
    }
  }

  /**
   * Get rarity color for background
   */
  private static getRarityColor(rarity: string): string {
    const colorMap: Record<string, string> = {
      'common': 'E5E7EB',      // Gray
      'uncommon': '10B981',    // Green
      'rare': '3B82F6',        // Blue
      'epic': '8B5CF6',        // Purple
      'legendary': 'F59E0B',   // Amber
    };
    return colorMap[rarity.toLowerCase()] || '000000';
  }

  /**
   * Get royalty information (EIP-2981)
   */
  static async getRoyaltyInfo(tokenId: string): Promise<{ recipient: string; percentage: number } | null> {
    const token = await DropOwnershipService.getOwnershipToken(tokenId);

    if (!token) {
      return null;
    }

    return {
      recipient: token.listing.sellerId,
      percentage: 500, // 5% royalty (500 basis points)
    };
  }

  /**
   * Verify token ownership
   */
  static async verifyOwnership(tokenId: string, userId: string): Promise<boolean> {
    const token = await DropOwnershipService.getOwnershipToken(tokenId);
    return token?.ownerId === userId;
  }
}

