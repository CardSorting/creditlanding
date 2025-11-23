/**
 * Avatar Generation Services Index
 * Centralized exports for all avatar generation services
 * Single source of truth for imports
 * 
 * This index provides a clean, centralized API for all avatar generation functionality
 */

// Main Services
export { DropAvatarGenerationService } from '../dropAvatarGenerationService';
export { DropTraitGenerationService } from '../dropTraitGenerationService';

// Pipeline & Handlers (Single Source of Truth for Operations)
export {
  OperationPipeline,
  type PipelineStage,
  type PipelineContext,
  type PipelineResult,
} from './operationPipeline';

export {
  TraitApplicationHandler,
} from './traitApplicationHandler';

// Database Operations (Single Source of Truth for DB)
export {
  AvatarGenerationDatabaseOperations,
} from './databaseOperations';

// Progress Tracking (Single Source of Truth for Progress)
export {
  ProgressTracker,
  type ProgressUpdate,
  type ProgressStage,
} from './progressTracker';

// Base Avatar Service (Single Source of Truth for Base Avatar Management)
export {
  BaseAvatarService,
} from './baseAvatarService';

// Rarity Service (Single Source of Truth for Rarity Determination)
export {
  RarityService,
} from './rarityService';

// Mask Generation Service (Single Source of Truth for Mask Generation)
export {
  MaskGenerationService,
} from './maskGenerationService';

// Configuration Service (Single Source of Truth for Configuration Access)
export {
  ConfigurationService,
} from './configurationService';

// Types (Single Source of Truth for Types)
export type {
  GeneratedAvatar,
  TraitApplicationInput,
  TraitApplicationResult,
  AvatarGenerationContext,
  AvatarGenerationResult,
  BatchGenerationOptions,
  BaseAvatarResult,
  RarityDeterminationInput,
  MaskGenerationOptions,
} from './types';

// Constants (Single Source of Truth for Constants)
export {
  PROGRESS_STAGES,
  TRAIT_APPLICATION_ORDER,
  RARITY_ORDER,
  DEFAULT_BATCH_SIZE,
  DEFAULT_STORAGE_BATCH_SIZE,
  JOB_LOCK_PREFIX,
  CACHE_KEYS,
  OPERATION_NAMES,
  ERROR_MESSAGES,
  DB_TABLES,
  DB_COLUMNS,
} from './constants';

// Configuration (Single Source of Truth)
export {
  getAvatarGenerationConfig,
  DEFAULT_AVATAR_GEN_CONFIG,
  type AvatarGenerationConfig,
} from '../avatarGenerationConfig';

// Operation Executor (Single Source of Truth for Execution Patterns)
export {
  AvatarGenerationOperationExecutor,
  AvatarGenerationServiceFactory,
  type AvatarOperation,
  type OperationContext,
  type OperationResult,
} from '../avatarGenerationServiceFactory';

// Retry Strategies (Single Source of Truth for Retry Logic)
export {
  executeWithRetry,
  calculateRetryDelay,
  isRetryableError,
  type RetryOptions,
  type JitterType,
} from '../retryStrategies';

// Metrics (Single Source of Truth for Metrics)
export {
  avatarGenerationMetrics,
  type AvatarGenerationMetrics,
} from '../avatarGenerationMetrics';

// Helpers (Single Source of Truth for Utilities)
export {
  delay,
  getAvatarDelay,
  getTraitDelay,
  startGenerationTiming,
  completeGenerationTiming,
  getErrorMessage,
  getErrorStack,
  logError,
  logWarning,
  logInfo,
  logDebug,
  validateAvatar,
  calculateProgress,
  formatDuration,
  createProgressMessage,
  retryOperation,
  safeAsync,
  processBatch,
  type ErrorContext,
  type GenerationTiming,
} from '../avatarGenerationHelpers';

// Types from other modules
export type { TraitGenerationConfig, TraitCombination } from '../../../../shared/utils/styleFactory/types';

