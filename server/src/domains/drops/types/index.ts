/**
 * Centralized Types for NFT-Style Drop System
 * All drop-related types are defined here for maintainability
 * 
 * Note: Status values are defined in constants.ts for single source of truth
 * Types here reference those constants
 */

import { DropStatus as DropStatusType, ListingStatus, TransferType as TransferTypeEnum, ActivityType as ActivityTypeEnum } from '../constants';

// ============================================
// Drop Status & Configuration
// ============================================

export type DropStatus = DropStatusType;

export interface DropConfig {
  dropStartTime: Date;
  dropEndTime?: Date | null;
  stockLimit: number; // Required for drops (scarcity)
  dropTeaser?: string;
}

export interface DropInfo {
  isDrop: boolean;
  dropStartTime?: Date | null;
  dropEndTime?: Date | null;
  dropStatus?: DropStatus | null;
  dropTeaser?: string | null;
  stockLimit?: number | null;
  stockAvailable?: number | null;
  timeUntilStart?: number | null; // milliseconds until start
  timeUntilEnd?: number | null; // milliseconds until end
  isLive: boolean;
  canPurchase: boolean;
  // NFT-style metadata
  collectionName?: string | null;
  rarity?: RarityTier | null;
  traits?: DropTrait[] | null;
}

// ============================================
// NFT-Style Metadata
// ============================================

export type RarityTier = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface DropTrait {
  trait_type: string;
  value: string;
}

// ============================================
// Ownership & Tokens
// ============================================

export interface DropOwnershipToken {
  id: string;
  listingId: string;
  designSetId: string;
  ownerId: string;
  purchaseId: string;
  tokenNumber: number;
  acquiredAt: Date;
  purchasePrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DropOwnershipWithListing extends DropOwnershipToken {
  listing: {
    id: string;
    title: string;
    description?: string | null;
    sellerId: string;
    sellerHandle?: string | null;
    priceCredits: number;
    dropCollectionName?: string | null;
    dropRarity?: string | null;
    dropTraits?: DropTrait[] | null;
    dropStatus?: string | null;
    createdAt: Date;
  };
}

// ============================================
// Transfer & Provenance
// ============================================

export type TransferType = TransferTypeEnum;

export interface TransferRecord {
  id: string;
  ownershipId: string;
  fromOwnerId: string;
  toOwnerId: string;
  transferType: TransferType;
  transferPrice: number | null;
  transferredAt: Date;
  note: string | null;
  transactionId: string | null;
}

// ============================================
// Activity Tracking
// ============================================

export type ActivityType = ActivityTypeEnum;

export interface ActivityRecord {
  id: string;
  ownershipId: string;
  activityType: ActivityType;
  actorId: string;
  relatedUserId: string | null;
  price: number | null;
  createdAt: Date;
  metadata: any | null;
}

export interface ActivityLogInput {
  ownershipId: string;
  activityType: ActivityType;
  actorId: string;
  relatedUserId?: string | null;
  price?: number | null;
  metadata?: any;
}

// ============================================
// Secondary Market
// ============================================

export type SecondaryListingStatus = ListingStatus;

export interface SecondaryListing {
  id: string;
  ownershipId: string;
  sellerId: string;
  priceCredits: number;
  status: SecondaryListingStatus;
  createdAt: Date;
  updatedAt: Date;
  endedAt: Date | null;
  buyerId: string | null;
  purchaseTransactionId: string | null;
}

// ============================================
// Analytics & Rarity
// ============================================

export interface RarityScore {
  tokenId: string;
  tokenNumber: number;
  rarityRank: number; // 1 = rarest
  totalTokens: number;
  traitRarities: Record<string, number>; // trait_type -> rarity score
  overallScore: number;
}

export interface CollectionAnalytics {
  listingId: string;
  totalTokens: number;
  rarityDistribution: Record<RarityTier, number>;
  traitDistribution: Record<string, Record<string, number>>;
}

// ============================================
// User Lookup
// ============================================

export interface UserLookupResult {
  userId: string;
  email: string | null;
  displayName: string | null;
  username: string | null;
  exists: boolean;
}

// ============================================
// Query Options
// ============================================

export interface PaginationOptions {
  limit?: number;
  offset?: number;
}

export interface TransferHistoryOptions extends PaginationOptions {
  direction?: 'sent' | 'received' | 'all';
}

export interface ActivityOptions extends PaginationOptions {
  activityType?: ActivityType;
}

export interface SecondaryMarketQueryOptions extends PaginationOptions {
  listingId?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}

