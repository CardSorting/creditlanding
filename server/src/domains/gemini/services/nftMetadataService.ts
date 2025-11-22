/**
 * NFT Metadata Service
 * Industry-standard NFT metadata generation following ERC-721/ERC-1155 standards
 * Supports multiple marketplaces: OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, Zora
 */

import { prisma } from '../../../infrastructure/database/prisma';
import { NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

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
  // OpenSea extensions
  properties?: Record<string, any>;
  // Rarible extensions (EIP-2981 compatible)
  royalties?: Array<{
    account: string;
    value: number;
  }>;
  // Foundation.xyz extensions
  foundation?: {
    version: string;
    edition?: number;
    edition_total?: number;
  };
  // SuperRare extensions
  superrare?: {
    edition?: number;
    edition_total?: number;
    creator?: string;
  };
  // KnownOrigin extensions
  knownOrigin?: {
    edition?: number;
    edition_total?: number;
    artist?: string;
  };
  // Zora extensions
  zora?: {
    version?: string;
    mimeType?: string;
  };
}

/**
 * EIP-2981 Royalty Standard
 */
export interface ERC2981Royalty {
  recipient: string;
  percentage: number; // Basis points (e.g., 500 = 5%)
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
  seller_fee_basis_points?: number; // EIP-2981 compatible
  fee_recipient?: string; // EIP-2981 compatible
}

/**
 * Marketplace format types
 */
export type MarketplaceFormat = 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora';

/**
 * NFT Metadata Service
 */
export class NFTMetadataService {
  /**
   * Generate ERC-721 metadata for an avatar
   */
  static async generateERC721Metadata(
    avatarId: string,
    marketplace: MarketplaceFormat = 'opensea',
    baseUrl: string
  ): Promise<ERC721Metadata> {
    // Fetch avatar from database
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        id: true,
        userId: true,
        stylePrompt: true,
        outputImageUrl: true,
        createdAt: true,
        status: true,
      },
    });

    if (!avatar) {
      throw new NotFoundError(`Avatar with ID ${avatarId} not found`);
    }

    if (avatar.status !== 'completed' || !avatar.outputImageUrl) {
      throw new NotFoundError(`Avatar ${avatarId} is not completed or has no output image`);
    }

    // Extract style name from prompt (simplified - in production, use proper style matching)
    const styleName = this.extractStyleName(avatar.stylePrompt);
    const tokenNumber = avatarId.substring(0, 8);
    const timestamp = avatar.createdAt.getTime();

    // Base metadata
    const baseMetadata: ERC721Metadata = {
      name: `${styleName} Avatar #${tokenNumber}`,
      description: `A unique AI-generated avatar created with ${styleName} style. Generated on ${avatar.createdAt.toLocaleDateString()}.`,
      image: avatar.outputImageUrl,
      external_url: `${baseUrl}/gallery/avatar/${avatarId}`,
      background_color: '000000',
      attributes: [
        {
          trait_type: 'Style',
          value: styleName,
          display_type: 'string',
        },
        {
          trait_type: 'Generation Date',
          value: timestamp,
          display_type: 'date',
        },
        {
          trait_type: 'Rarity',
          value: 'Unique',
          display_type: 'string',
        },
        {
          trait_type: 'Token Number',
          value: tokenNumber,
          display_type: 'string',
        },
      ],
      properties: {
        token_id: avatarId,
        created_at: avatar.createdAt.toISOString(),
        style: styleName,
        user_id: avatar.userId,
      },
    };

    // Apply marketplace-specific formatting
    return this.formatForMarketplace(baseMetadata, marketplace, avatar.userId);
  }

  /**
   * Format metadata for specific marketplace
   */
  private static formatForMarketplace(
    metadata: ERC721Metadata,
    marketplace: MarketplaceFormat,
    userId: string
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
            account: userId,
            value: 500, // 5% royalty (500 basis points)
          },
        ];
        break;

      case 'foundation':
        formatted.foundation = {
          version: '1.0',
          edition: 1,
          edition_total: 1,
        };
        break;

      case 'superrare':
        formatted.superrare = {
          edition: 1,
          edition_total: 1,
          creator: userId,
        };
        break;

      case 'knownorigin':
        formatted.knownOrigin = {
          edition: 1,
          edition_total: 1,
          artist: userId,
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
   * Generate contract metadata (contractURI)
   */
  static async generateContractMetadata(baseUrl: string): Promise<ContractMetadata> {
    return {
      name: 'Avatar Forge Collection',
      description: 'A collection of unique AI-generated avatars created with various artistic styles.',
      image: `${baseUrl}/images/collection-logo.png`, // Placeholder
      external_link: `${baseUrl}/gallery?tab=avatars`,
      seller_fee_basis_points: 500, // 5% royalty
      fee_recipient: '0x0000000000000000000000000000000000000000', // Placeholder - should be actual recipient
    };
  }

  /**
   * Generate token URI (ERC-721 standard)
   */
  static generateTokenURI(baseUrl: string, tokenId: string, format: 'http' | 'ipfs' | 'arweave' = 'http'): string {
    const path = `/api/v1/gemini/metadata/${tokenId}`;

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
  static generateContractURI(baseUrl: string, format: 'http' | 'ipfs' | 'arweave' = 'http'): string {
    const path = `/api/v1/gemini/contract-metadata`;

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
   * Extract style name from prompt
   * Matches against known art styles for consistent naming
   */
  private static extractStyleName(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();
    
    // Comprehensive style keyword matching
    // This should match the frontend avatarStyleMatcher logic
    const styleKeywords: Array<{ keywords: string[]; name: string }> = [
      { keywords: ['cyberpunk', 'neon', 'futuristic', 'sci-fi'], name: 'Cyberpunk' },
      { keywords: ['watercolor', 'water colour', 'aquarelle'], name: 'Watercolor' },
      { keywords: ['oil painting', 'oil paint', 'oil on canvas'], name: 'Oil Painting' },
      { keywords: ['digital art', 'digital painting', 'digital illustration'], name: 'Digital Art' },
      { keywords: ['anime', 'manga', 'japanese animation'], name: 'Anime' },
      { keywords: ['realistic', 'photorealistic', 'hyperrealistic'], name: 'Realistic' },
      { keywords: ['abstract', 'abstract art', 'non-representational'], name: 'Abstract' },
      { keywords: ['minimalist', 'minimal', 'simple'], name: 'Minimalist' },
      { keywords: ['impressionist', 'impressionism'], name: 'Impressionist' },
      { keywords: ['surreal', 'surrealist', 'surrealism'], name: 'Surreal' },
      { keywords: ['pop art', 'popart'], name: 'Pop Art' },
      { keywords: ['vintage', 'retro', 'classic'], name: 'Vintage' },
    ];

    for (const style of styleKeywords) {
      if (style.keywords.some(keyword => lowerPrompt.includes(keyword))) {
        return style.name;
      }
    }

    return 'Custom Style';
  }

  /**
   * Verify avatar ownership
   */
  static async verifyOwnership(avatarId: string, userId: string): Promise<boolean> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: { userId: true },
    });

    return avatar?.userId === userId;
  }

  /**
   * Get royalty information (EIP-2981)
   */
  static async getRoyaltyInfo(avatarId: string): Promise<ERC2981Royalty | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: { userId: true },
    });

    if (!avatar) {
      return null;
    }

    return {
      recipient: avatar.userId,
      percentage: 500, // 5% royalty (500 basis points)
    };
  }
}

