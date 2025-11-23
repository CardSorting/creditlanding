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
 * Base image is the user-selected image (from frontend)
 * Traits are applied via prompt-only (no masking)
 */
export interface TraitApplicationInput {
  imageUrl: string; // Base image (user-selected or previous trait result)
  prompt: string; // Prompt describing the trait to apply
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
 * Base Image Source
 * Defines where the base image comes from for avatar generation
 */
export interface BaseImageSource {
  type: 'user-selected' | 'database';
  imageUrl?: string; // Required if type is 'user-selected'
  listingId?: string; // Required if type is 'database'
}

