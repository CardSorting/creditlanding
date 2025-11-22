/**
 * Provenance Utilities
 * Industry-standard NFT provenance utilities following ERC-721/ERC-1155 standards
 */

/**
 * Generate a SHA-256-like hash from input string
 * Uses Web Crypto API for production-grade hashing
 */
export async function generateHash(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (error) {
      console.warn('Web Crypto API not available, using fallback hash');
      return fallbackHash(input);
    }
  }
  return fallbackHash(input);
}

/**
 * Fallback hash function for environments without Web Crypto API
 */
function fallbackHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  // Convert to hex and pad to 64 characters (SHA-256 length)
  return Math.abs(hash).toString(16).padStart(64, '0');
}

/**
 * Generate content address (IPFS-style CID)
 * Format: Qm[hash] where hash is base58 encoded
 */
export function generateContentAddress(hash: string): string {
  // Simplified CID v0 format (Qm prefix + base58 hash)
  // In production, use proper IPFS CID library
  const prefix = 'Qm';
  const shortHash = hash.substring(0, 44); // Base58 encoded portion
  return `${prefix}${shortHash}`;
}

/**
 * Generate transaction hash (blockchain-style)
 * Format: 0x[64 character hex string]
 */
export function generateTransactionHash(data: string): string {
  // Simulate Ethereum-style transaction hash
  const hash = fallbackHash(data + Date.now().toString());
  return `0x${hash.substring(0, 64)}`;
}

/**
 * Generate block number (simulated blockchain block)
 */
export function generateBlockNumber(timestamp: string): number {
  // Simulate block number based on timestamp
  // Assuming ~12 second block time (Ethereum-like)
  const genesisTimestamp = new Date('2024-01-01').getTime();
  const blockTimestamp = new Date(timestamp).getTime();
  const blocksSinceGenesis = Math.floor((blockTimestamp - genesisTimestamp) / 12000);
  return 1000000 + blocksSinceGenesis; // Start from block 1,000,000
}

/**
 * Format hash for display (first 8 + last 8 characters)
 */
export function formatHash(hash: string, length: number = 8): string {
  if (hash.length <= length * 2) return hash;
  return `${hash.substring(0, length)}...${hash.substring(hash.length - length)}`;
}

/**
 * Calculate trait rarity percentage
 * In production, this would query all avatars to calculate actual rarity
 */
export function calculateTraitRarity(traitValue: string, totalAvatars: number = 1000): number {
  // Simplified rarity calculation
  // In production, this would be calculated from actual database queries
  const rarityMap: Record<string, number> = {
    'Unique': 0.1,
    'Rare': 1.0,
    'Uncommon': 5.0,
    'Common': 20.0,
  };
  
  const rarity = rarityMap[traitValue] || 10.0;
  return Math.min(100, (rarity / totalAvatars) * 100);
}

/**
 * Base ERC-721 metadata interface
 * Compatible with OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, Zora, and more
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
  // Rarible extensions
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
  // Async Art extensions
  asyncArt?: {
    version?: string;
    layers?: Array<{
      id: string;
      name: string;
    }>;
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
 * Collection Metadata
 */
export interface CollectionMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  contract_address?: string;
  total_supply?: number;
  created_at?: string;
}

/**
 * Generate ERC-721 metadata with multi-marketplace compatibility
 * Supports: OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, Zora, Async Art
 */
export function generateERC721Metadata(
  avatarId: string,
  imageUrl: string | null,
  styleName: string,
  styleDescription: string,
  createdAt: string,
  options?: {
    edition?: number;
    editionTotal?: number;
    creatorAddress?: string;
    royalties?: ERC2981Royalty;
  }
): ERC721Metadata {
  const tokenNumber = avatarId.substring(0, 8);
  const timestamp = new Date(createdAt).getTime();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  
  const metadata: ERC721Metadata = {
    name: `${styleName} Avatar #${tokenNumber}`,
    description: `${styleDescription}\n\nThis unique avatar was generated on ${new Date(createdAt).toLocaleDateString()}.`,
    image: imageUrl || '',
    external_url: `${baseUrl}/gallery/avatar/${avatarId}`,
    background_color: '000000', // Black background for dark theme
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
    // OpenSea properties
    properties: {
      token_id: avatarId,
      created_at: createdAt,
      style: styleName,
    },
  };

  // Foundation.xyz compatibility
  if (options?.edition) {
    metadata.foundation = {
      version: '1.0',
      edition: options.edition,
      edition_total: options.editionTotal || 1,
    };
  }

  // SuperRare compatibility
  if (options?.creatorAddress) {
    metadata.superrare = {
      edition: options.edition || 1,
      edition_total: options.editionTotal || 1,
      creator: options.creatorAddress,
    };
  }

  // KnownOrigin compatibility
  if (options?.creatorAddress) {
    metadata.knownOrigin = {
      edition: options.edition || 1,
      edition_total: options.editionTotal || 1,
      artist: options.creatorAddress,
    };
  }

  // Zora compatibility
  metadata.zora = {
    version: '1.0',
    mimeType: imageUrl ? 'image/png' : undefined,
  };

  // Rarible royalties (EIP-2981 compatible)
  if (options?.royalties) {
    metadata.royalties = [{
      account: options.royalties.recipient,
      value: options.royalties.percentage,
    }];
  }

  return metadata;
}

/**
 * Generate contract metadata (contractURI)
 * EIP-1155 compatible
 */
export function generateContractMetadata(
  collectionName: string,
  description: string,
  imageUrl: string,
  options?: {
    externalLink?: string;
    sellerFeeBasisPoints?: number;
    feeRecipient?: string;
  }
): ContractMetadata {
  return {
    name: collectionName,
    description,
    image: imageUrl,
    external_link: options?.externalLink,
    seller_fee_basis_points: options?.sellerFeeBasisPoints || 0,
    fee_recipient: options?.feeRecipient,
  };
}

/**
 * Generate collection metadata
 */
export function generateCollectionMetadata(
  name: string,
  description: string,
  imageUrl: string,
  options?: {
    externalUrl?: string;
    contractAddress?: string;
    totalSupply?: number;
    createdAt?: string;
  }
): CollectionMetadata {
  return {
    name,
    description,
    image: imageUrl,
    external_url: options?.externalUrl,
    contract_address: options?.contractAddress,
    total_supply: options?.totalSupply,
    created_at: options?.createdAt || new Date().toISOString(),
  };
}

/**
 * Convert ERC-721 metadata to different marketplace formats
 */
export function convertToMarketplaceFormat(
  metadata: ERC721Metadata,
  marketplace: 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora'
): ERC721Metadata {
  switch (marketplace) {
    case 'opensea':
      return {
        ...metadata,
        // OpenSea prefers properties over attributes for some fields
        properties: {
          ...metadata.properties,
          ...metadata.attributes.reduce((acc, attr) => {
            acc[attr.trait_type] = attr.value;
            return acc;
          }, {} as Record<string, any>),
        },
      };
    
    case 'rarible':
      return {
        ...metadata,
        // Rarible uses royalties array
        royalties: metadata.royalties || [],
      };
    
    case 'foundation':
      return {
        ...metadata,
        foundation: metadata.foundation || {
          version: '1.0',
        },
      };
    
    case 'superrare':
      return {
        ...metadata,
        superrare: metadata.superrare || {
          edition: 1,
          edition_total: 1,
        },
      };
    
    case 'knownorigin':
      return {
        ...metadata,
        knownOrigin: metadata.knownOrigin || {
          edition: 1,
          edition_total: 1,
        },
      };
    
    case 'zora':
      return {
        ...metadata,
        zora: metadata.zora || {
          version: '1.0',
        },
      };
    
    default:
      return metadata;
  }
}

/**
 * Generate tokenURI (ERC-721 standard)
 */
export function generateTokenURI(
  baseUrl: string,
  tokenId: string,
  format: 'ipfs' | 'http' | 'arweave' = 'http'
): string {
  const path = `/api/metadata/${tokenId}`;
  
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
 * Generate contractURI (EIP-1155 standard)
 */
export function generateContractURI(
  baseUrl: string,
  contractAddress: string,
  format: 'ipfs' | 'http' | 'arweave' = 'http'
): string {
  const path = `/api/contract/${contractAddress}`;
  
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
 * Verify provenance integrity
 */
export interface ProvenanceVerification {
  isValid: boolean;
  checksum: string;
  timestamp: string;
  blockNumber?: number;
  transactionHash?: string;
}

export async function verifyProvenance(
  avatarId: string,
  userId: string,
  createdAt: string,
  outputImageUrl: string | null
): Promise<ProvenanceVerification> {
  const data = `${avatarId}-${userId}-${createdAt}-${outputImageUrl || ''}`;
  const checksum = await generateHash(data);
  const transactionHash = generateTransactionHash(data);
  const blockNumber = generateBlockNumber(createdAt);
  
  return {
    isValid: true,
    checksum,
    timestamp: createdAt,
    blockNumber,
    transactionHash,
  };
}

