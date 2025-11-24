/**
 * Avatar Generation Constants
 * Centralized constants for the avatar generation system
 * Single source of truth for all constant values
 * 
 * Principles:
 * - Single Source of Truth: All constants defined here
 * - No Magic Numbers: All numeric values have named constants
 * - No Magic Strings: All string values have named constants
 * - Clarity: Clear, descriptive constant names
 */

/**
 * Progress Stage Percentages
 * Defines the percentage ranges for each stage of avatar generation
 */
export const PROGRESS_STAGES = {
  INITIALIZATION: { start: 0, end: 5 },
  TRAIT_COMBINATION_GENERATION: { start: 5, end: 25 },
  AVATAR_GENERATION: { start: 25, end: 75 },
  RARITY_CALCULATION: { start: 75, end: 90 },
  FINALIZATION: { start: 90, end: 100 },
} as const;

/**
 * Trait Application Order
 * Defines the order in which traits are applied to avatars
 */
export const TRAIT_APPLICATION_ORDER: Array<'background' | 'eyes' | 'expression' | 'clothing' | 'accessories' | 'specialEffects'> = [
  'background',
  'eyes',
  'expression',
  'clothing',
  'accessories',
  'specialEffects',
] as const;

/**
 * Rarity Order
 * Defines the order of rarity tiers from lowest to highest
 */
export const RARITY_ORDER: Array<'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'> = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
] as const;

/**
 * Default Batch Size
 * Default size for batch operations
 */
export const DEFAULT_BATCH_SIZE = 10;

/**
 * Default Storage Batch Size
 * Default size for batch storage operations
 */
export const DEFAULT_STORAGE_BATCH_SIZE = 10;

/**
 * Job Lock Prefix
 * Prefix for PostgreSQL advisory locks
 */
export const JOB_LOCK_PREFIX = 'trait-gen-';

/**
 * Cache Keys
 * Keys used for caching operations
 */
export const CACHE_KEYS = {
  BASE_AVATAR: (listingId: string) => `base-avatar:${listingId}`,
} as const;

/**
 * Operation Names
 * Standardized operation names for logging and metrics
 */
export const OPERATION_NAMES = {
  TRAIT_APPLICATION: 'trait-application',
  AVATAR_GENERATION: 'avatar-generation',
  BASE_AVATAR_FETCH: 'base-avatar-fetch',
  RARITY_DETERMINATION: 'rarity-determination',
  MASK_GENERATION: 'mask-generation',
  BATCH_GENERATION: 'batch-generation',
} as const;

/**
 * Error Messages
 * Standardized error messages
 */
export const ERROR_MESSAGES = {
  LISTING_NOT_FOUND: (listingId: string) => `Listing ${listingId} not found`,
  NO_DESIGNS_FOUND: (designSetId: string) => `No designs found for design set ${designSetId}`,
  INVALID_AVATAR: (tokenNumber: number) => `Invalid avatar generated for token ${tokenNumber}`,
  TRAIT_APPLICATION_FAILED: (traitName: string, category: string, tokenNumber: number, error: string) =>
    `Failed to apply trait "${traitName}" (${category}) for token ${tokenNumber}: ${error}`,
  GENERATION_JOB_RUNNING: (listingId: string) => `Another generation job is already running for listing ${listingId}`,
  REPLICATE_TOKEN_MISSING: 'REPLICATE_API_TOKEN environment variable is not set',
} as const;

/**
 * Database Table Names
 */
export const DB_TABLES = {
  MARKETPLACE_LISTINGS: 'marketplace_listings',
  DROP_GENERATED_AVATARS: 'drop_generated_avatars',
  USER_DESIGNS: 'user_designs',
} as const;

/**
 * Database Column Names
 */
export const DB_COLUMNS = {
  LISTING_ID: 'listing_id',
  TOKEN_NUMBER: 'token_number',
  TRAITS: 'traits',
  RARITY: 'rarity',
  RARITY_SCORE: 'rarity_score',
  AVATAR_IMAGE_URL: 'avatar_image_url',
  DESIGN_SET_ID: 'design_set_id',
  DROP_GENERATION_STATUS: 'drop_generation_status',
  DROP_GENERATION_PROGRESS: 'drop_generation_progress',
  IMAGE_DATA_URL: 'image_data_url',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at',
  DELETED_AT: 'deleted_at',
} as const;

