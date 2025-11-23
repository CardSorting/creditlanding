# Avatar Generation - Centralized Architecture

This directory contains the **centralized, single source of truth** components for drop avatar generation operations. The architecture follows industry best practices with a focus on maintainability, clarity, and reduced boilerplate.

## Overview

The avatar generation system for drops is a centralized, production-ready implementation that generates unique avatar variants by applying traits sequentially to a user-selected base avatar. This system integrates with the Replicate API using the `google/nano-banana-pro` model for image editing operations.

## Drop Avatar Generation Flow

### Complete User Journey

1. **Avatar Generation** → User generates a styled avatar via the Avatar Forge system (uses Gemini API)
   - User uploads an image
   - System applies selected art style (cyberpunk, watercolor, etc.)
   - Result: Styled avatar stored in `AvatarForgeRequest.outputImageUrl`

2. **Drop Creation** → User selects "make a drop" and configures drop settings
   - User selects their generated avatar as the base image
   - The avatar's `outputImageUrl` is stored in `drop_trait_config.baseImageUrl`
   - Drop configuration includes style ID, stock limit, rarity distribution, etc.

3. **Trait Generation** → System generates unique trait combinations following rarity distribution
   - Calculates trait distribution based on rarity tiers
   - Generates unique combinations ensuring no duplicates
   - Validates trait variety and uniqueness

4. **Avatar Production** → System generates avatars by applying traits sequentially
   - Uses Replicate API with `google/nano-banana-pro` model
   - Applies traits one-by-one in a predefined order
   - Each trait application uses the previous result as the new base image
   - Supports checkpoint/resume for long-running generation jobs

5. **Storage & Assignment** → Generated avatars are stored and assigned to tokens on purchase
   - Avatars stored in `drop_generated_avatars` table
   - Each avatar linked to a token number and listing ID
   - Assigned to users when they purchase from the drop

### Key Architecture Principles

#### Base Image Management
- **Source**: User-selected avatar's `outputImageUrl` from `AvatarForgeRequest` table
- **Storage**: Stored in `marketplace_listings.drop_trait_config.baseImageUrl` when drop is created
- **Purpose**: Serves as the foundation for all trait variations in the drop

#### Trait Application Method
- **Approach**: Prompt-only application (no masking)
- **Method**: Each trait is applied via text prompt describing the desired modification
- **Ordering**: Traits applied sequentially in predefined order: background → eyes → expression → clothing → accessories → specialEffects
- **Processing**: Each trait application produces a new image that becomes the input for the next trait

#### API Integration
- **Service**: Replicate API
- **Model**: `google/nano-banana-pro`
- **Rate Limiting**: None (internal batch generation, not user-facing)
- **Error Handling**: Circuit breaker pattern with retry logic and exponential backoff

#### Generation Strategy
- **Sequential Processing**: Avatars generated one at a time to ensure quality
- **Incremental Storage**: Avatars stored in batches to optimize database performance
- **Resume Capability**: Generation can be resumed from last checkpoint if interrupted
- **Progress Tracking**: Real-time progress updates with granular stage tracking

### Replicate API Configuration (google/nano-banana-pro)

**API Input Schema:**
```typescript
{
  prompt: string;              // Required: Text description of desired modification
  image_input: string[];       // Array of input image URLs (supports up to 14 images)
  resolution?: string;         // Default: "2K" - Resolution of generated image
  aspect_ratio?: string;       // Default: "match_input_image" - Aspect ratio matching
  output_format?: string;      // Default: "jpg" - Output file format
  safety_filter_level?: string; // Default: "block_only_high" - Safety filter strictness
}
```

**API Output Schema:**
- Type: `uri` (string) - URI/URL of the generated image

**Current Implementation Configuration:**
- `image_input`: Single-element array containing the base image URL
- `aspect_ratio`: `"match_input_image"` (preserves input image dimensions)
- `resolution`: `"2K"` (high quality output)
- `output_format`: `"jpg"` (optimized file size)
- `safety_filter_level`: `"block_only_high"` (most permissive for automated generation)

**Safety Filter Levels:**
- `"block_only_high"`: Most permissive - blocks only high-risk content
- `"block_medium_and_above"`: Moderate filtering - blocks medium and high-risk content
- `"block_low_and_above"`: Strictest filtering - blocks all flagged content

## Architecture Principles

- **Single Source of Truth**: Each concern has exactly one authoritative implementation
- **DRY (Don't Repeat Yourself)**: No code duplication - common patterns extracted to reusable services
- **Clear Separation of Concerns**: Each module has a single, well-defined responsibility
- **Maintainability**: Changes are localized to their respective modules
- **Type Safety**: Strong typing throughout with centralized type definitions
- **Constants Management**: No magic numbers or strings - all values defined as named constants
- **Configuration Centralization**: Single point for all configuration access patterns

## Module Structure

### Core Services & Utilities

#### 1. `types.ts` - Centralized Type Definitions
**Single Source of Truth for:** All type definitions

All avatar generation types are defined in one place for consistency and easy reference.

```typescript
import type { 
  GeneratedAvatar, 
  TraitApplicationInput,
  AvatarGenerationContext,
  BaseAvatarResult 
} from './avatarGeneration';
```

**Benefits:**
- Single source for all types
- Consistent type definitions across the system
- Easy to find and update types
- Strong type safety

#### 2. `constants.ts` - Centralized Constants
**Single Source of Truth for:** All constant values

All magic numbers and strings are replaced with named constants.

```typescript
import { 
  PROGRESS_STAGES,
  TRAIT_APPLICATION_ORDER,
  RARITY_ORDER,
  OPERATION_NAMES,
  ERROR_MESSAGES,
  DB_TABLES,
  DB_COLUMNS 
} from './avatarGeneration';

// Use constants instead of magic numbers
const progress = PROGRESS_STAGES.AVATAR_GENERATION.start;
const errorMsg = ERROR_MESSAGES.LISTING_NOT_FOUND(listingId);
```

**Benefits:**
- No magic numbers or strings
- Easy to update values globally
- Self-documenting code
- Prevents typos and inconsistencies

#### 3. `baseAvatarService.ts` - Base Avatar Management
**Single Source of Truth for:** Base avatar retrieval and caching

Centralized service for managing base avatars with built-in caching.

```typescript
import { BaseAvatarService } from './avatarGeneration';

// Get base avatar (cached automatically)
const baseAvatar = await BaseAvatarService.getBaseAvatar(listingId);

// Clear cache if needed
BaseAvatarService.clearCache(listingId);
```

**Benefits:**
- Centralized caching logic
- Consistent base avatar access pattern
- Easy to extend with new caching strategies
- Reduced database queries

#### 4. `rarityService.ts` - Rarity Determination
**Single Source of Truth for:** Rarity calculation logic

Centralized service for determining and comparing avatar rarities.

```typescript
import { RarityService } from './avatarGeneration';

// Determine rarity from trait combination
const rarity = RarityService.determineRarity({ combination });

// Compare rarities
const isRarer = RarityService.isRarer('legendary', 'common');
```

**Benefits:**
- Single source for rarity logic
- Consistent rarity determination
- Easy to update rarity rules
- Reusable comparison utilities

#### 5. `maskGenerationService.ts` - Mask Generation
**Single Source of Truth for:** Mask generation for trait application

Centralized service for generating masks for targeted trait application.

```typescript
import { MaskGenerationService } from './avatarGeneration';

// Generate mask for trait category
const maskUrl = await MaskGenerationService.generateMask({
  category: 'eyes',
  imageUrl,
  tokenNumber,
});
```

**Benefits:**
- Extensible mask generation strategies
- Easy to add region-specific masking
- Consistent mask generation interface

#### 6. `configurationService.ts` - Configuration Access
**Single Source of Truth for:** Configuration access patterns

Centralized service providing typed, cached access to configuration values.

```typescript
import { ConfigurationService } from './avatarGeneration';

// Get specific config sections
const retryConfig = ConfigurationService.getRetryConfig();
const rateLimitConfig = ConfigurationService.getRateLimitConfig();
const batchConfig = ConfigurationService.getBatchConfig();
```

**Benefits:**
- Type-safe configuration access
- Cached configuration (performance)
- Grouped configuration access
- Easy to mock in tests

#### 7. `operationPipeline.ts` - Operation Pipeline Pattern
**Single Source of Truth for:** Operation execution flow

Unified pipeline pattern for executing operations through stages with consistent error handling, metrics, and logging.

```typescript
import { OperationPipeline } from './avatarGeneration';

const stages = [
  OperationPipeline.createProtectedStage('fetch-base', fetchBaseAvatar),
  OperationPipeline.createProtectedStage('apply-traits', applyTraits),
  OperationPipeline.createSimpleStage('save-result', saveResult),
];

const result = await OperationPipeline.executePipeline(stages, input, context);
```

**Benefits:**
- Consistent operation execution pattern
- Built-in error handling and recovery
- Automatic metrics tracking
- Clear, composable flow

#### 2. `traitApplicationHandler.ts` - Trait Application
**Single Source of Truth for:** Trait application operations

Unified handler for all trait application operations, integrating with retry logic, circuit breaker, and metrics.

```typescript
import { TraitApplicationHandler } from './avatarGeneration';

const result = await TraitApplicationHandler.applyTrait({
  imageUrl,
  prompt,
  maskUrl,
  tokenNumber,
  category,
  listingId,
});
```

**Benefits:**
- Single method for all trait applications
- Automatic retry, circuit breaker, and timeout handling
- Centralized API output parsing
- Consistent error handling

#### 3. `databaseOperations.ts` - Database Operations
**Single Source of Truth for:** All database interactions

All database operations for avatar generation in one centralized location.

```typescript
import { AvatarGenerationDatabaseOperations } from './avatarGeneration';

// Store single avatar
await AvatarGenerationDatabaseOperations.storeAvatar(listingId, avatar, client);

// Store batch of avatars
await AvatarGenerationDatabaseOperations.storeAvatarsBatch(listingId, avatars, client);

// Get count
const count = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId, client);

// Acquire job lock
const locked = await AvatarGenerationDatabaseOperations.acquireJobLock(listingId, client);
```

**Benefits:**
- All database queries in one place
- Consistent query patterns
- Easy to optimize and maintain
- Single point for schema changes

#### 4. `progressTracker.ts` - Progress Tracking
**Single Source of Truth for:** Progress tracking and status updates

Unified progress tracking with standardized stages and calculations.

```typescript
import { ProgressTracker } from './avatarGeneration';

// Update progress
await ProgressTracker.updateProgress({
  listingId,
  status: 'generating',
  progress: 50,
  client,
});

// Calculate stage progress
const progress = ProgressTracker.calculateStageProgress({
  name: 'avatar-generation',
  startPercent: ProgressTracker.STAGES.AVATAR_GENERATION.start,
  endPercent: ProgressTracker.STAGES.AVATAR_GENERATION.end,
  current: 50,
  total: 100,
});
```

**Benefits:**
- Consistent progress calculation
- Standardized progress stages
- Single source for progress logic
- Easy to extend with new stages

## Integration with Existing Services

All existing services now use these centralized components:

### Before (Scattered Logic)
```typescript
// In dropTraitGenerationService.ts
private static async storeAvatar(...) { /* implementation */ }
private static async updateProgress(...) { /* implementation */ }
private static async acquireLock(...) { /* implementation */ }

// In dropAvatarGenerationService.ts
private static async applyTrait(...) { /* implementation */ }
```

### After (Centralized)
```typescript
// In dropTraitGenerationService.ts
import { AvatarGenerationDatabaseOperations, ProgressTracker } from './avatarGeneration';

await AvatarGenerationDatabaseOperations.storeAvatar(...);
await ProgressTracker.updateProgress(...);
await AvatarGenerationDatabaseOperations.acquireJobLock(...);

// In dropAvatarGenerationService.ts
import { TraitApplicationHandler } from './avatarGeneration';

await TraitApplicationHandler.applyTrait(...);
```

## Architecture Improvements

### Before vs After

**Before (Scattered Logic):**
```typescript
// Magic numbers scattered throughout
const PROGRESS_START = 25;
const PROGRESS_RANGE = 50;

// Duplicated base avatar fetching logic
private static baseAvatarCache: Map<string, string> = new Map();
private static async getBaseAvatar(listingId: string) { /* ... */ }

// Inline rarity determination
private static determineRarity(combination) {
  const rarityOrder = ['common', 'uncommon', ...];
  // ... complex logic
}

// Direct config access
const config = getAvatarGenerationConfig();
const delay = config.avatarDelayMs;
```

**After (Centralized):**
```typescript
// Using constants
const progress = PROGRESS_STAGES.AVATAR_GENERATION.start;

// Using centralized service
const baseAvatar = await BaseAvatarService.getBaseAvatar(listingId);

// Using centralized service
const rarity = RarityService.determineRarity({ combination });

// Using configuration service
const rateLimitConfig = ConfigurationService.getRateLimitConfig();
const delay = rateLimitConfig.avatarDelayMs;
```

## Benefits of Centralization

1. **Maintainability**: Changes to database queries, progress tracking, trait application, or any other logic only need to be made in one place
2. **Consistency**: All operations follow the same patterns and conventions
3. **Testability**: Each component can be tested in isolation with clear interfaces
4. **Reusability**: Components can be easily reused across different services
5. **Clarity**: Clear separation of concerns makes the codebase easier to understand
6. **Performance**: Centralized operations can be optimized once and benefit everywhere
7. **Type Safety**: Centralized types ensure consistency and catch errors at compile time
8. **No Magic Values**: Named constants make code self-documenting and easy to modify
9. **Reduced Boilerplate**: Common patterns extracted to services reduce code duplication
10. **Better Configuration Management**: Grouped, typed configuration access improves developer experience

## Migration Path

All deprecated methods have been marked with `@deprecated` annotations and point to the new centralized implementations. The old methods are kept for backwards compatibility but should not be used in new code.

## Example: Adding a New Database Operation

Instead of adding a new method to `dropTraitGenerationService.ts`:

```typescript
// ❌ Don't do this
private static async myNewOperation(...) {
  // implementation
}
```

Add it to the centralized operations:

```typescript
// ✅ Do this
// In databaseOperations.ts
export class AvatarGenerationDatabaseOperations {
  static async myNewOperation(...) {
    // implementation
  }
}
```

Now it's available everywhere and follows the same patterns!

## Usage Examples

### Complete Avatar Generation Flow

```typescript
import {
  BaseAvatarService,
  RarityService,
  MaskGenerationService,
  ConfigurationService,
  TraitApplicationHandler,
  ProgressTracker,
  AvatarGenerationDatabaseOperations,
  PROGRESS_STAGES,
  TRAIT_APPLICATION_ORDER,
} from './avatarGeneration';

// Get base avatar (using centralized service)
const baseAvatar = await BaseAvatarService.getBaseAvatar(listingId);

// Get configuration (using centralized service)
const config = ConfigurationService.getConfig();
const rateLimitConfig = ConfigurationService.getRateLimitConfig();

// Generate avatar with traits
for (const category of TRAIT_APPLICATION_ORDER) {
  const maskUrl = await MaskGenerationService.generateMask({
    category,
    imageUrl: currentImageUrl,
    tokenNumber,
  });
  
  const result = await TraitApplicationHandler.applyTrait({
    imageUrl: currentImageUrl,
    prompt,
    maskUrl,
    tokenNumber,
    category,
    listingId,
  });
  
  await delay(rateLimitConfig.traitDelayMs);
}

// Determine rarity (using centralized service)
const rarity = RarityService.determineRarity({ combination });

// Update progress (using constants)
const progress = ProgressTracker.calculateStageProgress({
  name: 'avatar-generation',
  startPercent: PROGRESS_STAGES.AVATAR_GENERATION.start,
  endPercent: PROGRESS_STAGES.AVATAR_GENERATION.end,
  current: 50,
  total: 100,
});

// Store avatar (using centralized database operations)
await AvatarGenerationDatabaseOperations.storeAvatar(listingId, avatar, client);
```

## File Organization

```
avatarGeneration/
├── types.ts                 # All type definitions
├── constants.ts             # All constant values
├── baseAvatarService.ts     # Base avatar management
├── rarityService.ts         # Rarity determination
├── maskGenerationService.ts # Mask generation
├── configurationService.ts  # Configuration access
├── operationPipeline.ts     # Operation pipeline pattern
├── traitApplicationHandler.ts # Trait application
├── databaseOperations.ts    # Database operations
├── progressTracker.ts       # Progress tracking
├── index.ts                 # Centralized exports
└── README.md                # This file
```

## Best Practices

1. **Always use constants** - Never use magic numbers or strings
2. **Use centralized services** - Don't duplicate logic across files
3. **Import from index.ts** - Use the centralized export point
4. **Extend, don't duplicate** - When adding functionality, extend existing services
5. **Keep types centralized** - Define all types in `types.ts`
6. **Use configuration service** - Access config through `ConfigurationService`, not directly
