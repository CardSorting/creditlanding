/**
 * Avatar Generation Types
 * Centralized type definitions for the avatar generation system
 * Single source of truth for all type definitions
 * 
 * Principles:
 * - Single Source of Truth: All types defined here
 * - Type Safety: Strong typing throughout the system
 * - Clarity: Clear, descriptive type names
 */

import type { RarityTier, TraitCombination } from '../../../../shared/utils/styleFactory/types';

/**
 * Generated Avatar
 * Core type representing a generated avatar with all metadata
 */
export interface GeneratedAvatar {
  tokenNumber: number;
  traits: Array<{ trait_type: string; value: string }>;
  rarity: RarityTier;
  rarityScore?: number;
  avatarImageUrl: string;
}

/**
 * Trait Application Input
 */
export interface TraitApplicationInput {
  imageUrl: string;
  prompt: string;
  maskUrl: string | null;
  tokenNumber?: number;
  category?: string;
  listingId?: string;
}

/**
 * Trait Application Result
 */
export interface TraitApplicationResult {
  imageUrl: string;
  duration: number;
  success: boolean;
}

/**
 * Avatar Generation Context
 * Context information for avatar generation operations
 */
export interface AvatarGenerationContext {
  listingId: string;
  tokenNumber?: number;
  category?: string;
  operationName?: string;
  metadata?: Record<string, any>;
}

/**
 * Avatar Generation Result
 */
export interface AvatarGenerationResult {
  avatar: GeneratedAvatar;
  duration: number;
  success: boolean;
  error?: Error;
}

/**
 * Batch Generation Options
 */
export interface BatchGenerationOptions {
  startTokenNumber?: number;
  onAvatarGenerated?: (avatar: GeneratedAvatar) => Promise<void>;
  onError?: (error: Error, tokenNumber: number) => boolean;
  batchSize?: number;
}

/**
 * Base Avatar Result
 */
export interface BaseAvatarResult {
  imageUrl: string;
  designSetId: string;
  cached: boolean;
}

/**
 * Rarity Determination Input
 */
export interface RarityDeterminationInput {
  combination: TraitCombination;
}

/**
 * Mask Generation Options
 */
export interface MaskGenerationOptions {
  category: string;
  imageUrl: string;
  tokenNumber?: number;
}

